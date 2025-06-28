import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  ExternalLink,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Gauge,
  ChevronDown,
  ChevronRight,
  Terminal,
  FileText,
  GitBranch,
  Hash,
  Layers,
  Network,
  Database,
  Cpu,
  BarChart3,
  PieChart,
  LineChart,
  Award,
  Flame,
  Key,
  Lock,
  Globe,
  Users,
  Building,
  MapPin,
  BookOpen,
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
  Search,
  Filter,
  Lightbulb,
  Rocket,
  Radar,
  Trophy,
  TrendingDown
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

interface AnalysisResult {
  summary: {
    overallScore: number;
    criticalIssues: string[];
    recommendedActions: string[];
  };
  detailedAnalysis: {
    overallScore: number;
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
        column: number;
        rule: string;
        message: string;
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

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ repo, user, onBack, onLogout }) => {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenaiInput, setShowOpenaiInput] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const performComprehensiveAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Starting comprehensive analysis...');
      
      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repoFullName: repo.full_name,
          githubToken: githubService.getToken(),
          openaiKey: openaiKey || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const result = await response.json();
      setAnalysisResult(result);
      
      console.log('✅ Analysis complete:', result);
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      setError(error instanceof Error ? error.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    performComprehensiveAnalysis();
  }, [repo.full_name]);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-emerald-400';
    if (score >= 60) return 'from-yellow-400 to-orange-400';
    if (score >= 40) return 'from-orange-400 to-red-400';
    return 'from-red-400 to-red-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-400';
      case 'warning': return 'text-yellow-400';
      case 'suggestion': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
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
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <h1 className="text-xl font-black text-white">STACKS</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar_url}
                  alt={user.name || user.login}
                  className="w-8 h-8 rounded-lg ring-2 ring-blue-400"
                />
                <div className="hidden sm:block">
                  <div className="text-white font-bold text-sm">{user.name || user.login}</div>
                  <div className="text-gray-400 text-xs">Developer</div>
                </div>
              </div>
              
              <button
                onClick={onLogout}
                className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
              >
                <LogOut className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 relative z-10">
          <div className="text-center">
            <div className="liquid-loader mx-auto mb-8" />
            <motion.h2 
              className="text-4xl font-black text-white mb-4"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Running Real Code Quality Analysis
            </motion.h2>
            <p className="text-gray-300 text-xl mb-8">
              Analyzing {repo.name} with professional-grade tools
            </p>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { icon: Code, label: 'ESLint Analysis', desc: 'Syntax & Style' },
                { icon: Layers, label: 'Duplicate Detection', desc: 'JSCPD Scanner' },
                { icon: Network, label: 'Dependency Graph', desc: 'Madge Analysis' },
                { icon: Brain, label: 'AI Insights', desc: 'OpenAI GPT-4' }
              ].map((tool, index) => (
                <motion.div
                  key={index}
                  className="glass p-4 rounded-xl"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                >
                  <tool.icon className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                  <div className="text-white font-bold text-sm">{tool.label}</div>
                  <div className="text-gray-400 text-xs">{tool.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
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
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <h1 className="text-xl font-black text-white">STACKS</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={onLogout}
                className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
              >
                <LogOut className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] px-4 relative z-10">
          <div className="text-center max-w-2xl">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-3xl font-black text-white mb-4">Analysis Failed</h2>
            <p className="text-gray-300 mb-8">{error}</p>
            
            <div className="flex gap-4 justify-center">
              <button
                onClick={performComprehensiveAnalysis}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
              >
                Retry Analysis
              </button>
              <button
                onClick={onBack}
                className="px-6 py-3 glass rounded-xl font-bold text-white hover:scale-105 transition-transform magnetic"
              >
                Back to Repositories
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!analysisResult) {
    return null;
  }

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
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-black text-white">STACKS</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar_url}
                alt={user.name || user.login}
                className="w-8 h-8 rounded-lg ring-2 ring-blue-400"
              />
              <div className="hidden sm:block">
                <div className="text-white font-bold text-sm">{user.name || user.login}</div>
                <div className="text-gray-400 text-xs">Developer</div>
              </div>
            </div>
            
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
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                <Code className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white mb-2">{repo.name}</h1>
                <p className="text-gray-300 text-lg">{repo.description || 'No description available'}</p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    <span>{repo.stargazers_count}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <GitFork className="w-4 h-4" />
                    <span>{repo.forks_count}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                  {repo.language && (
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-blue-400" />
                      <span>{repo.language}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`text-6xl font-black bg-gradient-to-r ${getScoreColor(analysisResult.summary.overallScore)} bg-clip-text text-transparent`}>
                {analysisResult.summary.overallScore}
              </div>
              <div className="text-gray-400 text-sm font-medium">Quality Score</div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-red-400">{analysisResult.detailedAnalysis.eslint.totalErrors}</div>
              <div className="text-gray-400 text-sm">ESLint Errors</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-yellow-400">{analysisResult.detailedAnalysis.eslint.totalWarnings}</div>
              <div className="text-gray-400 text-sm">Warnings</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-purple-400">{analysisResult.detailedAnalysis.duplicateCode.percentage.toFixed(1)}%</div>
              <div className="text-gray-400 text-sm">Code Duplication</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-blue-400">{analysisResult.detailedAnalysis.technicalDebt.hours}h</div>
              <div className="text-gray-400 text-sm">Technical Debt</div>
            </div>
          </div>
        </div>

        {/* Critical Issues */}
        <div className="glass-strong rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            <h2 className="text-xl font-bold text-white">Critical Issues</h2>
          </div>
          
          <div className="space-y-3">
            {analysisResult.summary.criticalIssues.map((issue, index) => (
              <div key={index} className="flex items-start gap-3 p-4 glass rounded-xl">
                <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-red-400 text-sm font-bold">{index + 1}</span>
                </div>
                <p className="text-gray-300 font-medium">{issue}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Analysis Sections */}
        <div className="space-y-6">
          {/* ESLint Analysis */}
          <div className="glass-strong rounded-2xl p-6">
            <button
              onClick={() => toggleSection('eslint')}
              className="w-full flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-3">
                <Code className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-bold text-white">ESLint Analysis</h2>
                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-medium">
                  {analysisResult.detailedAnalysis.eslint.totalErrors} errors
                </span>
              </div>
              {expandedSections.has('eslint') ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>

            <AnimatePresence>
              {expandedSections.has('eslint') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  {/* Top Rules */}
                  <div className="glass p-4 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-3">Most Frequent Issues</h3>
                    <div className="space-y-2">
                      {analysisResult.detailedAnalysis.eslint.topRules.slice(0, 5).map((rule, index) => (
                        <div key={index} className="flex items-center justify-between p-3 glass rounded-lg">
                          <div>
                            <div className="text-white font-medium">{rule.rule}</div>
                            <div className="text-gray-400 text-sm">{rule.description}</div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${getSeverityColor(rule.severity)}`}>{rule.count}</div>
                            <div className="text-xs text-gray-500">{rule.fixable ? 'Fixable' : 'Manual'}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Worst Files */}
                  <div className="glass p-4 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-3">Files Needing Attention</h3>
                    <div className="space-y-2">
                      {analysisResult.detailedAnalysis.eslint.worstFiles.slice(0, 5).map((file, index) => (
                        <div key={index} className="p-3 glass rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-white font-medium">{file.file}</div>
                            <div className="flex items-center gap-2">
                              <span className="text-red-400 text-sm">{file.errors} errors</span>
                              <span className="text-yellow-400 text-sm">{file.warnings} warnings</span>
                            </div>
                          </div>
                          <div className="text-gray-400 text-sm">
                            {file.issues.slice(0, 3).join(', ')}
                            {file.issues.length > 3 && ` +${file.issues.length - 3} more`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Fix Command */}
                  <div className="glass p-4 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-3">Quick Fix</h3>
                    <div className="flex items-center gap-3 p-3 bg-gray-900/50 rounded-lg">
                      <Terminal className="w-5 h-5 text-green-400" />
                      <code className="text-green-400 font-mono">{analysisResult.detailedAnalysis.eslint.fixCommand}</code>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Duplicate Code Analysis */}
          <div className="glass-strong rounded-2xl p-6">
            <button
              onClick={() => toggleSection('duplicates')}
              className="w-full flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-3">
                <Layers className="w-6 h-6 text-purple-400" />
                <h2 className="text-xl font-bold text-white">Duplicate Code Analysis</h2>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium">
                  {analysisResult.detailedAnalysis.duplicateCode.percentage.toFixed(1)}% duplication
                </span>
              </div>
              {expandedSections.has('duplicates') ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>

            <AnimatePresence>
              {expandedSections.has('duplicates') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  {/* Duplicate Blocks */}
                  <div className="glass p-4 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-3">Duplicate Code Blocks</h3>
                    <div className="space-y-3">
                      {analysisResult.detailedAnalysis.duplicateCode.blocks.slice(0, 5).map((block, index) => (
                        <div key={index} className="p-4 glass rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-white font-medium">
                              {block.files.join(' ↔ ')}
                            </div>
                            <div className="text-purple-400 text-sm font-medium">
                              {block.lines} lines
                            </div>
                          </div>
                          <div className="text-gray-400 text-sm mb-2">{block.recommendation}</div>
                          <div className="bg-gray-900/50 p-3 rounded-lg">
                            <code className="text-gray-300 text-xs whitespace-pre-wrap">
                              {block.fragment}
                            </code>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Complexity Analysis */}
          <div className="glass-strong rounded-2xl p-6">
            <button
              onClick={() => toggleSection('complexity')}
              className="w-full flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-3">
                <Network className="w-6 h-6 text-orange-400" />
                <h2 className="text-xl font-bold text-white">Complexity Analysis</h2>
                <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-sm font-medium">
                  {analysisResult.detailedAnalysis.complexity.circularDependencies.length} circular deps
                </span>
              </div>
              {expandedSections.has('complexity') ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>

            <AnimatePresence>
              {expandedSections.has('complexity') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  {/* Circular Dependencies */}
                  {analysisResult.detailedAnalysis.complexity.circularDependencies.length > 0 && (
                    <div className="glass p-4 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-3">Circular Dependencies</h3>
                      <div className="space-y-2">
                        {analysisResult.detailedAnalysis.complexity.circularDependencies.map((cycle, index) => (
                          <div key={index} className="p-3 glass rounded-lg">
                            <div className="text-orange-400 font-mono text-sm">
                              {cycle.join(' → ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Orphaned Files */}
                  {analysisResult.detailedAnalysis.complexity.orphanedFiles.length > 0 && (
                    <div className="glass p-4 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-3">Orphaned Files</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {analysisResult.detailedAnalysis.complexity.orphanedFiles.map((file, index) => (
                          <div key={index} className="p-2 glass rounded text-gray-400 text-sm font-mono">
                            {file}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* TypeScript Analysis */}
          <div className="glass-strong rounded-2xl p-6">
            <button
              onClick={() => toggleSection('typescript')}
              className="w-full flex items-center justify-between mb-4"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-white">TypeScript Analysis</h2>
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                  {analysisResult.detailedAnalysis.typescript.errors} errors
                </span>
              </div>
              {expandedSections.has('typescript') ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>

            <AnimatePresence>
              {expandedSections.has('typescript') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  {/* TypeScript Issues */}
                  <div className="glass p-4 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-3">Type Issues</h3>
                    <div className="space-y-2">
                      {analysisResult.detailedAnalysis.typescript.issues.slice(0, 10).map((issue, index) => (
                        <div key={index} className="p-3 glass rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <div className="text-white font-medium">{issue.file}</div>
                            <div className="text-blue-400 text-sm">Line {issue.line}</div>
                          </div>
                          <div className="text-gray-400 text-sm">{issue.message}</div>
                          <div className="text-xs text-gray-500 mt-1">TS{issue.code}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Action Plan */}
        <div className="glass-strong rounded-2xl p-6 mt-8">
          <div className="flex items-center gap-3 mb-6">
            <Rocket className="w-6 h-6 text-green-400" />
            <h2 className="text-xl font-bold text-white">Action Plan</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Immediate Actions */}
            <div className="glass p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-5 h-5 text-red-400" />
                <h3 className="text-lg font-bold text-white">Immediate (Today)</h3>
              </div>
              <div className="space-y-2">
                {analysisResult.actionPlan.immediate.map((action, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 glass rounded">
                    <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-red-400 text-xs font-bold">{index + 1}</span>
                    </div>
                    <p className="text-gray-300 text-sm">{action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Short Term Actions */}
            <div className="glass p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Short Term (This Week)</h3>
              </div>
              <div className="space-y-2">
                {analysisResult.actionPlan.shortTerm.map((action, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 glass rounded">
                    <div className="w-5 h-5 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-yellow-400 text-xs font-bold">{index + 1}</span>
                    </div>
                    <p className="text-gray-300 text-sm">{action}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Long Term Actions */}
            <div className="glass p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <h3 className="text-lg font-bold text-white">Long Term (This Month)</h3>
              </div>
              <div className="space-y-2">
                {analysisResult.actionPlan.longTerm.map((action, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 glass rounded">
                    <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-green-400 text-xs font-bold">{index + 1}</span>
                    </div>
                    <p className="text-gray-300 text-sm">{action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights */}
        {analysisResult.aiInsights && (
          <div className="glass-strong rounded-2xl p-6 mt-8">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-white">AI Insights</h2>
            </div>
            
            <div className="prose prose-invert max-w-none">
              <div className="text-gray-300 whitespace-pre-wrap">{analysisResult.aiInsights}</div>
            </div>
          </div>
        )}

        {/* Estimated Value */}
        <div className="glass-strong rounded-2xl p-6 mt-8">
          <div className="flex items-center gap-3 mb-4">
            <Award className="w-6 h-6 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Estimated Value</h2>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-black text-yellow-400 mb-2">
              {analysisResult.estimatedValue}
            </div>
            <p className="text-gray-400">
              Potential savings from implementing these improvements
            </p>
          </div>
        </div>

        {/* OpenAI Enhancement */}
        {!openaiKey && (
          <div className="glass-strong rounded-2xl p-6 mt-8">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Enhance with AI</h2>
            </div>
            
            <p className="text-gray-300 mb-4">
              Add your OpenAI API key to get detailed AI-powered insights and recommendations.
            </p>
            
            {!showOpenaiInput ? (
              <button
                onClick={() => setShowOpenaiInput(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
              >
                <Key className="w-4 h-4 inline mr-2" />
                Add OpenAI Key
              </button>
            ) : (
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="sk-..."
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium"
                />
                <div className="flex gap-3">
                  <button
                    onClick={performComprehensiveAnalysis}
                    disabled={!openaiKey}
                    className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                  >
                    Re-analyze with AI
                  </button>
                  <button
                    onClick={() => {
                      setShowOpenaiInput(false);
                      setOpenaiKey('');
                    }}
                    className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;