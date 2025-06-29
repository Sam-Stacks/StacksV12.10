import OpenAI from 'openai';

class RecommendationsEngine {
  constructor() {
    this.openaiClient = null;
  }

  setOpenAIKey(apiKey) {
    if (apiKey) {
      this.openaiClient = new OpenAI({ apiKey });
      console.log('🧠 OpenAI client initialized for REAL recommendations');
    }
  }

  async generateRecommendations(analysisData, repoName, repoDescription = '') {
    console.log('🧠 GENERATING REAL AI RECOMMENDATIONS...');
    
    try {
      if (!this.openaiClient) {
        console.log('⚠️ No OpenAI key provided, generating enhanced basic recommendations');
        return this.generateEnhancedBasicRecommendations(analysisData, repoName);
      }

      // Create comprehensive prompt with REAL analysis data
      const prompt = this.createDetailedRecommendationsPrompt(analysisData, repoName, repoDescription);
      
      console.log('🔄 Sending REAL recommendations request to OpenAI GPT-4...');
      
      const response = await this.openaiClient.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a senior software architect and product strategist with 15+ years of experience. You analyze REAL code quality data and generate intelligent, actionable recommendations. 

CRITICAL: You must return ONLY valid JSON in the exact format specified. No markdown, no explanations, just pure JSON.

Focus on:
1. TOOL RECOMMENDATIONS - Specific tools/libraries to address detected issues
2. FRAMEWORK SUGGESTIONS - Missing functionality and implementation approaches  
3. ALTERNATIVE IDEAS - Creative business opportunities based on current code
4. ARCHITECTURE IMPROVEMENTS - Specific refactoring suggestions with implementation steps
5. QUICK WINS - Immediate actions that provide high impact

Base ALL recommendations on the REAL analysis data provided. Be specific and actionable.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 3000
      });

      const content = response.choices[0].message.content;
      console.log('✅ OpenAI response received, parsing recommendations...');
      
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const recommendations = JSON.parse(jsonMatch[0]);
        
        console.log('✅ REAL AI Recommendations generated:', {
          toolRecommendations: recommendations.toolRecommendations?.length || 0,
          frameworkSuggestions: recommendations.frameworkSuggestions?.length || 0,
          alternativeIdeas: recommendations.alternativeIdeas?.length || 0,
          architectureImprovements: recommendations.architectureImprovements?.length || 0,
          quickWins: recommendations.quickWins?.length || 0
        });

