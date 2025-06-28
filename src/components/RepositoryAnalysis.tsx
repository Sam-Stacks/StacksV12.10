import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  Star,
  GitFork,
  Eye,
  Calendar,
  Code,
  Brain,
  Activity,
  Sparkles,
  Settings,
  LogOut,
  Zap,
  ExternalLink
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';
import OverviewTab from './OverviewTab';
import CodeAnalysisTab from './CodeAnalysisTab';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'activity' | 'insights'>('overview');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      JavaScript: '#f1e05a',
      TypeScript: '#2b7489',
      Python: '#3572A5',
      Java: '#b07219',
      'C++': '#f34b7d',
      C: '#555555',
      Go: '#00ADD8',
      Rust: '#dea584',
      Ruby: '#701516',
      PHP: '#4F5D95',
    };
    return colors[language] || '#6b7280';
  };

  // Get stored GitHub token from service
  const githubToken = githubService.getToken();
  
  // Get OpenAI API key from environment
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4 text-gray-400" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white">{repo.name}</h1>
                <p className="text-xs text-gray-400">Repository Analysis</p>
              </div>
            </div>
            
            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-2 ml-8">
              {[
                { id: 'overview', label: 'Intelligence', icon: Brain },
                { id: 'code', label: 'Code Analysis', icon: Code },
                { id: 'activity', label: 'Activity', icon: Activity },
                { id: 'insights', label: 'Insights', icon: Sparkles }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <a
              href={`https://github.com/${repo.full_name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
            
            <button className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300">
              <Settings className="w-4 h-4 text-gray-400" />
            </button>
            
            <button
              onClick={onLogout}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <LogOut className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Repository Header */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-3xl font-black text-white">{repo.name}</h2>
                {repo.private && (
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium border border-purple-500/30">
                    Private
                  </span>
                )}
                {repo.fork && (
                  <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm font-medium border border-gray-500/30">
                    Fork
                  </span>
                )}
              </div>
              
              {repo.description && (
                <p className="text-gray-300 text-lg mb-6">{repo.description}</p>
              )}
              
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="font-medium">{repo.stargazers_count} stars</span>
                </div>
                <div className="flex items-center gap-2">
                  <GitFork className="w-4 h-4 text-blue-400" />
                  <span className="font-medium">{repo.forks_count} forks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-green-400" />
                  <span className="font-medium">{repo.watchers_count} watchers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-400" />
                  <span className="font-medium">Updated {formatDate(repo.updated_at)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {repo.language && (
                <div className="text-center">
                  <div 
                    className="w-4 h-4 rounded-full mx-auto mb-2"
                    style={{ backgroundColor: getLanguageColor(repo.language) }}
                  />
                  <div className="text-white font-bold text-sm">{repo.language}</div>
                  <div className="text-gray-400 text-xs">Primary</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <OverviewTab 
              repo={repo} 
              user={user} 
              onBack={onBack} 
              onLogout={onLogout} 
            />
          )}

          {activeTab === 'code' && (
            <CodeAnalysisTab 
              repository={repo}
              githubToken={githubToken} // ✅ Now properly passes stored token
              openaiKey={openaiKey} // ✅ Uses environment variable
            />
          )}

          {activeTab === 'activity' && (
            <div className="text-center py-16">
              <Activity className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-white mb-4">Activity Timeline</h3>
              <p className="text-gray-400 text-lg">
                Detailed activity analysis coming next...
              </p>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="text-center py-16">
              <Sparkles className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-white mb-4">AI Insights</h3>
              <p className="text-gray-400 text-lg">
                Advanced AI insights coming next...
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default RepositoryAnalysis;