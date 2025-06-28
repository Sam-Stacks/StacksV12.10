import express from 'express';
import cors from 'cors';
import { realCodeQualityEngine } from './services/RealCodeQualityEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Real Code Quality Analysis Server Running' });
});

// Main analysis endpoint
app.post('/api/analyze', async (req, res) => {
  console.log('🚀 RECEIVED ANALYSIS REQUEST:', req.body);
  
  try {
    const { repoFullName, githubToken, openaiKey } = req.body;
    
    if (!repoFullName) {
      return res.status(400).json({ 
        error: 'Repository full name is required' 
      });
    }

    console.log(`🔍 Starting REAL analysis for ${repoFullName}...`);
    
    // Run the real code quality analysis
    const analysisResult = await realCodeQualityEngine.performCompleteAnalysis(
      repoFullName,
      githubToken,
      openaiKey
    );

    console.log('✅ REAL ANALYSIS COMPLETE:', {
      overallScore: analysisResult.summary.overallScore,
      eslintIssues: analysisResult.detailedAnalysis.eslint.totalErrors + analysisResult.detailedAnalysis.eslint.totalWarnings,
      duplicatePercentage: analysisResult.detailedAnalysis.duplicateCode.percentage,
      technicalDebtHours: analysisResult.detailedAnalysis.technicalDebt.hours
    });

    res.json(analysisResult);
  } catch (error) {
    console.error('❌ ANALYSIS FAILED:', error);
    res.status(500).json({ 
      error: 'Analysis failed', 
      message: error.message,
      details: error.stack 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 REAL CODE QUALITY SERVER RUNNING ON PORT ${PORT}`);
  console.log(`📊 Ready to analyze repositories with REAL TOOLS:`);
  console.log(`   • ESLint (Real syntax/style analysis)`);
  console.log(`   • JSCPD (Real duplicate detection)`);
  console.log(`   • TypeScript Compiler (Real type checking)`);
  console.log(`   • Madge (Real dependency analysis)`);
  console.log(`   • OpenAI GPT-4 (Real intelligent insights)`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Analysis endpoint: POST http://localhost:${PORT}/api/analyze`);
});