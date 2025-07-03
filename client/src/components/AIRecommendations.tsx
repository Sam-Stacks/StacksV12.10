import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain,
  Lightbulb,
  Wrench,
  Layers,
  Rocket,
  Target,
  TrendingUp,
  Clock,
  DollarSign,
  Star,
  ChevronRight,
  ChevronDown,
  Copy,
  CheckCircle,
  AlertCircle,
  Info,
  Zap,
  Package,
  Code,
  Settings,
  Timer,
  Gauge,
  Shield,
  Building,
  Briefcase,
  Wind
} from 'lucide-react';
import BreatheWithCode from './BreatheWithCode';
import type { RealCodeQualityReport } from '../services/realCodeQualityStack';

interface ToolRecommendation {
  category: string;
  tool: string;
  reason: string;
  implementation: string;
  priority: string;
  estimatedImpact: string;
  codeExample?: string;
  urgencyScore?: number;
}

interface FrameworkSuggestion {
  gap: string;
  suggestion: string;
  reasoning: string;
  implementation: string;
  alternatives: string[];
  marketDemand: string;
}

interface AlternativeIdea {
  idea: string;
  reasoning: string;
  marketOpportunity: string;
  implementationEffort: string;
  revenueModel: string;
  targetAudience: string;
}

interface ArchitectureImprovement {
  area: string;
  improvement: string;
  reasoning: string;
  implementation: string;
  priority: string;
  effort: string;
}

interface QuickWin {
  action: string;
  impact: string;
  timeRequired: string;
  command?: string;
}

type TimelineItem = {
  action?: string;
  tool?: string;
  improvement?: string;
  suggestion?: string;
};

interface Recommendations {
  toolRecommendations: ToolRecommendation[];
  frameworkSuggestions: FrameworkSuggestion[];
  alternativeIdeas: AlternativeIdea[];
  architectureImprovements: ArchitectureImprovement[];
  quickWins: QuickWin[];
  implementationTimeline?: {
    week1: TimelineItem[];
    week2: TimelineItem[];
    month1: TimelineItem[];
    quarter1: TimelineItem[];
  };
  roiEstimate?: {
    timeInvestment: string;
    timeSavings: string;
    costSavings: string;
    qualityImprovement: string;
  };
}

interface AIRecommendationsProps {
  analysisData: RealCodeQualityReport;
  repoName: string;
  repoDescription?: string;
  openaiKey?: string;
}

