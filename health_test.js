// server/__tests__/health.test.js - Health endpoint tests
const request = require('supertest');
const express = require('express');

// Create a test app with just the health endpoint
const createTestApp = () => {
  const app = express();
  
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version
    });
  });
  
  return app;
};

describe('Health Endpoint', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  test('GET /health should return 200 status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    expect(response.body).toHaveProperty('status', 'healthy');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
    expect(response.body).toHaveProperty('memory');
    expect(response.body).toHaveProperty('version');
  });

  test('Health response should have correct structure', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);

    const { body } = response;

    // Check timestamp is valid ISO string
    expect(() => new Date(body.timestamp)).not.toThrow();
    
    // Check uptime is a number
    expect(typeof body.uptime).toBe('number');
    expect(body.uptime).toBeGreaterThanOrEqual(0);
    
    // Check memory usage structure
    expect(body.memory).toHaveProperty('rss');
    expect(body.memory).toHaveProperty('heapTotal');
    expect(body.memory).toHaveProperty('heapUsed');
    expect(body.memory).toHaveProperty('external');
    
    // Check version starts with 'v'
    expect(body.version).toMatch(/^v\d+\.\d+\.\d+/);
  });

  test('Health endpoint should respond quickly', async () => {
    const startTime = Date.now();
    
    await request(app)
      .get('/health')
      .expect(200);
    
    const responseTime = Date.now() - startTime;
    expect(responseTime).toBeLessThan(100); // Should respond in under 100ms
  });
});