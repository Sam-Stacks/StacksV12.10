import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Github, Zap, BarChart3, Lock, Sparkles, Star, Code, Cpu, Rocket, Key, User } from 'lucide-react';

interface LandingPageProps {
  onGitHubAuth: (username: string, token?: string) => void;
}

const MolecularParticles: React.FC = () => {
  const [particles, setParticles] = useState<Array<{
    id: number;
    x: number;
    y: number;
    layer: number;
    delay: number;
  }>>([]);

  const [connections, setConnections] = useState<Array<{
    id: number;
    x: number;
    y: number;
    width: number;
    rotation: number;
    delay: number;
  }>>([]);

  const [formationPoints, setFormationPoints] = useState<Array<{
    id: number;
    x: number;
    y: number;
    delay: number;
  }>>([]);

  useEffect(() => {
    // 🧬 Generate 300 particles for epic molecular stack formation
    const newParticles = [];
    for (let i = 0; i < 300; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        layer: (i % 4) + 1, // 4 different stack layers
        delay: Math.random() * 25, // Staggered timing for organic feel
      });
    }
    setParticles(newParticles);

    // 🔗 Generate molecular bonds/connections
    const newConnections = [];
    for (let i = 0; i < 80; i++) {
      newConnections.push({
        id: i,
        x: Math.random() * 90 + 5, // Keep away from edges
        y: Math.random() * 90 + 5,
        width: Math.random() * 150 + 50, // Variable connection lengths
        rotation: Math.random() * 360,
        delay: Math.random() * 15,
      });
    }
    setConnections(newConnections);

    // 💫 Generate stack formation points where particles coalesce
    const newFormationPoints = [];
    const formationAreas = [
      { x: 25, y: 25 }, { x: 75, y: 25 }, 
      { x: 25, y: 75 }, { x: 75, y: 75 },
      { x: 50, y: 50 }, { x: 30, y: 60 },
      { x: 70, y: 40 }, { x: 60, y: 70 }
    ];
    
    formationAreas.forEach((area, i) => {
      newFormationPoints.push({
        id: i,
        x: area.x + (Math.random() - 0.5) * 10, // Slight randomization
        y: area.y + (Math.random() - 0.5) * 10,
        delay: i * 2,
      });
    });
    setFormationPoints(newFormationPoints);
  }, []);

  return (
    <div className="molecular-particles">
      {/* 💫 Stack Formation Points */}
      {formationPoints.map((point) => (
        <div
          key={`formation-${point.id}`}
          className="stack-formation-point"
          style={{
            left: `${point.x}%`,
            top: `${point.y}%`,
            animationDelay: `${point.delay}s`,
          }}
        />
      ))}

      {/* 🧬 Molecular Particles */}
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
      
      {/* 🔗 Molecular Bonds/Connections */}
      {connections.map((connection) => (
        <div
          key={`connection-${connection.id}`}
          className="particle-connection"
          style={{
            left: `${connection.x}%`,
            top: `${connection.y}%`,
            width: `${connection.width}px`,
            transform: `rotate(${connection.rotation}deg)`,
            animationDelay: `${connection.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

const LandingPage: React.FC<LandingPageProps> = ({ onGitHubAuth }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [authMethod, setAuthMethod] = useState<'demo' | 'token' | 'username'>('demo');
  const [githubToken, setGithubToken] = useState('');
  const [username, setUsername] = useState('');

  const handleDemoAuth = async () => {
    setIsLoading(true);
    setTimeout(() => {
      onGitHubAuth('octocat');
      setIsLoading(false);
    }, 2000);
  };

  const handleTokenAuth = async () => {
    if (!githubToken.trim()) {
      alert('Please enter your GitHub Personal Access Token');
      return;
    }

    setIsLoading(true);
    try {
      // Validate token and get user info
      const response = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        throw new Error('Invalid token or API error');
      }

      const userData = await response.json();
      onGitHubAuth(userData.login, githubToken);
    } catch (error) {
      console.error('Token authentication failed:', error);
      alert('Invalid GitHub token. Please check your Personal Access Token and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUsernameAuth = async () => {
    if (!username.trim()) {
      alert('Please enter a GitHub username');
      return;
    }

    setIsLoading(true);
    try {
      onGitHubAuth(username.trim());
    } catch (error) {
      console.error('Username authentication failed:', error);
      alert('Failed to fetch user data. Please check the username and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden cyber-grid">
      {/* RESTORED: Beautiful animated background */}
      <div className="animated-bg" />
      
      {/* 🧬 MOLECULAR STACK PARTICLES - The Future is Here! */}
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

          {/* Authentication Options */}
          <div className="relative max-w-lg mx-auto">
            <div className="glass-ultra rounded-3xl p-10 glow-intense">
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Ready to transcend your code?
                  </h3>
                  <p className="text-gray-300 font-medium">
                    Choose your authentication method to unlock the matrix
                  </p>
                </div>

                {/* Auth Method Selector */}
                <div className="flex gap-2 p-1 glass rounded-2xl">
                  {[
                    { id: 'demo', label: 'Demo', icon: Star },
                    { id: 'token', label: 'GitHub PAT', icon: Key },
                    { id: 'username', label: 'Username', icon: User }
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setAuthMethod(method.id as any)}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 ${
                        authMethod === method.id
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                      }`}
                    >
                      <method.icon className="w-4 h-4" />
                      {method.label}
                    </button>
                  ))}
                </div>

                {/* Demo Authentication */}
                {authMethod === 'demo' && (
                  <div className="space-y-4">
                    <button
                      onClick={handleDemoAuth}
                      disabled={isLoading}
                      className="w-full py-6 px-8 rounded-2xl font-bold text-white bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border border-gray-600 hover:border-gray-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 group morph-button relative overflow-hidden"
                    >
                      {isLoading ? (
                        <>
                          <div className="liquid-loader" />
                          <span className="text-xl font-bold">Loading Demo...</span>
                        </>
                      ) : (
                        <>
                          <Github className="w-7 h-7" />
                          <span className="text-xl font-bold">Try Demo (Octocat)</span>
                          <div className="w-2 h-2 rounded-full bg-green-400" />
                        </>
                      )}
                    </button>
                    <p className="text-gray-400 text-sm">
                      Explore STACKS with GitHub's mascot profile
                    </p>
                  </div>
                )}

                {/* GitHub PAT Authentication */}
                {authMethod === 'token' && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <input
                        type="password"
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                        value={githubToken}
                        onChange={(e) => setGithubToken(e.target.value)}
                        className="w-full px-4 py-4 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
                      />
                      <button
                        onClick={handleTokenAuth}
                        disabled={isLoading || !githubToken.trim()}
                        className="w-full py-6 px-8 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 morph-button"
                      >
                        {isLoading ? (
                          <>
                            <div className="liquid-loader" />
                            <span className="text-xl font-bold">Authenticating...</span>
                          </>
                        ) : (
                          <>
                            <Key className="w-6 h-6" />
                            <span className="text-xl font-bold">Connect with PAT</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-gray-400 text-sm space-y-2">
                      <p className="font-medium">🔒 Your token enables:</p>
                      <ul className="text-xs space-y-1 pl-4">
                        <li>• Access to private repositories</li>
                        <li>• Real-time commit analysis</li>
                        <li>• Advanced developer metrics</li>
                        <li>• Personalized recommendations</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* Username Authentication */}
                {authMethod === 'username' && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <input
                        type="text"
                        placeholder="Enter GitHub username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-4 py-4 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-green-400 focus:outline-none font-medium"
                      />
                      <button
                        onClick={handleUsernameAuth}
                        disabled={isLoading || !username.trim()}
                        className="w-full py-6 px-8 rounded-2xl font-bold text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 morph-button"
                      >
                        {isLoading ? (
                          <>
                            <div className="liquid-loader" />
                            <span className="text-xl font-bold">Loading Profile...</span>
                          </>
                        ) : (
                          <>
                            <User className="w-6 h-6" />
                            <span className="text-xl font-bold">Analyze Profile</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-gray-400 text-sm">
                      Public repositories only (no private access)
                    </p>
                  </div>
                )}
                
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