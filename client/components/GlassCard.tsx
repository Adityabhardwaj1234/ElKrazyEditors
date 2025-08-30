import React, { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "aqua" | "emergency" | "neon";
  hover?: boolean;
  float?: boolean;
  delay?: number;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  variant = "default",
  hover = true,
  float = false,
  delay = 0,
  onClick,
}) => {
  const variants = {
    default: "glass",
    aqua: "glass-aqua",
    emergency: "glass-emergency",
    neon: "glass border-neon-cyan/30 shadow-neon-blue",
  };

  const floatClass = float
    ? delay === 1
      ? "float-delayed"
      : delay === 2
        ? "float-delayed-2"
        : "float"
    : "";

  return (
    <motion.div
      className={cn(
        "p-6",
        variants[variant],
        floatClass,
        hover && "cursor-pointer",
        className,
      )}
      whileHover={
        hover
          ? {
              scale: 1.02,
              y: -5,
              transition: { duration: 0.2 },
            }
          : {}
      }
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
    >
      {children}
    </motion.div>
  );
};

export interface GlassButtonProps {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "danger" | "success";
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  className,
  variant = "primary",
  size = "md",
  onClick,
  disabled = false,
  type = "button",
}) => {
  const variants = {
    primary:
      "glass-aqua border-neon-cyan/50 hover:border-neon-cyan text-white hover:text-neon-cyan hover:shadow-neon-cyan",
    secondary:
      "glass border-white/20 hover:border-white/40 text-white/80 hover:text-white",
    danger:
      "glass-emergency border-red-500/50 hover:border-red-400 text-white hover:text-red-300 hover:shadow-emergency-pulse",
    success:
      "glass border-green-500/50 hover:border-green-400 text-white hover:text-green-300 hover:shadow-neon-green",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  return (
    <motion.button
      type={type}
      className={cn(
        "rounded-2xl font-medium transition-all duration-300 relative overflow-hidden ripple",
        variants[variant],
        sizes[size],
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.05 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
    >
      {children}
    </motion.button>
  );
};

export interface EmergencyCardProps {
  title: string;
  description: string;
  location?: string;
  peopleCount?: number;
  timestamp: string;
  resolved?: boolean;
  onResolve?: () => void;
  onEdit?: () => void;
  canEdit?: boolean;
}

export const EmergencyCard: React.FC<EmergencyCardProps> = ({
  title,
  description,
  location,
  peopleCount,
  timestamp,
  resolved = false,
  onResolve,
  onEdit,
  canEdit = false,
}) => {
  return (
    <GlassCard
      variant={resolved ? "aqua" : "emergency"}
      className={cn(
        "border-2",
        resolved ? "border-green-500/30" : "border-red-500/50",
        !resolved && "animate-pulse-glow",
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3
              className={cn(
                "text-lg font-bold",
                resolved ? "text-green-300" : "text-red-300 text-neon",
              )}
            >
              {title}
            </h3>
            <p className="text-white/80 mt-1">{description}</p>
          </div>
          <div
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium",
              resolved
                ? "bg-green-500/20 text-green-300 border border-green-500/30"
                : "bg-red-500/20 text-red-300 border border-red-500/30",
            )}
          >
            {resolved ? "Resolved" : "Active"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          {location && (
            <div>
              <span className="text-white/60">Location:</span>
              <span className="ml-2 text-white">{location}</span>
            </div>
          )}
          {peopleCount && (
            <div>
              <span className="text-white/60">People:</span>
              <span className="ml-2 text-white">{peopleCount}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <span className="text-xs text-white/60">{timestamp}</span>
          <div className="flex space-x-2">
            {canEdit && onEdit && (
              <GlassButton size="sm" variant="secondary" onClick={onEdit}>
                Edit
              </GlassButton>
            )}
            {!resolved && onResolve && (
              <GlassButton size="sm" variant="success" onClick={onResolve}>
                Resolve
              </GlassButton>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
