import OpenAI from 'openai';

class RecommendationsEngine {
  constructor() {
    this.openaiClient = null;
  }

  setOpenAIKey(apiKey) {
    if (apiKey) {
      this.openaiClient = new OpenAI({ apiKey });
    }
  }

  async generateRecommendations(analysisData, repoName, repoDescription = '') {
    console.log('🧠 GENERATING AI RECOMMENDATIONS...');
    
    try {
      if (!this.openaiClient) {
        console.log('⚠️ No OpenAI key provided, generating basic recommendations');
        return this.generateBasicRecommendations(analysisData, repoName);
      }

      // Create comprehensive prompt with real analysis data
      const prompt = this.createRecommendationsPrompt(analysisData, repoName, repoDescription);
      
      console.log('🔄 Sending recommendations request to OpenAI...');
      
      const response = await this.openaiClient.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a senior software architect and product strategist. Analyze real code quality data and generate intelligent, actionable recommendations. Focus on:
            
            1. TOOL RECOMMENDATIONS - Specific tools/libraries to address detected issues
            2. FRAMEWORK SUGGESTIONS - Missing functionality and how to implement it
            3. ALTERNATIVE IDEAS - Creative pivots and opportunities based on current code
            4. ARCHITECTURE IMPROVEMENTS - Specific refactoring suggestions
            
            Return valid JSON only with practical, implementable suggestions.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2500
      });

      const content = response.choices[0].message.content;
      
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const recommendations = JSON.parse(jsonMatch[0]);
        
        console.log('✅ AI Recommendations generated:', {
          toolRecommendations: recommendations.toolRecommendations?.length || 0,
          frameworkSuggestions: recommendations.frameworkSuggestions?.length || 0,
          alternativeIdeas: recommendations.alternativeIdeas?.length || 0,
          architectureImprovements: recommendations.architectureImprovements?.length || 0
        });

