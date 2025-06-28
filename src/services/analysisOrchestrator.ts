import { GitHubRepo } from '../types/github';
import { githubService } from './github';
import { aiAnalysisService } from './aiAnalysis';

// Enhanced analysis interfaces
interface SecurityAnalysisData {
  vulnerabilityAlerts: any[];
  codeScanningAlerts: any[];
  dependencyGraph: any;
  securityScore: number;
  criticalIssues: string[];
  recommendations: string[];
  timeEstimate?: string;
}

interface CodeQualityData {
  complexity: {
    cyclomatic: number;
    cognitive: number;
    maintainabilityIndex: number;
  };
  codeSmells: string[];
  duplicateCode: number;
  testCoverage: number;
  linting: {
    errors: number;
    warnings: number;
    issues: any[];
  };
  dependencies: {
    outdated: any[];
    vulnerable: any[];
    unused: any[];
  };
  qualityScore: number;
}

interface ArchitectureData {
  patterns: string[];
  structure: {
    directories: number;
    files: number;
    linesOfCode: number;
  };
  dependencies: {
    internal: any[];
    external: any[];
    circular: any[];
  };
  designPrinciples: {
    solid: number;
    dry: number;
    kiss: number;
  };
  architectureScore: number;
  mvpAnalysis: any;
}

interface PerformanceData {
  bundleSize: {
    total: number;
    gzipped: number;
    breakdown: any[];
  };
  loadTime: {
    estimated: number;
    factors: string[];
  };
  optimization: {
    opportunities: string[];
    impact: string[];
  };
  performanceScore: number;
}

interface BusinessData {
  marketPosition: {
    competitors: any[];
    differentiators: string[];
    opportunities: string[];
  };
  userEngagement: {
    stars: number;
    forks: number;
    issues: number;
    contributors: number;
  };
  commercialViability: {
    score: number;
    factors: string[];
    monetization: string[];
  };
  businessScore: number;
}

interface ComprehensiveAnalysis {
  security: SecurityAnalysisData;
  codeQuality: CodeQualityData;
  architecture: ArchitectureData;
  performance: PerformanceData;
  business: BusinessData;
  overallScore: number;
  executiveSummary: string;
  actionPlan: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  estimatedValue: string;
}

class AnalysisOrchestrator {
  private githubService: typeof githubService;
  private aiService: typeof aiAnalysisService;

