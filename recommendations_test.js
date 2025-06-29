// server/__tests__/recommendations.test.js - Recommendations endpoint tests
const request = require('supertest');
const express = require('express');

// Mock recommendations response
const mockRecommendations = {
  aiRecommendations: {
    summary: 'Based on the analysis, here are the key recommendations for improving your repository.',
    categories: {
      codeQuality: {
        priority: 'high',
        recommendations: [
          {
            title: 'Implement Consistent Error Handling',
            description: 'Add try-catch blocks around async operations to prevent unhandled promise rejections.',
            impact: 'high',
            effort: 'medium',
            implementation: [
              'Wrap API calls in try-catch blocks',
              'Add global error boundary for React components',
              'Implement proper error logging'
            ]
          },
          {
            title: 'Reduce Code Duplication',
            description: 'Extract common utility functions to reduce the 12.5% code duplication.',
            impact: 'medium',
            effort: 'low',
            implementation: [
              'Create shared utility functions',
              'Extract common validation logic',
              'Use higher-order components for repeated patterns'
            ]
          }
        ]
      },
      performance: {
        priority: 'medium',
        recommendations: [
          {
            title: 'Optimize Bundle Size',
            description: 'Implement code splitting and lazy loading to improve initial load time.',
            impact: 'medium',
            effort: 'medium',
            implementation: [
              'Use React.lazy() for route-based code splitting',
              'Implement dynamic imports for heavy components',
              'Analyze and tree-shake unused dependencies'
            ]
          }
        ]
      },
      security: {
        priority: 'high',
        recommendations: [
          {
            title: 'Secure API Endpoints',
            description: 'Add authentication and rate limiting to prevent unauthorized access.',
            impact: 'high',
            effort: 'high',
            implementation: [
              'Implement JWT authentication',
              'Add rate limiting middleware',
              'Validate and sanitize all inputs'
            ]
          }
        ]
      }
    },
    tools: [
      {
        name: 'ESLint',
        purpose: 'Automated code quality checking',
        setup: 'npm install --save-dev eslint @typescript-eslint/parser',
        config: 'Create .eslintrc.js with TypeScript rules'
      },
      {
        name: 'Prettier',
        purpose: 'Code formatting consistency',
        setup: 'npm install --save-dev prettier',
        config: 'Add .prettierrc with formatting rules'
      },
      {
        name: 'Husky',
        purpose: 'Git hooks for code quality',
        setup: 'npm install --save-dev husky lint-staged',
        config: 'Setup pre-commit hooks for linting'
      }
    ],
    alternativeApproaches: [
      {
        title: 'Microservices Architecture',
        description: 'Consider breaking down monolithic structure into smaller services',
        pros: ['Better scalability', 'Independent deployments', 'Technology flexibility'],
        cons: ['Increased complexity', 'Network overhead', 'Distributed system challenges'],
        suitability: 'Recommended for teams with 10+ developers'
      },
      {
        title: 'Serverless Functions',
        description: 'Move analysis processing to serverless functions',
        pros: ['Auto-scaling', 'Pay-per-use', 'No server management'],
        cons: ['Cold start latency', 'Vendor lock-in', 'Limited execution time'],
        suitability: 'Good for event-driven workloads'
      }
    ]
  },
  metadata: {
    generatedAt: new Date().toISOString(),
    model: 'gpt-4',
    analysisVersion: '1.0.0',
    confidenceScore: 0.89
  }
};