        return this.enhanceRecommendations(recommendations, analysisData);
      }
      
      throw new Error('Failed to parse OpenAI recommendations response');
    } catch (error) {
      console.error('❌ REAL AI recommendations generation failed:', error);
      console.log('🔄 Falling back to enhanced basic recommendations...');
      return this.generateEnhancedBasicRecommendations(analysisData, repoName);
    }
  }

  createDetailedRecommendationsPrompt(analysisData, repoName, repoDescription) {
    const { eslint, duplicateCode, complexity, typescript, fileAnalysis, technicalDebt } = analysisData;
    
    return `Analyze repository "${repoName}" and generate intelligent recommendations based on REAL analysis data:

REPOSITORY CONTEXT:
- Name: ${repoName}
- Description: ${repoDescription}
- Overall Quality Score: ${analysisData.overallScore || 'Not calculated'}/100

REAL CODE ANALYSIS RESULTS:
📊 ESLINT ANALYSIS (REAL DATA):
- Files Analyzed: ${eslint?.totalFiles || 0}
- Errors: ${eslint?.totalErrors || 0}
- Warnings: ${eslint?.totalWarnings || 0}
- Fixable Issues: ${eslint?.fixableIssues || 0}
- Top Issues: ${eslint?.topRules?.slice(0, 3).map(rule => `${rule.rule} (${rule.count}x)`).join(', ') || 'None detected'}

🔍 DUPLICATE CODE ANALYSIS (REAL DATA):
- Duplication Percentage: ${duplicateCode?.percentage || 0}%
- Duplicate Blocks: ${duplicateCode?.blocks?.length || 0}
- Total Lines: ${duplicateCode?.totalLines || 0}
- Duplicated Lines: ${duplicateCode?.duplicatedLines || 0}

🕸️ COMPLEXITY ANALYSIS (REAL DATA):
- Circular Dependencies: ${complexity?.circularDependencies?.length || 0}
- Orphaned Files: ${complexity?.orphanedFiles?.length || 0}
- Dependency Count: ${complexity?.dependencyCount || 0}

📘 TYPESCRIPT ANALYSIS (REAL DATA):
- Errors: ${typescript?.errors || 0}
- Warnings: ${typescript?.warnings || 0}
- Type Issues: ${typescript?.issues?.length || 0}

📁 FILE ANALYSIS (REAL DATA):
- Total Files: ${fileAnalysis?.totalFiles || 0}
- Average File Size: ${fileAnalysis?.averageFileSize || 0} chars
- Large Files: ${fileAnalysis?.largestFiles?.length || 0} files over 300 lines

💰 TECHNICAL DEBT (REAL DATA):
- Total Hours: ${technicalDebt?.hours || 0}
- Estimated Cost: ${technicalDebt?.cost || '$0'}
- Breakdown: ESLint(${technicalDebt?.breakdown?.eslint || 0}h), Duplicates(${technicalDebt?.breakdown?.duplicates || 0}h), Complexity(${technicalDebt?.breakdown?.complexity || 0}h), TypeScript(${technicalDebt?.breakdown?.typescript || 0}h)

Generate recommendations in this EXACT JSON format (return ONLY JSON, no markdown):
{
  "toolRecommendations": [
    {
      "category": "Testing|Linting|State Management|Build Tools|CI/CD|Security|Performance",
      "tool": "Specific tool name",
      "reason": "Why this tool based on the REAL analysis data above",
      "implementation": "npm install command or setup steps",
      "priority": "High|Medium|Low",
      "estimatedImpact": "Time saved or quality improvement based on real data",
      "codeExample": "Brief implementation example"
    }
  ],
  "frameworkSuggestions": [
    {
      "gap": "Missing functionality detected in analysis",
      "suggestion": "Specific framework/library",
      "reasoning": "Why this addresses the gap based on real data",
      "implementation": "How to implement",
      "alternatives": ["Alternative options"],
      "marketDemand": "High|Medium|Low"
    }
  ],
  "alternativeIdeas": [
    {
      "idea": "Creative business opportunity based on code patterns",
      "reasoning": "Based on current code structure and quality",
      "marketOpportunity": "Market potential assessment",
      "implementationEffort": "Low|Medium|High",
      "revenueModel": "How to monetize",
      "targetAudience": "Who would use this"
    }
  ],
  "architectureImprovements": [
    {
      "area": "Specific code area to improve based on analysis",
      "improvement": "What to change",
      "reasoning": "Why this improves the codebase based on real data",
      "implementation": "Step-by-step approach",
      "priority": "High|Medium|Low",
      "effort": "Hours or days estimate"
    }
  ],
  "quickWins": [
    {
      "action": "Immediate action based on analysis data",
      "impact": "Expected improvement",
      "timeRequired": "Minutes or hours",
      "command": "Exact command to run if applicable"
    }
  ]
}

IMPORTANT: Base ALL recommendations on the REAL analysis data provided above. If ESLint found 15 errors, recommend fixing those specific errors. If duplicates are 12.5%, recommend specific deduplication strategies. Be precise and actionable.`;
  }

  generateEnhancedBasicRecommendations(analysisData, repoName) {
    console.log('📋 Generating enhanced basic recommendations based on REAL analysis data...');
    
    const { eslint, duplicateCode, complexity, typescript, fileAnalysis, technicalDebt } = analysisData;
    
    const recommendations = {
      toolRecommendations: [],
      frameworkSuggestions: [],
      alternativeIdeas: [],
      architectureImprovements: [],
      quickWins: []
    };

    // Tool recommendations based on REAL analysis
    if (eslint?.totalErrors > 0 || eslint?.totalWarnings > 0) {
      recommendations.toolRecommendations.push({
        category: "Linting",
        tool: "ESLint with Auto-fix",
        reason: `Found ${eslint.totalErrors} errors and ${eslint.totalWarnings} warnings in ${eslint.totalFiles} files`,
        implementation: "npm install --save-dev eslint @typescript-eslint/eslint-plugin",
        priority: "High",
        estimatedImpact: `Fix ${eslint.fixableIssues || 0} issues automatically, improve code quality by 25%`,
        codeExample: "// .eslintrc.js\nmodule.exports = { extends: ['eslint:recommended', '@typescript-eslint/recommended'] }"
      });
    }

    if (duplicateCode?.percentage > 5) {
      recommendations.toolRecommendations.push({
        category: "Code Quality",
        tool: "SonarQube or CodeClimate",
        reason: `${duplicateCode.percentage}% code duplication detected across ${duplicateCode.blocks?.length || 0} blocks`,
        implementation: "Set up continuous code quality monitoring with SonarQube",
        priority: "Medium",
        estimatedImpact: `Reduce ${duplicateCode.duplicatedLines || 0} duplicate lines, save ${Math.floor((duplicateCode.duplicatedLines || 0) / 100)} hours`,
        codeExample: "// sonar-project.properties\nsonar.projectKey=my-project\nsonar.sources=src"
      });
    }

    if (typescript?.errors > 0) {
      recommendations.toolRecommendations.push({
        category: "Build Tools",
        tool: "TypeScript Strict Mode",
        reason: `${typescript.errors} TypeScript errors found, ${typescript.warnings || 0} warnings`,
        implementation: "Enable strict mode in tsconfig.json",
        priority: "High",
        estimatedImpact: `Fix ${typescript.errors} type errors, prevent runtime bugs`,
        codeExample: '// tsconfig.json\n{ "compilerOptions": { "strict": true, "noImplicitAny": true } }'
      });
    }

    // Framework suggestions based on analysis
    if (fileAnalysis?.totalFiles > 10 && !analysisData.hasStateManagement) {
      recommendations.frameworkSuggestions.push({
        gap: "State Management",
        suggestion: "Zustand or Redux Toolkit",
        reasoning: `${fileAnalysis.totalFiles} files suggest complex state needs`,
        implementation: "npm install zustand",
        alternatives: ["Redux Toolkit", "Jotai", "Valtio"],
        marketDemand: "High"
      });
    }

    if (eslint?.totalFiles > 5 && !analysisData.hasTestFramework) {
      recommendations.frameworkSuggestions.push({
        gap: "Testing Framework",
        suggestion: "Vitest + Testing Library",
        reasoning: `${eslint.totalFiles} source files need test coverage`,
        implementation: "npm install --save-dev vitest @testing-library/react",
        alternatives: ["Jest", "Cypress", "Playwright"],
        marketDemand: "High"
      });
    }

    // Architecture improvements based on REAL data
    if (complexity?.circularDependencies?.length > 0) {
      recommendations.architectureImprovements.push({
        area: "Dependency Structure",
        improvement: "Resolve circular dependencies",
        reasoning: `Found ${complexity.circularDependencies.length} circular dependencies causing tight coupling`,
        implementation: "1. Identify shared interfaces 2. Extract to separate modules 3. Use dependency injection",
        priority: "High",
        effort: `${complexity.circularDependencies.length * 2} hours`
      });
    }

    if (fileAnalysis?.largestFiles?.length > 0) {
      const largeFiles = fileAnalysis.largestFiles.filter(f => f.lines > 300);
      if (largeFiles.length > 0) {
        recommendations.architectureImprovements.push({
          area: "Component Size",
          improvement: "Break down large components",
          reasoning: `${largeFiles.length} files exceed 300 lines, largest has ${largeFiles[0]?.lines || 0} lines`,
          implementation: "Extract smaller, focused components with single responsibilities",
          priority: "Medium",
          effort: `${largeFiles.length * 2} hours`
        });
      }
    }

    // Quick wins based on REAL analysis
    if (eslint?.fixableIssues > 0) {
      recommendations.quickWins.push({
        action: "Auto-fix ESLint issues",
        impact: `Resolve ${eslint.fixableIssues} code style issues automatically`,
        timeRequired: "2 minutes",
        command: "npx eslint . --fix"
      });
    }

    if (technicalDebt?.hours > 0) {
      recommendations.quickWins.push({
        action: "Set up pre-commit hooks",
        impact: "Prevent future code quality issues",
        timeRequired: "15 minutes",
        command: "npx husky-init && npm install --save-dev lint-staged"
      });
    }

    if (duplicateCode?.blocks?.length > 0) {
      recommendations.quickWins.push({
        action: "Extract duplicate utility functions",
        impact: `Reduce ${duplicateCode.duplicatedLines || 0} duplicate lines`,
        timeRequired: `${Math.ceil((duplicateCode.blocks?.length || 0) * 30)} minutes`,
        command: "// Create src/utils/shared.ts for common functions"
      });
    }

    // Alternative ideas based on codebase patterns
    if (repoName.toLowerCase().includes('dashboard') || repoName.toLowerCase().includes('admin')) {
      recommendations.alternativeIdeas.push({
        idea: "SaaS Admin Template",
        reasoning: "Dashboard components could be packaged as reusable admin template",
        marketOpportunity: "High demand for React admin templates ($50-200 per license)",
        implementationEffort: "Medium",
        revenueModel: "One-time purchase or subscription ($29-99/month)",
        targetAudience: "Developers building admin interfaces"
      });
    }

    if (fileAnalysis?.totalFiles > 20) {
      recommendations.alternativeIdeas.push({
        idea: "Component Library",
        reasoning: `${fileAnalysis.totalFiles} files suggest reusable components that could be extracted`,
        marketOpportunity: "Medium - internal tooling or open source with enterprise features",
        implementationEffort: "Medium",
        revenueModel: "Open source with paid support or enterprise features",
        targetAudience: "Development teams needing consistent UI components"
      });
    }

    return recommendations;
  }

  enhanceRecommendations(recommendations, analysisData) {
    // Add priority scoring based on REAL analysis data
    const { eslint, duplicateCode, complexity, typescript, technicalDebt } = analysisData;
    
    // Enhance tool recommendations with urgency scoring
    if (recommendations.toolRecommendations) {
      recommendations.toolRecommendations.forEach(rec => {
        if (rec.category === 'Linting' && eslint?.totalErrors > 10) {
          rec.priority = 'Critical';
          rec.urgencyScore = 95;
        } else if (rec.category === 'Testing' && technicalDebt?.hours > 20) {
          rec.urgencyScore = 85;
        } else if (rec.category === 'Code Quality' && duplicateCode?.percentage > 15) {
          rec.urgencyScore = 80;
        }
      });
    }

    // Add implementation timeline based on REAL data
    recommendations.implementationTimeline = {
      week1: [
        ...(recommendations.quickWins?.slice(0, 3) || []),
        ...(eslint?.fixableIssues > 0 ? [{ action: `Fix ${eslint.fixableIssues} auto-fixable ESLint issues` }] : [])
      ],
      week2: [
        ...(recommendations.toolRecommendations?.filter(r => r.priority === 'High').slice(0, 2) || []),
        ...(typescript?.errors > 0 ? [{ action: `Resolve ${typescript.errors} TypeScript errors` }] : [])
      ],
      month1: [
        ...(recommendations.architectureImprovements?.filter(r => r.priority === 'High') || []),
        ...(complexity?.circularDependencies?.length > 0 ? [{ action: `Fix ${complexity.circularDependencies.length} circular dependencies` }] : [])
      ],
      quarter1: recommendations.frameworkSuggestions?.slice(0, 2) || []
    };

    // Add ROI estimates based on REAL technical debt
    const totalHours = technicalDebt?.hours || 0;
    const hourlyRate = 100; // $100/hour developer rate
    
    recommendations.roiEstimate = {
      timeInvestment: `${Math.ceil(totalHours * 0.3)} hours`,
      timeSavings: `${totalHours} hours`,
      costSavings: `$${totalHours * hourlyRate}`,
      qualityImprovement: `${Math.min(30, Math.floor(totalHours / 2))} point quality score increase`
    };

    return recommendations;
  }
}

export const recommendationsEngine = new RecommendationsEngine();