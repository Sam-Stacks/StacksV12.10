import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Zap, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Code, 
  GitBranch,
  Users,
  Clock,
  Star,
  Package,
  Shield,
  Rocket,
  RefreshCw,
  Copy,
  ExternalLink,
  Download,
  Wind
} from 'lucide-react';
import BreatheWithCode from '../BreatheWithCode';

interface AIInsight {
  type: 'architecture' | 'performance' | 'security' | 'maintainability' | 'opportunity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact: string;
  solution: string;
  codeExample?: string;
  resources: string[];
  estimatedTime: string;
  priority: number;
}

interface TechStackRecommendation {
  category: 'framework' | 'library' | 'tool' | 'service';
  name: string;
  description: string;
  benefits: string[];
  migrationEffort: 'low' | 'medium' | 'high';
  openSource: boolean;
  githubStars?: number;
  license: string;
  integrationExample?: string;
}

interface CompetitiveAnalysis {
  similarRepos: {
    name: string;
    stars: number;
    description: string;
    advantages: string[];
    disadvantages: string[];
  }[];
  marketPosition: string;
  differentiators: string[];
  opportunities: string[];
}

interface AIAnalysisData {
  insights: AIInsight[];
  techStackRecommendations: TechStackRecommendation[];
  competitiveAnalysis: CompetitiveAnalysis;
  innovationScore: number;
  marketViability: number;
  technicalDebt: number;
  scalabilityScore: number;
  nextMilestones: string[];
  estimatedValueAdd: string;
}

interface CodeAnalysisTabProps {
  repository: any;
  githubToken?: string;
  openaiKey?: string;
}