// Create test app with recommendations endpoint
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  app.post('/api/recommendations', async (req, res) => {
    try {
      const { analysisData, repoName, openaiKey } = req.body;
      
      // Validate required fields
      if (!analysisData) {
        return res.status(400).json({ error: 'Analysis data is required' });
      }
      
      if (!repoName) {
        return res.status(400).json({ error: 'Repository name is required' });
      }
      
      // Simulate OpenAI processing delay
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Return mock recommendations
      res.json({
        success: true,
        data: mockRecommendations,
        metadata: {
          repoName,
          processedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Recommendation generation failed', details: error.message });
    }
  });
  
  return app;
};

describe('Recommendations Endpoint', () => {
  let app;
  let sampleAnalysisData;

  beforeEach(() => {
    app = createTestApp();
    sampleAnalysisData = {
      summary: {
        overallScore: 75,
        criticalIssues: ['Missing error handling'],
        totalErrors: 5,
        totalWarnings: 15
      },
      detailedAnalysis: {
        eslint: { totalErrors: 5, totalWarnings: 15 },
        duplicateCode: { percentage: 12.5 },
        typescript: { errors: 2 }
      }
    };
  });

  test('POST /api/recommendations should generate AI recommendations', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'facebook/react',
      openaiKey: 'test-openai-key'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('aiRecommendations');
    expect(response.body.metadata.repoName).toBe('facebook/react');
  });

  test('Recommendations response should have correct structure', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'microsoft/vscode'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    const { aiRecommendations } = response.body.data;

    // Check main structure
    expect(aiRecommendations).toHaveProperty('summary');
    expect(aiRecommendations).toHaveProperty('categories');
    expect(aiRecommendations).toHaveProperty('tools');
    expect(aiRecommendations).toHaveProperty('alternativeApproaches');

    // Check categories structure
    expect(aiRecommendations.categories).toHaveProperty('codeQuality');
    expect(aiRecommendations.categories).toHaveProperty('performance');
    expect(aiRecommendations.categories).toHaveProperty('security');

    // Check recommendation structure
    const codeQualityRecs = aiRecommendations.categories.codeQuality.recommendations;
    expect(codeQualityRecs).toBeInstanceOf(Array);
    expect(codeQualityRecs[0]).toHaveProperty('title');
    expect(codeQualityRecs[0]).toHaveProperty('description');
    expect(codeQualityRecs[0]).toHaveProperty('impact');
    expect(codeQualityRecs[0]).toHaveProperty('effort');
    expect(codeQualityRecs[0]).toHaveProperty('implementation');
  });

  test('Should return 400 for missing analysis data', async () => {
    const requestBody = {
      repoName: 'facebook/react',
      openaiKey: 'test-key'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Analysis data is required');
  });

  test('Should return 400 for missing repository name', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      openaiKey: 'test-key'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Repository name is required');
  });

  test('Should include tool recommendations', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'vercel/next.js'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    const { tools } = response.body.data.aiRecommendations;

    expect(tools).toBeInstanceOf(Array);
    expect(tools.length).toBeGreaterThan(0);
    
    const eslintTool = tools.find(tool => tool.name === 'ESLint');
    expect(eslintTool).toBeDefined();
    expect(eslintTool).toHaveProperty('purpose');
    expect(eslintTool).toHaveProperty('setup');
    expect(eslintTool).toHaveProperty('config');
  });

  test('Should include alternative approaches', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'facebook/react'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    const { alternativeApproaches } = response.body.data.aiRecommendations;

    expect(alternativeApproaches).toBeInstanceOf(Array);
    expect(alternativeApproaches.length).toBeGreaterThan(0);

    const approach = alternativeApproaches[0];
    expect(approach).toHaveProperty('title');
    expect(approach).toHaveProperty('description');
    expect(approach).toHaveProperty('pros');
    expect(approach).toHaveProperty('cons');
    expect(approach).toHaveProperty('suitability');
  });

  test('Should handle different analysis data formats', async () => {
    const minimalAnalysisData = {
      summary: { overallScore: 50 }
    };

    const requestBody = {
      analysisData: minimalAnalysisData,
      repoName: 'test/repo'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    expect(response.body.success).toBe(true);
  });

  test('Should complete within reasonable time', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'facebook/react'
    };

    const startTime = Date.now();
    
    await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);
    
    const responseTime = Date.now() - startTime;
    expect(responseTime).toBeLessThan(3000); // Should complete in under 3 seconds for mock
  });

  test('Should include confidence score in metadata', async () => {
    const requestBody = {
      analysisData: sampleAnalysisData,
      repoName: 'facebook/react'
    };

    const response = await request(app)
      .post('/api/recommendations')
      .send(requestBody)
      .expect(200);

    const { metadata } = response.body.data;

    expect(metadata).toHaveProperty('confidenceScore');
    expect(metadata.confidenceScore).toBeGreaterThan(0);
    expect(metadata.confidenceScore).toBeLessThanOrEqual(1);
  });
});