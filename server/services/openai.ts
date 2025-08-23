import OpenAI from "openai";

interface CodeQualityData {
  totalFiles: number;
  totalLines: number;
  averageComplexity: number;
  codeSmells: string[];
  securityIssues: string[];
  performanceIssues: string[];
  maintainabilityScore: number;
}

interface AIRecommendations {
  toolRecommendations: Array<{
    category: string;
    tool: string;
    reason: string;
    implementation: string;
    priority: string;
    estimatedImpact: string;
    codeExample?: string;
    urgencyScore?: number;
  }>;
  frameworkSuggestions: Array<{
    gap: string;
    suggestion: string;
    reasoning: string;
    implementation: string;
    alternatives: string[];
    marketDemand: string;
  }>;
  alternativeIdeas: Array<{
    idea: string;
    reasoning: string;
    marketOpportunity: string;
    implementationEffort: string;
    revenueModel: string;
    targetAudience: string;
  }>;
  architectureImprovements: Array<{
    area: string;
    improvement: string;
    reasoning: string;
    implementation: string;
    priority: string;
    effort: string;
  }>;
  quickWins: Array<{
    action: string;
    impact: string;
    timeRequired: string;
    command?: string;
  }>;
}

interface TimelineAction {
  action: string;
  impact?: string;
  timeRequired?: string;
  command?: string;
}

export class OpenAIService {
  private openai: OpenAI | null = null;

  initialize(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  async generateRecommendations(
    analysisData: CodeQualityData,
    repoName: string,
    repoDescription?: string
  ): Promise<AIRecommendations> {
    if (!this.openai) {
      throw new Error('OpenAI API key not configured');
    }

    const prompt = `
You are an expert software architect and developer. Analyze the following code quality metrics and provide detailed, actionable recommendations.

Repository: ${repoName}
${repoDescription ? `Description: ${repoDescription}` : ''}

Code Quality Metrics:
- Total Files: ${analysisData.totalFiles}
- Total Lines: ${analysisData.totalLines}
- Average Complexity: ${analysisData.averageComplexity.toFixed(2)}
- Maintainability Score: ${analysisData.maintainabilityScore}/100
- Code Smells: ${analysisData.codeSmells.length > 0 ? analysisData.codeSmells.join(', ') : 'None detected'}
- Security Issues: ${analysisData.securityIssues.length > 0 ? analysisData.securityIssues.join(', ') : 'None detected'}
- Performance Issues: ${analysisData.performanceIssues.length > 0 ? analysisData.performanceIssues.join(', ') : 'None detected'}

Based on these metrics, provide recommendations in the following JSON format:
{
  "toolRecommendations": [
    {
      "category": "Testing/Linting/Security/etc",
      "tool": "Tool name",
      "reason": "Why this tool is needed based on the analysis",
      "implementation": "Step-by-step implementation guide",
      "priority": "High/Medium/Low",
      "estimatedImpact": "Expected improvement",
      "codeExample": "Example command or code snippet",
      "urgencyScore": 1-10
    }
  ],
  "frameworkSuggestions": [
    {
      "gap": "What's missing or could be improved",
      "suggestion": "Framework or library name",
      "reasoning": "Why this would help",
      "implementation": "How to implement",
      "alternatives": ["Alternative 1", "Alternative 2"],
      "marketDemand": "High/Medium/Low"
    }
  ],
  "alternativeIdeas": [
    {
      "idea": "New feature or product direction",
      "reasoning": "Why this makes sense",
      "marketOpportunity": "Market analysis",
      "implementationEffort": "Easy/Medium/Hard",
      "revenueModel": "How to monetize",
      "targetAudience": "Who would use this"
    }
  ],
  "architectureImprovements": [
    {
      "area": "Area of improvement",
      "improvement": "Specific improvement",
      "reasoning": "Why it's needed",
      "implementation": "How to implement",
      "priority": "High/Medium/Low",
      "effort": "Time estimate"
    }
  ],
  "quickWins": [
    {
      "action": "Quick improvement",
      "impact": "Expected benefit",
      "timeRequired": "Time estimate",
      "command": "Optional command to run"
    }
  ]
}

Focus on practical, implementable recommendations based on the actual issues found. Prioritize based on impact and effort.`;

    try {
      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are an expert software architect providing detailed code analysis and recommendations. Always respond with valid JSON."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 2000
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('No content received from OpenAI');
      }

      const recommendations = JSON.parse(content) as AIRecommendations;
      
      // Add implementation timeline and ROI estimate
      const enhancedRecommendations = {
        ...recommendations,
        implementationTimeline: this.generateTimeline(recommendations),
        roiEstimate: this.calculateROI(recommendations, analysisData)
      };

      return enhancedRecommendations;
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      throw new Error('Failed to generate AI recommendations');
    }
  }

  private generateTimeline(recommendations: AIRecommendations) {
    const timeline = {
      week1: [] as TimelineAction[],
      week2: [] as TimelineAction[],
      month1: [] as TimelineAction[],
      quarter1: [] as TimelineAction[]
    };

    // Add quick wins to week 1
    recommendations.quickWins.forEach((qw, index) => {
      if (index < 2) timeline.week1.push({ action: qw.action });
    });

    // Add high priority tools to week 1-2
    recommendations.toolRecommendations
      .filter(t => t.priority === 'High')
      .forEach((tool, index) => {
        if (index < 1) timeline.week1.push({ tool: tool.tool });
        else timeline.week2.push({ tool: tool.tool });
      });

    // Add architecture improvements to month 1
    recommendations.architectureImprovements
      .filter(a => a.priority === 'High' || a.priority === 'Medium')
      .forEach((imp, index) => {
        if (index < 2) timeline.month1.push({ improvement: imp.improvement });
      });

    // Add framework suggestions to quarter 1
    recommendations.frameworkSuggestions.forEach((fs, index) => {
      if (index < 2) timeline.quarter1.push({ suggestion: fs.suggestion });
    });

    return timeline;
  }

  private calculateROI(recommendations: AIRecommendations, analysisData: CodeQualityData) {
    // Estimate time investment
    let totalHours = 0;
    totalHours += recommendations.quickWins.length * 0.5; // 30 min per quick win
    totalHours += recommendations.toolRecommendations.filter(t => t.priority === 'High').length * 4;
    totalHours += recommendations.architectureImprovements.length * 16;
    totalHours += recommendations.frameworkSuggestions.length * 40;

    // Estimate time savings per week
    const complexityReduction = Math.min(analysisData.averageComplexity * 0.5, 5);
    const issueReduction = (analysisData.codeSmells.length + analysisData.securityIssues.length) * 0.2;
    const weeklyTimeSavings = complexityReduction + issueReduction;

    // Calculate cost savings (assuming $100/hour developer cost)
    const monthlyCostSavings = weeklyTimeSavings * 4 * 100;

    // Quality improvement estimate
    const currentScore = analysisData.maintainabilityScore;
    const potentialScore = Math.min(currentScore + 30, 95);
    const qualityImprovement = ((potentialScore - currentScore) / currentScore * 100).toFixed(0);

    return {
      timeInvestment: `${totalHours} hours`,
      timeSavings: `${weeklyTimeSavings.toFixed(1)} hours/week`,
      costSavings: `$${monthlyCostSavings.toFixed(0)}/month`,
      qualityImprovement: `${qualityImprovement}% improvement`
    };
  }
}

export const openAIService = new OpenAIService();