const AIRecommendations: React.FC<AIRecommendationsProps> = ({ 
  analysisData, 
  repoName, 
  repoDescription = '',
  openaiKey = ''
}) => {
  const [recommendations, setRecommendations] = useState<Recommendations | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['quickWins']));
  const [copiedCommands, setCopiedCommands] = useState<Set<string>>(new Set());
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [showBreathing, setShowBreathing] = useState(false);

  useEffect(() => {
    generateRecommendations();
  }, [analysisData, repoName]);

  const generateRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🧠 Generating AI recommendations...');
      
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          analysisData,
          repoName,
          repoDescription,
          openaiKey
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Recommendations generation failed');
      }

      const result = await response.json();
      setRecommendations(result);
      
      console.log('✅ AI Recommendations generated:', result);
    } catch (error) {
      console.error('❌ Recommendations failed:', error);
      setError(error instanceof Error ? error.message : 'Recommendations generation failed');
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

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'from-red-500 to-red-600';
      case 'high': return 'from-orange-500 to-red-500';
      case 'medium': return 'from-yellow-500 to-orange-500';
      case 'low': return 'from-green-500 to-yellow-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return <AlertCircle className="w-4 h-4" />;
      case 'high': return <Zap className="w-4 h-4" />;
      case 'medium': return <Info className="w-4 h-4" />;
      case 'low': return <CheckCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'testing': return <Shield className="w-5 h-5" />;
      case 'linting': return <Code className="w-5 h-5" />;
      case 'state management': return <Layers className="w-5 h-5" />;
      case 'build tools': return <Settings className="w-5 h-5" />;
      case 'ci/cd': return <Rocket className="w-5 h-5" />;
      case 'code quality': return <Star className="w-5 h-5" />;
      default: return <Package className="w-5 h-5" />;
    }
  };

  const loadingMessages = [
    { 
      title: "Generating AI Recommendations",
      subtitle: "AI is consulting with senior developers...",
      tip: "Did you know? The best code is the code you don't have to write."
    },
    { 
      title: "Analyzing Code Patterns", 
      subtitle: "Looking for opportunities to make your code shine...",
      tip: "Fun fact: Even the best developers Google basic syntax sometimes."
    },
    { 
      title: "Calculating Tech Debt", 
      subtitle: "Converting TODO comments into actual time estimates...",
      tip: "Remember: Technical debt is like a credit card - pay it off regularly!"
    },
    { 
      title: "Finding Best Practices", 
      subtitle: "Comparing your code with industry standards (no judgment)...",
      tip: "Pro tip: 'It works on my machine' is not a deployment strategy."
    },
    { 
      title: "Crafting Recommendations", 
      subtitle: "Making suggestions that won't hurt your feelings...",
      tip: "Every developer has written code they're not proud of. Growth is what matters!"
    }
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  if (loading) {
    if (showBreathing) {
      return (
        <div className="glass-strong rounded-2xl p-8">
          <BreatheWithCode onComplete={() => setShowBreathing(false)} />
        </div>
      );
    }

    return (
      <div className="glass-strong rounded-2xl p-8">
        <div className="text-center max-w-2xl mx-auto">
          <motion.div
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.05, 0.95, 1]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              repeatType: "reverse"
            }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon mx-auto mb-6"
          >
            <Brain className="w-10 h-10 text-white" />
          </motion.div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={loadingMessageIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="mb-6"
            >
              <h3 className="text-2xl font-bold text-white mb-3">
                {loadingMessages[loadingMessageIndex].title}
              </h3>
              <p className="text-gray-300 text-lg mb-4">
                {loadingMessages[loadingMessageIndex].subtitle}
              </p>
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                <p className="text-purple-300 text-sm italic">
                  💡 {loadingMessages[loadingMessageIndex].tip}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
          
          <div className="mt-6">
            <div className="w-full bg-gray-700/30 rounded-full h-2 mb-2">
              <motion.div
                className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 h-2 rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: "85%" }}
                transition={{ duration: 20, ease: "easeInOut" }}
              />
            </div>
            <p className="text-xs text-gray-500">AI is working hard to provide valuable insights...</p>
          </div>

          <motion.div
            className="mt-4 flex justify-center gap-2"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-2 h-2 bg-purple-400 rounded-full" />
            ))}
          </motion.div>

          {/* Breathe with Code button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5 }}
            onClick={() => setShowBreathing(true)}
            className="mt-8 px-6 py-3 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-xl 
                       border border-purple-500/30 hover:border-purple-500/50 transition-all
                       flex items-center gap-2 mx-auto group"
          >
            <Wind className="w-5 h-5 text-purple-400 group-hover:animate-pulse" />
            <span className="text-purple-300 font-medium">Try Breathe with Code</span>
          </motion.button>
          <p className="text-xs text-gray-500 mt-2">Take a mindful moment while AI works</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-strong rounded-2xl p-8">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-4">Recommendations Failed</h3>
          <p className="text-gray-300 mb-6">{error}</p>
          <button
            onClick={generateRecommendations}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
          >
            Retry Generation
          </button>
        </div>
      </div>
    );
  }

  if (!recommendations) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="prismatic rounded-3xl p-8 glow-intense text-center">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon mx-auto mb-6">
          <Brain className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-4xl font-black text-white mb-4">AI Recommendations</h2>
        <p className="text-gray-300 text-xl">
          Intelligent suggestions based on your real code analysis
        </p>
      </div>

      {/* ROI Overview */}
      {recommendations.roiEstimate && (
        <div className="glass-strong rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-green-400" />
            <h3 className="text-xl font-bold text-white">Expected ROI</h3>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass p-4 rounded-xl text-center">
              <Timer className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <div className="text-lg font-bold text-white">{recommendations.roiEstimate.timeInvestment}</div>
              <div className="text-gray-400 text-sm">Time Investment</div>
            </div>
            <div className="glass p-4 rounded-xl text-center">
              <Clock className="w-6 h-6 text-green-400 mx-auto mb-2" />
              <div className="text-lg font-bold text-white">{recommendations.roiEstimate.timeSavings}</div>
              <div className="text-gray-400 text-sm">Time Savings</div>
            </div>
            <div className="glass p-4 rounded-xl text-center">
              <DollarSign className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <div className="text-lg font-bold text-white">{recommendations.roiEstimate.costSavings}</div>
              <div className="text-gray-400 text-sm">Cost Savings</div>
            </div>
            <div className="glass p-4 rounded-xl text-center">
              <Gauge className="w-6 h-6 text-purple-400 mx-auto mb-2" />
              <div className="text-lg font-bold text-white">{recommendations.roiEstimate.qualityImprovement}</div>
              <div className="text-gray-400 text-sm">Quality Boost</div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Wins */}
      {recommendations.quickWins && recommendations.quickWins.length > 0 && (
        <div className="glass-strong rounded-2xl p-6">
          <button
            onClick={() => toggleSection('quickWins')}
            className="w-full flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h3 className="text-xl font-bold text-white">Quick Wins</h3>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-medium">
                {recommendations.quickWins.length} actions
              </span>
            </div>
            {expandedSections.has('quickWins') ? 
              <ChevronDown className="w-5 h-5 text-gray-400" /> : 
              <ChevronRight className="w-5 h-5 text-gray-400" />
            }
          </button>

          <AnimatePresence>
            {expandedSections.has('quickWins') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {recommendations.quickWins.map((win, index) => (
                  <motion.div
                    key={index}
                    className="glass p-4 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-bold text-white mb-2">{win.action}</h4>
                        <p className="text-gray-300 text-sm mb-2">{win.impact}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{win.timeRequired}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">
                          Quick Win
                        </div>
                      </div>
                    </div>
                    
                    {win.command && (
                      <div className="mt-3 p-3 bg-gray-900/50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <code className="text-green-400 font-mono text-sm">{win.command}</code>
                          <button
                            onClick={() => copyToClipboard(win.command!, `quickwin-${index}`)}
                            className="p-1 glass rounded hover:bg-gray-700/20 transition-colors"
                          >
                            {copiedCommands.has(`quickwin-${index}`) ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Tool Recommendations */}
      {recommendations.toolRecommendations && recommendations.toolRecommendations.length > 0 && (
        <div className="glass-strong rounded-2xl p-6">
          <button
            onClick={() => toggleSection('tools')}
            className="w-full flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <Wrench className="w-6 h-6 text-blue-400" />
              <h3 className="text-xl font-bold text-white">Tool Recommendations</h3>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium">
                {recommendations.toolRecommendations.length} tools
              </span>
            </div>
            {expandedSections.has('tools') ? 
              <ChevronDown className="w-5 h-5 text-gray-400" /> : 
              <ChevronRight className="w-5 h-5 text-gray-400" />
            }
          </button>

          <AnimatePresence>
            {expandedSections.has('tools') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {recommendations.toolRecommendations.map((tool, index) => (
                  <motion.div
                    key={index}
                    className="glass p-4 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                          {getCategoryIcon(tool.category)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold text-white">{tool.tool}</h4>
                            <span className="px-2 py-1 bg-gray-700/50 text-gray-300 rounded text-xs">
                              {tool.category}
                            </span>
                          </div>
                          <p className="text-gray-300 text-sm mb-2">{tool.reason}</p>
                          <p className="text-gray-400 text-sm mb-3">{tool.estimatedImpact}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`px-3 py-1 bg-gradient-to-r ${getPriorityColor(tool.priority)} rounded-full text-white text-xs font-medium flex items-center gap-1`}>
                          {getPriorityIcon(tool.priority)}
                          {tool.priority}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-900/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm font-medium">Installation:</span>
                          <button
                            onClick={() => copyToClipboard(tool.implementation, `tool-${index}`)}
                            className="p-1 glass rounded hover:bg-gray-700/20 transition-colors"
                          >
                            {copiedCommands.has(`tool-${index}`) ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                        <code className="text-green-400 font-mono text-sm">{tool.implementation}</code>
                      </div>
                      
                      {tool.codeExample && (
                        <div className="p-3 bg-gray-900/50 rounded-lg">
                          <span className="text-gray-400 text-sm font-medium mb-2 block">Example:</span>
                          <code className="text-blue-400 font-mono text-sm whitespace-pre-wrap">{tool.codeExample}</code>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Framework Suggestions */}
      {recommendations.frameworkSuggestions && recommendations.frameworkSuggestions.length > 0 && (
        <div className="glass-strong rounded-2xl p-6">
          <button
            onClick={() => toggleSection('frameworks')}
            className="w-full flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <Layers className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">Framework Suggestions</h3>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium">
                {recommendations.frameworkSuggestions.length} gaps
              </span>
            </div>
            {expandedSections.has('frameworks') ? 
              <ChevronDown className="w-5 h-5 text-gray-400" /> : 
              <ChevronRight className="w-5 h-5 text-gray-400" />
            }
          </button>

          <AnimatePresence>
            {expandedSections.has('frameworks') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {recommendations.frameworkSuggestions.map((framework, index) => (
                  <motion.div
                    key={index}
                    className="glass p-4 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-white">{framework.suggestion}</h4>
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">
                            Missing: {framework.gap}
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm mb-3">{framework.reasoning}</p>
                        <p className="text-gray-400 text-sm mb-3">{framework.implementation}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          framework.marketDemand === 'High' ? 'bg-green-500/20 text-green-400' :
                          framework.marketDemand === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {framework.marketDemand} Demand
                        </div>
                      </div>
                    </div>
                    
                    {framework.alternatives && framework.alternatives.length > 0 && (
                      <div className="mt-3">
                        <span className="text-gray-400 text-sm font-medium mb-2 block">Alternatives:</span>
                        <div className="flex flex-wrap gap-2">
                          {framework.alternatives.map((alt, altIndex) => (
                            <span key={altIndex} className="px-2 py-1 bg-gray-700/50 text-gray-300 rounded text-xs">
                              {alt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Alternative Ideas */}
      {recommendations.alternativeIdeas && recommendations.alternativeIdeas.length > 0 && (
        <div className="glass-strong rounded-2xl p-6">
          <button
            onClick={() => toggleSection('alternatives')}
            className="w-full flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-yellow-400" />
              <h3 className="text-xl font-bold text-white">Alternative Ideas</h3>
              <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-sm font-medium">
                {recommendations.alternativeIdeas.length} opportunities
              </span>
            </div>
            {expandedSections.has('alternatives') ? 
              <ChevronDown className="w-5 h-5 text-gray-400" /> : 
              <ChevronRight className="w-5 h-5 text-gray-400" />
            }
          </button>

          <AnimatePresence>
            {expandedSections.has('alternatives') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {recommendations.alternativeIdeas.map((idea, index) => (
                  <motion.div
                    key={index}
                    className="glass p-4 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                          <Briefcase className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white mb-2">{idea.idea}</h4>
                          <p className="text-gray-300 text-sm mb-3">{idea.reasoning}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div>
                              <span className="text-gray-400 font-medium">Target Audience:</span>
                              <p className="text-gray-300">{idea.targetAudience}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 font-medium">Revenue Model:</span>
                              <p className="text-gray-300">{idea.revenueModel}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          idea.marketOpportunity.includes('High') ? 'bg-green-500/20 text-green-400' :
                          idea.marketOpportunity.includes('Medium') ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {idea.marketOpportunity}
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          idea.implementationEffort === 'Low' ? 'bg-green-500/20 text-green-400' :
                          idea.implementationEffort === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {idea.implementationEffort} Effort
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Architecture Improvements */}
      {recommendations.architectureImprovements && recommendations.architectureImprovements.length > 0 && (
        <div className="glass-strong rounded-2xl p-6">
          <button
            onClick={() => toggleSection('architecture')}
            className="w-full flex items-center justify-between mb-6"
          >
            <div className="flex items-center gap-3">
              <Building className="w-6 h-6 text-indigo-400" />
              <h3 className="text-xl font-bold text-white">Architecture Improvements</h3>
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 rounded-full text-sm font-medium">
                {recommendations.architectureImprovements.length} areas
              </span>
            </div>
            {expandedSections.has('architecture') ? 
              <ChevronDown className="w-5 h-5 text-gray-400" /> : 
              <ChevronRight className="w-5 h-5 text-gray-400" />
            }
          </button>

          <AnimatePresence>
            {expandedSections.has('architecture') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                {recommendations.architectureImprovements.map((improvement, index) => (
                  <motion.div
                    key={index}
                    className="glass p-4 rounded-xl"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-white">{improvement.improvement}</h4>
                          <span className="px-2 py-1 bg-indigo-500/20 text-indigo-400 rounded text-xs">
                            {improvement.area}
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm mb-3">{improvement.reasoning}</p>
                        <div className="p-3 bg-gray-900/50 rounded-lg">
                          <span className="text-gray-400 text-sm font-medium mb-2 block">Implementation:</span>
                          <p className="text-gray-300 text-sm whitespace-pre-wrap">{improvement.implementation}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <div className={`px-3 py-1 bg-gradient-to-r ${getPriorityColor(improvement.priority)} rounded-full text-white text-xs font-medium flex items-center gap-1`}>
                          {getPriorityIcon(improvement.priority)}
                          {improvement.priority}
                        </div>
                        <div className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs font-medium text-center">
                          {improvement.effort}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Implementation Timeline */}
      {recommendations.implementationTimeline && (
        <div className="glass-strong rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Target className="w-6 h-6 text-green-400" />
            <h3 className="text-xl font-bold text-white">Implementation Timeline</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {[
              { key: 'week1', label: 'Week 1', color: 'from-red-500 to-orange-500', icon: Zap },
              { key: 'week2', label: 'Week 2', color: 'from-orange-500 to-yellow-500', icon: Wrench },
              { key: 'month1', label: 'Month 1', color: 'from-yellow-500 to-green-500', icon: Building },
              { key: 'quarter1', label: 'Quarter 1', color: 'from-green-500 to-blue-500', icon: Rocket }
            ].map((period) => {
              const items = recommendations.implementationTimeline![period.key as keyof typeof recommendations.implementationTimeline] || [];
              return (
                <div key={period.key} className="glass p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${period.color} flex items-center justify-center`}>
                      <period.icon className="w-4 h-4 text-white" />
                    </div>
                    <h4 className="font-bold text-white">{period.label}</h4>
                  </div>
                  <div className="space-y-2">
                    {items.length > 0 ? (
                      items.slice(0, 3).map((item: TimelineItem, index: number) => (
                        <div key={index} className="text-gray-300 text-sm p-2 glass rounded">
                          {item.action || item.tool || item.improvement || item.suggestion}
                        </div>
                      ))
                    ) : (
                      <div className="text-gray-500 text-sm">No items scheduled</div>
                    )}
                    {items.length > 3 && (
                      <div className="text-gray-400 text-xs">+{items.length - 3} more items</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIRecommendations;