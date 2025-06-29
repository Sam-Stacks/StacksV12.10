import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Zap,
  Sparkles,
  Settings,
  LogOut,
  Lock,
  Globe,
  GitFork,
  Star,
  Calendar,
  ExternalLink,
  Brain,
  Rocket,
  AlertTriangle,
  BarChart3,
  Code,
  Shield,
  Lightbulb,
  Clock,
  CheckCircle,
  Target
} from 'lucide-react';
import { GitHubRepo } from '../types/github';
import AIRecommendations from './AIRecommendations';

interface ESLintIssue {
  file: string;
  line: number;
  message: string;
  rule: string;
  severity: 'error' | 'warning';
  fixable: boolean;
}

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  onBack: () => void;
  onLogout: () => void;
}

interface AnalysisData {
  summary: {
    overallScore: number;
    criticalIssues: string[];
    recommendedActions: string[];
  };
  detailedAnalysis: {
    eslint: {
      totalFiles: number;
      totalErrors: number;
      totalWarnings: number;
      fixableIssues: number;
      topRules: Array<{
        rule: string;
        count: number;
        severity: 'error' | 'warning';
        fixable: boolean;
        description: string;
      }>;
      worstFiles: Array<{
        file: string;
        errors: number;
        warnings: number;
        issues: string[];
      }>;
      detailedIssues: Array<{
        file: string;
        line: number;
        message: string;
        rule: string;
        severity: 'error' | 'warning';
        fixable: boolean;
      }>;
      fixCommand: string;
    };
    duplicateCode: {
      percentage: number;
      totalLines: number;
      duplicatedLines: number;
      blocks: Array<{
        files: string[];
        lines: number;
        similarity: number;
        fragment: string;
        recommendation: string;
      }>;
      worstOffenders: Array<{
        file1: string;
        file2: string;
        duplicatedLines: number;
        percentage: number;
      }>;
    };
    complexity: {
      circularDependencies: string[][];
      orphanedFiles: string[];
      dependencyCount: number;
      recommendations: string[];
    };
    typescript: {
      errors: number;
      warnings: number;
      suggestions: number;
      issues: Array<{
        file: string;
        line: number;
        message: string;
        severity: 'error' | 'warning' | 'suggestion';
        code: number;
      }>;
    };
    technicalDebt: {
      hours: number;
      cost: string;
      breakdown: {
        eslint: number;
        duplicates: number;
        complexity: number;
        typescript: number;
      };
    };
    fileAnalysis: {
      totalFiles: number;
      averageFileSize: number;
      largestFiles: Array<{
        path: string;
        lines: number;
        size: number;
        recommendation: string;
      }>;
    };
  };
  aiInsights: string;
  actionPlan: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  estimatedValue: string;
  generatedAt: string;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({
  repo,
  onBack,
  onLogout
}) => {
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'quality' | 'security' | 'recommendations'>('overview');
  const [githubToken, setGithubToken] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const ruleCategory = (rule: string): 'security' | 'accessibility' | 'performance' | 'typescript' | 'other' => {
    if (!rule) return 'other';
    if (rule.startsWith('@typescript-eslint')) return 'typescript';
    if (rule.includes('jsx-a11y')) return 'accessibility';
    if (rule.includes('no-eval') || rule.includes('react/no-danger') || rule.includes('no-innerhtml')) return 'security';
    if (rule.includes('no-console') || rule.includes('prefer-const') || rule.includes('no-var') || rule.includes('exhaustive-deps')) return 'performance';
    return 'other';
  };

  const eslintCategories = useMemo(() => {
    const categories: Record<'security' | 'accessibility' | 'performance' | 'typescript', ESLintIssue[]> = {
      security: [],
      accessibility: [],
      performance: [],
      typescript: [],
    };

    if (!analysisData) return categories;

    for (const issue of analysisData.detailedAnalysis.eslint.detailedIssues || []) {
      const cat = ruleCategory(issue.rule);
      if (cat === 'security' || cat === 'accessibility' || cat === 'performance' || cat === 'typescript') {
        categories[cat].push(issue);
      }
    }

    return categories;
  }, [analysisData]);

  // Smart analysis using cached repo data
  const startAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 SMART ANALYSIS: Starting with cached repo data');
      console.log('📊 Using repo metadata:', {
        name: repo.name,
        fullName: repo.full_name,
        language: repo.language,
        size: repo.size,
        private: repo.private
      });

      // Send analysis request with cached repo data + tokens
      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repoFullName: repo.full_name,
          repoData: repo, // Send cached repo data
          githubToken: githubToken || null,
          openaiKey: openaiKey || null,
          useCache: true // Flag to indicate we're using cached data
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const result = await response.json();
      setAnalysisData(result);
      
      console.log('✅ SMART ANALYSIS: Complete with cached data optimization');
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      setError(error instanceof Error ? error.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      JavaScript: 'from-yellow-400 to-orange-400',
      TypeScript: 'from-blue-400 to-blue-600',
      Python: 'from-green-400 to-green-600',
      Java: 'from-red-400 to-red-600',
      'C++': 'from-purple-400 to-purple-600',
      C: 'from-gray-400 to-gray-600',
      Go: 'from-cyan-400 to-cyan-600',
      Rust: 'from-orange-400 to-orange-600',
      Ruby: 'from-red-500 to-red-700',
      PHP: 'from-indigo-400 to-indigo-600',
    };
    return colors[language] || 'from-gray-500 to-gray-700';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-green-600';
    if (score >= 60) return 'from-yellow-400 to-orange-400';
    if (score >= 40) return 'from-orange-400 to-red-400';
    return 'from-red-400 to-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300 magnetic"
            >
              <ArrowLeft className="w-5 h-5 text-gray-400" />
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

            {/* Smart Cache Indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 glass rounded-full">
              <Sparkles className="w-3 h-3 text-green-400" />
              <span className="text-xs text-gray-400 font-medium">
                Smart Cache Active
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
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

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-800/50 p-4"
            >
              <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    GitHub Token (for private repos)
                  </label>
                  <input
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    OpenAI API Key (for AI insights)
                  </label>
                  <input
                    type="password"
                    placeholder="sk-xxxxxxxxxxxxxxxxxxxx"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 text-sm"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Repository Header */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${repo.private ? 'from-purple-400 to-pink-400' : 'from-blue-400 to-cyan-400'} flex items-center justify-center glow-neon`}>
                {repo.private ? <Lock className="w-8 h-8 text-white" /> : <Globe className="w-8 h-8 text-white" />}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h1 className="text-3xl font-black text-white">{repo.name}</h1>
                  {repo.fork && <GitFork className="w-5 h-5 text-gray-400" />}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${repo.private ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    {repo.private ? 'Private' : 'Public'}
                  </span>
                </div>
                
                {repo.description && (
                  <p className="text-gray-300 text-lg mb-4">{repo.description}</p>
                )}
                
                <div className="flex items-center gap-6 text-sm text-gray-400">
                  {repo.language && (
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                      <span>{repo.language}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    <span>{repo.stargazers_count.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <GitFork className="w-4 h-4" />
                    <span>{repo.forks_count.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <a
                href={`https://github.com/${repo.full_name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>

          {/* Analysis Action */}
          {!analysisData && !loading && (
            <div className="text-center">
              <button
                onClick={startAnalysis}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button flex items-center gap-3 mx-auto"
              >
                <Brain className="w-6 h-6" />
                <span className="text-lg">Start Smart Analysis</span>
                <Rocket className="w-5 h-5" />
              </button>
              <p className="text-gray-400 text-sm mt-3">
                Using cached repository data for instant analysis
              </p>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="glass-strong rounded-2xl p-12 text-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon mx-auto mb-6">
              <Brain className="w-10 h-10 text-white animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Analyzing Repository</h3>
            <p className="text-gray-300 mb-6">
              Running comprehensive code quality analysis using real tools...
            </p>
            <div className="liquid-loader mx-auto" />
            <div className="mt-6 text-sm text-gray-400 space-y-1">
              <p>✅ Using cached repository metadata</p>
              <p>🔧 Running ESLint, JSCPD, TypeScript, and Madge</p>
              <p>🧠 Generating AI insights and recommendations</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="glass-strong rounded-2xl p-8 text-center">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Analysis Failed</h3>
            <p className="text-gray-300 mb-6">{error}</p>
            <button
              onClick={startAnalysis}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
            >
              Retry Analysis
            </button>
          </div>
        )}

        {/* Analysis Results */}
        {analysisData && (
          <div className="space-y-8">
            {/* Navigation Tabs */}
            <div className="glass-strong p-2 rounded-2xl">
              <div className="flex gap-2">
                {[
                  { id: 'overview', label: 'Overview', icon: BarChart3 },
                  { id: 'quality', label: 'Code Quality', icon: Code },
                  { id: 'security', label: 'Security', icon: Shield },
                  { id: 'recommendations', label: 'AI Recommendations', icon: Lightbulb }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as 'overview' | 'quality' | 'security' | 'recommendations')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Overall Score */}
                  <div className="glass-strong rounded-2xl p-8">
                    <div className="text-center mb-8">
                      <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getScoreColor(analysisData.summary.overallScore)} flex items-center justify-center mx-auto mb-4 glow-neon`}>
                        <div className="text-center">
                          <div className="text-3xl font-black text-white">{analysisData.summary.overallScore}</div>
                          <div className="text-xs text-white/80">/ 100</div>
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">
                        {getScoreLabel(analysisData.summary.overallScore)} Quality
                      </h3>
                      <p className="text-gray-300">Overall code quality assessment</p>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="glass p-4 rounded-xl text-center">
                        <Code className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.fileAnalysis.totalFiles}</div>
                        <div className="text-gray-400 text-sm">Files Analyzed</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <AlertTriangle className="w-6 h-6 text-red-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.eslint.totalErrors}</div>
                        <div className="text-gray-400 text-sm">Critical Issues</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <Clock className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.technicalDebt.hours}h</div>
                        <div className="text-gray-400 text-sm">Technical Debt</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.eslint.fixableIssues}</div>
                        <div className="text-gray-400 text-sm">Auto-fixable</div>
                      </div>
                    </div>
                  </div>

                  {/* Critical Issues */}
                  {analysisData.summary.criticalIssues.length > 0 && (
                    <div className="glass-strong rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                        <h3 className="text-xl font-bold text-white">Critical Issues</h3>
                      </div>
                      <div className="space-y-3">
                        {analysisData.summary.criticalIssues.map((issue, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                            <div className="w-2 h-2 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                            <p className="text-gray-300">{issue}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Actions */}
                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Target className="w-6 h-6 text-blue-400" />
                      <h3 className="text-xl font-bold text-white">Recommended Actions</h3>
                    </div>
                    <div className="space-y-3">
                      {analysisData.summary.recommendedActions.map((action, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                          <div className="w-2 h-2 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                          <p className="text-gray-300">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'quality' && (
                <motion.div
                  key="quality"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="glass-strong rounded-2xl p-6">
                    <h3 className="text-xl font-bold text-white mb-4">ESLint Analysis</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="text-center glass p-3 rounded-lg">
                        <span className="block text-2xl font-bold text-white">{analysisData.detailedAnalysis.eslint.totalErrors}</span>
                        <span className="text-gray-400 text-sm">Errors</span>
                      </div>
                      <div className="text-center glass p-3 rounded-lg">
                        <span className="block text-2xl font-bold text-white">{analysisData.detailedAnalysis.eslint.totalWarnings}</span>
                        <span className="text-gray-400 text-sm">Warnings</span>
                      </div>
                      <div className="text-center glass p-3 rounded-lg">
                        <span className="block text-2xl font-bold text-white">{analysisData.detailedAnalysis.eslint.fixableIssues}</span>
                        <span className="text-gray-400 text-sm">Fixable</span>
                      </div>
                      <div className="text-center glass p-3 rounded-lg col-span-2 md:col-span-1">
                        <code className="text-xs text-blue-400">{analysisData.detailedAnalysis.eslint.fixCommand}</code>
                      </div>
                    </div>

                    {(['security','accessibility','performance','typescript'] as const).map(cat => (
                      eslintCategories[cat].length > 0 && (
                        <div key={cat} className="mb-6">
                          <h4 className="font-bold text-white capitalize mb-2">
                            {cat} ({eslintCategories[cat].length} issues, {eslintCategories[cat].filter(i => i.fixable).length} fixable)
                          </h4>
                          <ul className="space-y-1 ml-4 list-disc">
                            {eslintCategories[cat].map((issue, idx) => (
                              <li key={idx} className="text-gray-300 text-sm">
                                <span className="text-gray-500 mr-1">{issue.file}:{issue.line}</span>
                                {issue.message} <span className="text-gray-400">[{issue.rule}]</span>{' '}
                                {issue.fixable && <span className="text-green-400">(fixable)</span>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'recommendations' && (
                <motion.div
                  key="recommendations"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <AIRecommendations 
                    analysisData={analysisData.detailedAnalysis}
                    repoName={repo.name}
                    repoDescription={repo.description}
                    openaiKey={openaiKey}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;