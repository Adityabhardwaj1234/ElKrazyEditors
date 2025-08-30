import React from "react";
import { MessageCircle, Waves, Sparkles } from "lucide-react";

const CrewChat: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="glass rounded-2xl p-12 text-center max-w-2xl">
          {/* Animated Water Ripple Effect */}
          <div className="relative mb-8">
            <div className="w-24 h-24 mx-auto relative">
              {/* Main icon */}
              <div className="w-full h-full bg-gradient-to-br from-prismatic-cyan to-prismatic-purple rounded-full flex items-center justify-center shadow-prismatic-cyan relative z-10 animate-float">
                <MessageCircle size={48} className="text-white" />
              </div>

              {/* Ripple rings */}
              <div className="absolute inset-0 rounded-full border-2 border-prismatic-cyan/30 animate-ping"></div>
              <div
                className="absolute inset-0 rounded-full border-2 border-prismatic-purple/20 animate-ping"
                style={{ animationDelay: "0.5s" }}
              ></div>
              <div
                className="absolute inset-0 rounded-full border-2 border-prismatic-pink/10 animate-ping"
                style={{ animationDelay: "1s" }}
              ></div>

              {/* Floating sparkles */}
              <div className="absolute -top-4 -right-4 animate-float-delayed">
                <Sparkles size={16} className="text-prismatic-cyan" />
              </div>
              <div className="absolute -bottom-4 -left-4 animate-float-delayed-2">
                <Sparkles size={12} className="text-prismatic-purple" />
              </div>
              <div className="absolute top-0 -left-6 animate-float">
                <Sparkles size={14} className="text-prismatic-pink" />
              </div>
            </div>
          </div>

          {/* Coming Soon Text */}
          <div className="space-y-6">
            <h1 className="text-4xl font-bold text-prismatic mb-4">
              Crew Chat
            </h1>

            <div className="relative">
              <h2 className="text-2xl font-semibold text-white mb-4 animate-pulse">
                Coming Soon
              </h2>

              {/* Water wave animation behind text */}
              <div className="absolute inset-0 -z-10">
                <div className="w-full h-2 bg-gradient-to-r from-transparent via-prismatic-cyan/20 to-transparent rounded-full animate-prismatic-flow"></div>
              </div>
            </div>

            <p className="text-lg text-white/80 leading-relaxed">
              Real-time team communication is on its way! Soon you'll be able to
              connect, collaborate, and share ideas instantly with your fellow
              editors.
            </p>

            {/* Feature previews */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="glass-light rounded-xl p-4 animate-float">
                <div className="w-8 h-8 bg-prismatic-cyan/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <MessageCircle size={16} className="text-prismatic-cyan" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">
                  Instant Messaging
                </h3>
                <p className="text-white/60 text-xs">
                  Real-time chat with your team
                </p>
              </div>

              <div className="glass-light rounded-xl p-4 animate-float-delayed">
                <div className="w-8 h-8 bg-prismatic-purple/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Waves size={16} className="text-prismatic-purple" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">
                  Channels
                </h3>
                <p className="text-white/60 text-xs">
                  Organized topic discussions
                </p>
              </div>

              <div className="glass-light rounded-xl p-4 animate-float-delayed-2">
                <div className="w-8 h-8 bg-prismatic-pink/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Sparkles size={16} className="text-prismatic-pink" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">
                  Rich Media
                </h3>
                <p className="text-white/60 text-xs">
                  Share files, images, and more
                </p>
              </div>
            </div>

            {/* Status indicator */}
            <div className="flex items-center justify-center space-x-2 mt-8 text-prismatic-cyan">
              <div className="w-2 h-2 bg-prismatic-cyan rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">In Development</span>
              <div
                className="w-2 h-2 bg-prismatic-cyan rounded-full animate-pulse"
                style={{ animationDelay: "0.5s" }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CrewChat;
