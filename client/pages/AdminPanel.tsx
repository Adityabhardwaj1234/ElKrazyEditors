import React, { useState, useEffect } from "react";
import {
  ref,
  onValue,
  createUserWithEmailAndPassword,
  set,
} from "firebase/database";
import { createUserWithEmailAndPassword as createAuthUser } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { AdminOnly, DeveloperOnly } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { setupFirebaseData } from "../setup-firebase";
import {
  Users,
  FileText,
  Calendar,
  BarChart3,
  UserPlus,
  Shield,
  Crown,
  UserCheck,
  User,
  TrendingUp,
  Activity,
  Plus,
  Database,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminStats {
  users: {
    total: number;
    byRole: Record<string, number>;
    recentJoins: number;
  };
  posts: {
    total: number;
    thisWeek: number;
    byAuthor: Record<string, number>;
  };
  events: {
    total: number;
    upcoming: number;
    thisMonth: number;
  };
  rules: {
    total: number;
    byCategory: Record<string, number>;
  };
}

interface CreateUserForm {
  email: string;
  password: string;
  displayName: string;
  role: "admin" | "member" | "guest";
  bio: string;
}

const AdminPanel: React.FC = () => {
  const { user, isDeveloper } = useAuth();
  const [stats, setStats] = useState<AdminStats>({
    users: { total: 0, byRole: {}, recentJoins: 0 },
    posts: { total: 0, thisWeek: 0, byAuthor: {} },
    events: { total: 0, upcoming: 0, thisMonth: 0 },
    rules: { total: 0, byCategory: {} },
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [creating, setCreating] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedingMessage, setSeedingMessage] = useState("");
  const [createUserForm, setCreateUserForm] = useState<CreateUserForm>({
    email: "",
    password: "",
    displayName: "",
    role: "member",
    bio: "",
  });

  // Load and calculate statistics
  useEffect(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Users statistics
    const usersRef = ref(db, "users");
    const unsubUsers = onValue(usersRef, (snapshot) => {
      if (snapshot.exists()) {
        const users = snapshot.val();
        const usersArray = Object.values(users) as any[];

        const byRole = usersArray.reduce((acc, user) => {
          const role = user.role || "guest";
          acc[role] = (acc[role] || 0) + 1;
          return acc;
        }, {});

        const recentJoins = usersArray.filter(
          (user) => user.createdAt && new Date(user.createdAt) > weekAgo,
        ).length;

        setStats((prev) => ({
          ...prev,
          users: {
            total: usersArray.length,
            byRole,
            recentJoins,
          },
        }));
      }
    });

    // Posts statistics
    const postsRef = ref(db, "posts");
    const unsubPosts = onValue(postsRef, (snapshot) => {
      if (snapshot.exists()) {
        const posts = snapshot.val();
        const postsArray = Object.values(posts) as any[];

        const thisWeek = postsArray.filter(
          (post) => post.createdAt && new Date(post.createdAt) > weekAgo,
        ).length;

        const byAuthor = postsArray.reduce((acc, post) => {
          const author = post.authorName || "Unknown";
          acc[author] = (acc[author] || 0) + 1;
          return acc;
        }, {});

        setStats((prev) => ({
          ...prev,
          posts: {
            total: postsArray.length,
            thisWeek,
            byAuthor,
          },
        }));
      }
    });

    // Events statistics
    const eventsRef = ref(db, "events");
    const unsubEvents = onValue(eventsRef, (snapshot) => {
      if (snapshot.exists()) {
        const events = snapshot.val();
        const eventsArray = Object.values(events) as any[];

        const upcoming = eventsArray.filter(
          (event) => event.dateTime && new Date(event.dateTime) > now,
        ).length;

        const thisMonth = eventsArray.filter(
          (event) => event.createdAt && new Date(event.createdAt) > monthAgo,
        ).length;

        setStats((prev) => ({
          ...prev,
          events: {
            total: eventsArray.length,
            upcoming,
            thisMonth,
          },
        }));
      }
    });

    // Rules statistics
    const rulesRef = ref(db, "rules");
    const unsubRules = onValue(rulesRef, (snapshot) => {
      if (snapshot.exists()) {
        const rules = snapshot.val();
        const rulesArray = Object.values(rules) as any[];

        const byCategory = rulesArray.reduce((acc, rule) => {
          const category = rule.category || "general";
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {});

        setStats((prev) => ({
          ...prev,
          rules: {
            total: rulesArray.length,
            byCategory,
          },
        }));
      }
    });

    setLoading(false);

    return () => {
      unsubUsers();
      unsubPosts();
      unsubEvents();
      unsubRules();
    };
  }, []);

  const handleCreateUser = async () => {
    if (
      !createUserForm.email ||
      !createUserForm.password ||
      !createUserForm.displayName
    ) {
      alert("Please fill in all required fields");
      return;
    }

    // Only developers can create admin or developer accounts
    if (createUserForm.role === "admin" && !isDeveloper) {
      alert("Only developers can create admin accounts");
      return;
    }

    setCreating(true);
    try {
      // Create user with Firebase Auth
      const userCredential = await createAuthUser(
        auth,
        createUserForm.email,
        createUserForm.password,
      );

      // Create user profile in database
      await set(ref(db, `users/${userCredential.user.uid}`), {
        email: createUserForm.email,
        displayName: createUserForm.displayName,
        role: createUserForm.role,
        bio:
          createUserForm.bio ||
          `${createUserForm.role.charAt(0).toUpperCase() + createUserForm.role.slice(1)} at El Krazy Editors`,
        createdAt: new Date().toISOString(),
        createdBy: user?.uid,
      });

      // Reset form
      setCreateUserForm({
        email: "",
        password: "",
        displayName: "",
        role: "member",
        bio: "",
      });
      setShowCreateUser(false);
      alert("User created successfully!");
    } catch (error: any) {
      console.error("Error creating user:", error);
      alert(`Failed to create user: ${error.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleSeedDatabase = async () => {
    if (
      !confirm(
        "⚠️ WARNING: This will create test accounts and sample data in your database. Continue?",
      )
    ) {
      return;
    }

    setSeeding(true);
    setSeedingMessage("Seeding database with test data...");

    try {
      const success = await setupFirebaseData();
      if (success) {
        setSeedingMessage(
          "✅ Database seeded successfully! Test accounts and sample data created.",
        );
      } else {
        setSeedingMessage(
          "❌ Database seeding failed. Check console for details.",
        );
      }
    } catch (error: any) {
      console.error("Seeding error:", error);
      setSeedingMessage(`❌ Error: ${error.message}`);
    } finally {
      setSeeding(false);
      // Clear message after 5 seconds
      setTimeout(() => setSeedingMessage(""), 5000);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "developer":
        return Crown;
      case "admin":
        return Shield;
      case "member":
        return UserCheck;
      case "guest":
        return User;
      default:
        return User;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "developer":
        return "text-prismatic-cyan";
      case "admin":
        return "text-prismatic-purple";
      case "member":
        return "text-prismatic-green";
      case "guest":
        return "text-prismatic-pink";
      default:
        return "text-gray-400";
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="animate-pulse">
              <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
              <p className="text-prismatic-cyan">Loading admin panel...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminOnly>
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-prismatic mb-2">
                  Admin Panel
                </h1>
                <p className="text-white/70">
                  Manage users, content, and monitor system activity
                </p>
              </div>
              <div className="admin-glow">
                <Badge className="bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30">
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}{" "}
                  Access
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Total Users</p>
                  <p className="text-2xl font-bold text-white">
                    {stats.users.total}
                  </p>
                  <p className="text-xs text-prismatic-green">
                    +{stats.users.recentJoins} this week
                  </p>
                </div>
                <Users className="text-prismatic-cyan" size={32} />
              </div>
            </Card>

            <Card className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Total Posts</p>
                  <p className="text-2xl font-bold text-white">
                    {stats.posts.total}
                  </p>
                  <p className="text-xs text-prismatic-green">
                    +{stats.posts.thisWeek} this week
                  </p>
                </div>
                <FileText className="text-prismatic-purple" size={32} />
              </div>
            </Card>

            <Card className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Events</p>
                  <p className="text-2xl font-bold text-white">
                    {stats.events.total}
                  </p>
                  <p className="text-xs text-prismatic-green">
                    {stats.events.upcoming} upcoming
                  </p>
                </div>
                <Calendar className="text-prismatic-green" size={32} />
              </div>
            </Card>

            <Card className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm">Community Rules</p>
                  <p className="text-2xl font-bold text-white">
                    {stats.rules.total}
                  </p>
                  <p className="text-xs text-prismatic-cyan">
                    Active guidelines
                  </p>
                </div>
                <BarChart3 className="text-prismatic-pink" size={32} />
              </div>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-6"
          >
            <TabsList className="glass border border-white/10">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:glass-aqua"
              >
                <BarChart3 size={16} className="mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="users"
                className="data-[state=active]:glass-aqua"
              >
                <Users size={16} className="mr-2" />
                User Management
              </TabsTrigger>
              <TabsTrigger
                value="content"
                className="data-[state=active]:glass-aqua"
              >
                <FileText size={16} className="mr-2" />
                Content Control
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="data-[state=active]:glass-aqua"
              >
                <TrendingUp size={16} className="mr-2" />
                Analytics
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Roles Distribution */}
                <Card className="glass border border-white/10 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Users size={20} className="mr-2" />
                    User Roles Distribution
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.users.byRole).map(([role, count]) => {
                      const RoleIcon = getRoleIcon(role);
                      return (
                        <div
                          key={role}
                          className="flex items-center justify-between glass-light rounded-lg p-3"
                        >
                          <div className="flex items-center space-x-2">
                            <RoleIcon
                              size={16}
                              className={getRoleColor(role)}
                            />
                            <span className="text-white capitalize">
                              {role}
                            </span>
                          </div>
                          <Badge
                            className={cn(
                              "border",
                              `bg-${getRoleColor(role).split("-")[1]}/20`,
                              getRoleColor(role),
                              `border-${getRoleColor(role).split("-")[1]}/30`,
                            )}
                          >
                            {count}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </Card>

                {/* Recent Activity */}
                <Card className="glass border border-white/10 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Activity size={20} className="mr-2" />
                    Recent Activity
                  </h3>
                  <div className="space-y-3">
                    <div className="glass-light rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white">New posts this week</span>
                        <span className="text-prismatic-green font-semibold">
                          {stats.posts.thisWeek}
                        </span>
                      </div>
                    </div>
                    <div className="glass-light rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white">New users this week</span>
                        <span className="text-prismatic-cyan font-semibold">
                          {stats.users.recentJoins}
                        </span>
                      </div>
                    </div>
                    <div className="glass-light rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white">Events this month</span>
                        <span className="text-prismatic-purple font-semibold">
                          {stats.events.thisMonth}
                        </span>
                      </div>
                    </div>
                    <div className="glass-light rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-white">Upcoming events</span>
                        <span className="text-prismatic-pink font-semibold">
                          {stats.events.upcoming}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* User Management Tab */}
            <TabsContent value="users" className="space-y-6">
              <Card className="glass border border-white/10 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white">
                    User Management
                  </h3>
                  <div className="flex space-x-3">
                    <DeveloperOnly>
                      <Button
                        onClick={handleSeedDatabase}
                        disabled={seeding}
                        className="glass-neon hover:glass-neon border-0 text-white hover:scale-105 transition-all duration-300"
                      >
                        <Database size={16} className="mr-2" />
                        {seeding ? "Seeding..." : "Seed Test Data"}
                      </Button>
                    </DeveloperOnly>
                    <Dialog
                      open={showCreateUser}
                      onOpenChange={setShowCreateUser}
                    >
                      <DialogTrigger asChild>
                        <Button className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300">
                          <UserPlus size={16} className="mr-2" />
                          Create User
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="glass border border-white/20">
                        <DialogHeader>
                          <DialogTitle className="text-white">
                            Create New User
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <Input
                            type="email"
                            placeholder="Email address"
                            value={createUserForm.email}
                            onChange={(e) =>
                              setCreateUserForm({
                                ...createUserForm,
                                email: e.target.value,
                              })
                            }
                            className="glass border-white/20 text-white placeholder:text-white/50"
                          />
                          <Input
                            type="password"
                            placeholder="Password"
                            value={createUserForm.password}
                            onChange={(e) =>
                              setCreateUserForm({
                                ...createUserForm,
                                password: e.target.value,
                              })
                            }
                            className="glass border-white/20 text-white placeholder:text-white/50"
                          />
                          <Input
                            placeholder="Display name"
                            value={createUserForm.displayName}
                            onChange={(e) =>
                              setCreateUserForm({
                                ...createUserForm,
                                displayName: e.target.value,
                              })
                            }
                            className="glass border-white/20 text-white placeholder:text-white/50"
                          />
                          <Select
                            value={createUserForm.role}
                            onValueChange={(
                              value: "admin" | "member" | "guest",
                            ) =>
                              setCreateUserForm({
                                ...createUserForm,
                                role: value,
                              })
                            }
                          >
                            <SelectTrigger className="glass border-white/20 text-white">
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent className="glass border-white/20">
                              {isDeveloper && (
                                <SelectItem value="admin">Admin</SelectItem>
                              )}
                              <SelectItem value="member">Member</SelectItem>
                              <SelectItem value="guest">Guest</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder="Bio (optional)"
                            value={createUserForm.bio}
                            onChange={(e) =>
                              setCreateUserForm({
                                ...createUserForm,
                                bio: e.target.value,
                              })
                            }
                            className="glass border-white/20 text-white placeholder:text-white/50"
                          />
                          <div className="flex space-x-3">
                            <Button
                              onClick={handleCreateUser}
                              disabled={creating}
                              className="glass-aqua hover:glass-aqua border-0 text-white"
                            >
                              {creating ? "Creating..." : "Create User"}
                            </Button>
                            <Button
                              onClick={() => setShowCreateUser(false)}
                              variant="ghost"
                              className="glass hover:glass-medium border-0 text-white"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {seedingMessage && (
                  <Alert className="mb-4 glass border border-white/20">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-white">
                      {seedingMessage}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="text-white/70">
                  <p>Total users: {stats.users.total}</p>
                  <p>New users this week: {stats.users.recentJoins}</p>
                  <p className="mt-4">
                    Visit the{" "}
                    <a
                      href="/users"
                      className="text-prismatic-cyan hover:underline"
                    >
                      User Directory
                    </a>{" "}
                    to manage individual user roles and permissions.
                  </p>

                  <DeveloperOnly>
                    <div className="mt-4 p-4 glass-emergency rounded-xl">
                      <h4 className="text-white font-semibold mb-2 flex items-center">
                        <Database className="h-4 w-4 mr-2" />
                        Developer Tools
                      </h4>
                      <p className="text-white/80 text-sm mb-3">
                        Use "Seed Test Data" to populate the database with test
                        accounts and sample content for development/testing.
                      </p>
                      <p className="text-white/60 text-xs">
                        ⚠️ This creates: 4 test accounts, sample rules, posts,
                        and events.
                      </p>
                    </div>
                  </DeveloperOnly>
                </div>
              </Card>
            </TabsContent>

            {/* Content Control Tab */}
            <TabsContent value="content" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="glass border border-white/10 p-6 text-center">
                  <FileText
                    className="text-prismatic-purple mx-auto mb-4"
                    size={48}
                  />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Posts
                  </h3>
                  <p className="text-2xl font-bold text-prismatic-purple mb-2">
                    {stats.posts.total}
                  </p>
                  <p className="text-white/70 text-sm">Total posts created</p>
                  <Button
                    className="mt-4 glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300 w-full"
                    onClick={() => (window.location.href = "/dashboard")}
                  >
                    Manage Posts
                  </Button>
                </Card>

                <Card className="glass border border-white/10 p-6 text-center">
                  <Calendar
                    className="text-prismatic-green mx-auto mb-4"
                    size={48}
                  />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Events
                  </h3>
                  <p className="text-2xl font-bold text-prismatic-green mb-2">
                    {stats.events.total}
                  </p>
                  <p className="text-white/70 text-sm">Total events created</p>
                  <Button
                    className="mt-4 glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300 w-full"
                    onClick={() => (window.location.href = "/events")}
                  >
                    Manage Events
                  </Button>
                </Card>

                <Card className="glass border border-white/10 p-6 text-center">
                  <BarChart3
                    className="text-prismatic-pink mx-auto mb-4"
                    size={48}
                  />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Rules
                  </h3>
                  <p className="text-2xl font-bold text-prismatic-pink mb-2">
                    {stats.rules.total}
                  </p>
                  <p className="text-white/70 text-sm">Community guidelines</p>
                  <Button
                    className="mt-4 glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300 w-full"
                    onClick={() => (window.location.href = "/rules")}
                  >
                    Manage Rules
                  </Button>
                </Card>
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="glass border border-white/10 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Top Content Creators
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.posts.byAuthor)
                      .sort(([, a], [, b]) => (b as number) - (a as number))
                      .slice(0, 5)
                      .map(([author, count]) => (
                        <div
                          key={author}
                          className="flex items-center justify-between glass-light rounded-lg p-3"
                        >
                          <span className="text-white">{author}</span>
                          <Badge className="bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30">
                            {count} posts
                          </Badge>
                        </div>
                      ))}
                  </div>
                </Card>

                <Card className="glass border border-white/10 p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Rules by Category
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.rules.byCategory).map(
                      ([category, count]) => (
                        <div
                          key={category}
                          className="flex items-center justify-between glass-light rounded-lg p-3"
                        >
                          <span className="text-white capitalize">
                            {category}
                          </span>
                          <Badge className="bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30">
                            {count} rules
                          </Badge>
                        </div>
                      ),
                    )}
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AdminOnly>
  );
};

export default AdminPanel;
