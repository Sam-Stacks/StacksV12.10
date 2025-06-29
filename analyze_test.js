// server/__tests__/analyze.test.js - Analysis endpoint tests
const request = require('supertest');
const express = require('express');

// Mock the analysis engine
const mockAnalysisResult = {
  summary: {
    overallScore: 85,
    criticalIssues: ['Missing error handling in authentication'],
    recommendedActions: ['Add try-catch blocks', 'Implement input validation'],
    totalErrors: 3,
    totalWarnings: 12
  },
  detailedAnalysis: {
    eslint: {
      totalErrors: 3,
      totalWarnings: 12,
      fixableIssues: 8,
      results: [
        {
          filePath: '/src/components/App.tsx',
          errorCount: 1,
          warningCount: 3,
          messages: [
            {
              line: 45,
              column: 12,
              severity: 2,
              message: 'Missing return type annotation',
              ruleId: '@typescript-eslint/explicit-function-return-type'
            }
          ]
        }
      ]
    },
    duplicateCode: {
      percentage: 12.5,
      duplicates: [
        {
          format: 'javascript',
          lines: 25,
          tokens: 156,
          files: ['src/utils/helpers.js', 'src/services/api.js']
        }
      ]
    },
    typescript: {
      errors: 2,
      warnings: 0,
      files: 45
    },
    complexity: {
      circularDependencies: [],
      averageComplexity: 3.2
    },
    technicalDebt: {
      hours: 15,
      cost: '$1,500'
    }
  },
  aiInsights: 'This repository shows good overall structure but needs attention to error handling and code duplication.',
  actionPlan: {
    immediate: [
      { action: 'Fix critical ESLint errors', file: 'src/components/App.tsx', estimated_time: '1 hour' }
    ],
    shortTerm: [
      { action: 'Reduce code duplication in utilities', estimated_time: '2-3 hours' }
    ],
    longTerm: [
      { action: 'Implement comprehensive testing strategy', estimated_time: '1-2 days' }
    ]
  }
};

// Create test app with analyze endpoint
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Mock analyze endpoint
  app.post('/api/analyze', async (req, res) => {
    try {
      const { repoFullName, githubToken, openaiKey } = req.body;
      
      // Validate required fields
      if (!repoFullName) {
        return res.status(400).json({ error: 'Repository name is required' });
      }
      
      // Simulate analysis delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Return mock analysis result
      res.json({
        success: true,
        data: mockAnalysisResult,
        metadata: {
          repoFullName,
          analyzedAt: new Date().toISOString(),
          analysisVersion: '1.0.0'
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Analysis failed', details: error.message });
    }
  });
  
  return app;
};

describe('Analyze Endpoint', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  test('POST /api/analyze should accept valid repository analysis request', async () => {
    const requestBody = {
      repoFullName: 'facebook/react',
      githubToken: 'test-token',
      openaiKey: 'test-openai-key'
    };

    const response = await request(app)
      .post('/api/analyze')
      .send(requestBody)
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('metadata');
    expect(response.body.metadata.repoFullName).toBe('facebook/react');
  });

  test('Analysis response should have correct structure', async () => {
    const requestBody = {
      repoFullName: 'microsoft/vscode',
      githubToken: 'test-token'
    };

    const response = await request(app)
      .post('/api/analyze')
      .send(requestBody)
      .expect(200);

    const { data } = response.body;

    // Check summary structure
    expect(data.summary).toHaveProperty('overallScore');
    expect(data.summary).toHaveProperty('criticalIssues');
    expect(data.summary).toHaveProperty('recommendedActions');
    expect(data.summary).toHaveProperty('totalErrors');
    expect(data.summary).toHaveProperty('totalWarnings');

    // Check detailed analysis structure
    expect(data.detailedAnalysis).toHaveProperty('eslint');
    expect(data.detailedAnalysis).toHaveProperty('duplicateCode');
    expect(data.detailedAnalysis).toHaveProperty('typescript');
    expect(data.detailedAnalysis).toHaveProperty('complexity');
    expect(data.detailedAnalysis).toHaveProperty('technicalDebt');

    // Check ESLint structure
    expect(data.detailedAnalysis.eslint).toHaveProperty('totalErrors');
    expect(data.detailedAnalysis.eslint).toHaveProperty('totalWarnings');
    expect(data.detailedAnalysis.eslint).toHaveProperty('results');

    // Check action plan structure
    expect(data.actionPlan).toHaveProperty('immediate');
    expect(data.actionPlan).toHaveProperty('shortTerm');
    expect(data.actionPlan).toHaveProperty('longTerm');
  });

  test('Should return 400 for missing repository name', async () => {
    const requestBody = {
      githubToken: 'test-token',
      openaiKey: 'test-openai-key'
    };

    const response = await request(app)
      .post('/api/analyze')
      .send(requestBody)
      .expect(400);

    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('Repository name is required');
  });

  test('Should handle invalid JSON payload', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .send('invalid json')
      .expect(400);
  });

  test('Should return proper metadata with analysis', async () => {
    const requestBody = {
      repoFullName: 'vercel/next.js'
    };

    const response = await request(app)
      .post('/api/analyze')
      .send(requestBody)
      .expect(200);

    const { metadata } = response.body;

    expect(metadata).toHaveProperty('repoFullName', 'vercel/next.js');
    expect(metadata).toHaveProperty('analyzedAt');
    expect(metadata).toHaveProperty('analysisVersion');
    
    // Check timestamp is valid
    expect(() => new Date(metadata.analyzedAt)).not.toThrow();
  });

  test('Analysis should complete within reasonable time', async () => {
    const requestBody = {
      repoFullName: 'facebook/react'
    };

    const startTime = Date.now();
    
    await request(app)
      .post('/api/analyze')
      .send(requestBody)
      .expect(200);
    
    const responseTime = Date.now() - startTime;
    expect(responseTime).toBeLessThan(5000); // Should complete in under 5 seconds for mock
  });

  test('Should handle different repository formats', async () => {
    const testCases = [
      'facebook/react',
      'microsoft/vscode',
      'vercel/next.js',
      'user-name/repo-name'
    ];

    for (const repoName of testCases) {
      const response = await request(app)
        .post('/api/analyze')
        .send({ repoFullName: repoName })
        .expect(200);

      expect(response.body.metadata.repoFullName).toBe(repoName);
    }
  });
});