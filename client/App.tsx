import "./global.css";
import React, { useEffect } from "react";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import Homepage from "./pages/Homepage";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import Rules from "./pages/Rules";
import Dashboard from "./pages/Dashboard";
import CrewChat from "./pages/CrewChat";
import Users from "./pages/Users";
import Events from "./pages/Events";
import AdminPanel from "./pages/AdminPanel";

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Only redirect if we're done loading and there's no user
    if (!loading && !user) {
      navigate("/login", { replace: true });
    }
  }, [user?.uid, loading, navigate]); // Use user.uid instead of full user object

  // Show loading state while determining auth status
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="animate-pulse">
            <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
            <p className="text-prismatic-cyan">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Don't render content if no user (navigation will happen via useEffect)
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="animate-pulse">
            <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
            <p className="text-prismatic-cyan">Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render content for authenticated users
  return <>{children}</>;
};

// Layout Component with Navbar
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {user && <Navbar />}
      <main className={user ? "pt-20" : ""}>{children}</main>
    </div>
  );
};

// Main App Component
const AppContent: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Homepage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rules"
          element={
            <ProtectedRoute>
              <Rules />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/crew-chat"
          element={
            <ProtectedRoute>
              <CrewChat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <Events />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
