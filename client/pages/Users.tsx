import React, { useState, useEffect } from "react";
import { ref, onValue, update, remove } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAuth, AppUser } from "@/contexts/AuthContext";
import { AdminOnly } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Users as UsersIcon,
  Crown,
  Shield,
  User,
  Eye,
  Edit2,
  Trash2,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface UserData extends AppUser {
  createdAt?: string;
  createdBy?: string;
  bio?: string;
}

const Users: React.FC = () => {
  const { user, canManageUsers, isDeveloper } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [newRole, setNewRole] = useState<string>("");

  // Load users from Firebase
  useEffect(() => {
    const usersRef = ref(db, "users");
    const unsubscribe = onValue(
      usersRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          const usersArray = Object.keys(data).map((key) => ({
            uid: key,
            ...data[key],
          }));
          // Sort by role priority and name
          const roleOrder = { developer: 0, admin: 1, member: 2, guest: 3 };
          setUsers(
            usersArray.sort((a, b) => {
              const roleA = roleOrder[a.role as keyof typeof roleOrder] ?? 4;
              const roleB = roleOrder[b.role as keyof typeof roleOrder] ?? 4;
              if (roleA !== roleB) return roleA - roleB;
              return (a.displayName || a.email || "").localeCompare(
                b.displayName || b.email || "",
              );
            }),
          );
        } else {
          setUsers([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error loading users:", error);
        setUsers([]);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!canManageUsers) return;

    // Prevent non-developers from creating developers
    if (newRole === "developer" && !isDeveloper) {
      alert("Only the developer can assign developer role");
      return;
    }

    // Prevent changing the developer's role
    const targetUser = users.find((u) => u.uid === userId);
    if (targetUser?.role === "developer" && !isDeveloper) {
      alert("Cannot change developer's role");
      return;
    }

    try {
      const userRef = ref(db, `users/${userId}`);
      await update(userRef, {
        role: newRole,
        updatedAt: new Date().toISOString(),
      });
      setEditingUser(null);
      setNewRole("");
    } catch (error) {
      console.error("Error updating user role:", error);
      alert("Failed to update user role");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!canManageUsers) return;

    const targetUser = users.find((u) => u.uid === userId);

    // Prevent deleting the developer
    if (targetUser?.role === "developer") {
      alert("Cannot delete the developer account");
      return;
    }

    // Prevent users from deleting themselves
    if (userId === user?.uid) {
      alert("Cannot delete your own account");
      return;
    }

    if (
      !confirm(
        `Are you sure you want to delete ${targetUser?.displayName || targetUser?.email}?`,
      )
    ) {
      return;
    }

    try {
      const userRef = ref(db, `users/${userId}`);
      await remove(userRef);
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user");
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
        return "bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30";
      case "admin":
        return "bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30";
      case "member":
        return "bg-prismatic-green/20 text-prismatic-green border-prismatic-green/30";
      case "guest":
        return "bg-prismatic-pink/20 text-prismatic-pink border-prismatic-pink/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case "developer":
        return "Full system access, cannot be modified";
      case "admin":
        return "Manage users, content, and settings";
      case "member":
        return "Create posts and join events";
      case "guest":
        return "View-only access";
      default:
        return "Unknown role";
    }
  };

  const canEditUser = (targetUser: UserData) => {
    if (!canManageUsers) return false;
    if (targetUser.role === "developer" && !isDeveloper) return false;
    return targetUser.uid !== user?.uid; // Can't edit yourself
  };

  const canDeleteUser = (targetUser: UserData) => {
    if (!canManageUsers) return false;
    if (targetUser.role === "developer") return false;
    return targetUser.uid !== user?.uid; // Can't delete yourself
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="animate-pulse">
              <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
              <p className="text-prismatic-cyan">Loading users...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-prismatic mb-2">
                Team Directory
              </h1>
              <p className="text-white/70">
                Meet the team members and their roles
              </p>
            </div>
            <div className="flex items-center space-x-2 text-white/70">
              <UsersIcon size={20} />
              <span>{users.length} members</span>
            </div>
          </div>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.length === 0 ? (
            <div className="col-span-full glass rounded-2xl p-12 text-center">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-xl font-semibold text-white mb-2">
                No users found
              </h3>
              <p className="text-white/70">
                Users will appear here once they join the team.
              </p>
            </div>
          ) : (
            users.map((userData) => {
              const RoleIcon = getRoleIcon(userData.role || "guest");
              const isCurrentUser = userData.uid === user?.uid;

              return (
                <Card
                  key={userData.uid}
                  className="glass border border-white/10 p-6 hover:glass-medium transition-all duration-300"
                >
                  <div className="space-y-4">
                    {/* User Avatar & Name */}
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-prismatic-purple to-prismatic-cyan rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {(userData.displayName || userData.email || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate">
                          {userData.displayName ||
                            userData.email?.split("@")[0] ||
                            "Unknown"}
                          {isCurrentUser && (
                            <span className="text-prismatic-cyan ml-2">
                              (You)
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-white/60 truncate">
                          {userData.email}
                        </p>
                      </div>
                    </div>

                    {/* Role Badge */}
                    <div className="flex items-center space-x-2">
                      <RoleIcon size={16} />
                      <Badge
                        className={cn(
                          "border",
                          getRoleColor(userData.role || "guest"),
                        )}
                      >
                        {(userData.role || "guest").charAt(0).toUpperCase() +
                          (userData.role || "guest").slice(1)}
                      </Badge>
                    </div>

                    {/* Bio */}
                    {userData.bio && (
                      <p className="text-sm text-white/70 line-clamp-2">
                        {userData.bio}
                      </p>
                    )}

                    {/* User Stats */}
                    <div className="text-xs text-white/50 space-y-1">
                      {userData.createdAt && (
                        <div>
                          Joined{" "}
                          {new Date(userData.createdAt).toLocaleDateString()}
                        </div>
                      )}
                      {userData.createdBy && <div>Added by system</div>}
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2 pt-2 border-t border-white/10">
                      {/* View Details (placeholder for future expansion) */}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="glass hover:glass-medium border-0 text-white hover:scale-105 transition-all duration-300 flex-1"
                      >
                        <Eye size={14} className="mr-2" />
                        View
                      </Button>

                      {/* Edit Role (Admin only) */}
                      {canEditUser(userData) && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300"
                              onClick={() => {
                                setEditingUser(userData);
                                setNewRole(userData.role || "guest");
                              }}
                            >
                              <Edit2 size={14} />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="glass border border-white/20">
                            <DialogHeader>
                              <DialogTitle className="text-white">
                                Edit User Role:{" "}
                                {userData.displayName || userData.email}
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="text-sm text-white/70">
                                Current role:{" "}
                                <span className="text-white capitalize">
                                  {userData.role || "guest"}
                                </span>
                              </div>
                              <Select
                                value={newRole}
                                onValueChange={setNewRole}
                              >
                                <SelectTrigger className="glass border-white/20 text-white">
                                  <SelectValue placeholder="Select new role" />
                                </SelectTrigger>
                                <SelectContent className="glass border-white/20">
                                  {isDeveloper && (
                                    <SelectItem value="developer">
                                      Developer
                                    </SelectItem>
                                  )}
                                  <SelectItem value="admin">Admin</SelectItem>
                                  <SelectItem value="member">Member</SelectItem>
                                  <SelectItem value="guest">Guest</SelectItem>
                                </SelectContent>
                              </Select>
                              <div className="text-xs text-white/60">
                                {getRoleDescription(newRole)}
                              </div>
                              <div className="flex space-x-3">
                                <Button
                                  onClick={() =>
                                    handleRoleChange(userData.uid, newRole)
                                  }
                                  disabled={newRole === userData.role}
                                  className="glass-aqua hover:glass-aqua border-0 text-white"
                                >
                                  Update Role
                                </Button>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    className="glass hover:glass-medium border-0 text-white"
                                  >
                                    Cancel
                                  </Button>
                                </DialogTrigger>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {/* Delete User (Admin only) */}
                      {canDeleteUser(userData) && (
                        <Button
                          onClick={() => handleDeleteUser(userData.uid)}
                          size="sm"
                          variant="ghost"
                          className="glass-emergency hover:glass-emergency border-0 text-white hover:scale-105 transition-all duration-300"
                        >
                          <Trash2 size={14} />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Role Legend */}
        <div className="glass rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Role Permissions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { role: "developer", desc: "Full system access, permanent role" },
              { role: "admin", desc: "Manage users, content, and settings" },
              {
                role: "member",
                desc: "Create posts and participate in events",
              },
              { role: "guest", desc: "View-only access to content" },
            ].map(({ role, desc }) => {
              const RoleIcon = getRoleIcon(role);
              return (
                <div key={role} className="glass-light rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <RoleIcon size={16} />
                    <Badge className={cn("border text-xs", getRoleColor(role))}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-xs text-white/70">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
