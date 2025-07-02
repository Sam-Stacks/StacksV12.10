import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserProfileSchema, 
  insertRepositorySchema, 
  insertAnalysisResultSchema, 
  insertAnalysisProgressSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // GitHub user profile routes
  app.get("/api/profiles/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const profile = await storage.getUserProfile(id);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/profiles/github/:githubLogin", async (req, res) => {
    try {
      const { githubLogin } = req.params;
      const profile = await storage.getUserProfileByGithubLogin(githubLogin);
      
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching profile by GitHub login:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/profiles", async (req, res) => {
    try {
      const profileData = insertUserProfileSchema.parse(req.body);
      
      // Check if profile already exists
      const existingProfile = await storage.getUserProfileByGithubId(profileData.githubId);
      if (existingProfile) {
        return res.status(409).json({ message: "Profile already exists" });
      }
      
      const profile = await storage.createUserProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error creating profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/profiles/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const profile = await storage.updateUserProfile(id, updateData);
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Repository routes
  app.get("/api/profiles/:userId/repositories", async (req, res) => {
    try {
      const { userId } = req.params;
      const repositories = await storage.getRepositoriesByUserId(userId);
      res.json(repositories);
    } catch (error) {
      console.error("Error fetching repositories:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/repositories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const repository = await storage.getRepository(id);
      
      if (!repository) {
        return res.status(404).json({ message: "Repository not found" });
      }
      
      res.json(repository);
    } catch (error) {
      console.error("Error fetching repository:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/repositories", async (req, res) => {
    try {
      const repositoryData = insertRepositorySchema.parse(req.body);
      const repository = await storage.createRepository(repositoryData);
      res.status(201).json(repository);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid repository data", errors: error.errors });
      }
      console.error("Error creating repository:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/repositories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const repository = await storage.updateRepository(id, updateData);
      res.json(repository);
    } catch (error) {
      console.error("Error updating repository:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/repositories/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteRepository(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting repository:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analysis results routes
  app.get("/api/profiles/:userId/analysis-results", async (req, res) => {
    try {
      const { userId } = req.params;
      const results = await storage.getAnalysisResultsByUserId(userId);
      res.json(results);
    } catch (error) {
      console.error("Error fetching analysis results:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/analysis-results/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await storage.getAnalysisResult(id);
      
      if (!result) {
        return res.status(404).json({ message: "Analysis result not found" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching analysis result:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/profiles/:userId/repositories/:repositoryId/analysis", async (req, res) => {
    try {
      const { userId, repositoryId } = req.params;
      const result = await storage.getAnalysisResultByRepository(userId, repositoryId);
      
      if (!result) {
        return res.status(404).json({ message: "Analysis result not found" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Error fetching analysis result by repository:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/analysis-results", async (req, res) => {
    try {
      const analysisData = insertAnalysisResultSchema.parse(req.body);
      const result = await storage.createAnalysisResult(analysisData);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid analysis data", errors: error.errors });
      }
      console.error("Error creating analysis result:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/analysis-results/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const result = await storage.updateAnalysisResult(id, updateData);
      res.json(result);
    } catch (error) {
      console.error("Error updating analysis result:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analysis progress routes
  app.get("/api/analysis-progress/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const progress = await storage.getAnalysisProgress(id);
      
      if (!progress) {
        return res.status(404).json({ message: "Analysis progress not found" });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error fetching analysis progress:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/analysis-results/:analysisId/progress", async (req, res) => {
    try {
      const { analysisId } = req.params;
      const progress = await storage.getAnalysisProgressByAnalysisId(analysisId);
      
      if (!progress) {
        return res.status(404).json({ message: "Analysis progress not found" });
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error fetching analysis progress by analysis ID:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/analysis-progress", async (req, res) => {
    try {
      const progressData = insertAnalysisProgressSchema.parse(req.body);
      const progress = await storage.createAnalysisProgress(progressData);
      res.status(201).json(progress);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid progress data", errors: error.errors });
      }
      console.error("Error creating analysis progress:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/analysis-progress/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const progress = await storage.updateAnalysisProgress(id, updateData);
      res.json(progress);
    } catch (error) {
      console.error("Error updating analysis progress:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // GitHub Repository Analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { repoFullName, repoData, githubToken, openaiKey, useCache } = req.body;
      
      if (!repoFullName) {
        return res.status(400).json({ message: "Repository full name is required" });
      }

      // For now, return a mock analysis result
      // In a real implementation, this would perform actual code analysis
      const analysisResult = {
        summary: {
          overallScore: 75,
          criticalIssues: ["High complexity in main.py", "Missing error handling"],
          recommendedActions: ["Add unit tests", "Refactor large functions", "Add documentation"]
        },
        detailedAnalysis: {
          eslint: {
            totalFiles: 12,
            totalErrors: 3,
            totalWarnings: 8,
            fixableIssues: 5,
            topRules: [
              {
                rule: "no-unused-vars",
                count: 4,
                severity: "warning" as const,
                fixable: true,
                description: "Variables that are declared and not used anywhere"
              }
            ],
            worstFiles: [
              {
                file: "src/main.py",
                errors: 2,
                warnings: 5,
                issues: ["Unused variable 'temp'", "Missing docstring"]
              }
            ],
            fixCommand: "Run automated fixes with your linter"
          },
          duplicateCode: {
            percentage: 15,
            totalLines: 1200,
            duplicatedLines: 180,
            blocks: [],
            worstOffenders: []
          },
          complexity: {
            circularDependencies: [],
            orphanedFiles: [],
            dependencyCount: 25,
            recommendations: ["Consider breaking down large modules"]
          },
          typescript: {
            errors: 0,
            warnings: 2,
            suggestions: 3,
            issues: []
          },
          technicalDebt: {
            hours: 8,
            cost: "$800",
            breakdown: {
              eslint: 2,
              duplicates: 3,
              complexity: 2,
              typescript: 1
            }
          },
          fileAnalysis: {
            totalFiles: 12,
            averageFileSize: 100,
            largestFiles: [
              {
                path: "src/main.py",
                lines: 250,
                size: 8500,
                recommendation: "Consider breaking this file into smaller modules"
              }
            ]
          }
        },
        aiInsights: "This repository shows good structure but could benefit from increased test coverage and documentation.",
        actionPlan: {
          immediate: ["Fix linting errors", "Add missing documentation"],
          shortTerm: ["Increase test coverage", "Refactor large functions"],
          longTerm: ["Implement CI/CD pipeline", "Add performance monitoring"]
        },
        estimatedValue: "Implementing these improvements could save 2-3 hours per week in maintenance",
        generatedAt: new Date().toISOString()
      };

      res.json(analysisResult);
    } catch (error) {
      console.error("Error in analysis:", error);
      res.status(500).json({ message: "Analysis failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // AI Recommendations endpoint
  app.post("/api/recommendations", async (req, res) => {
    try {
      const { analysisData, repoName, repoDescription, openaiKey } = req.body;
      
      if (!analysisData) {
        return res.status(400).json({ message: "Analysis data is required" });
      }

      // For now, return mock recommendations
      // In a real implementation, this would use OpenAI to generate recommendations
      const recommendations = {
        toolRecommendations: [
          {
            category: "Testing",
            tool: "pytest",
            reason: "Low test coverage detected",
            implementation: "Add pytest as dependency and create test files",
            priority: "High",
            estimatedImpact: "Reduce bugs by 40%",
            codeExample: "pip install pytest && pytest tests/",
            urgencyScore: 8
          }
        ],
        frameworkSuggestions: [
          {
            gap: "API Documentation",
            suggestion: "FastAPI",
            reasoning: "Automatic OpenAPI documentation generation",
            implementation: "Migrate Flask endpoints to FastAPI",
            alternatives: ["Swagger", "Redoc"],
            marketDemand: "High"
          }
        ],
        alternativeIdeas: [
          {
            idea: "Add real-time monitoring",
            reasoning: "Current codebase lacks observability",
            marketOpportunity: "DevOps tooling is growing rapidly",
            implementationEffort: "Medium",
            revenueModel: "SaaS subscription",
            targetAudience: "Development teams"
          }
        ],
        architectureImprovements: [
          {
            area: "Database Layer",
            improvement: "Add connection pooling",
            reasoning: "Prevent connection exhaustion under load",
            implementation: "Use SQLAlchemy connection pooling",
            priority: "Medium",
            effort: "2-3 days"
          }
        ],
        quickWins: [
          {
            action: "Add pre-commit hooks",
            impact: "Catch issues before commit",
            timeRequired: "30 minutes",
            command: "pre-commit install"
          }
        ],
        implementationTimeline: {
          week1: [{ action: "Add pre-commit hooks" }, { action: "Set up pytest" }],
          week2: [{ tool: "Add linting configuration" }],
          month1: [{ improvement: "Implement connection pooling" }],
          quarter1: [{ suggestion: "Migrate to FastAPI" }]
        },
        roiEstimate: {
          timeInvestment: "20 hours",
          timeSavings: "5 hours/week",
          costSavings: "$2000/month",
          qualityImprovement: "40% fewer bugs"
        }
      };

      res.json(recommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ message: "Failed to generate recommendations", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Test POST endpoint
  app.post("/api/test", (req, res) => {
    console.log("Test POST endpoint hit with body:", req.body);
    res.json({ status: "test ok", body: req.body, timestamp: new Date().toISOString() });
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
