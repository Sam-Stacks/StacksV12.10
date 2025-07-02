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

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
