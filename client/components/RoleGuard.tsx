import React from "react";
import { useAuth } from "@/contexts/AuthContext";

interface RoleGuardProps {
  allowedRoles: ("developer" | "admin" | "member" | "guest")[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAuth?: boolean;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  allowedRoles,
  children,
  fallback,
  requireAuth = true,
}) => {
  const { user, loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="animate-pulse">
            <div className="w-8 h-8 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
            <p className="text-prismatic-cyan">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Require authentication but user is not logged in
  if (requireAuth && !user) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="glass-emergency rounded-2xl p-8 text-center">
            <h3 className="text-xl font-semibold mb-2">Access Restricted</h3>
            <p className="text-muted-foreground">
              Please log in to view this content.
            </p>
          </div>
        </div>
      )
    );
  }

  // Check if user's role is in allowed roles
  const userRole = user?.role || "guest";
  if (!allowedRoles.includes(userRole)) {
    // If fallback is provided, use it
    if (fallback) {
      return fallback;
    }

    // For content that's restricted, just return null instead of access denied
    // This prevents showing "access denied" everywhere
    return null;
  }

  return <>{children}</>;
};

// Convenience components for common role checks
export const DeveloperOnly: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback }) => (
  <RoleGuard allowedRoles={["developer"]} fallback={fallback}>
    {children}
  </RoleGuard>
);

export const AdminOnly: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback }) => (
  <RoleGuard allowedRoles={["developer", "admin"]} fallback={fallback}>
    {children}
  </RoleGuard>
);

export const MemberPlus: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback }) => (
  <RoleGuard
    allowedRoles={["developer", "admin", "member"]}
    fallback={fallback}
  >
    {children}
  </RoleGuard>
);

export const AuthenticatedOnly: React.FC<{
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ children, fallback }) => (
  <RoleGuard
    allowedRoles={["developer", "admin", "member", "guest"]}
    fallback={fallback}
  >
    {children}
  </RoleGuard>
);
