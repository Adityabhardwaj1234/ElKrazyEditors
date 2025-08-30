import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Users,
  FileText,
  Calendar,
  MessageCircle,
  Settings,
  Home,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export const Navbar: React.FC = () => {
  const { user, signOutUser, isDeveloper, isAdmin, canManageUsers } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    {
      path: "/",
      label: "Home",
      icon: Home,
      show: true,
    },
    {
      path: "/rules",
      label: "Rules",
      icon: FileText,
      show: true,
    },
    {
      path: "/dashboard",
      label: "Posts",
      icon: FileText,
      show: true,
    },
    {
      path: "/events",
      label: "Events",
      icon: Calendar,
      show: true,
    },
    {
      path: "/crew-chat",
      label: "Crew Chat",
      icon: MessageCircle,
      show: true,
    },
    {
      path: "/users",
      label: "Directory",
      icon: Users,
      show: true,
    },
    {
      path: "/admin",
      label: "Admin Panel",
      icon: Settings,
      show: canManageUsers,
    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-xl">
      <div className="glass border-b border-white/10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo/Brand */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-prismatic-cyan to-prismatic-purple rounded-lg flex items-center justify-center shadow-prismatic-cyan group-hover:scale-110 transition-transform duration-300">
                <span className="text-white font-bold text-sm">EK</span>
              </div>
              <span className="text-prismatic font-semibold text-lg hidden sm:block">
                El Krazy Editors
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems
                .filter((item) => item.show)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        "flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105",
                        isActive(item.path)
                          ? "glass-aqua text-prismatic-cyan shadow-prismatic-cyan"
                          : "glass-light hover:glass-medium text-white/80 hover:text-white",
                      )}
                    >
                      <Icon size={16} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  );
                })}
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center space-x-3">
              {/* User Profile */}
              <div className="hidden sm:flex items-center space-x-2 glass-light px-3 py-2 rounded-xl">
                <div className="w-8 h-8 bg-gradient-to-br from-prismatic-purple to-prismatic-pink rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">
                    {(user?.displayName || user?.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>
                <div className="text-xs">
                  <div className="text-white/90 font-medium">
                    {user?.displayName || user?.email?.split("@")[0] || "User"}
                  </div>
                  <div
                    className={cn(
                      "text-xs font-medium capitalize",
                      user?.role === "developer" && "text-prismatic-cyan",
                      user?.role === "admin" && "text-prismatic-purple",
                      user?.role === "member" && "text-prismatic-green",
                      user?.role === "guest" && "text-prismatic-pink",
                    )}
                  >
                    {user?.role || "Guest"}
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="glass-emergency hover:glass-emergency text-white hover:text-white border-0 hover:scale-105 transition-all duration-300"
              >
                <LogOut size={16} />
                <span className="ml-2 hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden glass border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            {navItems
              .filter((item) => item.show)
              .slice(0, 5)
              .map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex flex-col items-center space-y-1 px-2 py-2 rounded-lg transition-all duration-300",
                      isActive(item.path)
                        ? "text-prismatic-cyan"
                        : "text-white/60 hover:text-white",
                    )}
                  >
                    <Icon size={18} />
                    <span className="text-xs font-medium">{item.label}</span>
                  </Link>
                );
              })}
          </div>
        </div>
      </div>
    </nav>
  );
};
