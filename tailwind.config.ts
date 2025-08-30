import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      colors: {
        // iOS 26 Prismatic Water-Glass color palette
        prismatic: {
          purple: "#8B45FF",
          cyan: "#00FFFF",
          pink: "#FF1493",
          green: "#00FF7F",
          blue: "#4F46E5",
          violet: "#7C3AED",
          teal: "#14B8A6",
          emerald: "#10B981",
        },
        // Enhanced glassmorphism colors for iOS 26
        glass: {
          light: "rgba(255, 255, 255, 0.06)",
          medium: "rgba(255, 255, 255, 0.1)",
          heavy: "rgba(255, 255, 255, 0.15)",
          dark: "rgba(0, 0, 0, 0.06)",
          aqua: "rgba(0, 255, 255, 0.08)",
          "aqua-heavy": "rgba(0, 255, 255, 0.12)",
          purple: "rgba(139, 69, 255, 0.08)",
          "purple-heavy": "rgba(139, 69, 255, 0.12)",
          emergency: "rgba(255, 20, 147, 0.12)",
          "emergency-heavy": "rgba(255, 20, 147, 0.18)",
          neon: "rgba(139, 69, 255, 0.08)",
          "neon-heavy": "rgba(139, 69, 255, 0.15)",
        },
        // Original shadcn colors (keeping for compatibility)
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "4xl": "2rem",
      },
      backdropBlur: {
        xl: "30px",
        "2xl": "40px",
        "3xl": "50px",
      },
      backdropSaturate: {
        "180": "1.8",
        "200": "2.0",
        "220": "2.2",
        "250": "2.5",
        "280": "2.8",
        "300": "3.0",
      },
      backdropBrightness: {
        "110": "1.1",
        "120": "1.2",
        "130": "1.3",
        "140": "1.4",
        "150": "1.5",
      },
      boxShadow: {
        glass:
          "0 8px 32px 0 rgba(139, 69, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        "glass-heavy":
          "0 20px 60px 0 rgba(139, 69, 255, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
        "prismatic-purple":
          "0 0 30px rgba(139, 69, 255, 0.5), 0 0 60px rgba(139, 69, 255, 0.3)",
        "prismatic-cyan":
          "0 0 30px rgba(0, 255, 255, 0.5), 0 0 60px rgba(0, 255, 255, 0.3)",
        "prismatic-pink":
          "0 0 30px rgba(255, 20, 147, 0.5), 0 0 60px rgba(255, 20, 147, 0.3)",
        "prismatic-green":
          "0 0 30px rgba(0, 255, 127, 0.5), 0 0 60px rgba(0, 255, 127, 0.3)",
        "admin-aura":
          "0 0 40px rgba(139, 69, 255, 0.6), 0 0 80px rgba(0, 255, 255, 0.4)",
        "emergency-pulse":
          "0 0 40px rgba(255, 20, 147, 0.8), 0 8px 32px rgba(255, 20, 147, 0.4)",
        "water-ripple":
          "0 8px 32px rgba(0, 255, 255, 0.3), 0 4px 16px rgba(139, 69, 255, 0.2)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "prismatic-float": {
          "0%, 100%": {
            transform: "translateY(0px) rotate(0deg)",
            filter: "hue-rotate(0deg)",
          },
          "25%": {
            transform: "translateY(-15px) rotate(0.5deg)",
            filter: "hue-rotate(90deg)",
          },
          "50%": {
            transform: "translateY(-8px) rotate(-0.3deg)",
            filter: "hue-rotate(180deg)",
          },
          "75%": {
            transform: "translateY(-12px) rotate(0.2deg)",
            filter: "hue-rotate(270deg)",
          },
        },
        "prismatic-pulse": {
          "0%, 100%": {
            opacity: "0.7",
            transform: "scale(1) rotate(0deg)",
            filter: "hue-rotate(0deg)",
          },
          "25%": {
            opacity: "0.9",
            transform: "scale(1.02) rotate(1deg)",
            filter: "hue-rotate(90deg)",
          },
          "50%": {
            opacity: "1",
            transform: "scale(1.01) rotate(-0.5deg)",
            filter: "hue-rotate(180deg)",
          },
          "75%": {
            opacity: "0.8",
            transform: "scale(1.03) rotate(0.5deg)",
            filter: "hue-rotate(270deg)",
          },
        },
        "prismatic-ripple": {
          "0%": {
            transform: "scale(0)",
            opacity: "1",
          },
          "100%": {
            transform: "scale(4)",
            opacity: "0",
          },
        },
        "prismatic-emergency-pulse": {
          "0%, 100%": {
            boxShadow:
              "0 12px 40px 0 rgba(255, 20, 147, 0.3), 0 0 30px rgba(255, 0, 0, 0.4)",
          },
          "50%": {
            boxShadow:
              "0 20px 60px 0 rgba(255, 20, 147, 0.6), 0 0 60px rgba(255, 0, 0, 0.8)",
            transform: "scale(1.02)",
          },
        },
        "prismatic-text-glow": {
          "0%, 100%": {
            backgroundPosition: "0% 50%",
            textShadow: "0 0 20px rgba(139, 69, 255, 0.5)",
          },
          "50%": {
            backgroundPosition: "100% 50%",
            textShadow: "0 0 30px rgba(0, 255, 255, 0.7)",
          },
        },
        "prismatic-admin-glow": {
          "0%, 100%": {
            boxShadow:
              "0 0 30px rgba(139, 69, 255, 0.4), 0 0 60px rgba(0, 255, 255, 0.2)",
          },
          "50%": {
            boxShadow:
              "0 0 50px rgba(139, 69, 255, 0.7), 0 0 100px rgba(0, 255, 255, 0.4)",
          },
        },
        "prismatic-flow": {
          "0%": {
            transform: "translateX(-75%) translateY(-3px) rotate(0.5deg)",
          },
          "50%": {
            transform: "translateX(-25%) translateY(3px) rotate(-0.5deg)",
          },
          "100%": {
            transform: "translateX(0%) translateY(-2px) rotate(0.3deg)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "prismatic-float": "prismatic-float 8s ease-in-out infinite",
        "prismatic-pulse": "prismatic-pulse 15s ease-in-out infinite",
        "prismatic-ripple": "prismatic-ripple 1s cubic-bezier(0.4, 0, 0.2, 1)",
        "prismatic-emergency-pulse":
          "prismatic-emergency-pulse 1.5s ease-in-out infinite",
        "prismatic-text-glow": "prismatic-text-glow 3s ease-in-out infinite",
        "prismatic-admin-glow": "prismatic-admin-glow 4s ease-in-out infinite",
        "prismatic-flow": "prismatic-flow 12s linear infinite",
        float: "prismatic-float 8s ease-in-out infinite",
        "float-delayed": "prismatic-float 8s ease-in-out infinite 1.5s",
        "float-delayed-2": "prismatic-float 8s ease-in-out infinite 3s",
        "admin-glow": "prismatic-admin-glow 4s ease-in-out infinite",
        "text-glow": "prismatic-text-glow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
