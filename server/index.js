import express from 'express';
import cors from 'cors';
import { realCodeQualityEngine } from './services/RealCodeQualityEngine.js';
import { recommendationsEngine } from './services/RecommendationsEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Code Quality Analysis Server Running' });
});

// Main analysis endpoint with smart caching support
app.post('/api/analyze', async (req, res) => {
  console.log('🚀 RECEIVED SMART ANALYSIS REQUEST:', {
    repoFullName: req.body.repoFullName,
    hasRepoData: !!req.body.repoData,
    useCache: req.body.useCache,
    hasGithubToken: !!req.body.githubToken,
    hasOpenaiKey: !!req.body.openaiKey
  });
  
  try {
    const { repoFullName, repoData, githubToken, openaiKey, useCache } = req.body;
    
    if (!repoFullName) {
      return res.status(400).json({ 
        error: 'Repository full name is required' 
      });
    }

    // ✅ CRITICAL: Validate GitHub token for private repos
    if (repoData && repoData.private && !githubToken) {
      return res.status(400).json({
        error: 'GitHub Personal Access Token is required for private repository analysis. Please provide your token in the settings.'
      });
    }

    if (useCache && repoData) {
      console.log('🎯 SMART CACHE: Using provided repository data');
      console.log('📊 Cached repo metadata:', {
        name: repoData.name,
        language: repoData.language,
        size: repoData.size,
        stars: repoData.stargazers_count,
        private: repoData.private
      });
    }

    console.log(`🔍 Starting SMART analysis for ${repoFullName}...`);
    
    // ✅ CRITICAL: Pass the GitHub token to the analysis engine
    const analysisResult = await realCodeQualityEngine.performCompleteAnalysis(
      repoFullName,
      githubToken, // This is the key fix - pass the token!
      openaiKey,
      repoData // Pass cached repo data
    );

    console.log('✅ SMART ANALYSIS COMPLETE:', {
      overallScore: analysisResult.summary.overallScore,
      eslintIssues: analysisResult.detailedAnalysis.eslint.totalErrors + analysisResult.detailedAnalysis.eslint.totalWarnings,
      duplicatePercentage: analysisResult.detailedAnalysis.duplicateCode.percentage,
      technicalDebtHours: analysisResult.detailedAnalysis.technicalDebt.hours,
      usedCache: useCache && !!repoData,
      usedToken: !!githubToken
    });

    res.json(analysisResult);
  } catch (error) {
    console.error('❌ SMART ANALYSIS FAILED:', error);
    
    // Enhanced error handling with specific messages
    let errorMessage = error.message;
    let statusCode = 500;
    
    if (error.message.includes('GitHub API authentication failed')) {
      statusCode = 401;
      errorMessage = 'GitHub authentication failed. Please check your Personal Access Token and ensure it has the correct permissions.';
    } else if (error.message.includes('rate limit')) {
      statusCode = 429;
      errorMessage = 'GitHub API rate limit exceeded. Please provide a Personal Access Token to increase your rate limit.';
    } else if (error.message.includes('not found')) {
      statusCode = 404;
      errorMessage = 'Repository not found or access denied. Please check the repository name and your permissions.';
    } else if (error.message.includes('access forbidden')) {
      statusCode = 403;
      errorMessage = 'Access to this repository is forbidden. This may be a private repository - please provide a GitHub Personal Access Token.';
    }
    
    res.status(statusCode).json({ 
      error: 'Analysis failed', 
      message: errorMessage,
      details: error.stack 
    });
  }
});

// AI Recommendations endpoint with smart caching support
app.post('/api/recommendations', async (req, res) => {
  console.log('🧠 RECEIVED SMART RECOMMENDATIONS REQUEST:', {
    hasAnalysisData: !!req.body.analysisData,
    repoName: req.body.repoName,
    hasOpenaiKey: !!req.body.openaiKey
  });
  
  try {
    const { analysisData, repoName, repoDescription, openaiKey } = req.body;
    
    if (!analysisData) {
      return res.status(400).json({ 
        error: 'Analysis data is required for recommendations' 
      });
    }

    console.log(`💡 Generating smart recommendations for ${repoName}...`);
    
    // Set OpenAI key if provided
    if (openaiKey) {
      recommendationsEngine.setOpenAIKey(openaiKey);
    }
    
    // Generate AI-powered recommendations
    const recommendations = await recommendationsEngine.generateRecommendations(
      analysisData,
      repoName,
      repoDescription
    );

    console.log('✅ SMART RECOMMENDATIONS GENERATED:', {
      toolRecommendations: recommendations.toolRecommendations?.length || 0,
      frameworkSuggestions: recommendations.frameworkSuggestions?.length || 0,
      alternativeIdeas: recommendations.alternativeIdeas?.length || 0,
      architectureImprovements: recommendations.architectureImprovements?.length || 0,
      quickWins: recommendations.quickWins?.length || 0
    });

    res.json(recommendations);
  } catch (error) {
    console.error('❌ SMART RECOMMENDATIONS FAILED:', error);
    res.status(500).json({ 
      error: 'Recommendations generation failed', 
      message: error.message,
      details: error.stack 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 SMART CODE QUALITY SERVER RUNNING ON PORT ${PORT}`);
  console.log(`📊 Ready to analyze repositories with SMART CACHING:`);
  console.log(`   • OAuth Repository Data Caching ⚡`);
  console.log(`   • ESLint (Real syntax/style analysis)`);
  console.log(`   • JSCPD (Real duplicate detection)`);
  console.log(`   • TypeScript Compiler (Real type checking)`);
  console.log(`   • Madge (Real dependency analysis)`);
  console.log(`   • OpenAI GPT-4 (Real intelligent insights)`);
  console.log(`   • AI Recommendations Engine (Smart suggestions)`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Analysis endpoint: POST http://localhost:${PORT}/api/analyze`);
  console.log(`🔗 Recommendations endpoint: POST http://localhost:${PORT}/api/recommendations`);
  console.log(`🎯 SMART FEATURES:`);
  console.log(`   • Uses OAuth repo data to avoid redundant API calls`);
  console.log(`   • Only fetches file contents when needed for analysis`);
  console.log(`   • Instant repository selection from cache`);
  console.log(`   • Optimized performance and reduced rate limiting`);
  console.log(`   • Proper GitHub token authentication for private repos`);
});