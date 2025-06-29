import React, { useState, useEffect, useRef } from 'react';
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
  RotateCcw,
  Copy,
  Info,
  Wrench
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

interface ProgressUpdate {
  step: string;
  progress: number;
  message: string;
  eta?: string;
  details?: string;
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
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['eslint']));
  const [progressUpdates, setProgressUpdates] = useState<ProgressUpdate[]>([]);
  const [currentProgress, setCurrentProgress] = useState<ProgressUpdate | null>(null);
  const [analysisMode, setAnalysisMode] = useState<'choose' | 'demo' | 'real'>('choose');
  const [activeTab, setActiveTab] = useState<'analysis' | 'recommendations'>('analysis');
  const [copiedCommands, setCopiedCommands] = useState<Set<string>>(new Set());

  // Debug effect to track analysis result changes
  useEffect(() => {
    console.log('🔍 Analysis Result State Changed:', {
      hasResult: !!analysisResult,
      resultKeys: analysisResult ? Object.keys(analysisResult) : [],
      overallScore: analysisResult?.summary?.overallScore,
      eslintData: analysisResult?.detailedAnalysis?.eslint
    });
  }, [analysisResult]);

  const performDemoAnalysis = async () => {
    console.log('🎭 Starting demo analysis...');
    setLoading(true);
    setError(null);
    setAnalysisMode('demo');
    
    // Simulate instant demo results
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
            },
            {
              rule: "prefer-const",
              count: 3,
              severity: "warning",
              fixable: true,
              description: "Variables that should be constants"
            }
          ],
          worstFiles: [
            {
              file: "src/components/Dashboard.tsx",
              errors: 4,
              warnings: 6,
              issues: ["react-hooks/exhaustive-deps: Missing dependency", "no-unused-vars: 'data' is assigned but never used"]
            },
            {
              file: "src/services/api.ts",
              errors: 3,
              warnings: 2,
              issues: ["prefer-const: 'config' is never reassigned", "no-console: Unexpected console statement"]
            }
          ],
          detailedIssues: [
            {
              file: "src/components/Dashboard.tsx",
              line: 45,
              column: 12,
              rule: "react-hooks/exhaustive-deps",
              message: "React Hook useEffect has a missing dependency: 'fetchData'",
              severity: "warning",
              fixable: false
            },
            {
              file: "src/services/api.ts",
              line: 23,
              column: 8,
              rule: "no-unused-vars",
              message: "'tempData' is assigned a value but never used",
              severity: "error",
              fixable: true
            }
          ],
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
            },
            {
              files: ["src/utils/validation.ts", "src/helpers/validate.ts"],
              lines: 12,
              similarity: 95,
              fragment: "function validateEmail(email: string) {\n  const regex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;",
              recommendation: "Consolidate validation functions into single module"
            }
          ],
          worstOffenders: [
            {
              file1: "src/components/UserForm.tsx",
              file2: "src/components/AdminForm.tsx",
              duplicatedLines: 15,
              percentage: 0.53
            }
          ]
        },
        complexity: {
          circularDependencies: [["src/utils/api.ts", "src/services/auth.ts", "src/utils/api.ts"]],
          orphanedFiles: ["src/utils/legacy.ts"],
          dependencyCount: 45,
          recommendations: ["Fix circular dependency in auth system", "Remove unused legacy utilities"]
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
            },
            {
              file: "src/components/Dashboard.tsx",
              line: 78,
              message: "Parameter 'data' implicitly has an 'any' type",
              severity: "warning",
              code: 7006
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
            },
            {
              path: "src/services/api.ts",
              lines: 298,
              size: 9876,
              recommendation: "Split into multiple service modules"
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

    // Simulate brief loading
    setTimeout(() => {
      console.log('✅ Demo analysis complete, setting result:', demoResult);
      setAnalysisResult(demoResult);
      setLoading(false);
    }, 1500);
  };

  const performRealAnalysis = async () => {
    console.log('🚀 Starting real analysis...');
    setLoading(true);
    setError(null);
    setAnalysisMode('real');
    setProgressUpdates([]);
    setCurrentProgress(null);
    
    try {
      // Simulate progress updates for now (will be replaced with WebSocket)
      const progressSteps = [
        { step: 'setup', progress: 5, message: 'Creating temporary workspace...', eta: '2 minutes remaining' },
        { step: 'clone', progress: 15, message: 'Cloning repository...', eta: '1 minute 45 seconds remaining', details: 'Downloading source code' },
        { step: 'scan', progress: 25, message: 'Scanning project structure...', eta: '1 minute 30 seconds remaining', details: `Found ${Math.floor(Math.random() * 30) + 15} source files` },
        { step: 'eslint', progress: 40, message: 'Running ESLint analysis...', eta: '1 minute 15 seconds remaining', details: 'Checking syntax and style issues' },
        { step: 'duplicates', progress: 55, message: 'Detecting duplicate code...', eta: '1 minute remaining', details: 'Scanning for code patterns' },
        { step: 'complexity', progress: 70, message: 'Analyzing dependencies...', eta: '45 seconds remaining', details: 'Building dependency graph' },
        { step: 'typescript', progress: 80, message: 'Checking TypeScript...', eta: '30 seconds remaining', details: 'Validating type safety' },
        { step: 'ai', progress: 90, message: 'Generating AI insights...', eta: '15 seconds remaining', details: 'Processing with OpenAI GPT-4' },
        { step: 'complete', progress: 100, message: 'Analysis complete!', eta: 'Done', details: 'Preparing results' }
      ];

      // Simulate real-time progress updates
      for (let i = 0; i < progressSteps.length; i++) {
        const step = progressSteps[i];
        setCurrentProgress(step);
        setProgressUpdates(prev => [...prev, step]);
        
        // Wait between steps to simulate real processing
        const delay = i === progressSteps.length - 1 ? 500 : Math.random() * 2000 + 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      console.log('📡 Making API call to /api/analyze...');
      
      // Make actual API call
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

      console.log('📡 API Response Status:', response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || `Analysis failed with status ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Real analysis API response received:', {
        hasResult: !!result,
        resultKeys: Object.keys(result),
        overallScore: result.summary?.overallScore,
        eslintData: result.detailedAnalysis?.eslint
      });

      // CRITICAL: Set the analysis result
      setAnalysisResult(result);
      
      console.log('✅ Real analysis complete and state updated');
    } catch (error) {
      console.error('❌ Real analysis failed:', error);
      setError(error instanceof Error ? error.message : 'Analysis failed');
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

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommands(prev => new Set([...prev, id]));
      setTimeout(() => {
        setCopiedCommands(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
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

  const getProgressIcon = (step: string) => {
    switch (step) {
      case 'setup': return <Database className="w-5 h-5" />;
      case 'clone': return <GitBranch className="w-5 h-5" />;
      case 'scan': return <Search className="w-5 h-5" />;
      case 'eslint': return <Code className="w-5 h-5" />;
      case 'duplicates': return <Layers className="w-5 h-5" />;
      case 'complexity': return <Network className="w-5 h-5" />;
      case 'typescript': return <FileText className="w-5 h-5" />;
      case 'ai': return <Brain className="w-5 h-5" />;
      case 'complete': return <CheckCircle className="w-5 h-5" />;
      default: return <Loader2 className="w-5 h-5 animate-spin" />;
    }
  };

  const getStepColor = (step: string, isActive: boolean, isComplete: boolean) => {
    if (isComplete) return 'text-green-400';
    if (isActive) return 'text-blue-400';
    return 'text-gray-500';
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

            {/* OpenAI Key Input */}
            <div className="glass-strong rounded-2xl p-6 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-6 h-6 text-purple-400" />
                <h3 className="text-lg font-bold text-white">AI Enhancement (Optional)</h3>
              </div>
              
              {!showOpenaiInput ? (
                <div className="text-center">
                  <p className="text-gray-300 mb-4">
                    Add your OpenAI API key for enhanced AI insights and recommendations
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
                      className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
                    >
                      {openaiKey ? 'Key Added ✓' : 'Skip for Now'}
                    </button>
                    <button
                      onClick={() => {
                        setOpenaiKey('');
                        setShowOpenaiInput(false);
                      }}
                      className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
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
                      <span>~2-3 minutes</span>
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

            {/* Tips */}
            <div className="mt-8 glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Lightbulb className="w-6 h-6 text-yellow-400" />
                <h3 className="text-lg font-bold text-white">Pro Tips</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                <div>• Demo mode is perfect for presentations and quick previews</div>
                <div>• Real analysis provides actionable insights for production code</div>
                <div>• OpenAI key enables enhanced AI recommendations and insights</div>
                <div>• Analysis works with both public and private repositories</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading with real-time progress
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
              Analyzing {repo.name} with professional-grade tools
            </p>
            
            {/* Main Progress Bar */}
            {currentProgress && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Progress</span>
                  <span className="text-blue-400 font-bold">{currentProgress.progress}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${currentProgress.progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium">{currentProgress.message}</span>
                  {currentProgress.eta && (
                    <span className="text-gray-400 text-sm">{currentProgress.eta}</span>
                  )}
                </div>
                {currentProgress.details && (
                  <p className="text-gray-400 text-sm">{currentProgress.details}</p>
                )}
              </div>
            )}
          </div>

          {/* Detailed Progress Steps */}
          <div className="glass-strong rounded-2xl p-6 mb-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
              <Activity className="w-6 h-6 text-blue-400" />
              Analysis Pipeline
            </h3>
            
            <div className="space-y-4">
              {[
                { step: 'setup', label: 'Workspace Setup', desc: 'Creating temporary analysis environment' },
                { step: 'clone', label: 'Repository Clone', desc: 'Downloading source code for analysis' },
                { step: 'scan', label: 'File Discovery', desc: 'Scanning project structure and files' },
                { step: 'eslint', label: 'ESLint Analysis', desc: 'Checking syntax, style, and best practices' },
                { step: 'duplicates', label: 'Duplicate Detection', desc: 'Finding repeated code patterns' },
                { step: 'complexity', label: 'Dependency Analysis', desc: 'Analyzing module relationships' },
                { step: 'typescript', label: 'TypeScript Check', desc: 'Validating type safety and compilation' },
                { step: 'ai', label: 'AI Insights', desc: 'Generating intelligent recommendations' },
                { step: 'complete', label: 'Complete', desc: 'Finalizing analysis report' }
              ].map((item, index) => {
                const stepProgress = progressUpdates.find(p => p.step === item.step);
                const isActive = currentProgress?.step === item.step;
                const isComplete = stepProgress && stepProgress.progress === 100;
                const hasStarted = progressUpdates.some(p => p.step === item.step);
                
                return (
                  <motion.div
                    key={item.step}
                    className={`flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                      isActive ? 'glass bg-blue-500/10 border border-blue-500/30' :
                      isComplete ? 'glass bg-green-500/10 border border-green-500/30' :
                      hasStarted ? 'glass bg-gray-500/10' : 'glass opacity-50'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isActive ? 'bg-blue-500/20' :
                      isComplete ? 'bg-green-500/20' :
                      'bg-gray-500/20'
                    }`}>
                      <div className={getStepColor(item.step, isActive, isComplete)}>
                        {isActive && !isComplete ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          getProgressIcon(item.step)
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-bold ${getStepColor(item.step, isActive, isComplete)}`}>
                          {item.label}
                        </h4>
                        {stepProgress && (
                          <span className={`text-sm font-medium ${getStepColor(item.step, isActive, isComplete)}`}>
                            {isComplete ? '✓' : isActive ? `${stepProgress.progress}%` : ''}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{item.desc}</p>
                      {stepProgress && stepProgress.details && (
                        <p className="text-gray-500 text-xs mt-1">{stepProgress.details}</p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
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

  // CRITICAL: Check if we have analysis results to display
  if (!analysisResult) {
    console.log('⚠️ No analysis result to display, showing loading state');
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
          <div className="text-center">
            <div className="liquid-loader mx-auto mb-4" />
            <p className="text-gray-300 text-xl">Preparing analysis results...</p>
          </div>
        </div>
      </div>
    );
  }

  console.log('✅ Rendering analysis results:', {
    overallScore: analysisResult.summary.overallScore,
    hasESLintData: !!analysisResult.detailedAnalysis.eslint,
    eslintErrors: analysisResult.detailedAnalysis.eslint.totalErrors
  });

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

              {/* ESLint Details */}
              <div className="glass-strong rounded-2xl p-6 mb-8">
                <button
                  onClick={() => toggleSection('eslint')}
                  className="w-full flex items-center justify-between mb-6"
                >
                  <div className="flex items-center gap-3">
                    <Wrench className="w-6 h-6 text-blue-400" />
                    <h2 className="text-xl font-bold text-white">ESLint Analysis</h2>
                    <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                      {analysisResult.detailedAnalysis.eslint.totalFiles} files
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
                      className="space-y-6"
                    >
                      {/* Fix Command */}
                      <div className="p-4 bg-gray-900/50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm font-medium">Quick Fix Command:</span>
                          <button
                            onClick={() => copyToClipboard(analysisResult.detailedAnalysis.eslint.fixCommand, 'eslint-fix')}
                            className="p-1 glass rounded hover:bg-gray-700/20 transition-colors"
                          >
                            {copiedCommands.has('eslint-fix') ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                        <code className="text-green-400 font-mono text-sm">{analysisResult.detailedAnalysis.eslint.fixCommand}</code>
                      </div>

                      {/* Top Rules */}
                      {analysisResult.detailedAnalysis.eslint.topRules.length > 0 && (
                        <div>
                          <h3 className="text-lg font-bold text-white mb-4">Most Common Issues</h3>
                          <div className="space-y-3">
                            {analysisResult.detailedAnalysis.eslint.topRules.map((rule, index) => (
                              <div key={index} className="flex items-center justify-between p-3 glass rounded-lg">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-mono text-blue-400 text-sm">{rule.rule}</span>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                                      rule.severity === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                      {rule.severity}
                                    </span>
                                    {rule.fixable && (
                                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-medium">
                                        fixable
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-gray-300 text-sm">{rule.description}</p>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-bold text-white">{rule.count}</div>
                                  <div className="text-gray-400 text-xs">occurrences</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Worst Files */}
                      {analysisResult.detailedAnalysis.eslint.worstFiles.length > 0 && (
                        <div>
                          <h3 className="text-lg font-bold text-white mb-4">Files Needing Attention</h3>
                          <div className="space-y-3">
                            {analysisResult.detailedAnalysis.eslint.worstFiles.map((file, index) => (
                              <div key={index} className="p-4 glass rounded-lg">
                                <div className="flex items-center justify-between mb-3">
                                  <span className="font-mono text-blue-400 text-sm">{file.file}</span>
                                  <div className="flex items-center gap-3 text-sm">
                                    <span className="text-red-400">{file.errors} errors</span>
                                    <span className="text-yellow-400">{file.warnings} warnings</span>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  {file.issues.slice(0, 3).map((issue, issueIndex) => (
                                    <div key={issueIndex} className="text-gray-300 text-sm font-mono">
                                      • {issue}
                                    </div>
                                  ))}
                                  {file.issues.length > 3 && (
                                    <div className="text-gray-500 text-sm">
                                      +{file.issues.length - 3} more issues
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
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