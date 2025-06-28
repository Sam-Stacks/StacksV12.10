// AI Insights Tab - OpenAI + GitHub context for intelligent recommendations
interface AIInsight {
  category: 'architecture' | 'performance' | 'security' | 'features' | 'tools';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  effort: 'quick' | 'moderate' | 'complex';
  impact: string;
  actionItems: string[];
  links?: string[];
}

const generateAIInsights = async (repoData: any, openaiKey: string): Promise<AIInsight[]> => {
  const context = `
Repository: ${repoData.name}
Description: ${repoData.description}
Language: ${repoData.language} (${repoData.languages?.TypeScript || 0}% TypeScript)
Size: ${repoData.size}KB
Recent commits: ${repoData.recentCommits?.slice(0, 5).map((c: any) => c.commit.message).join(', ')}
File structure: ${repoData.fileStructure || 'React + TypeScript + Vite'}
Dependencies: ${repoData.dependencies || 'React, TypeScript, Tailwind, Vite'}
Current issues: ${repoData.issues?.length || 0} open issues
Last updated: ${repoData.updated_at}
`;

  const prompts = [
    {
      category: 'architecture' as const,
      prompt: `${context}\n\nAnalyze this repository's architecture and suggest 2-3 specific improvements for scalability and maintainability. Focus on practical, actionable recommendations.`
    },
    {
      category: 'performance' as const,
      prompt: `${context}\n\nIdentify 2-3 performance optimization opportunities for this repository. Consider bundle size, loading times, and runtime efficiency.`
    },
    {
      category: 'security' as const,
      prompt: `${context}\n\nAssess security considerations for this repository and recommend 2-3 specific security improvements or best practices to implement.`
    },
    {
      category: 'tools' as const,
      prompt: `${context}\n\nRecommend 3-4 open-source tools, GitHub Actions, or integrations that would enhance this repository's development workflow. Prioritize tools that integrate well with GitHub.`
    }
  ];

  const insights: AIInsight[] = [];

  for (const { category, prompt } of prompts) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a senior developer providing specific, actionable recommendations for GitHub repositories. Always include concrete next steps and prioritize open-source solutions.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || '';
      
      // Parse AI response into structured insights
      const parsedInsights = parseAIResponse(aiResponse, category);
      insights.push(...parsedInsights);
      
    } catch (error) {
      console.error(`Failed to generate ${category} insights:`, error);
      // Fallback to predefined insights
      insights.push(...getFallbackInsights(category, repoData));
    }
  }

  return insights;
};

const parseAIResponse = (response: string, category: AIInsight['category']): AIInsight[] => {
  // Simple parsing - in production, you'd want more sophisticated parsing
  const sections = response.split('\n\n').filter(s => s.trim());
  
  return sections.slice(0, 3).map((section, index) => {
    const lines = section.split('\n').filter(l => l.trim());
    const title = lines[0]?.replace(/^\d+\.\s*/, '').replace(/^#+\s*/, '') || `${category} Recommendation ${index + 1}`;
    const description = lines.slice(1).join(' ').slice(0, 200) + '...';
    
    return {
      category,
      title,
      description,
      priority: index === 0 ? 'high' : index === 1 ? 'medium' : 'low',
      effort: ['quick', 'moderate', 'complex'][index % 3] as any,
      impact: ['High impact on code quality', 'Moderate improvement', 'Long-term benefit'][index % 3],
      actionItems: extractActionItems(section),
      links: extractLinks(section)
    };
  });
};

const extractActionItems = (text: string): string[] => {
  const actionPattern = /(?:implement|add|install|configure|setup|create|use)\s+[^.]+/gi;
  const matches = text.match(actionPattern) || [];
  return matches.slice(0, 3).map(item => item.trim());
};

const extractLinks = (text: string): string[] => {
  const urlPattern = /https?:\/\/[^\s)]+/g;
  return text.match(urlPattern) || [];
};

const getFallbackInsights = (category: AIInsight['category'], repoData: any): AIInsight[] => {
  const fallbacks = {
    architecture: [
      {
        title: 'Implement Component Architecture Patterns',
        description: 'Consider adopting compound components and render props patterns for better reusability',
        actionItems: ['Create a design system', 'Implement compound components', 'Add TypeScript strict mode']
      }
    ],
    performance: [
      {
        title: 'Bundle Optimization with Vite',
        description: 'Leverage Vite\'s built-in optimizations and add bundle analysis',
        actionItems: ['Add rollup-plugin-analyzer', 'Implement code splitting', 'Enable tree shaking']
      }
    ],
    security: [
      {
        title: 'Security Hardening',
        description: 'Implement security best practices for GitHub repositories',
        actionItems: ['Enable branch protection', 'Add CodeQL analysis', 'Setup Dependabot']
      }
    ],
    tools: [
      {
        title: 'GitHub Actions Integration',
        description: 'Automate testing, building, and deployment with GitHub Actions',
        actionItems: ['Setup CI/CD pipeline', 'Add automated testing', 'Enable auto-deployment']
      }
    ]
  };

  return (fallbacks[category] || []).map(item => ({
    category,
    priority: 'medium' as const,
    effort: 'moderate' as const,
    impact: 'Improves development workflow',
    links: [],
    ...item
  }));
};

