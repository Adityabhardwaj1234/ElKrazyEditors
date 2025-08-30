import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  FileText,
  Calendar,
  MessageCircle,
  Shield,
  Crown,
  UserCheck,
  User,
  ArrowRight,
  Sparkles,
  Waves,
} from "lucide-react";
import { cn } from "@/lib/utils";

const Homepage: React.FC = () => {
  const { user, isDeveloper, isAdmin, isMember, canManageUsers } = useAuth();

  const getRoleIcon = () => {
    switch (user?.role) {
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

  const getRoleColor = () => {
    switch (user?.role) {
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

  const quickActions = [
    {
      title: "Community Posts",
      description:
        isMember || isAdmin || isDeveloper
          ? "Share updates and connect with the team"
          : "Read the latest updates from the team",
      icon: FileText,
      href: "/dashboard",
      color: "text-prismatic-purple",
      bgColor: "bg-prismatic-purple/10",
      show: true,
      action: isMember || isAdmin || isDeveloper ? "Create Post" : "View Posts",
    },
    {
      title: "Team Events",
      description:
        isMember || isAdmin || isDeveloper
          ? "Join or organize team activities"
          : "Discover upcoming team events",
      icon: Calendar,
      href: "/events",
      color: "text-prismatic-green",
      bgColor: "bg-prismatic-green/10",
      show: true,
      action:
        isMember || isAdmin || isDeveloper ? "Create Event" : "View Events",
    },
    {
      title: "Community Rules",
      description: "Guidelines to maintain a positive environment",
      icon: Shield,
      href: "/rules",
      color: "text-prismatic-cyan",
      bgColor: "bg-prismatic-cyan/10",
      show: true,
      action: "View Rules",
    },
    {
      title: "Team Directory",
      description: "Meet your fellow team members",
      icon: Users,
      href: "/users",
      color: "text-prismatic-pink",
      bgColor: "bg-prismatic-pink/10",
      show: true,
      action: "Browse Directory",
    },
    {
      title: "Admin Panel",
      description: "Manage users, content, and system settings",
      icon: Shield,
      href: "/admin",
      color: "text-prismatic-purple",
      bgColor: "bg-prismatic-purple/10",
      show: canManageUsers,
      action: "Open Panel",
    },
    {
      title: "Crew Chat",
      description: "Real-time team communication (Coming Soon)",
      icon: MessageCircle,
      href: "/crew-chat",
      color: "text-prismatic-cyan",
      bgColor: "bg-prismatic-cyan/10",
      show: true,
      action: "Preview",
    },
  ];

  const RoleIcon = getRoleIcon();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="glass rounded-2xl p-8 text-center relative overflow-hidden">
          {/* Background animation */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-10 left-10 animate-float">
              <Sparkles className="text-prismatic-cyan/20" size={24} />
            </div>
            <div className="absolute top-20 right-16 animate-float-delayed">
              <Waves className="text-prismatic-purple/20" size={20} />
            </div>
            <div className="absolute bottom-16 left-20 animate-float-delayed-2">
              <Sparkles className="text-prismatic-pink/20" size={16} />
            </div>
            <div className="absolute bottom-10 right-10 animate-float">
              <Waves className="text-prismatic-green/20" size={18} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-prismatic-cyan to-prismatic-purple rounded-full flex items-center justify-center shadow-prismatic-cyan animate-float">
                <span className="text-white font-bold text-xl">EK</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-prismatic">
                  El Krazy Editors
                </h1>
                <p className="text-prismatic-cyan text-lg">
                  Creative Collaboration Platform
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-3">
              <div className="flex items-center space-x-2 glass-light px-4 py-2 rounded-xl">
                <RoleIcon size={20} className={getRoleColor()} />
                <span className="text-white">Welcome back, </span>
                <span className="font-semibold text-white">
                  {user?.displayName || user?.email?.split("@")[0] || "User"}
                </span>
              </div>
              <Badge
                className={cn(
                  "border",
                  user?.role === "developer" &&
                    "bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30",
                  user?.role === "admin" &&
                    "bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30",
                  user?.role === "member" &&
                    "bg-prismatic-green/20 text-prismatic-green border-prismatic-green/30",
                  user?.role === "guest" &&
                    "bg-prismatic-pink/20 text-prismatic-pink border-prismatic-pink/30",
                )}
              >
                {(user?.role || "guest").charAt(0).toUpperCase() +
                  (user?.role || "guest").slice(1)}
              </Badge>
            </div>

            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              Your creative workspace for collaboration, content creation, and
              community building. Connect with your team and bring amazing ideas
              to life.
            </p>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Quick Actions</h2>
            <div className="text-sm text-white/60">
              Choose what you'd like to do today
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions
              .filter((action) => action.show)
              .map((action, index) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} to={action.href}>
                    <Card className="glass border border-white/10 p-6 hover:glass-medium hover:scale-105 transition-all duration-300 group cursor-pointer h-full">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div
                            className={cn(
                              "w-12 h-12 rounded-xl flex items-center justify-center",
                              action.bgColor,
                            )}
                          >
                            <Icon size={24} className={action.color} />
                          </div>
                          <ArrowRight
                            size={16}
                            className="text-white/40 group-hover:text-white/80 group-hover:translate-x-1 transition-all duration-300"
                          />
                        </div>

                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2">
                            {action.title}
                          </h3>
                          <p className="text-white/70 text-sm mb-4">
                            {action.description}
                          </p>
                        </div>

                        <Button
                          variant="ghost"
                          className={cn(
                            "w-full justify-start text-left border-0 hover:scale-105 transition-all duration-300",
                            "glass-light hover:glass-medium text-white",
                          )}
                        >
                          {action.action}
                        </Button>
                      </div>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </div>

        {/* Role-specific Welcome Message */}
        <div className="glass rounded-2xl p-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <RoleIcon size={24} className={getRoleColor()} />
              <h3 className="text-xl font-semibold text-white">
                Your Role:{" "}
                {(user?.role || "guest").charAt(0).toUpperCase() +
                  (user?.role || "guest").slice(1)}
              </h3>
            </div>

            <div className="text-white/80">
              {user?.role === "developer" && (
                <p>
                  You have full system access. You can manage everything, create
                  admin accounts, and have permanent developer status.
                </p>
              )}
              {user?.role === "admin" && (
                <p>
                  You can manage users, create and moderate content, organize
                  events, and maintain community guidelines.
                </p>
              )}
              {user?.role === "member" && (
                <p>
                  You can create posts, organize events, participate in
                  discussions, and contribute to the community.
                </p>
              )}
              {user?.role === "guest" && (
                <p>
                  You have view-only access to content. Contact an admin to
                  request elevated permissions.
                </p>
              )}
            </div>

            {user?.bio && (
              <div className="pt-2 border-t border-white/10">
                <p className="text-sm text-white/70 italic">"{user.bio}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats Summary */}
        <div className="glass rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">
            Platform Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center glass-light rounded-xl p-4">
              <Users className="text-prismatic-cyan mx-auto mb-2" size={24} />
              <div className="text-sm text-white/70">Team Members</div>
              <div className="text-lg font-semibold text-white">Active</div>
            </div>
            <div className="text-center glass-light rounded-xl p-4">
              <FileText
                className="text-prismatic-purple mx-auto mb-2"
                size={24}
              />
              <div className="text-sm text-white/70">Content Posts</div>
              <div className="text-lg font-semibold text-white">Live</div>
            </div>
            <div className="text-center glass-light rounded-xl p-4">
              <Calendar
                className="text-prismatic-green mx-auto mb-2"
                size={24}
              />
              <div className="text-sm text-white/70">Events</div>
              <div className="text-lg font-semibold text-white">Upcoming</div>
            </div>
            <div className="text-center glass-light rounded-xl p-4">
              <MessageCircle
                className="text-prismatic-pink mx-auto mb-2"
                size={24}
              />
              <div className="text-sm text-white/70">Real-time Chat</div>
              <div className="text-lg font-semibold text-white">Soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
