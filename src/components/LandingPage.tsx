import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Github, Zap, BarChart3, Lock, Sparkles, Star, Code, Cpu, Rocket } from 'lucide-react';

interface LandingPageProps {
  onGitHubAuth: (username: string) => void;
}

const MolecularParticles: React.FC = () => {
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    y: number;
    layer: number;
    delay: number;
  }>>([]);

  useEffect(() => {
    // Generate hundreds of particles for molecular stack formation
    const newParticles = [];
    for (let i = 0; i < 200; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100, // Random starting position
        y: Math.random() * 100,
        layer: (i % 4) + 1, // 4 different stack layers
        delay: Math.random() * 20, // Staggered animation delays
      });
    }
    setParticles(newParticles);
  }, []);

  return (
    <div className="molecular-particles">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`particle-molecule stack-layer-${particle.layer}`}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}
      
      {/* Connection lines that appear between particles */}
      {[...Array(50)].map((_, i) => (
        <div
          key={`connection-${i}`}
          className="particle-connection"
          style={{
            left: `${Math.random() * 80 + 10}%`,
            top: `${Math.random() * 80 + 10}%`,
            width: `${Math.random() * 100 + 50}px`,
            transform: `rotate(${Math.random() * 360}deg)`,
            animationDelay: `${Math.random() * 8}s`,
          }}
        />
      ))}
    </div>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onGitHubAuth }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGitHubOAuth = async () => {
    setIsLoading(true);
    
    // Simulate OAuth flow
    setTimeout(() => {
      onGitHubAuth('octocat');
      setIsLoading(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden cyber-grid">
      {/* RESTORED: Beautiful animated background */}
      <div className="animated-bg" />
      
      {/* NEW: Molecular Stack Particles */}
      <MolecularParticles />

      {/* Main content - NO mouse tracking, elements stay still */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo section */}
          <div className="mb-16">
            <div className="flex items-center justify-center mb-8">
              <div className="w-24 h-24 rounded-3xl glass-ultra glow-intense flex items-center justify-center mr-6">
                <Zap className="w-12 h-12 text-blue-400" />
              </div>
              
              <h1 className="text-8xl font-black holographic">
                STACKS
              </h1>
            </div>
            
            <div>
              <p className="text-3xl text-white font-bold mb-4">
                GitHub Profile Intelligence
              </p>
              <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium">
                Unleash the power of AI to analyze, visualize, and optimize your development journey
              </p>
            </div>
          </div>

          {/* Feature showcase - STABLE, no floating */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              { icon: BarChart3, title: "Deep Analytics", desc: "AI-powered repository insights", color: "from-blue-400 to-cyan-400" },
              { icon: Sparkles, title: "Smart Insights", desc: "Predictive code analysis", color: "from-purple-400 to-pink-400" },
              { icon: Lock, title: "Private Access", desc: "Secure token integration", color: "from-pink-400 to-red-400" },
              { icon: Rocket, title: "Performance", desc: "Lightning-fast processing", color: "from-green-400 to-blue-400" }
            ].map((feature, index) => (
              <div
                key={index}
                className="prismatic rounded-3xl p-8 magnetic"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 mx-auto glow-neon`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300 text-sm font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* CTA section - STABLE, no movement away from cursor */}
          <div className="relative max-w-lg mx-auto">
            <div className="glass-ultra rounded-3xl p-10 glow-intense">
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Ready to transcend your code?
                  </h3>
                  <p className="text-gray-300 font-medium">
                    Connect with GitHub and unlock the matrix of your development potential
                  </p>
                </div>
                
                <button
                  onClick={handleGitHubOAuth}
                  disabled={isLoading}
                  className="w-full py-6 px-8 rounded-2xl font-bold text-white bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border border-gray-600 hover:border-gray-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 group morph-button relative overflow-hidden"
                >
                  {isLoading ? (
                    <>
                      <div className="liquid-loader" />
                      <span className="text-xl font-bold">Connecting...</span>
                    </>
                  ) : (
                    <>
                      <Github className="w-7 h-7" />
                      <span className="text-xl font-bold">Sign in with GitHub</span>
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                    </>
                  )}
                </button>
                
                <div className="text-center space-y-3">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                    <Lock className="w-4 h-4 text-green-400" />
                    <span className="font-medium">Military-grade OAuth encryption</span>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                    <span className="font-medium">• Zero data retention</span>
                    <span className="font-medium">• Open source</span>
                    <span className="font-medium">• Privacy first</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats - STABLE */}
          <div className="mt-16 flex justify-center gap-8">
            {[
              { icon: Star, value: "50K+", label: "Developers" },
              { icon: Code, value: "1M+", label: "Repos Analyzed" },
              { icon: Cpu, value: "99.9%", label: "Uptime" }
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center glass rounded-2xl p-4 magnetic"
              >
                <stat.icon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-gray-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;