        return this.enhanceRecommendations(recommendations, analysisData);
      }
      
      throw new Error('Failed to parse OpenAI recommendations response');
    } catch (error) {
      console.error('❌ AI recommendations generation failed:', error);
      return this.generateBasicRecommendations(analysisData, repoName);
    }
  }

  createRecommendationsPrompt(analysisData, repoName, repoDescription) {
    const { eslint, duplicateCode, complexity, typescript, fileAnalysis, technicalDebt } = analysisData;
    
    return `Analyze repository "${repoName}" and generate intelligent recommendations:

REPOSITORY CONTEXT:
- Name: ${repoName}
- Description: ${repoDescription}
- Overall Quality Score: ${analysisData.overallScore}/100

REAL CODE QUALITY DATA:
📊 ESLINT ANALYSIS:
- Files Analyzed: ${eslint.totalFiles}
- Errors: ${eslint.totalErrors}
- Warnings: ${eslint.totalWarnings}
- Fixable Issues: ${eslint.fixableIssues}
- Top Issues: ${eslint.topRules.slice(0, 3).map(rule => `${rule.rule} (${rule.count}x)`).join(', ')}

🔍 DUPLICATE CODE:
- Duplication Percentage: ${duplicateCode.percentage}%
- Duplicate Blocks: ${duplicateCode.blocks.length}
- Total Lines: ${duplicateCode.totalLines}

🕸️ COMPLEXITY:
- Circular Dependencies: ${complexity.circularDependencies.length}
- Orphaned Files: ${complexity.orphanedFiles.length}
- Dependency Count: ${complexity.dependencyCount}

📘 TYPESCRIPT:
- Errors: ${typescript.errors}
- Warnings: ${typescript.warnings}
- Type Issues: ${typescript.issues.length}

📁 FILE ANALYSIS:
- Total Files: ${fileAnalysis.totalFiles}
- Average File Size: ${fileAnalysis.averageFileSize} chars
- Large Files: ${fileAnalysis.largestFiles.length} files over 300 lines

💰 TECHNICAL DEBT:
- Total Hours: ${technicalDebt.hours}
- Estimated Cost: ${technicalDebt.cost}
- Breakdown: ESLint(${technicalDebt.breakdown.eslint}h), Duplicates(${technicalDebt.breakdown.duplicates}h), Complexity(${technicalDebt.breakdown.complexity}h), TypeScript(${technicalDebt.breakdown.typescript}h)

Generate recommendations in this JSON format:
{
  "toolRecommendations": [
    {
      "category": "Testing|Linting|State Management|Build Tools|CI/CD",
      "tool": "Specific tool name",
      "reason": "Why this tool based on analysis data",
      "implementation": "npm install command or setup steps",
      "priority": "High|Medium|Low",
      "estimatedImpact": "Time saved or quality improvement",
      "codeExample": "Brief implementation example"
    }
  ],
  "frameworkSuggestions": [
    {
      "gap": "Missing functionality detected",
      "suggestion": "Specific framework/library",
      "reasoning": "Why this addresses the gap",
      "implementation": "How to implement",
      "alternatives": ["Alternative options"],
      "marketDemand": "High|Medium|Low"
    }
  ],
  "alternativeIdeas": [
    {
      "idea": "Creative pivot opportunity",
      "reasoning": "Based on current code patterns",
      "marketOpportunity": "Market potential",
      "implementationEffort": "Low|Medium|High",
      "revenueModel": "How to monetize",
      "targetAudience": "Who would use this"
    }
  ],
  "architectureImprovements": [
    {
      "area": "Specific code area to improve",
      "improvement": "What to change",
      "reasoning": "Why this improves the codebase",
      "implementation": "Step-by-step approach",
      "priority": "High|Medium|Low",
      "effort": "Hours or days estimate"
    }
  ],
  "quickWins": [
    {
      "action": "Immediate action to take",
      "impact": "Expected improvement",
      "timeRequired": "Minutes or hours",
      "command": "Exact command to run if applicable"
    }
  ]
}

Focus on ACTIONABLE recommendations based on the REAL analysis data provided.`;
  }

  generateBasicRecommendations(analysisData, repoName) {
    console.log('📋 Generating basic recommendations without AI...');
    
    const { eslint, duplicateCode, complexity, typescript, fileAnalysis, technicalDebt } = analysisData;
    
    const recommendations = {
      toolRecommendations: [],
      frameworkSuggestions: [],
      alternativeIdeas: [],
      architectureImprovements: [],
      quickWins: []
    };

    // Tool recommendations based on analysis
    if (eslint.totalErrors > 0 || eslint.totalWarnings > 0) {
      recommendations.toolRecommendations.push({
        category: "Linting",
        tool: "ESLint with Prettier",
        reason: `Found ${eslint.totalErrors} errors and ${eslint.totalWarnings} warnings`,
        implementation: "npm install --save-dev eslint prettier eslint-config-prettier",
        priority: "High",
        estimatedImpact: `Fix ${eslint.fixableIssues} issues automatically`,
        codeExample: "// .eslintrc.js\nmodule.exports = { extends: ['eslint:recommended'] }"
      });
    }

    if (!typescript.errors && fileAnalysis.totalFiles > 5) {
      recommendations.toolRecommendations.push({
        category: "Testing",
        tool: "Jest + React Testing Library",
        reason: "No testing framework detected in codebase",
        implementation: "npm install --save-dev jest @testing-library/react @testing-library/jest-dom",
        priority: "High",
        estimatedImpact: "Prevent bugs and improve code confidence",
        codeExample: "// Example test\ntest('renders component', () => { render(<App />); });"
      });
    }

    if (duplicateCode.percentage > 5) {
      recommendations.toolRecommendations.push({
        category: "Code Quality",
        tool: "SonarQube or CodeClimate",
        reason: `${duplicateCode.percentage}% code duplication detected`,
        implementation: "Set up continuous code quality monitoring",
        priority: "Medium",
        estimatedImpact: "Reduce technical debt by identifying patterns",
        codeExample: "// sonar-project.properties\nsonar.projectKey=my-project"
      });
    }

    // Framework suggestions
    if (fileAnalysis.totalFiles > 10) {
      recommendations.frameworkSuggestions.push({
        gap: "State Management",
        suggestion: "Zustand or Redux Toolkit",
        reasoning: "Large codebase likely needs centralized state management",
        implementation: "npm install zustand",
        alternatives: ["Redux Toolkit", "Jotai", "Valtio"],
        marketDemand: "High"
      });
    }

    // Architecture improvements
    if (complexity.circularDependencies.length > 0) {
      recommendations.architectureImprovements.push({
        area: "Dependency Structure",
        improvement: "Resolve circular dependencies",
        reasoning: `Found ${complexity.circularDependencies.length} circular dependencies`,
        implementation: "1. Identify shared code 2. Extract to separate modules 3. Use dependency injection",
        priority: "High",
        effort: "4-8 hours"
      });
    }

    if (fileAnalysis.largestFiles.length > 0) {
      recommendations.architectureImprovements.push({
        area: "Component Size",
        improvement: "Break down large components",
        reasoning: `${fileAnalysis.largestFiles.length} files exceed recommended size`,
        implementation: "Extract smaller, focused components with single responsibilities",
        priority: "Medium",
        effort: "2-4 hours per component"
      });
    }

    // Quick wins
    if (eslint.fixableIssues > 0) {
      recommendations.quickWins.push({
        action: "Auto-fix ESLint issues",
        impact: `Resolve ${eslint.fixableIssues} code style issues`,
        timeRequired: "2 minutes",
        command: "npx eslint . --fix"
      });
    }

    if (technicalDebt.hours > 0) {
      recommendations.quickWins.push({
        action: "Set up pre-commit hooks",
        impact: "Prevent future code quality issues",
        timeRequired: "15 minutes",
        command: "npx husky-init && npm install --save-dev lint-staged"
      });
    }

    // Alternative ideas based on codebase patterns
    if (repoName.toLowerCase().includes('dashboard') || repoName.toLowerCase().includes('admin')) {
      recommendations.alternativeIdeas.push({
        idea: "SaaS Admin Template",
        reasoning: "Dashboard components could be packaged as reusable admin template",
        marketOpportunity: "High demand for React admin templates",
        implementationEffort: "Medium",
        revenueModel: "One-time purchase or subscription",
        targetAudience: "Developers building admin interfaces"
      });
    }

    if (fileAnalysis.totalFiles > 20) {
      recommendations.alternativeIdeas.push({
        idea: "Component Library",
        reasoning: "Large codebase suggests reusable components that could be extracted",
        marketOpportunity: "Medium - internal tooling or open source",
        implementationEffort: "Medium",
        revenueModel: "Open source with paid support or enterprise features",
        targetAudience: "Development teams needing consistent UI components"
      });
    }

    return recommendations;
  }

  enhanceRecommendations(recommendations, analysisData) {
    // Add priority scoring based on analysis data
    const { eslint, duplicateCode, complexity, typescript, technicalDebt } = analysisData;
    
    // Enhance tool recommendations with priority scoring
    if (recommendations.toolRecommendations) {
      recommendations.toolRecommendations.forEach(rec => {
        if (rec.category === 'Linting' && eslint.totalErrors > 10) {
          rec.priority = 'Critical';
          rec.urgencyScore = 95;
        } else if (rec.category === 'Testing' && technicalDebt.hours > 20) {
          rec.urgencyScore = 85;
        } else if (rec.category === 'Code Quality' && duplicateCode.percentage > 15) {
          rec.urgencyScore = 80;
        }
      });
    }

    // Add implementation timeline
    recommendations.implementationTimeline = {
      week1: recommendations.quickWins?.slice(0, 3) || [],
      week2: recommendations.toolRecommendations?.filter(r => r.priority === 'High').slice(0, 2) || [],
      month1: recommendations.architectureImprovements?.filter(r => r.priority === 'High') || [],
      quarter1: recommendations.frameworkSuggestions?.slice(0, 2) || []
    };

    // Add ROI estimates
    recommendations.roiEstimate = {
      timeInvestment: `${Math.ceil(technicalDebt.hours * 0.3)} hours`,
      timeSavings: `${technicalDebt.hours} hours`,
      costSavings: technicalDebt.cost,
      qualityImprovement: `${Math.min(30, Math.floor(technicalDebt.hours / 2))} point quality score increase`
    };

    return recommendations;
  }
}

export const recommendationsEngine = new RecommendationsEngine();