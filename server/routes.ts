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
import { githubService } from "./services/github";
import { codeAnalysisService } from "./services/codeAnalysis";
import { openAIService } from "./services/openai";
import { runRepoInvestigationAgent, runFollowUpChat } from "./services/agentLoop";
import type { AgentTraceStep, AgentFindings, BriefPayload, AcquisitionBreakdown } from "@shared/schema";
import OpenAI from "openai";

function makeBriefSlug(repoFullName: string): string {
  // owner/repo -> owner-repo (slug-safe)
  return repoFullName.toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\//g, "-");
}

// Simple in-memory rate limiter for the public chat endpoint to prevent
// anonymous abuse of the server's OpenAI key budget.
const chatRateLimits = new Map<string, { count: number; resetAt: number }>();
const CHAT_WINDOW_MS = 60 * 1000;
const CHAT_MAX_PER_WINDOW = 10;
function checkChatRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = chatRateLimits.get(ip);
  if (!bucket || now > bucket.resetAt) {
    chatRateLimits.set(ip, { count: 1, resetAt: now + CHAT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= CHAT_MAX_PER_WINDOW) return false;
  bucket.count++;
  return true;
}

interface RepoDataLike {
  description?: string | null;
  pushed_at?: string;
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  html_url?: string;
  license?: { spdx_id?: string; name?: string } | null;
}

interface CodeMetricsLike {
  totalLines?: number;
  maintainabilityScore?: number;
  codeSmells?: unknown[];
  securityIssues?: unknown[];
}

function computeAcquisitionScore(
  repoData: RepoDataLike | undefined,
  codeMetrics: CodeMetricsLike | undefined,
  agentBreakdown?: AcquisitionBreakdown | null,
): number {
  if (agentBreakdown) {
    const vals = Object.values(agentBreakdown).filter((v): v is number => typeof v === "number");
    if (vals.length > 0) return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }
  const license = repoData?.license ? 80 : 30;
  const docs = (codeMetrics?.totalLines || 0) > 0 ? 60 : 30;
  const recency = repoData?.pushed_at
    ? Math.max(0, 100 - Math.floor((Date.now() - new Date(repoData.pushed_at).getTime()) / (1000 * 60 * 60 * 24 * 30)) * 5)
    : 40;
  const quality = codeMetrics?.maintainabilityScore || 50;
  return Math.round((license + docs + recency + quality) / 4);
}

interface AnalysisResultLike {
  summary?: {
    overallScore?: number;
    criticalIssues?: unknown[];
    recommendedActions?: unknown[];
  };
  [key: string]: unknown;
}

function buildBriefPayload(args: {
  analysisResult: AnalysisResultLike;
  agentFindings: AgentFindings | null;
  acquisitionScore: number;
  repoFullName: string;
  repoData?: RepoDataLike;
}): BriefPayload {
  const { analysisResult, agentFindings, acquisitionScore, repoFullName, repoData } = args;
  const criticalIssues = (analysisResult.summary?.criticalIssues ?? []).filter(
    (v): v is string => typeof v === "string",
  );
  const recommendedActions = (analysisResult.summary?.recommendedActions ?? []).filter(
    (v): v is string => typeof v === "string",
  );
  return {
    ...analysisResult,
    summary: {
      overallScore: analysisResult.summary?.overallScore ?? 0,
      criticalIssues,
      recommendedActions,
    },
    agent: agentFindings,
    acquisitionScore,
    acquisitionReadiness: {
      score: acquisitionScore,
      breakdown: agentFindings?.acquisition_breakdown ?? null,
      license: repoData?.license?.spdx_id || repoData?.license?.name || null,
      lastPushed: repoData?.pushed_at || null,
      stars: repoData?.stargazers_count || 0,
      forks: repoData?.forks_count || 0,
    },
    repoMeta: {
      fullName: repoFullName,
      description: repoData?.description || "",
      stars: repoData?.stargazers_count || 0,
      forks: repoData?.forks_count || 0,
      language: repoData?.language || null,
      license: repoData?.license?.spdx_id || repoData?.license?.name || null,
      htmlUrl: repoData?.html_url || `https://github.com/${repoFullName}`,
    },
  };
}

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
      const { repoFullName, repoData, githubToken, openaiKey, _useCache } = req.body;
      
      if (!repoFullName) {
        return res.status(400).json({ message: "Repository full name is required" });
      }

      console.log(`[Analysis] Starting analysis for ${repoFullName}`);

      // Fetch repository files from GitHub
      let files;
      try {
        files = await githubService.fetchRepositoryFiles(repoFullName, githubToken);
        console.log(`[Analysis] Fetched ${files.length} files from ${repoFullName}`);
      } catch (error) {
        console.error('[Analysis] Error fetching files:', error);
        return res.status(400).json({ 
          message: error instanceof Error ? error.message : 'Failed to fetch repository files' 
        });
      }

      // Analyze the repository code
      const codeMetrics = codeAnalysisService.analyzeRepository(files);
      console.log(`[Analysis] Code analysis complete. Maintainability score: ${codeMetrics.maintainabilityScore}`);

      // Fetch GitHub security data
      let securityData = {
        vulnerabilityAlerts: [],
        codeScanningAlerts: [],
        dependencyGraph: { dependencies: [], total_count: 0 }
      };

      try {
        // Try to fetch security data from GitHub
        const headers: Record<string, string> = {
          'Accept': 'application/vnd.github.v3+json',
        };
        
        if (githubToken) {
          headers['Authorization'] = `token ${githubToken}`;
        }

        // Fetch vulnerability alerts (requires security alerts permission)
        try {
          const vulnResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/vulnerability-alerts`,
            { headers: { ...headers, 'Accept': 'application/vnd.github.dorian-preview+json' } }
          );
          
          if (vulnResponse.status === 204) {
            console.log('[Security] Vulnerability alerts are enabled for this repo');
          }
        } catch (error) {
          console.log('[Security] Could not fetch vulnerability alerts:', error);
        }

        // Fetch Dependabot alerts
        try {
          const dependabotResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/dependabot/alerts`,
            { headers }
          );
          
          if (dependabotResponse.ok) {
            const alerts = await dependabotResponse.json();
            securityData.vulnerabilityAlerts = alerts.map((alert: any) => ({
              id: alert.number,
              name: alert.security_advisory?.summary || alert.security_vulnerability?.package?.name || 'Unknown',
              severity: alert.security_advisory?.severity || alert.security_vulnerability?.severity || 'unknown',
              description: alert.security_advisory?.description || 'No description available',
              package: alert.security_vulnerability?.package?.name || 'Unknown package',
              patchedVersion: alert.security_vulnerability?.first_patched_version?.identifier || 'Update available',
              vulnerableRange: alert.security_vulnerability?.vulnerable_version_range || 'Unknown',
              cve: alert.security_advisory?.cve_id || null,
              publishedAt: alert.created_at
            }));
            console.log(`[Security] Found ${alerts.length} Dependabot alerts`);
          }
        } catch (error) {
          console.log('[Security] Could not fetch Dependabot alerts:', error);
        }

        // Fetch code scanning alerts
        try {
          const scanResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/code-scanning/alerts`,
            { headers }
          );
          
          if (scanResponse.ok) {
            const scanAlerts = await scanResponse.json();
            securityData.codeScanningAlerts = scanAlerts.map((alert: any) => ({
              id: alert.number,
              rule: alert.rule.description || alert.rule.id,
              severity: alert.rule.severity || 'warning',
              path: alert.most_recent_instance?.location?.path || 'Unknown',
              line: alert.most_recent_instance?.location?.start_line || 0,
              message: alert.most_recent_instance?.message?.text || alert.rule.description,
              state: alert.state
            })).filter((alert: any) => alert.state === 'open');
            console.log(`[Security] Found ${scanAlerts.length} code scanning alerts`);
          }
        } catch (error) {
          console.log('[Security] Could not fetch code scanning alerts:', error);
        }

      } catch (error) {
        console.error('[Security] Error fetching security data:', error);
      }

      // Generate detailed analysis result
      const analysisResult = {
        summary: {
          overallScore: codeMetrics.maintainabilityScore,
          criticalIssues: [
            ...codeMetrics.securityIssues.slice(0, 3),
            ...codeMetrics.codeSmells.slice(0, 2)
          ].filter(Boolean),
          recommendedActions: [
            codeMetrics.securityIssues.length > 0 && "Fix security vulnerabilities",
            codeMetrics.averageComplexity > 10 && "Reduce code complexity",
            codeMetrics.codeSmells.length > 5 && "Address code smells",
            codeMetrics.performanceIssues.length > 0 && "Optimize performance bottlenecks"
          ].filter(Boolean)
        },
        security: {
          vulnerabilityAlerts: securityData.vulnerabilityAlerts,
          codeScanningAlerts: securityData.codeScanningAlerts,
          dependencyGraph: securityData.dependencyGraph,
          // Calculate security score based on both code analysis and GitHub security data
          securityScore: Math.max(0, 100 - 
            (codeMetrics.securityIssues.length * 10) - 
            (securityData.vulnerabilityAlerts.filter((a: any) => a.severity === 'critical').length * 15) -
            (securityData.vulnerabilityAlerts.filter((a: any) => a.severity === 'high').length * 10) -
            (securityData.vulnerabilityAlerts.filter((a: any) => a.severity === 'medium').length * 5) -
            (securityData.vulnerabilityAlerts.filter((a: any) => a.severity === 'low').length * 2) -
            (securityData.codeScanningAlerts.filter((a: any) => a.severity === 'error').length * 10) -
            (securityData.codeScanningAlerts.filter((a: any) => a.severity === 'warning').length * 5)
          ),
          criticalIssues: codeMetrics.securityIssues.slice(0, 5),
          recommendations: [
            ...(securityData.vulnerabilityAlerts.length > 0 ? ["Update vulnerable dependencies to patched versions"] : []),
            ...(securityData.codeScanningAlerts.length > 0 ? ["Fix code scanning alerts"] : []),
            ...(codeMetrics.securityIssues.length > 0 ? ["Fix identified security vulnerabilities in code"] : []),
            "Enable dependency scanning in CI/CD pipeline",
            "Implement security headers and input validation",
            "Regular security audits and penetration testing"
          ].slice(0, 6)
        },
        detailedAnalysis: {
          eslint: {
            totalFiles: codeMetrics.totalFiles,
            totalErrors: codeMetrics.securityIssues.length + codeMetrics.performanceIssues.length,
            totalWarnings: codeMetrics.codeSmells.length,
            fixableIssues: Math.floor((codeMetrics.codeSmells.length + codeMetrics.performanceIssues.length) * 0.7),
            topRules: codeMetrics.codeSmells.slice(0, 5).map((smell, index) => ({
              rule: smell.split(' ')[0] || 'code-quality',
              count: 1,
              severity: index < 2 ? "error" as const : "warning" as const,
              fixable: index > 1,
              description: smell
            })),
            worstFiles: files
              .filter(f => f.type === 'file')
              .map(f => ({
                file: f.path,
                errors: codeMetrics.securityIssues.filter(issue => issue.includes(f.path)).length,
                warnings: codeMetrics.codeSmells.filter(smell => smell.includes(f.path)).length,
                issues: [...codeMetrics.securityIssues, ...codeMetrics.codeSmells]
                  .filter(issue => issue.includes(f.path))
                  .slice(0, 3)
              }))
              .filter(f => f.errors > 0 || f.warnings > 0)
              .slice(0, 5),
            fixCommand: "Review and fix the identified issues in your code"
          },
          duplicateCode: {
            percentage: 0, // Simplified for now
            totalLines: codeMetrics.totalLines,
            duplicatedLines: 0,
            blocks: [],
            worstOffenders: []
          },
          complexity: {
            circularDependencies: [],
            orphanedFiles: [],
            dependencyCount: files.filter(f => f.path.includes('package.json') || f.path.includes('requirements.txt')).length * 20,
            recommendations: codeMetrics.averageComplexity > 10 
              ? ["Break down complex functions", "Extract reusable components", "Simplify logic flow"]
              : ["Code complexity is manageable"]
          },
          typescript: {
            errors: 0,
            warnings: 0,
            suggestions: 0,
            issues: []
          },
          technicalDebt: {
            hours: Math.round((codeMetrics.codeSmells.length * 0.5) + (codeMetrics.securityIssues.length * 2) + (codeMetrics.performanceIssues.length * 1)),
            cost: `$${Math.round((codeMetrics.codeSmells.length * 50) + (codeMetrics.securityIssues.length * 200) + (codeMetrics.performanceIssues.length * 100))}`,
            breakdown: {
              eslint: codeMetrics.codeSmells.length,
              duplicates: 0,
              complexity: Math.round(codeMetrics.averageComplexity),
              typescript: 0
            }
          },
          fileAnalysis: {
            totalFiles: codeMetrics.totalFiles,
            averageFileSize: Math.round(codeMetrics.totalLines / Math.max(codeMetrics.totalFiles, 1)),
            largestFiles: files
              .filter(f => f.type === 'file')
              .sort((a, b) => (b.size || 0) - (a.size || 0))
              .slice(0, 3)
              .map(f => ({
                path: f.path,
                lines: f.content.split('\n').length,
                size: f.size || 0,
                recommendation: f.content.split('\n').length > 300 
                  ? "Consider breaking this file into smaller modules"
                  : "File size is reasonable"
              }))
          }
        },
        aiInsights: `This repository contains ${codeMetrics.totalFiles} files with ${codeMetrics.totalLines} lines of code. ` +
          `The maintainability score is ${codeMetrics.maintainabilityScore}/100. ` +
          (codeMetrics.securityIssues.length > 0 ? `Found ${codeMetrics.securityIssues.length} security issues that need immediate attention. ` : '') +
          (codeMetrics.codeSmells.length > 5 ? `Detected ${codeMetrics.codeSmells.length} code smells affecting code quality. ` : '') +
          (codeMetrics.averageComplexity > 10 ? 'High code complexity detected, consider refactoring. ' : ''),
        actionPlan: {
          immediate: [
            ...codeMetrics.securityIssues.slice(0, 2).map(issue => `Fix: ${issue}`),
            codeMetrics.performanceIssues.length > 0 && `Address ${codeMetrics.performanceIssues.length} performance issues`
          ].filter(Boolean),
          shortTerm: [
            codeMetrics.codeSmells.length > 0 && `Refactor code to eliminate ${codeMetrics.codeSmells.length} code smells`,
            codeMetrics.averageComplexity > 10 && "Reduce code complexity by extracting functions",
            "Add comprehensive unit tests"
          ].filter(Boolean),
          longTerm: [
            "Implement continuous integration",
            "Set up automated code quality checks",
            "Establish coding standards and documentation"
          ]
        },
        estimatedValue: `Fixing these issues could reduce debugging time by ${Math.round(20 + (codeMetrics.codeSmells.length * 2))}% and prevent ${codeMetrics.securityIssues.length * 3} potential security incidents`,
        generatedAt: new Date().toISOString()
      };

      // Run the agent investigation loop if an OpenAI key is available
      const aiKey = openaiKey || process.env.OPENAI_API_KEY;
      let agentResult: { trace: AgentTraceStep[]; findings: AgentFindings | null; filesRead: string[] } = {
        trace: [],
        findings: null,
        filesRead: [],
      };

      if (aiKey) {
        try {
          const openai = new OpenAI({ apiKey: aiKey });
          agentResult = await runRepoInvestigationAgent({
            openai,
            repoFullName,
            repoDescription: repoData?.description || "",
            files: files
              .filter((f: { type?: string }) => f.type === "file")
              .map((f: { path: string; content: string; size?: number }) => ({ path: f.path, content: f.content, size: f.size })),
          });
          console.log(`[Agent] Completed: ${agentResult.trace.length} steps, ${agentResult.filesRead.length} files read`);
        } catch (e) {
          console.error("[Agent] Investigation failed:", e);
        }
      } else {
        console.log("[Agent] Skipped — no OpenAI key provided");
      }

      const acquisitionScore = computeAcquisitionScore(
        repoData,
        codeMetrics,
        agentResult.findings?.acquisition_breakdown,
      );

      const slug = makeBriefSlug(repoFullName);
      const briefPayload = buildBriefPayload({
        analysisResult,
        agentFindings: agentResult.findings,
        acquisitionScore,
        repoFullName,
        repoData,
      });

      let savedBrief: { id: string } | null = null;
      try {
        savedBrief = await storage.upsertPublicBrief({
          slug,
          repoFullName,
          repoDescription: repoData?.description || null,
          overallScore: codeMetrics.maintainabilityScore,
          acquisitionScore,
          brief: briefPayload,
          agentTrace: agentResult.trace,
        });
      } catch (e) {
        console.error("[Brief] Failed to persist:", e);
      }

      res.json({
        ...briefPayload,
        slug,
        briefId: savedBrief?.id ?? null,
        shareUrl: `/r/${repoFullName}`,
        agentTrace: agentResult.trace,
      });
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

      // Use OpenAI key from environment or request
      const apiKey = openaiKey || process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ message: "OpenAI API key is required for AI recommendations" });
      }

      console.log(`[AI] Generating recommendations for ${repoName}`);

      // Initialize OpenAI service
      openAIService.initialize(apiKey);

      // Convert analysis data to metrics format
      const codeMetrics = {
        totalFiles: analysisData.detailedAnalysis?.fileAnalysis?.totalFiles || 0,
        totalLines: analysisData.detailedAnalysis?.duplicateCode?.totalLines || 0,
        averageComplexity: analysisData.detailedAnalysis?.complexity?.recommendations?.length > 0 ? 15 : 5,
        codeSmells: analysisData.detailedAnalysis?.eslint?.topRules?.map((r: any) => r.description) || [],
        securityIssues: analysisData.summary?.criticalIssues?.filter((i: string) => i.toLowerCase().includes('security')) || [],
        performanceIssues: analysisData.summary?.criticalIssues?.filter((i: string) => i.toLowerCase().includes('performance')) || [],
        maintainabilityScore: analysisData.summary?.overallScore || 75
      };

      // Generate AI recommendations
      const recommendations = await openAIService.generateRecommendations(
        codeMetrics,
        repoName,
        repoDescription
      );

      console.log(`[AI] Recommendations generated successfully`);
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
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // STREAMING analyze endpoint — emits SSE events as the agent thinks.
  // Each event is a JSON-serialized AgentTraceStep, plus a final "done" event
  // carrying the full brief payload + slug + briefId.
  app.post("/api/analyze/stream", async (req, res) => {
    const { repoFullName, repoData, githubToken, openaiKey } = req.body as {
      repoFullName: string;
      repoData?: RepoDataLike;
      githubToken?: string;
      openaiKey?: string;
    };

    if (!repoFullName) {
      return res.status(400).json({ message: "Repository full name is required" });
    }

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    const send = (event: string, data: unknown) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      send("status", { phase: "fetching_files" });

      const files = await githubService.fetchRepositoryFiles(repoFullName, githubToken);
      send("status", { phase: "files_loaded", count: files.length });

      send("status", { phase: "analyzing_code" });
      const codeMetrics = await codeAnalysisService.analyzeRepository(files);
      send("status", { phase: "code_analyzed" });

      const aiKey = openaiKey || process.env.OPENAI_API_KEY;
      let agentResult: { trace: AgentTraceStep[]; findings: AgentFindings | null; filesRead: string[] } = {
        trace: [],
        findings: null,
        filesRead: [],
      };

      if (aiKey) {
        const openai = new OpenAI({ apiKey: aiKey });
        send("status", { phase: "agent_started" });
        agentResult = await runRepoInvestigationAgent({
          openai,
          repoFullName,
          repoDescription: repoData?.description || "",
          files: files
            .filter((f: { type?: string }) => f.type === "file")
            .map((f: { path: string; content: string; size?: number }) => ({ path: f.path, content: f.content, size: f.size })),
          // Live-stream each step as it's produced
          onStep: (step) => send("trace", step),
        });
      } else {
        send("status", { phase: "agent_skipped_no_key" });
      }

      const acquisitionScore = computeAcquisitionScore(
        repoData,
        codeMetrics,
        agentResult.findings?.acquisition_breakdown ?? null,
      );
      const slug = makeBriefSlug(repoFullName);

      // Build a lightweight analysis result envelope (the legacy /api/analyze
      // endpoint produces a much richer one; the streaming endpoint focuses on
      // the agent-driven brief).
      const analysisResult: AnalysisResultLike = {
        repository: { name: repoFullName },
        codeMetrics,
        summary: {
          overallScore: codeMetrics.maintainabilityScore || 0,
          criticalIssues: (codeMetrics.securityIssues || []).slice(0, 5).map((i) => {
            const issue = i as { description?: string; message?: string };
            return issue.description || issue.message || "Issue";
          }),
          recommendedActions: ["Review agent risks", "Address top security issues", "Improve documentation"],
        },
      };

      const briefPayload = buildBriefPayload({
        analysisResult,
        agentFindings: agentResult.findings,
        acquisitionScore,
        repoFullName,
        repoData,
      });

      let savedBrief: { id: string } | null = null;
      try {
        savedBrief = await storage.upsertPublicBrief({
          slug,
          repoFullName,
          repoDescription: repoData?.description || null,
          overallScore: codeMetrics.maintainabilityScore,
          acquisitionScore,
          brief: briefPayload,
          agentTrace: agentResult.trace,
        });
      } catch (e) {
        console.error("[Brief] Failed to persist:", e);
      }

      send("done", {
        ...briefPayload,
        slug,
        briefId: savedBrief?.id ?? null,
        shareUrl: `/r/${repoFullName}`,
        agentTrace: agentResult.trace,
      });
      res.end();
    } catch (error) {
      console.error("[Analyze stream] failed:", error);
      send("error", { message: error instanceof Error ? error.message : "Unknown error" });
      res.end();
    }
  });

  // Public brief by slug (owner-repo or owner/repo via two params)
  app.get("/api/briefs/:owner/:repo", async (req, res) => {
    try {
      const { owner, repo } = req.params;
      const slug = makeBriefSlug(`${owner}/${repo}`);
      const brief = await storage.getPublicBriefBySlug(slug);
      if (!brief) {
        return res.status(404).json({ message: "Brief not found. Generate one first by analyzing this repo." });
      }
      res.json(brief);
    } catch (error) {
      console.error("Error fetching brief:", error);
      res.status(500).json({ message: "Failed to fetch brief" });
    }
  });

  // Get chat history for a specific brief INSTANCE (by briefId).
  app.get("/api/briefs/by-id/:briefId/chat", async (req, res) => {
    try {
      const { briefId } = req.params;
      const brief = await storage.getPublicBriefById(briefId);
      if (!brief) return res.status(404).json({ message: "Brief not found." });
      const messages = await storage.getChatMessages(briefId);
      res.json({ briefId, messages });
    } catch (error) {
      console.error("Error fetching chat:", error);
      res.status(500).json({ message: "Failed to fetch chat" });
    }
  });

  // Post a follow-up chat message to a specific brief INSTANCE.
  app.post("/api/briefs/by-id/:briefId/chat", async (req, res) => {
    try {
      const { briefId } = req.params;
      const { message, openaiKey } = req.body as { message?: string; openaiKey?: string };

      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ message: "Message is required" });
      }
      if (message.length > 1000) {
        return res.status(400).json({ message: "Message too long (max 1000 chars)" });
      }

      const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "unknown";
      if (!checkChatRateLimit(ip)) {
        return res.status(429).json({ message: "Rate limit exceeded. Try again in a minute." });
      }

      const brief = await storage.getPublicBriefById(briefId);
      if (!brief) return res.status(404).json({ message: "Brief not found." });

      const aiKey = openaiKey || process.env.OPENAI_API_KEY;
      if (!aiKey) return res.status(400).json({ message: "OpenAI key required for chat." });

      await storage.appendChatMessage({ briefId, role: "user", content: message });

      const history = (await storage.getChatMessages(briefId)).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const openai = new OpenAI({ apiKey: aiKey });
      const reply = await runFollowUpChat({ openai, brief: brief.brief, history });

      const stored = await storage.appendChatMessage({
        briefId,
        role: "assistant",
        content: reply,
      });

      res.json({ message: stored });
    } catch (error) {
      console.error("Error in chat:", error);
      res.status(500).json({ message: "Chat failed", error: error instanceof Error ? error.message : "Unknown" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
