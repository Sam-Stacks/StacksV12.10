import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Github, Zap, BarChart3, Lock, Sparkles, Star, Code, Cpu, Rocket, Key, User } from 'lucide-react';

interface LandingPageProps {
  onGitHubAuth: (username: string, token?: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGitHubAuth }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [authMethod, setAuthMethod] = useState<'token' | 'username'>('token');
  const [githubToken, setGithubToken] = useState('');
  const [username, setUsername] = useState('');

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

  const handleUsernameAuth = () => {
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
      {/* Clean animated background - no particles */}
      <div className="animated-bg" />

      {/* Main content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Logo section */}
          <motion.div 
            className="mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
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
                A 1-page technical due-diligence brief on any GitHub repo, in under 60 seconds.
              </p>
              <p className="text-xl text-gray-300 max-w-2xl mx-auto font-medium">
                Built for engineering managers, CTOs, and acquirers. Watch an AI agent read the codebase like a senior engineer, then ship a shareable acquisition-readiness brief — risks, a 3-horizon plan, and a live follow-up chat.
              </p>
            </div>
          </motion.div>

          {/* Feature showcase */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {[
              { icon: Sparkles, title: "Live agent loop", desc: "AI picks files, reads them, narrates its thinking", color: "from-purple-400 to-pink-400" },
              { icon: BarChart3, title: "Acquisition score", desc: "Code, docs, IP clarity, recency, product fit", color: "from-blue-400 to-cyan-400" },
              { icon: Rocket, title: "Shareable brief", desc: "Public URL + one-click PDF export", color: "from-indigo-400 to-blue-400" },
              { icon: Lock, title: "Follow-up chat", desc: "Ask questions, get answers grounded in the brief", color: "from-pink-400 to-red-400" }
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="prismatic rounded-3xl p-8 magnetic"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 mx-auto glow-neon`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300 text-sm font-medium">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Authentication Options */}
          <motion.div 
            className="relative max-w-lg mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <div className="glass-ultra rounded-3xl p-10 glow-intense">
              <div className="space-y-8">
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white mb-3">
                    Ready for Real Code Analysis?
                  </h3>
                  <p className="text-gray-300 font-medium">
                    Connect your GitHub to unlock professional-grade insights
                  </p>
                </div>

                {/* Auth Method Selector */}
                <div className="flex gap-2 p-1 glass rounded-2xl">
                  {[
                    { id: 'token', label: 'GitHub PAT (Recommended)', icon: Key },
                    { id: 'username', label: 'Public Only', icon: User }
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setAuthMethod(method.id as 'token' | 'username')}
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

                {/* GitHub PAT Authentication */}
                {authMethod === 'token' && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-400">Personal Access Token</span>
                        <a
                          href="https://github.com/settings/tokens/new?scopes=repo,read:user&description=GitHub+Profile+Intelligence"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors"
                        >
                          Create a new token ↗
                        </a>
                      </div>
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
                            <span className="text-xl font-bold">Start Real Analysis</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-gray-400 text-sm space-y-2">
                      <p className="font-medium">🔒 Your token enables:</p>
                      <ul className="text-xs space-y-1 pl-4">
                        <li>• Access to private repositories</li>
                        <li>• Real-time code analysis with actual tools</li>
                        <li>• Advanced developer metrics</li>
                        <li>• AI-powered recommendations</li>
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
                        className="w-full px-4 py-4 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
                      />
                      <button
                        onClick={handleUsernameAuth}
                        disabled={isLoading || !username.trim()}
                        className="w-full py-6 px-8 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-4 morph-button"
                      >
                        {isLoading ? (
                          <>
                            <div className="liquid-loader" />
                            <span className="text-xl font-bold">Loading Profile...</span>
                          </>
                        ) : (
                          <>
                            <User className="w-6 h-6" />
                            <span className="text-xl font-bold">Analyze Public Repos</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <p className="text-yellow-400 text-sm font-medium">
                        ⚠️ Limited Analysis: Public repositories only, may hit rate limits
                      </p>
                    </div>
                  </div>
                )}
                
                <div className="text-center space-y-3">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                    <Lock className="w-4 h-4 text-blue-400" />
                    <span className="font-medium">Enterprise-grade security & privacy</span>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
                    <span className="font-medium">• Zero data retention</span>
                    <span className="font-medium">• Real analysis tools</span>
                    <span className="font-medium">• Privacy first</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div 
            className="mt-16 flex justify-center gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            {[
              { icon: Star, value: "Real", label: "Analysis Tools" },
              { icon: Code, value: "AI", label: "Recommendations" },
              { icon: Cpu, value: "100%", label: "Accurate" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="text-center glass rounded-2xl p-4 magnetic"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.9 + index * 0.1 }}
              >
                <stat.icon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-gray-400 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;