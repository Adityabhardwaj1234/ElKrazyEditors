import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Plus,
  MapPin,
  Users as UsersIcon,
  Crown,
} from "lucide-react";
import { GlassCard, GlassButton, EmergencyCard } from "@/components/GlassCard";
import { useAuth } from "@/contexts/AuthContext";

const Emergencies: React.FC = () => {
  const { isAdmin } = useAuth();

  const sampleEmergencies = [
    {
      id: 1,
      title: "Fight in the Galley",
      description:
        "Heated dispute between crew members over food rations. Immediate mediation required.",
      location: "Main Galley - Deck 2",
      peopleCount: 3,
      timestamp: "2 hours ago",
      resolved: false,
    },
    {
      id: 2,
      title: "Equipment Malfunction",
      description:
        "Navigation equipment showing erratic readings. Backup systems activated.",
      location: "Bridge - Navigation Room",
      peopleCount: 2,
      timestamp: "5 hours ago",
      resolved: true,
    },
    {
      id: 3,
      title: "Medical Emergency",
      description:
        "Crew member injured during deck maintenance. First aid administered, monitoring condition.",
      location: "Port Side - Deck 3",
      peopleCount: 1,
      timestamp: "1 day ago",
      resolved: true,
    },
  ];

  const activeEmergencies = sampleEmergencies.filter((e) => !e.resolved);
  const resolvedEmergencies = sampleEmergencies.filter((e) => e.resolved);

  return (
    <div className="min-h-screen pt-8 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-6">
            <AlertTriangle className="h-12 w-12 text-red-400 mr-4 animate-pulse" />
            <h1 className="text-4xl md:text-6xl font-bold text-white">
              Emergency <span className="text-red-400">Alerts</span>
            </h1>
          </div>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Immediate response system for crew safety and ship security
          </p>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
        >
          <GlassCard variant="emergency" className="text-center">
            <AlertTriangle className="h-8 w-8 text-red-400 mx-auto mb-3 animate-pulse" />
            <div className="text-3xl font-bold text-white mb-2">
              {activeEmergencies.length}
            </div>
            <div className="text-red-300">Active Emergencies</div>
          </GlassCard>
          <GlassCard variant="aqua" className="text-center">
            <div className="text-3xl font-bold text-white mb-2">
              {resolvedEmergencies.length}
            </div>
            <div className="text-green-300">Resolved Today</div>
            <GlassButton variant="primary" size="md" className="mt-4">
              <Plus className="h-4 w-4 mr-2" />
              Report Emergency
            </GlassButton>
          </GlassCard>
        </motion.div>

        {/* Active Emergencies */}
        {activeEmergencies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-red-400 mb-6 flex items-center">
              <AlertTriangle className="h-6 w-6 mr-3 animate-pulse" />
              Active Emergencies
            </h2>
            <div className="space-y-6">
              {activeEmergencies.map((emergency, index) => (
                <motion.div
                  key={emergency.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index, duration: 0.4 }}
                >
                  <EmergencyCard
                    title={emergency.title}
                    description={emergency.description}
                    location={emergency.location}
                    peopleCount={emergency.peopleCount}
                    timestamp={emergency.timestamp}
                    resolved={emergency.resolved}
                    canEdit={isAdmin}
                    onEdit={() => console.log("Edit emergency", emergency.id)}
                    onResolve={() =>
                      console.log("Resolve emergency", emergency.id)
                    }
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Resolved Emergencies */}
        {resolvedEmergencies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-green-400 mb-6">
              Recent Resolutions
            </h2>
            <div className="space-y-6">
              {resolvedEmergencies.map((emergency, index) => (
                <motion.div
                  key={emergency.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index, duration: 0.4 }}
                >
                  <EmergencyCard
                    title={emergency.title}
                    description={emergency.description}
                    location={emergency.location}
                    peopleCount={emergency.peopleCount}
                    timestamp={emergency.timestamp}
                    resolved={emergency.resolved}
                    canEdit={isAdmin}
                    onEdit={() => console.log("Edit emergency", emergency.id)}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Admin Panel */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-12"
          >
            <GlassCard variant="aqua" className="animate-captain-glow">
              <div className="flex items-center mb-4">
                <Crown className="h-8 w-8 text-neon-purple mr-3 animate-pulse" />
                <h2 className="text-xl font-bold text-white">
                  Supreme Captain's Emergency Command
                </h2>
              </div>
              <p className="text-white/80 mb-6">
                As Supreme Captain, you have absolute authority over all
                emergency responses and crew safety protocols
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <GlassButton variant="primary" size="md">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Alert
                </GlassButton>
                <GlassButton variant="secondary" size="md">
                  <MapPin className="h-4 w-4 mr-2" />
                  Location Monitor
                </GlassButton>
                <GlassButton variant="success" size="md">
                  <UsersIcon className="h-4 w-4 mr-2" />
                  Crew Status
                </GlassButton>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* No Active Emergencies */}
        {activeEmergencies.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-center"
          >
            <GlassCard variant="aqua">
              <div className="py-12">
                <div className="h-24 w-24 mx-auto mb-6 rounded-full glass-aqua flex items-center justify-center">
                  <AlertTriangle className="h-12 w-12 text-green-400" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-4">
                  All Clear! ⚓
                </h2>
                <p className="text-white/80 text-lg">
                  No active emergencies detected. The crew is safe and the ship
                  is secure.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Emergencies;