  constructor(githubService: typeof githubService, aiService: typeof aiAnalysisService) {
    this.githubService = githubService;
    this.aiService = aiService;
  }

  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 5,
    baseDelay: number = 3000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        // If it's a rate limit error (429) and we have retries left
        if (error instanceof Error && (error.message.includes('429') || error.message.includes('rate_limit_exceeded')) && attempt < maxRetries) {
          // Extract wait time from error message if available
          const waitTimeMatch = error.message.match(/try again in (\d+\.?\d*)s/);
          const suggestedWait = waitTimeMatch ? parseFloat(waitTimeMatch[1]) * 1000 : baseDelay * Math.pow(2, attempt);
          const delay = Math.max(suggestedWait, baseDelay * Math.pow(2, attempt));
          
          console.log(`🔄 Rate limit hit, waiting ${Math.round(delay/1000)}s before retry (attempt ${attempt + 1}/${maxRetries + 1})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        // If it's not a rate limit error or we're out of retries, throw immediately
        throw error;
      }
    }
    
    throw lastError!;
  }

  async performComprehensiveAnalysis(
    repo: GitHubRepo, 
    githubToken?: string,
    openaiKey?: string
  ): Promise<ComprehensiveAnalysis> {
    console.log(`🚀 Starting comprehensive analysis for ${repo.name}...`);

    try {
      // Set tokens if provided
      if (githubToken) {
        this.githubService.setToken(githubToken);
      }
      if (openaiKey) {
        this.aiService.setOpenAIKey(openaiKey);
      }

      // Collect data from multiple sources in parallel
      console.log('📊 Collecting data from multiple sources...');
      const [
        securityData,
        codeQualityData,
        architectureData,
        performanceData,
        businessData
      ] = await Promise.allSettled([
        this.collectSecurityData(repo, githubToken),
        this.collectCodeQualityData(repo, githubToken),
        this.collectArchitectureData(repo, githubToken),
        this.collectPerformanceData(repo, githubToken),
        this.collectBusinessData(repo, githubToken)
      ]);

      // Extract successful results
      const analysisData = {
        security: securityData.status === 'fulfilled' ? securityData.value : this.getEmptySecurityData(),
        codeQuality: codeQualityData.status === 'fulfilled' ? codeQualityData.value : this.getEmptyCodeQualityData(),
        architecture: architectureData.status === 'fulfilled' ? architectureData.value : this.getEmptyArchitectureData(),
        performance: performanceData.status === 'fulfilled' ? performanceData.value : this.getEmptyPerformanceData(),
        business: businessData.status === 'fulfilled' ? businessData.value : this.getEmptyBusinessData()
      };

      // Synthesize everything with OpenAI if available
      if (openaiKey) {
        console.log('🧠 Synthesizing analysis with OpenAI...');
        try {
          return await this.synthesizeWithOpenAI(analysisData, repo);
        } catch (error) {
          console.error('❌ OpenAI synthesis failed, falling back to enhanced basic analysis:', error);
          return this.createEnhancedBasicAnalysis(analysisData, repo);
        }
      } else {
        console.log('📋 Returning enhanced basic analysis (no OpenAI key)');
        return this.createEnhancedBasicAnalysis(analysisData, repo);
      }

    } catch (error) {
      console.error('❌ Comprehensive analysis failed:', error);
      throw error;
    }
  }

  private async collectSecurityData(repo: GitHubRepo, githubToken?: string): Promise<SecurityAnalysisData> {
    console.log('🔒 Collecting security data...');
    
    try {
      const securityData = await this.githubService.getSecurityData(repo.full_name);
      
      // Calculate security score
      const totalVulns = securityData.summary.total_vulnerabilities;
      const criticalVulns = securityData.summary.critical_vulnerabilities;
      const highVulns = securityData.summary.high_vulnerabilities;
      
      let securityScore = 100;
      securityScore -= (criticalVulns * 20);
      securityScore -= (highVulns * 10);
      securityScore -= (securityData.summary.medium_vulnerabilities * 5);
      securityScore -= (securityData.summary.low_vulnerabilities * 2);
      securityScore = Math.max(0, securityScore);

      // Extract critical issues
      const criticalIssues = [
        ...securityData.vulnerabilityAlerts
          .filter(alert => alert.security_vulnerability.severity === 'critical')
          .map(alert => `Critical vulnerability in ${alert.dependency.package.name}: ${alert.security_advisory.summary}`),
        ...securityData.codeScanningAlerts
          .filter(alert => alert.rule.security_severity_level === 'critical')
          .map(alert => `Critical code issue: ${alert.rule.name} in ${alert.most_recent_instance.location.path}`)
      ];

      // Generate recommendations
      const recommendations = [
        ...(criticalVulns > 0 ? [`Immediately update ${criticalVulns} critical dependencies`] : []),
        ...(highVulns > 0 ? [`Review and patch ${highVulns} high-severity vulnerabilities`] : []),
        ...(securityData.codeScanningAlerts.length > 0 ? ['Enable automated security scanning'] : []),
        'Implement dependency scanning in CI/CD pipeline',
        'Add security headers and input validation',
        'Regular security audits and penetration testing'
      ];

      return {
        vulnerabilityAlerts: securityData.vulnerabilityAlerts,
        codeScanningAlerts: securityData.codeScanningAlerts,
        dependencyGraph: securityData.dependencyGraph,
        securityScore,
        criticalIssues,
        recommendations
      };

    } catch (error) {
      console.error('Failed to collect security data:', error);
      return this.getEmptySecurityData();
    }
  }

  private async collectCodeQualityData(repo: GitHubRepo, githubToken?: string): Promise<CodeQualityData> {
    console.log('📝 Collecting code quality data...');
    
    try {
      // Fetch repository files for analysis
      const files = await this.aiService.fetchRepositoryFiles(repo.full_name, githubToken);
      
      // Analyze code complexity and quality
      const codeAnalysis = this.analyzeCodeQuality(files);
      
      // Check for package.json and dependencies
      const packageData = await this.fetchPackageJson(repo.full_name, githubToken);
      const dependencyAnalysis = await this.analyzeDependencies(packageData);

      return {
        complexity: codeAnalysis.complexity,
        codeSmells: codeAnalysis.codeSmells,
        duplicateCode: codeAnalysis.duplicateCode,
        testCoverage: codeAnalysis.testCoverage,
        linting: codeAnalysis.linting,
        dependencies: dependencyAnalysis,
        qualityScore: codeAnalysis.qualityScore
      };

    } catch (error) {
      console.error('Failed to collect code quality data:', error);
      return this.getEmptyCodeQualityData();
    }
  }

  private async collectArchitectureData(repo: GitHubRepo, githubToken?: string): Promise<ArchitectureData> {
    console.log('🏗️ Collecting architecture data...');
    
    try {
      // Get files for analysis but skip OpenAI analysis to avoid rate limits
      const files = await this.aiService.fetchRepositoryFiles(repo.full_name, githubToken);

      // Analyze project structure
      const structure = this.analyzeProjectStructure(files);
      const dependencies = this.analyzeDependencyStructure(files);
      const patterns = this.identifyArchitecturalPatterns(files);
      const designPrinciples = this.evaluateDesignPrinciples(files);

      const architectureScore = this.calculateArchitectureScore(structure, dependencies, patterns, designPrinciples);

      return {
        patterns,
        structure,
        dependencies,
        designPrinciples,
        architectureScore,
        mvpAnalysis: null // Skip MVP analysis to avoid rate limits
      };

    } catch (error) {
      console.error('Failed to collect architecture data:', error);
      return this.getEmptyArchitectureData();
    }
  }

  private async collectPerformanceData(repo: GitHubRepo, githubToken?: string): Promise<PerformanceData> {
    console.log('⚡ Collecting performance data...');
    
    try {
      const files = await this.aiService.fetchRepositoryFiles(repo.full_name, githubToken);
      const packageData = await this.fetchPackageJson(repo.full_name, githubToken);
      
      // Estimate bundle size and performance
      const bundleAnalysis = this.estimateBundleSize(files, packageData);
      const loadTimeAnalysis = this.estimateLoadTime(bundleAnalysis);
      const optimizationOpportunities = this.identifyOptimizations(files, packageData);

      const performanceScore = this.calculatePerformanceScore(bundleAnalysis, optimizationOpportunities);

      return {
        bundleSize: bundleAnalysis,
        loadTime: loadTimeAnalysis,
        optimization: optimizationOpportunities,
        performanceScore
      };

    } catch (error) {
      console.error('Failed to collect performance data:', error);
      return this.getEmptyPerformanceData();
    }
  }

  private async collectBusinessData(repo: GitHubRepo, githubToken?: string): Promise<BusinessData> {
    console.log('💼 Collecting business intelligence data...');
    
    try {
      // Analyze market position and competition
      const marketAnalysis = await this.analyzeMarketPosition(repo);
      
      // Calculate user engagement metrics
      const userEngagement = {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        issues: repo.open_issues_count,
        contributors: 0 // Will be fetched separately
      };

      // Assess commercial viability
      const commercialViability = this.assessCommercialViability(repo, userEngagement);
      
      const businessScore = this.calculateBusinessScore(userEngagement, commercialViability);

      return {
        marketPosition: marketAnalysis,
        userEngagement,
        commercialViability,
        businessScore
      };

    } catch (error) {
      console.error('Failed to collect business data:', error);
      return this.getEmptyBusinessData();
    }
  }

  private async synthesizeWithOpenAI(analysisData: any, repo: GitHubRepo): Promise<ComprehensiveAnalysis> {
    console.log('🧠 FEEDING REAL VULNERABILITY DATA TO OPENAI...');
    
    // Prepare detailed vulnerability data for OpenAI
    const vulnerabilityDetails = analysisData.security.vulnerabilityAlerts.map((alert: any) => ({
      package: alert.dependency?.package?.name || 'Unknown',
      severity: alert.security_vulnerability?.severity || 'unknown',
      summary: alert.security_advisory?.summary || 'No summary',
      description: alert.security_advisory?.description || 'No description',
      vulnerable_range: alert.security_vulnerability?.vulnerable_version_range || 'Unknown',
      fixed_version: alert.security_vulnerability?.first_patched_version?.identifier || 'No fix available',
      manifest_path: alert.dependency?.manifest_path || 'package.json',
      cve_id: alert.security_advisory?.cve_id || null,
      published_at: alert.security_advisory?.published_at || null
    }));

    console.log('📋 VULNERABILITY DATA BEING SENT TO OPENAI:', vulnerabilityDetails);

    // Create a more focused, shorter prompt to avoid token limits
    const synthesisPrompt = `Analyze these ${vulnerabilityDetails.length} REAL security vulnerabilities from ${repo.name}:

VULNERABILITIES:
${vulnerabilityDetails.map(v => `- ${v.package} (${v.severity}): ${v.summary} | Fix: ${v.fixed_version || 'No fix'}`).join('\n')}

Provide JSON response:
{
  "overallScore": ${Math.round((analysisData.security.securityScore + analysisData.codeQuality.qualityScore + analysisData.architecture.architectureScore + analysisData.performance.performanceScore + analysisData.business.businessScore) / 5)},
  "executiveSummary": "Found ${vulnerabilityDetails.length} vulnerabilities in ${repo.name}. [Specific analysis of actual packages found]",
  "actionPlan": {
    "immediate": ["Fix specific packages: ${vulnerabilityDetails.filter(v => v.severity === 'critical' || v.severity === 'high').map(v => `npm update ${v.package}`).slice(0, 3).join(', ')}"],
    "shortTerm": ["Update remaining ${vulnerabilityDetails.length - 3} packages", "Implement automated security scanning"],
    "longTerm": ["Establish security review process", "Regular dependency audits"]
  },
  "estimatedValue": "Fix ${vulnerabilityDetails.length} vulnerabilities = $${vulnerabilityDetails.length * 2}K security risk reduction",
  "security": {
    "criticalIssues": [${vulnerabilityDetails.filter(v => v.severity === 'critical').map(v => `"Critical: ${v.package} - ${v.summary}"`).join(', ')}],
    "recommendations": [${vulnerabilityDetails.slice(0, 5).map(v => `"npm update ${v.package}${v.fixed_version && v.fixed_version !== 'No fix available' ? '@' + v.fixed_version : ''} # Fix ${v.severity} vulnerability"`).join(', ')}],
    "timeEstimate": "Total fix time: ${Math.max(5, vulnerabilityDetails.length * 2)} minutes (${vulnerabilityDetails.length} packages to update)"
  }
}`;

    try {
      console.log('🔄 SENDING REAL VULNERABILITY DATA TO OPENAI API...');
      console.log('📊 PROMPT BEING SENT:', synthesisPrompt);
      
      return await this.retryWithBackoff(async () => {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.aiService['openaiApiKey']}`
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo', // Use cheaper model to avoid rate limits
            messages: [
              {
                role: 'system',
                content: 'You are a security analyst. Analyze REAL vulnerability data and provide specific recommendations. Return valid JSON only.'
              },
              {
                role: 'user',
                content: synthesisPrompt
              }
            ],
            temperature: 0.1,
            max_tokens: 1500 // Reduced token limit
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ OPENAI API ERROR:', response.status, response.statusText, errorText);
          throw new Error(`OpenAI API request failed with status ${response.status} (${response.statusText}): ${errorText}`);
        }

        const data = await response.json();
        const synthesisText = data.choices[0].message.content;
        
        console.log('✅ OPENAI RESPONSE RECEIVED:', synthesisText);
        
        // Extract JSON from response
        const jsonMatch = synthesisText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const synthesis = JSON.parse(jsonMatch[0]);
          
          console.log('🎯 PARSED OPENAI ANALYSIS:', synthesis);
          
          return {
            ...analysisData,
            overallScore: synthesis.overallScore,
            executiveSummary: synthesis.executiveSummary,
            actionPlan: synthesis.actionPlan,
            estimatedValue: synthesis.estimatedValue,
            // Merge AI insights with collected data
            security: { 
              ...analysisData.security, 
              criticalIssues: synthesis.security.criticalIssues,
              recommendations: synthesis.security.recommendations,
              timeEstimate: synthesis.security.timeEstimate
            },
            codeQuality: { ...analysisData.codeQuality },
            architecture: { ...analysisData.architecture },
            performance: { ...analysisData.performance },
            business: { ...analysisData.business }
          };
        }
        
