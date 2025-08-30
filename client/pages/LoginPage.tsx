import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Eye, EyeOff, Edit3, Sparkles, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitDisabled, setSubmitDisabled] = useState(false);
  const { user, loading: authLoading, signIn } = useAuth();
  const navigate = useNavigate();

  // Handle redirect if already logged in
  useEffect(() => {
    if (user?.uid && !authLoading) {
      navigate("/", { replace: true });
    }
  }, [user?.uid, authLoading, navigate]);

  // Don't render login form if user is already authenticated
  if (user?.uid && !authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass rounded-2xl p-8 text-center">
          <div className="animate-pulse">
            <div className="w-12 h-12 bg-prismatic-cyan/30 rounded-full mx-auto mb-4 animate-float"></div>
            <p className="text-prismatic-cyan">Redirecting...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || submitDisabled) return;

    setLoading(true);
    setError("");
    setSubmitDisabled(true);

    try {
      await signIn(email, password);
      // Navigation will be handled by useEffect when user state updates
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
      // Re-enable submit after delay to prevent spam
      setTimeout(() => setSubmitDisabled(false), 1500);
    }
  };

  const quickLogin = (testEmail: string, testPassword: string) => {
    setEmail(testEmail);
    setPassword(testPassword);
  };

  const testAccounts = [
    {
      email: "dev@elkrazy.com",
      password: "developer123",
      role: "developer",
      name: "Developer",
      color:
        "bg-prismatic-cyan/20 text-prismatic-cyan border-prismatic-cyan/30",
    },
    {
      email: "admin@elkrazy.com",
      password: "admin123",
      role: "admin",
      name: "Admin",
      color:
        "bg-prismatic-purple/20 text-prismatic-purple border-prismatic-purple/30",
    },
    {
      email: "member@elkrazy.com",
      password: "member123",
      role: "member",
      name: "Member",
      color:
        "bg-prismatic-green/20 text-prismatic-green border-prismatic-green/30",
    },
    {
      email: "guest@elkrazy.com",
      password: "guest123",
      role: "guest",
      name: "Guest",
      color:
        "bg-prismatic-pink/20 text-prismatic-pink border-prismatic-pink/30",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Enhanced Prismatic Background Effects */}
      <div className="fixed inset-0 z-0">
        {/* Floating prismatic particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-full"
            style={{
              left: `${15 + i * 12}%`,
              top: `${25 + (i % 4) * 15}%`,
              background: `linear-gradient(45deg, 
                hsl(${60 * i}, 70%, 60%), 
                hsl(${60 * i + 120}, 70%, 60%)
              )`,
            }}
            animate={{
              y: [-25, 25, -25],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 5 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3,
            }}
          />
        ))}

        {/* Floating prismatic shapes */}
        <motion.div
          className="absolute top-1/6 left-1/5"
          animate={{
            y: [-20, 20, -20],
            rotate: [0, 15, -15, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <Sparkles className="h-16 w-16 text-purple-400/20" />
        </motion.div>

        <motion.div
          className="absolute bottom-1/4 right-1/5"
          animate={{
            y: [25, -25, 25],
            rotate: [0, -20, 20, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
        >
          <Edit3 className="h-20 w-20 text-cyan-400/20" />
        </motion.div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="relative"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-prismatic-cyan to-prismatic-purple rounded-full flex items-center justify-center shadow-prismatic-cyan">
                <span className="text-white font-bold text-2xl">EK</span>
              </div>
              <div className="absolute inset-0 h-20 w-20 bg-purple-400/30 rounded-full blur-xl animate-pulse" />
            </motion.div>
          </div>
          <h1 className="text-5xl font-bold mb-4">
            <span className="text-prismatic">El Krazy Editors</span>
          </h1>
          <p className="text-white/80 text-lg">
            Creative Collaboration Platform
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <Card className="glass border border-white/10 p-8 relative overflow-hidden">
            {/* Animated prismatic border glow */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500 via-cyan-500 to-pink-500 opacity-20 blur-sm animate-pulse" />

            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center mb-3">
                  <Edit3 className="h-8 w-8 text-cyan-400 mr-3" />
                  <Zap className="h-6 w-6 text-purple-400 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome Back
                </h2>
                <p className="text-white/70">Access your creative workspace</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="glass border-white/20 text-white placeholder:text-white/50"
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="glass border-white/20 text-white placeholder:text-white/50 pr-12"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 glass-emergency rounded-2xl"
                  >
                    <p className="text-red-300 text-sm">{error}</p>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  className="w-full glass-aqua hover:glass-aqua border-0 text-white hover:scale-105 transition-all duration-300 relative overflow-hidden"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Signing In...
                    </div>
                  ) : (
                    <>
                      <span className="relative z-10">Sign In</span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 opacity-0 hover:opacity-20"
                        whileHover={{ opacity: 0.2 }}
                        transition={{ duration: 0.3 }}
                      />
                    </>
                  )}
                </Button>
              </form>

              {/* Test Accounts */}
              <div className="mt-6 p-4 glass rounded-2xl">
                <div className="text-center mb-4">
                  <div className="flex items-center justify-center mb-2">
                    <Users className="h-5 w-5 text-prismatic-cyan mr-2" />
                    <h3 className="text-sm font-medium text-white/80">
                      Demo Accounts
                    </h3>
                  </div>
                  <p className="text-xs text-white/60 mb-4">
                    Click any account to auto-fill login credentials
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {testAccounts.map((account) => (
                    <button
                      key={account.email}
                      onClick={() =>
                        quickLogin(account.email, account.password)
                      }
                      className="glass-light hover:glass-medium p-3 rounded-xl transition-all duration-300 hover:scale-105 text-left"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-sm font-medium">
                          {account.name}
                        </span>
                        <Badge className={`border text-xs ${account.color}`}>
                          {account.role}
                        </Badge>
                      </div>
                      <p className="text-white/60 text-xs truncate">
                        {account.email}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 p-3 glass-neon rounded-2xl">
                <div className="flex items-center justify-center">
                  <Zap className="h-5 w-5 text-purple-400 mr-2 animate-pulse" />
                  <span className="text-white/90 text-sm font-medium">
                    Firebase Authentication
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