const AIInsightsTab = ({ repoData, openaiKey }: { repoData: any; openaiKey?: string }) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (openaiKey) {
      generateAIInsights(repoData, openaiKey)
        .then(setInsights)
        .finally(() => setLoading(false));
    } else {
      // Use fallback insights when no API key
      const fallbackInsights = [
        ...getFallbackInsights('architecture', repoData),
        ...getFallbackInsights('performance', repoData),
        ...getFallbackInsights('security', repoData),
        ...getFallbackInsights('tools', repoData)
      ];
      setInsights(fallbackInsights);
      setLoading(false);
    }
  }, [repoData, openaiKey]);

  const filteredInsights = selectedCategory === 'all' 
    ? insights 
    : insights.filter(insight => insight.category === selectedCategory);

  if (loading) return <div className="animate-pulse">🤖 Generating AI-powered insights...</div>;

  return (
    <div className="space-y-6">
      {/* API Key Notice */}
      {!openaiKey && (
        <div className="prismatic p-4 border-l-4 border-yellow-500">
          <div className="flex items-center gap-2 text-yellow-400">
            <span>⚠️</span>
            <strong>Demo Mode</strong>
          </div>
          <p className="text-sm mt-1">
            Add your OpenAI API key in settings for personalized AI recommendations. 
            Showing sample insights for now.
          </p>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['all', 'architecture', 'performance', 'security', 'tools'].map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg transition-all ${
              selectedCategory === category
                ? 'bg-blue-500/30 text-blue-400'
                : 'bg-black/20 text-gray-400 hover:text-white'
            }`}
          >
            {category === 'all' ? '🎯 All' : 
             category === 'architecture' ? '🏗️ Architecture' :
             category === 'performance' ? '⚡ Performance' :
             category === 'security' ? '🔒 Security' : '🛠️ Tools'}
          </button>
        ))}
      </div>

      {/* Insights Grid */}
      <div className="grid gap-6">
        {filteredInsights.map((insight, index) => (
          <div key={index} className="prismatic p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">
                  {insight.category === 'architecture' ? '🏗️' :
                   insight.category === 'performance' ? '⚡' :
                   insight.category === 'security' ? '🔒' :
                   insight.category === 'features' ? '✨' : '🛠️'}
                </span>
                <div>
                  <h3 className="font-bold text-lg">{insight.title}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`px-2 py-1 rounded text-xs ${
                      insight.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                      insight.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {insight.priority.toUpperCase()} PRIORITY
                    </span>
                    <span className="text-xs text-gray-400">
                      {insight.effort} effort • {insight.impact}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-gray-300 mb-4">{insight.description}</p>

            {/* Action Items */}
            {insight.actionItems.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-sm text-gray-400 mb-2">📋 Action Items</h4>
                <div className="space-y-2">
                  {insight.actionItems.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Links */}
            {insight.links && insight.links.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {insight.links.map((link, linkIndex) => (
                  <a
                    key={linkIndex}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded hover:bg-blue-500/30"
                  >
                    🔗 Resource
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Implementation Roadmap */}
      <div className="prismatic p-6">
        <h3 className="font-bold text-lg mb-4">🗺️ Implementation Roadmap</h3>
        <div className="space-y-3">
          {['high', 'medium', 'low'].map(priority => {
            const priorityInsights = insights.filter(i => i.priority === priority);
            if (priorityInsights.length === 0) return null;
            
            return (
              <div key={priority}>
                <h4 className={`font-medium mb-2 ${
                  priority === 'high' ? 'text-red-400' :
                  priority === 'medium' ? 'text-yellow-400' : 'text-green-400'
                }`}>
                  {priority === 'high' ? '🔥 This Week' :
                   priority === 'medium' ? '📅 This Month' : '🌙 Long Term'}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-4">
                  {priorityInsights.map((insight, index) => (
                    <div key={index} className="text-sm bg-black/20 rounded p-2">
                      {insight.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};