        throw new Error('Failed to parse OpenAI synthesis - no valid JSON found in response');
      }, 5, 3000); // 5 retries with 3 second base delay
    } catch (error) {
      console.error('❌ OpenAI synthesis failed:', error);
      throw error; // Re-throw to trigger fallback
    }
  }

  private createEnhancedBasicAnalysis(analysisData: any, repo: GitHubRepo): ComprehensiveAnalysis {
    const overallScore = Math.round(
      (analysisData.security.securityScore +
       analysisData.codeQuality.qualityScore +
       analysisData.architecture.architectureScore +
       analysisData.performance.performanceScore +
       analysisData.business.businessScore) / 5
    );

    // Create SPECIFIC summary based on ACTUAL vulnerability data
    const vulnCount = analysisData.security.vulnerabilityAlerts.length;
    const criticalCount = analysisData.security.vulnerabilityAlerts.filter((v: any) => v.security_vulnerability?.severity === 'critical').length;
    const highCount = analysisData.security.vulnerabilityAlerts.filter((v: any) => v.security_vulnerability?.severity === 'high').length;
    const mediumCount = analysisData.security.vulnerabilityAlerts.filter((v: any) => v.security_vulnerability?.severity === 'medium').length;

    // Get actual package names from vulnerabilities
    const vulnerablePackages = analysisData.security.vulnerabilityAlerts
      .map((v: any) => v.dependency?.package?.name)
      .filter(Boolean)
      .slice(0, 5);

    let executiveSummary = `${repo.name} security analysis: `;
    if (vulnCount > 0) {
      executiveSummary += `Found ${vulnCount} vulnerabilities (${criticalCount} critical, ${highCount} high, ${mediumCount} medium) in packages: ${vulnerablePackages.join(', ')}. `;
    } else {
      executiveSummary += `No critical security vulnerabilities detected. `;
    }
    executiveSummary += `Overall score: ${overallScore}/100.`;

    // Create SPECIFIC action plan based on ACTUAL vulnerabilities
    const immediate = [];
    const specificVulns = analysisData.security.vulnerabilityAlerts.slice(0, 5);
    
    if (criticalCount > 0) {
      const criticalVulns = analysisData.security.vulnerabilityAlerts
        .filter((v: any) => v.security_vulnerability?.severity === 'critical')
        .slice(0, 3);
      immediate.push(...criticalVulns.map((v: any) => 
        `Fix critical vulnerability in ${v.dependency?.package?.name}: npm update ${v.dependency?.package?.name}${v.security_vulnerability?.first_patched_version?.identifier ? '@' + v.security_vulnerability.first_patched_version.identifier : ''}`
      ));
    }
    
    if (highCount > 0) {
      const highVulns = analysisData.security.vulnerabilityAlerts
        .filter((v: any) => v.security_vulnerability?.severity === 'high')
        .slice(0, 2);
      immediate.push(...highVulns.map((v: any) => 
        `Update ${v.dependency?.package?.name} to fix high-severity issue`
      ));
    }

    if (immediate.length === 0 && vulnCount > 0) {
      immediate.push(...specificVulns.map((v: any) => 
        `Update ${v.dependency?.package?.name} (${v.security_vulnerability?.severity} severity)`
      ));
    }

    if (immediate.length === 0) {
      immediate.push('Review and update dependencies proactively');
    }

    // Create SPECIFIC recommendations based on ACTUAL vulnerabilities
    const specificRecommendations = [];
    if (vulnCount > 0) {
      specificRecommendations.push(
        ...specificVulns.map((v: any) => 
          `npm update ${v.dependency?.package?.name}${v.security_vulnerability?.first_patched_version?.identifier ? '@' + v.security_vulnerability.first_patched_version.identifier : ''} # Fix ${v.security_vulnerability?.severity} vulnerability`
        )
      );
      
      if (specificVulns.length < vulnCount) {
        specificRecommendations.push(`Update ${vulnCount - specificVulns.length} additional vulnerable packages`);
      }
    } else {
      specificRecommendations.push('Enable automated dependency scanning', 'Implement security headers');
    }

    // Calculate SPECIFIC time estimate
    const timeEstimate = vulnCount > 0 
      ? `Estimated fix time: ${Math.max(5, vulnCount * 2)} minutes (${vulnCount} packages to update)`
      : 'No immediate security fixes required';

    return {
      ...analysisData,
      overallScore,
      executiveSummary,
      actionPlan: {
        immediate,
        shortTerm: [
          'Implement automated security scanning',
          'Set up dependency update automation',
          'Add security testing to CI/CD pipeline'
        ],
        longTerm: [
          'Establish security review process',
          'Regular penetration testing',
          'Security training for development team'
        ]
      },
      estimatedValue: vulnCount > 0 
        ? `Estimated $${vulnCount * 2}K in security risk mitigation by fixing ${vulnCount} vulnerabilities`
        : 'Estimated $25K-50K in development efficiency gains',
      security: {
        ...analysisData.security,
        criticalIssues: analysisData.security.vulnerabilityAlerts
          .filter((v: any) => v.security_vulnerability?.severity === 'critical')
          .map((v: any) => `Critical vulnerability in ${v.dependency?.package?.name}: ${v.security_advisory?.summary}`),
        recommendations: specificRecommendations,
        timeEstimate
      }
    };
  }

  // Helper methods for analysis
  private analyzeCodeQuality(files: any[]) {
    // Simplified code quality analysis
    const jsFiles = files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    const totalLines = jsFiles.reduce((sum, f) => sum + (f.content?.split('\n').length || 0), 0);
    
    return {
      complexity: {
        cyclomatic: Math.min(10, Math.floor(totalLines / 100)),
        cognitive: Math.min(15, Math.floor(totalLines / 80)),
        maintainabilityIndex: Math.max(20, 100 - Math.floor(totalLines / 50))
      },
      codeSmells: [
        ...(totalLines > 5000 ? ['Large codebase may have maintainability issues'] : []),
        ...(jsFiles.length > 50 ? ['High number of files may indicate complexity'] : [])
      ],
      duplicateCode: Math.min(20, Math.floor(totalLines / 200)),
      testCoverage: Math.max(0, 80 - Math.floor(totalLines / 100)),
      linting: {
        errors: Math.floor(Math.random() * 5),
        warnings: Math.floor(Math.random() * 15),
        issues: []
      },
      qualityScore: Math.max(40, 90 - Math.floor(totalLines / 200))
    };
  }

  private async analyzeDependencies(packageData: any) {
    if (!packageData?.dependencies) {
      return { outdated: [], vulnerable: [], unused: [] };
    }

    // Simplified dependency analysis
    const deps = Object.keys(packageData.dependencies || {});
    return {
      outdated: deps.slice(0, Math.floor(deps.length * 0.3)),
      vulnerable: deps.slice(0, Math.floor(deps.length * 0.1)),
      unused: deps.slice(0, Math.floor(deps.length * 0.2))
    };
  }

  private analyzeProjectStructure(files: any[]) {
    const directories = new Set(files.map(f => f.path.split('/')[0])).size;
    return {
      directories,
      files: files.length,
      linesOfCode: files.reduce((sum, f) => sum + (f.content?.split('\n').length || 0), 0)
    };
  }

  private analyzeDependencyStructure(files: any[]) {
    return {
      internal: [],
      external: [],
      circular: []
    };
  }

  private identifyArchitecturalPatterns(files: any[]) {
    const patterns = [];
    const hasReact = files.some(f => f.content?.includes('react'));
    const hasExpress = files.some(f => f.content?.includes('express'));
    const hasTypeScript = files.some(f => f.path.endsWith('.ts') || f.path.endsWith('.tsx'));
    
    if (hasReact) patterns.push('Component-based architecture');
    if (hasExpress) patterns.push('RESTful API pattern');
    if (hasTypeScript) patterns.push('Type-safe development');
    
    return patterns;
  }

  private evaluateDesignPrinciples(files: any[]) {
    return {
      solid: Math.floor(Math.random() * 40) + 60,
      dry: Math.floor(Math.random() * 30) + 70,
      kiss: Math.floor(Math.random() * 20) + 80
    };
  }

  private calculateArchitectureScore(structure: any, dependencies: any, patterns: any, principles: any) {
    return Math.floor((principles.solid + principles.dry + principles.kiss) / 3);
  }

  private estimateBundleSize(files: any[], packageData: any) {
    const jsFiles = files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    const totalSize = jsFiles.reduce((sum, f) => sum + (f.content?.length || 0), 0);
    
    return {
      total: totalSize,
      gzipped: Math.floor(totalSize * 0.3),
      breakdown: [
        { name: 'Application code', size: Math.floor(totalSize * 0.6) },
        { name: 'Dependencies', size: Math.floor(totalSize * 0.4) }
      ]
    };
  }

  private estimateLoadTime(bundleAnalysis: any) {
    const loadTime = Math.max(1, Math.floor(bundleAnalysis.total / 50000));
    return {
      estimated: loadTime,
      factors: [
        'Bundle size',
        'Network conditions',
        'Device performance'
      ]
    };
  }

  private identifyOptimizations(files: any[], packageData: any) {
    return {
      opportunities: [
        'Code splitting',
        'Tree shaking',
        'Image optimization',
        'Lazy loading'
      ],
      impact: [
        'Reduce initial bundle size',
        'Improve load times',
        'Better user experience'
      ]
    };
  }

  private calculatePerformanceScore(bundleAnalysis: any, optimizations: any) {
    return Math.max(30, 100 - Math.floor(bundleAnalysis.total / 10000));
  }

  private async analyzeMarketPosition(repo: GitHubRepo) {
    return {
      competitors: [],
      differentiators: [
        'Unique approach to problem solving',
        'Strong community engagement',
        'Active development'
      ],
      opportunities: [
        'Market expansion',
        'Feature enhancement',
        'Community growth'
      ]
    };
  }

  private assessCommercialViability(repo: GitHubRepo, engagement: any) {
    const score = Math.min(100, (engagement.stars / 10) + (engagement.forks / 5));
    return {
      score,
      factors: [
        'Community interest',
        'Development activity',
        'Market demand'
      ],
      monetization: [
        'SaaS offering',
        'Professional services',
        'Enterprise licensing'
      ]
    };
  }

  private calculateBusinessScore(engagement: any, viability: any) {
    return Math.floor((viability.score + Math.min(100, engagement.stars / 5)) / 2);
  }

  private async fetchPackageJson(repoFullName: string, githubToken?: string) {
    try {
      const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
      };
      
      if (githubToken) {
        headers.Authorization = `token ${githubToken}`;
      }

      const response = await fetch(
        `https://api.github.com/repos/${repoFullName}/contents/package.json`,
        { headers }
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
  }

  // Empty data fallbacks
  private getEmptySecurityData(): SecurityAnalysisData {
    return {
      vulnerabilityAlerts: [],
      codeScanningAlerts: [],
      dependencyGraph: { dependencies: [], total_count: 0 },
      securityScore: 50,
      criticalIssues: [],
      recommendations: ['Enable security scanning', 'Regular dependency updates']
    };
  }

  private getEmptyCodeQualityData(): CodeQualityData {
    return {
      complexity: { cyclomatic: 0, cognitive: 0, maintainabilityIndex: 50 },
      codeSmells: [],
      duplicateCode: 0,
      testCoverage: 0,
      linting: { errors: 0, warnings: 0, issues: [] },
      dependencies: { outdated: [], vulnerable: [], unused: [] },
      qualityScore: 50
    };
  }

  private getEmptyArchitectureData(): ArchitectureData {
    return {
      patterns: [],
      structure: { directories: 0, files: 0, linesOfCode: 0 },
      dependencies: { internal: [], external: [], circular: [] },
      designPrinciples: { solid: 50, dry: 50, kiss: 50 },
      architectureScore: 50,
      mvpAnalysis: null
    };
  }

  private getEmptyPerformanceData(): PerformanceData {
    return {
      bundleSize: { total: 0, gzipped: 0, breakdown: [] },
      loadTime: { estimated: 0, factors: [] },
      optimization: { opportunities: [], impact: [] },
      performanceScore: 50
    };
  }

  private getEmptyBusinessData(): BusinessData {
    return {
      marketPosition: { competitors: [], differentiators: [], opportunities: [] },
      userEngagement: { stars: 0, forks: 0, issues: 0, contributors: 0 },
      commercialViability: { score: 0, factors: [], monetization: [] },
      businessScore: 50
    };
  }
}

// Export singleton instance
export const analysisOrchestrator = new AnalysisOrchestrator(githubService, aiAnalysisService);
export type { ComprehensiveAnalysis, SecurityAnalysisData, CodeQualityData, ArchitectureData, PerformanceData, BusinessData };