const CodeAnalysisTab: React.FC<CodeAnalysisTabProps> = ({ 
  repository, 
  githubToken, 
  openaiKey 
}) => {
  const [analysisData, setAnalysisData] = useState<AIAnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [messageIndex, setMessageIndex] = useState(0);
  const [showBreathing, setShowBreathing] = useState(false);

  // Advanced AI Analysis using OpenAI with structured prompts
  const generateDeepAnalysis = async (): Promise<AIAnalysisData> => {
    if (!openaiKey) {
      throw new Error('OpenAI API key required for AI analysis');
    }

    // Fetch repository files for deeper analysis
    const files = await fetchRepositoryFiles();
    const packageJson = await fetchPackageJson();
    const readme = await fetchReadme();

    const analysisPrompt = `
You are an expert software architect and market analyst. Analyze this repository with deep technical and business insights:

REPOSITORY: ${repository.name}
DESCRIPTION: ${repository.description}
LANGUAGE: ${repository.language}
STARS: ${repository.stargazers_count}
FORKS: ${repository.forks_count}

FILES ANALYSIS:
${files.map(f => `- ${f.name}: ${f.content?.substring(0, 500)}...`).join('\n')}

PACKAGE.JSON:
${packageJson ? JSON.stringify(packageJson, null, 2) : 'Not found'}

README:
${readme?.substring(0, 1000) || 'Not found'}

Provide a comprehensive analysis in this EXACT JSON format:

{
  "insights": [
    {
      "type": "architecture|performance|security|maintainability|opportunity",
      "severity": "low|medium|high|critical",
      "title": "Specific insight title",
      "description": "Detailed description of the finding",
      "impact": "Business/technical impact",
      "solution": "Specific actionable solution",
      "codeExample": "Code snippet if applicable",
      "resources": ["URL1", "URL2"],
      "estimatedTime": "2 hours|1 day|1 week",
      "priority": 1-10
    }
  ],
  "techStackRecommendations": [
    {
      "category": "framework|library|tool|service",
      "name": "Tool name",
      "description": "What it does",
      "benefits": ["benefit1", "benefit2"],
      "migrationEffort": "low|medium|high",
      "openSource": true,
      "githubStars": 50000,
      "license": "MIT",
      "integrationExample": "npm install example"
    }
  ],
  "competitiveAnalysis": {
    "similarRepos": [
      {
        "name": "repo-name",
        "stars": 1000,
        "description": "What it does",
        "advantages": ["advantage1"],
        "disadvantages": ["disadvantage1"]
      }
    ],
    "marketPosition": "Description of market position",
    "differentiators": ["unique1", "unique2"],
    "opportunities": ["opportunity1", "opportunity2"]
  },
  "innovationScore": 75,
  "marketViability": 80,
  "technicalDebt": 30,
  "scalabilityScore": 85,
  "nextMilestones": ["milestone1", "milestone2"],
  "estimatedValueAdd": "$50K in developer time savings"
}

Focus on:
1. REAL technical insights (not generic advice)
2. Open source alternatives to paid tools
3. Specific code improvements with examples
4. Market opportunities and competitive advantages
5. Actionable next steps with time estimates
6. Security vulnerabilities and performance bottlenecks
7. Architecture patterns that could be improved
8. Modern best practices this repo could adopt

Be brutally honest but constructive. Provide value that developers can act on immediately.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',  // Using the latest OpenAI model (released May 13, 2024)
        messages: [
          {
            role: 'system',
            content: 'You are an expert software architect and business analyst. Provide detailed, actionable insights in valid JSON format only.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const analysisText = data.choices[0].message.content;
    
    try {
      return JSON.parse(analysisText);
    } catch (parseError) {
      console.error('Failed to parse AI response:', analysisText);
      throw new Error('Invalid response format from AI analysis');
    }
  };

  // Fetch repository files for analysis
  const fetchRepositoryFiles = async () => {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
    };
    
    if (githubToken) {
      headers['Authorization'] = `token ${githubToken}`;
    }

    try {
      // Get repository contents
      const contentsResponse = await fetch(
        `https://api.github.com/repos/${repository.full_name}/contents`,
        { headers }
      );
      
      if (!contentsResponse.ok) {
        throw new Error(`GitHub API error: ${contentsResponse.statusText}`);
      }
      
      const contents = await contentsResponse.json();
      
      // Fetch key files for analysis
      const keyFiles = contents.filter((file: any) => 
        file.type === 'file' && 
        (file.name.endsWith('.ts') || 
         file.name.endsWith('.js') || 
         file.name.endsWith('.tsx') ||
         file.name.endsWith('.jsx') ||
         file.name === 'package.json' ||
         file.name.toLowerCase() === 'readme.md')
      ).slice(0, 10); // Limit to 10 files to avoid token limits

      const fileContents = await Promise.all(
        keyFiles.map(async (file: any) => {
          try {
            const fileResponse = await fetch(file.download_url);
            const content = await fileResponse.text();
            return { name: file.name, content };
          } catch {
            return { name: file.name, content: null };
          }
        })
      );

      return fileContents;
    } catch (error) {
      console.error('Error fetching repository files:', error);
      return [];
    }
  };

  const fetchPackageJson = async () => {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${repository.full_name}/contents/package.json`,
        {
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            ...(githubToken && { 'Authorization': `token ${githubToken}` })
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        const content = atob(data.content);
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Error fetching package.json:', error);
    }
    return null;
  };

  const fetchReadme = async () => {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${repository.full_name}/readme`,
        {
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            ...(githubToken && { 'Authorization': `token ${githubToken}` })
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        return atob(data.content);
      }
    } catch (error) {
      console.error('Error fetching README:', error);
    }
    return null;
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const analysis = await generateDeepAnalysis();
      setAnalysisData(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedItem(id);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const exportAnalysis = () => {
    if (!analysisData) return;
    
    const exportData = {
      repository: repository.name,
      analyzedAt: new Date().toISOString(),
      analysis: analysisData
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${repository.name}-ai-analysis.json`;
    a.click();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'architecture': return <Code className="w-5 h-5" />;
      case 'performance': return <Zap className="w-5 h-5" />;
      case 'security': return <Shield className="w-5 h-5" />;
      case 'maintainability': return <Users className="w-5 h-5" />;
      case 'opportunity': return <Target className="w-5 h-5" />;
      default: return <Brain className="w-5 h-5" />;
    }
  };

  useEffect(() => {
    if (openaiKey && repository) {
      runAnalysis();
    }
  }, [repository, openaiKey]);

  if (!openaiKey) {
    return (
      <div className="p-8 text-center">
        <Brain className="w-16 h-16 mx-auto mb-4 text-purple-400" />
        <h3 className="text-xl font-bold mb-2">AI Analysis Requires OpenAI API Key</h3>
        <p className="text-gray-400 mb-4">
          Add your OpenAI API key to environment variables to unlock deep AI insights
        </p>
        <code className="bg-gray-800/50 px-4 py-2 rounded text-sm">
          VITE_OPENAI_API_KEY=sk-proj-your_key_here
        </code>
      </div>
    );
  }

  const messages = [
    { 
      title: "Deep AI Analysis in Progress", 
      subtitle: "AI is reading your code... without judgment (mostly)",
      tip: "Take a deep breath in... and out... Your code is fine, probably."
    },
    { 
      title: "Analyzing Architecture Patterns", 
      subtitle: "Looking for spaghetti code... hopefully finding linguine instead",
      tip: "Remember: Even Google started with messy code. You're in good company."
    },
    { 
      title: "Scanning for Security Issues", 
      subtitle: "Checking if you stored passwords in comments (we won't tell)",
      tip: "Fun fact: 60% of developers have accidentally committed API keys. It's okay, we've all been there."
    },
    { 
      title: "Evaluating Performance", 
      subtitle: "Counting nested loops... please be under 10",
      tip: "While you wait: Stand up, stretch, touch your toes. Your back will thank you."
    },
    { 
      title: "Generating Recommendations", 
      subtitle: "Teaching AI to be constructive, not destructive",
      tip: "Remember: Every expert was once a beginner. Your code is a journey, not a destination."
    }
  ];

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % messages.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [loading, messages.length]);

  if (loading) {
    if (showBreathing) {
      return <BreatheWithCode onComplete={() => setShowBreathing(false)} />;
    }

    return (
      <div className="p-8 text-center max-w-2xl mx-auto">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="w-20 h-20 mx-auto mb-6"
        >
          <Brain className="w-full h-full text-purple-400" />
        </motion.div>
        
        <AnimatePresence mode="wait">
          <motion.div
            key={messageIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              {messages[messageIndex].title}
            </h3>
            <p className="text-gray-400 text-lg mb-6">
              {messages[messageIndex].subtitle}
            </p>
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
              <p className="text-purple-300 text-sm italic">
                💭 {messages[messageIndex].tip}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
        
        <div className="mt-8">
          <div className="w-full bg-gray-700/30 rounded-full h-2 mb-2">
            <motion.div
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "90%" }}
              transition={{ duration: 30, ease: "easeInOut" }}
            />
          </div>
          <p className="text-xs text-gray-500">This might take a moment... AI is thinking really hard</p>
        </div>

        <motion.div
          className="mt-6 text-purple-400"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Clock className="w-6 h-6 mx-auto" />
        </motion.div>

        {/* Breathe with Code button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          onClick={() => setShowBreathing(true)}
          className="mt-8 px-6 py-3 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl 
                     border border-purple-500/30 hover:border-purple-500/50 transition-all
                     flex items-center gap-2 mx-auto group"
        >
          <Wind className="w-5 h-5 text-purple-400 group-hover:animate-pulse" />
          <span className="text-purple-300 font-medium">Try Breathe with Code</span>
        </motion.button>
        <p className="text-xs text-gray-500 mt-2">A mindfulness exercise while you wait</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-red-400" />
        <h3 className="text-xl font-bold mb-2 text-red-400">Analysis Failed</h3>
        <p className="text-gray-400 mb-4">{error}</p>
        <button
          onClick={runAnalysis}
          className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-2 mx-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Analysis
        </button>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="p-8 text-center">
        <button
          onClick={runAnalysis}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-lg transition-all flex items-center gap-3 mx-auto text-lg font-semibold"
        >
          <Brain className="w-6 h-6" />
          Start Deep AI Analysis
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with Export */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            Deep AI Analysis
          </h2>
          <p className="text-gray-400">Comprehensive insights and recommendations</p>
        </div>
        <button
          onClick={exportAnalysis}
          className="px-4 py-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Analysis
        </button>
      </div>

      {/* Score Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Innovation', score: analysisData.innovationScore, icon: Rocket, color: 'purple' },
          { label: 'Market Viability', score: analysisData.marketViability, icon: TrendingUp, color: 'blue' },
          { label: 'Scalability', score: analysisData.scalabilityScore, icon: GitBranch, color: 'green' },
          { label: 'Tech Debt', score: 100 - analysisData.technicalDebt, icon: Code, color: 'orange' }
        ].map((metric) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="prismatic p-4 rounded-xl text-center"
          >
            <metric.icon className={`w-8 h-8 mx-auto mb-2 text-${metric.color}-400`} />
            <div className={`text-2xl font-bold text-${metric.color}-400`}>
              {metric.score}/100
            </div>
            <div className="text-sm text-gray-400">{metric.label}</div>
          </motion.div>
        ))}
      </div>

      {/* AI Insights */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-400" />
          AI Insights ({analysisData.insights.length})
        </h3>
        <div className="space-y-4">
          {analysisData.insights
            .sort((a, b) => b.priority - a.priority)
            .map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`prismatic p-6 rounded-xl border ${getSeverityColor(insight.severity)}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    {getTypeIcon(insight.type)}
                    <div>
                      <h4 className="font-bold text-lg">{insight.title}</h4>
                      <p className="text-gray-300 text-sm">
                        Priority: {insight.priority}/10 • Est. Time: {insight.estimatedTime}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(insight.severity)}`}>
                    {insight.severity.toUpperCase()}
                  </span>
                </div>
                
                <p className="text-gray-300 mb-3">{insight.description}</p>
                
                <div className="mb-3">
                  <strong className="text-orange-400">Impact:</strong>
                  <p className="text-gray-300 text-sm mt-1">{insight.impact}</p>
                </div>
                
                <div className="mb-4">
                  <strong className="text-green-400">Solution:</strong>
                  <p className="text-gray-300 text-sm mt-1">{insight.solution}</p>
                </div>

                {insight.codeExample && (
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <strong className="text-blue-400">Code Example:</strong>
                      <button
                        onClick={() => copyToClipboard(insight.codeExample!, `code-${index}`)}
                        className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
                      >
                        {copiedItem === `code-${index}` ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedItem === `code-${index}` ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <pre className="bg-gray-900/50 p-3 rounded text-sm overflow-x-auto">
                      <code>{insight.codeExample}</code>
                    </pre>
                  </div>
                )}

                {insight.resources.length > 0 && (
                  <div>
                    <strong className="text-purple-400">Resources:</strong>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {insight.resources.map((resource, idx) => (
                        <a
                          key={idx}
                          href={resource}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Resource {idx + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
        </div>
      </div>

      {/* Tech Stack Recommendations */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-400" />
          Tech Stack Recommendations ({analysisData.techStackRecommendations.length})
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {analysisData.techStackRecommendations.map((rec, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="prismatic p-6 rounded-xl"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-lg flex items-center gap-2">
                    {rec.name}
                    {rec.openSource && (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded">
                        Open Source
                      </span>
                    )}
                  </h4>
                  <p className="text-sm text-gray-400">{rec.category} • {rec.license}</p>
                </div>
                {rec.githubStars && (
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-4 h-4" />
                    <span className="text-sm">{rec.githubStars.toLocaleString()}</span>
                  </div>
                )}
              </div>
              
              <p className="text-gray-300 text-sm mb-3">{rec.description}</p>
              
              <div className="mb-3">
                <strong className="text-green-400 text-sm">Benefits:</strong>
                <ul className="text-gray-300 text-sm mt-1 list-disc list-inside">
                  {rec.benefits.map((benefit, idx) => (
                    <li key={idx}>{benefit}</li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className={`px-2 py-1 rounded ${
                  rec.migrationEffort === 'low' ? 'bg-green-500/20 text-green-400' :
                  rec.migrationEffort === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {rec.migrationEffort} effort
                </span>
                
                {rec.integrationExample && (
                  <button
                    onClick={() => copyToClipboard(rec.integrationExample!, `integration-${index}`)}
                    className="text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                  >
                    {copiedItem === `integration-${index}` ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    Copy Install
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Competitive Analysis */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-orange-400" />
          Competitive Analysis
        </h3>
        <div className="prismatic p-6 rounded-xl">
          <div className="mb-6">
            <h4 className="font-bold text-lg mb-2 text-orange-400">Market Position</h4>
            <p className="text-gray-300">{analysisData.competitiveAnalysis.marketPosition}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-bold text-lg mb-3 text-green-400">Your Differentiators</h4>
              <ul className="space-y-2">
                {analysisData.competitiveAnalysis.differentiators.map((diff, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{diff}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-3 text-blue-400">Market Opportunities</h4>
              <ul className="space-y-2">
                {analysisData.competitiveAnalysis.opportunities.map((opp, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Rocket className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-300 text-sm">{opp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {analysisData.competitiveAnalysis.similarRepos.length > 0 && (
            <div>
              <h4 className="font-bold text-lg mb-3 text-purple-400">Similar Repositories</h4>
              <div className="space-y-3">
                {analysisData.competitiveAnalysis.similarRepos.map((repo, index) => (
                  <div key={index} className="bg-gray-800/30 p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-semibold">{repo.name}</h5>
                      <div className="flex items-center gap-1 text-yellow-400 text-sm">
                        <Star className="w-3 h-3" />
                        {repo.stars.toLocaleString()}
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{repo.description}</p>
                    <div className="grid md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <strong className="text-green-400">Their Advantages:</strong>
                        <ul className="text-gray-300 mt-1">
                          {repo.advantages.map((adv, idx) => (
                            <li key={idx}>• {adv}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <strong className="text-red-400">Their Weaknesses:</strong>
                        <ul className="text-gray-300 mt-1">
                          {repo.disadvantages.map((dis, idx) => (
                            <li key={idx}>• {dis}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Next Milestones */}
      <div>
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-green-400" />
          Next Milestones
        </h3>
        <div className="prismatic p-6 rounded-xl">
          <div className="mb-4">
            <strong className="text-purple-400">Estimated Value Add:</strong>
            <span className="text-xl font-bold text-green-400 ml-2">
              {analysisData.estimatedValueAdd}
            </span>
          </div>
          <div className="space-y-3">
            {analysisData.nextMilestones.map((milestone, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-400 to-blue-400 flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </div>
                <p className="text-gray-300 flex-1">{milestone}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeAnalysisTab;