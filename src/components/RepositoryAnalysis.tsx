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
  TrendingDown,
  Loader2,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';
import AIRecommendations from './AIRecommendations';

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
  const [analysisMode, setAnalysisMode] = useState<'choose' | 'demo' | 'real'>('choose');
  const [activeTab, setActiveTab] = useState<'analysis' | 'recommendations'>('analysis');
  const [analysisProgress, setAnalysisProgress] = useState<string>('');

  const performDemoAnalysis = async () => {
    setLoading(true);
    setError(null);
    setAnalysisMode('demo');
    setAnalysisProgress('Generating demo results...');
    
    // Simulate brief loading
    setTimeout(() => {
      const demoResult: AnalysisResult = {
        summary: {
          overallScore: 78,
          criticalIssues: [
            "12 ESLint errors need immediate attention",
            "8.3% code duplication detected across 4 files",
            "1 TypeScript compilation error blocking production",
            "2 files exceed 300-line complexity threshold"
          ],
          recommendedActions: [
            "Run 'npx eslint . --fix' to auto-resolve 8 fixable ESLint issues",
            "Extract duplicate form logic into shared hook",
            "Split large components into smaller modules",
            "Fix TypeScript error in utils/api.ts line 45"
          ]
        },
        detailedAnalysis: {
          overallScore: 78,
          technicalDebt: {
            hours: 16,
            cost: "$1,600",
            breakdown: {
              eslint: 6,
              duplicates: 4,
              complexity: 3,
              typescript: 3
            }
          },
          eslint: {
            totalFiles: 23,
            totalErrors: 12,
            totalWarnings: 18,
            fixableIssues: 8,
            topRules: [
              {
                rule: "react-hooks/exhaustive-deps",
                count: 5,
                severity: "warning",
                fixable: false,
                description: "Missing dependencies in React hooks"
              },
              {
                rule: "no-unused-vars",
                count: 4,
                severity: "error",
                fixable: true,
                description: "Variables declared but never used"
              }
            ],
            worstFiles: [
              {
                file: "src/components/Dashboard.tsx",
                errors: 4,
                warnings: 6,
                issues: ["react-hooks/exhaustive-deps: Missing dependency", "no-unused-vars: 'data' is assigned but never used"]
              }
            ],
            detailedIssues: [],
            fixCommand: "npx eslint . --fix # Will fix 8 issues automatically"
          },
          duplicateCode: {
            percentage: 8.3,
            totalLines: 2847,
            duplicatedLines: 236,
            blocks: [
              {
                files: ["src/components/UserForm.tsx", "src/components/AdminForm.tsx"],
                lines: 15,
                similarity: 100,
                fragment: "const [loading, setLoading] = useState(false);\nconst handleSubmit = async...",
                recommendation: "Extract form handling logic into custom hook"
              }
            ],
            worstOffenders: []
          },
          complexity: {
            circularDependencies: [["src/utils/api.ts", "src/services/auth.ts", "src/utils/api.ts"]],
            orphanedFiles: ["src/utils/legacy.ts"],
            dependencyCount: 45,
            recommendations: ["Fix circular dependency in auth system"]
          },
          typescript: {
            errors: 1,
            warnings: 3,
            suggestions: 2,
            issues: [
              {
                file: "src/utils/api.ts",
                line: 45,
                message: "Property 'userId' does not exist on type 'User'",
                severity: "error",
                code: 2339
              }
            ]
          },
          fileAnalysis: {
            totalFiles: 23,
            averageFileSize: 3247,
            largestFiles: [
              {
                path: "src/components/Dashboard.tsx",
                lines: 342,
                size: 12450,
                recommendation: "Consider breaking into smaller components"
              }
            ]
          }
        },
        aiInsights: "This codebase shows good TypeScript adoption and modern React patterns. The main areas for improvement are reducing code duplication (currently 8.3%) and fixing the circular dependency in the authentication system. The Dashboard component at 342 lines should be split into smaller, focused components for better maintainability.",
        actionPlan: {
          immediate: [
            "Run ESLint auto-fix to resolve 8 simple issues",
            "Fix TypeScript error in api.ts line 45",
            "Add missing dependency to useEffect in Dashboard"
          ],
          shortTerm: [
            "Extract duplicate form logic into useFormHandler hook",
            "Break down Dashboard component into 3-4 smaller components",
            "Resolve circular dependency between api.ts and auth.ts"
          ],
          longTerm: [
            "Set up pre-commit hooks for code quality",
            "Implement component size limits in CI",
            "Add comprehensive test coverage"
          ]
        },
        estimatedValue: "Save 16 hours of technical debt = $1,600 in development efficiency",
        generatedAt: new Date().toISOString()
      };

      setAnalysisResult(demoResult);
      setLoading(false);
      setAnalysisProgress('');
    }, 1500);
  };

  const performRealAnalysis = async () => {
    setLoading(true);
    setError(null);
    setAnalysisMode('real');
    setAnalysisProgress('Starting real code quality analysis...');
    
    try {
      console.log('🚀 Starting real analysis for:', repo.full_name);
      
      // Create abort controller with 5-minute timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        setError('Analysis timed out after 5 minutes. The repository might be too large or complex.');
        setLoading(false);
      }, 300000); // 5 minutes

      setAnalysisProgress('Sending request to analysis server...');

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
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Analysis failed with status ${response.status}`);
      }

      setAnalysisProgress('Processing analysis results...');
      const result = await response.json();
      
      console.log('✅ Real analysis complete:', result);
      
      // Validate the result structure
      if (!result || !result.summary || !result.detailedAnalysis) {
        throw new Error('Invalid analysis result structure received from server');
      }

      setAnalysisResult(result);
      setAnalysisProgress('');
      
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          setError('Analysis was cancelled due to timeout. Please try with a smaller repository or check your network connection.');
        } else {
          setError(error.message);
        }
      } else {
        setError('Analysis failed due to an unknown error. Please try again.');
      }
      
      setAnalysisProgress('');
    } finally {
      setLoading(false);
    }
  };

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

  // Show analysis mode selection
  if (analysisMode === 'choose') {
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
          <div className="max-w-4xl mx-auto text-center">
            {/* Repository Header */}
            <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-white mb-2">{repo.name}</h1>
                  <p className="text-gray-300 text-lg">{repo.description || 'Ready for analysis'}</p>
                </div>
              </div>
            </div>

            {/* Analysis Mode Selection */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Demo Mode */}
              <motion.div
                className="prismatic rounded-2xl p-8 cursor-pointer hover:scale-105 transition-transform"
                onClick={performDemoAnalysis}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center glow-neon mx-auto mb-4">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">⚡ Demo Mode</h3>
                  <p className="text-gray-300 mb-6">
                    See sample analysis results instantly. Perfect for presentations and demos.
                  </p>
                  <div className="space-y-2 text-sm text-gray-400 mb-6">
                    <div className="flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>~2 seconds</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      <span>Sample data with realistic metrics</span>
                    </div>
                  </div>
                  <button className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button">
                    Try Demo Analysis
                  </button>
                </div>
              </motion.div>

              {/* Real Mode */}
              <motion.div
                className="prismatic rounded-2xl p-8 cursor-pointer hover:scale-105 transition-transform"
                onClick={performRealAnalysis}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon mx-auto mb-4">
                    <Cpu className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">🔬 Real Analysis</h3>
                  <p className="text-gray-300 mb-6">
                    Professional-grade analysis with ESLint, JSCPD, TypeScript compiler, and AI insights.
                  </p>
                  <div className="space-y-2 text-sm text-gray-400 mb-6">
                    <div className="flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>~2-5 minutes</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Shield className="w-4 h-4" />
                      <span>Real tools, actual results</span>
                    </div>
                  </div>
                  <button className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button">
                    Start Real Analysis
                  </button>
                </div>
              </motion.div>
            </div>

            {/* OpenAI Key Input */}
            <div className="mt-8 glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-6 h-6 text-purple-400" />
                <h3 className="text-lg font-bold text-white">Enhanced AI Insights (Optional)</h3>
              </div>
              
              {!showOpenaiInput ? (
                <div className="text-center">
                  <p className="text-gray-300 mb-4">
                    Add your OpenAI API key for enhanced AI-powered recommendations and insights
                  </p>
                  <button
                    onClick={() => setShowOpenaiInput(true)}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
                  >
                    <Key className="w-4 h-4 inline mr-2" />
                    Add OpenAI Key
                  </button>
                </div>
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
                      onClick={() => setShowOpenaiInput(false)}
                      className="flex-1 py-3 glass rounded-xl font-bold text-white hover:scale-105 transition-transform magnetic"
                    >
                      Save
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

            {/* Tips */}
            <div className="mt-8 glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Lightbulb className="w-6 h-6 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Pro Tips</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                <div>• Demo mode is perfect for presentations and quick previews</div>
                <div>• Real analysis provides actionable insights for production code</div>
                <div>• Add your OpenAI key for enhanced AI recommendations</div>
                <div>• Analysis works with both public and private repositories</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading with simple progress
  if (loading) {
    return (
      <div className="min-h-screen bg-black cyber-grid">
        <div className="animated-bg" />
        
        {/* Header */}
        <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  setLoading(false);
                  setAnalysisMode('choose');
                  setAnalysisProgress('');
                }}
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

        <div className="max-w-4xl mx-auto px-6 py-8 relative z-10">
          {/* Progress Header */}
          <div className="prismatic rounded-3xl p-8 glow-intense mb-8 text-center">
            <h2 className="text-4xl font-black text-white mb-4">
              {analysisMode === 'demo' ? '⚡ Demo Analysis' : '🔬 Real Code Quality Analysis'}
            </h2>
            <p className="text-gray-300 text-xl mb-6">
              Analyzing {repo.name} with {analysisMode === 'demo' ? 'sample data' : 'professional-grade tools'}
            </p>
            
            <div className="space-y-4">
              <div className="liquid-loader mx-auto" />
              {analysisProgress && (
                <p className="text-blue-400 font-medium">{analysisProgress}</p>
              )}
              {analysisMode === 'real' && (
                <p className="text-gray-400 text-sm">
                  This may take 2-5 minutes depending on repository size...
                </p>
              )}
            </div>
          </div>

          {/* Fun Facts While Waiting */}
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Did You Know?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                <span>The average React component has 87 lines of code</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-400 mt-2 flex-shrink-0" />
                <span>Code duplication over 10% significantly impacts maintainability</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-green-400 mt-2 flex-shrink-0" />
                <span>TypeScript reduces bugs by 15% compared to plain JavaScript</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-yellow-400 mt-2 flex-shrink-0" />
                <span>ESLint can automatically fix 60% of common code issues</span>
              </div>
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
                onClick={() => {
                  setError(null);
                  setAnalysisMode('choose');
                }}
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
                onClick={() => {
                  setError(null);
                  if (analysisMode === 'demo') {
                    performDemoAnalysis();
                  } else {
                    performRealAnalysis();
                  }
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
              >
                <RotateCcw className="w-4 h-4 inline mr-2" />
                Retry Analysis
              </button>
              <button
                onClick={() => setAnalysisMode('choose')}
                className="px-6 py-3 glass rounded-xl font-bold text-white hover:scale-105 transition-transform magnetic"
              >
                Back to Options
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
              onClick={() => setAnalysisMode('choose')}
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
            {analysisMode === 'demo' && (
              <div className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-medium">
                Demo Mode
              </div>
            )}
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

        {/* Tab Navigation */}
        <div className="glass-strong rounded-2xl p-2 mb-8">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('analysis')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all duration-300 ${
                activeTab === 'analysis'
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Code Analysis
            </button>
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all duration-300 ${
                activeTab === 'recommendations'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
              }`}
            >
              <Brain className="w-5 h-5" />
              AI Recommendations
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'analysis' ? (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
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
            </motion.div>
          ) : (
            <motion.div
              key="recommendations"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <AIRecommendations 
                analysisData={analysisResult.detailedAnalysis}
                repoName={repo.name}
                repoDescription={repo.description}
                openaiKey={openaiKey}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Try Other Mode */}
        <div className="glass-strong rounded-2xl p-6 mt-8 text-center">
          <h3 className="text-lg font-bold text-white mb-4">Want to try the other mode?</h3>
          <button
            onClick={() => {
              setAnalysisResult(null);
              setAnalysisMode('choose');
            }}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
          >
            {analysisMode === 'demo' ? 'Try Real Analysis' : 'Try Demo Mode'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RepositoryAnalysis;