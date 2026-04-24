import { pgTable, text, serial, integer, boolean, uuid, bigint, numeric, jsonb, timestamp, customType, date, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Postgres bytea column. Used to persist rendered OG share-card PNGs
// alongside each brief so unfurls survive restarts and scale across instances.
const bytea = customType<{ data: Buffer; default: false; notNull: false }>({
  dataType() {
    return "bytea";
  },
});

// GitHub user profiles for OAuth integration
export const userProfiles = pgTable("user_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  githubId: bigint("github_id", { mode: "number" }).notNull().unique(),
  githubLogin: text("github_login").notNull().unique(),
  githubName: text("github_name"),
  avatarUrl: text("avatar_url"),
  email: text("email"),
  bio: text("bio"),
  location: text("location"),
  company: text("company"),
  blog: text("blog"),
  publicRepos: integer("public_repos").default(0),
  followers: integer("followers").default(0),
  following: integer("following").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cached repository metadata for instant access
export const repositories = pgTable("repositories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  githubId: bigint("github_id", { mode: "number" }).notNull(),
  name: text("name").notNull(),
  fullName: text("full_name").notNull(),
  description: text("description"),
  private: boolean("private").default(false),
  fork: boolean("fork").default(false),
  language: text("language"),
  size: integer("size").default(0),
  stargazersCount: integer("stargazers_count").default(0),
  watchersCount: integer("watchers_count").default(0),
  forksCount: integer("forks_count").default(0),
  openIssuesCount: integer("open_issues_count").default(0),
  topics: text("topics").array().default([]),
  licenseName: text("license_name"),
  licenseSpdxId: text("license_spdx_id"),
  defaultBranch: text("default_branch").default("main"),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
  pushedAt: timestamp("pushed_at"),
  cachedAt: timestamp("cached_at").defaultNow(),
});

// Complete code quality analysis results
export const analysisResults = pgTable("analysis_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  repositoryId: uuid("repository_id").notNull().references(() => repositories.id, { onDelete: "cascade" }),
  repoFullName: text("repo_full_name").notNull(),
  analysisType: text("analysis_type").default("comprehensive"),
  overallScore: integer("overall_score"),
  technicalDebtHours: integer("technical_debt_hours").default(0),
  technicalDebtCost: text("technical_debt_cost"),
  eslintErrors: integer("eslint_errors").default(0),
  eslintWarnings: integer("eslint_warnings").default(0),
  eslintFixable: integer("eslint_fixable").default(0),
  duplicatePercentage: numeric("duplicate_percentage", { precision: 5, scale: 2 }).default("0"),
  typescriptErrors: integer("typescript_errors").default(0),
  circularDependencies: integer("circular_dependencies").default(0),
  fileCount: integer("file_count").default(0),
  criticalIssues: text("critical_issues").array().default([]),
  recommendedActions: text("recommended_actions").array().default([]),
  aiInsights: text("ai_insights"),
  detailedResults: jsonb("detailed_results"),
  actionPlan: jsonb("action_plan"),
  estimatedValue: text("estimated_value"),
  smartCacheUsed: boolean("smart_cache_used").default(false),
  githubTokenUsed: boolean("github_token_used").default(false),
  openaiKeyUsed: boolean("openai_key_used").default(false),
  analysisDurationMs: integer("analysis_duration_ms"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Real-time analysis progress tracking
export const analysisProgress = pgTable("analysis_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
  repositoryId: uuid("repository_id").notNull().references(() => repositories.id, { onDelete: "cascade" }),
  analysisId: uuid("analysis_id").notNull().references(() => analysisResults.id, { onDelete: "cascade" }),
  status: text("status").default("queued"),
  currentStep: text("current_step"),
  progressPercentage: integer("progress_percentage").default(0),
  stepsCompleted: text("steps_completed").array().default([]),
  stepsTotal: text("steps_total").array().default(['fetch_files', 'eslint_analysis', 'duplicate_detection', 'complexity_analysis', 'typescript_check', 'ai_insights', 'generate_report']),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Public shareable AI briefs (no auth required to read)
export const publicBriefs = pgTable("public_briefs", {
  id: uuid("id").primaryKey().defaultRandom(),
  // slug is NOT unique — every analysis run produces a distinct brief row,
  // and getPublicBriefBySlug returns the most-recent one for /r/owner/repo.
  // Follow-up chat is keyed by brief ID (the row's UUID), so each run gets
  // its own pinned thread.
  slug: text("slug").notNull(),
  repoFullName: text("repo_full_name").notNull(),
  repoDescription: text("repo_description"),
  overallScore: integer("overall_score"),
  acquisitionScore: integer("acquisition_score"),
  brief: jsonb("brief").notNull(),
  agentTrace: jsonb("agent_trace").default([]),
  // Persisted Open Graph share-card image, rendered lazily on first unfurl
  // and reused across instances + restarts. Cleared implicitly because
  // every analyze run inserts a brand-new brief row (no PNG yet).
  ogImagePng: bytea("og_image_png"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Follow-up chat messages tied to a specific brief INSTANCE (not just slug),
// so re-analyzing a repo starts a fresh chat thread pinned to that report.
export const briefChatMessages = pgTable("brief_chat_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  briefId: uuid("brief_id").notNull().references(() => publicBriefs.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Per-brief-slug daily chat budget. Tracks how many follow-up chat messages
// have been sent for a given brief slug on a given UTC date. Replaces the
// previous in-memory IP rate limiter so abusers can't rotate IPs to drain
// the OpenAI key budget.
export const chatBudgetUsage = pgTable("chat_budget_usage", {
  slug: text("slug").notNull(),
  usageDate: date("usage_date").notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.slug, table.usageDate] }),
}));

// Legacy users table (keeping for compatibility if needed)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Create insert schemas
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRepositorySchema = createInsertSchema(repositories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  cachedAt: true,
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResults).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalysisProgressSchema = createInsertSchema(analysisProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPublicBriefSchema = createInsertSchema(publicBriefs).omit({
  id: true,
  createdAt: true,
  ogImagePng: true,
});

export const insertBriefChatMessageSchema = createInsertSchema(briefChatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Type exports
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;

export type InsertRepository = z.infer<typeof insertRepositorySchema>;
export type Repository = typeof repositories.$inferSelect;

export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type AnalysisResult = typeof analysisResults.$inferSelect;

export type InsertAnalysisProgress = z.infer<typeof insertAnalysisProgressSchema>;
export type AnalysisProgress = typeof analysisProgress.$inferSelect;

export type InsertPublicBrief = z.infer<typeof insertPublicBriefSchema>;
export type PublicBrief = typeof publicBriefs.$inferSelect;

export type InsertBriefChatMessage = z.infer<typeof insertBriefChatMessageSchema>;
export type BriefChatMessage = typeof briefChatMessages.$inferSelect;

// Shared agent / brief payload types so client and server agree on the shape.
export type AgentTraceStepType = "thought" | "tool_call" | "tool_result" | "final";

export interface AgentTraceStep {
  type: AgentTraceStepType;
  content: string;
  tool?: string;
  args?: Record<string, unknown>;
  timestamp: number;
}

export interface AcquisitionBreakdown {
  code_quality: number;
  documentation: number;
  ip_clarity: number;
  maintainer_signal: number;
  product_fit: number;
}

export interface AgentFindings {
  executive_summary: string;
  strengths: string[];
  risks: string[];
  acquisition_score: number;
  acquisition_breakdown: AcquisitionBreakdown;
  three_horizon_plan: {
    h1_30_days: string[];
    h2_90_days: string[];
    h3_12_months: string[];
  };
  sources: string[];
}

export interface AcquisitionReadinessSummary {
  score: number;
  breakdown: AcquisitionBreakdown | null;
  license: string | null;
  lastPushed: string | null;
  stars: number;
  forks: number;
}

export interface BriefRepoMeta {
  fullName: string;
  description: string;
  stars: number;
  forks: number;
  language: string | null;
  license: string | null;
  htmlUrl: string;
}

export interface BriefSummary {
  overallScore: number;
  criticalIssues: string[];
  recommendedActions: string[];
}

export interface BriefPayload {
  // Original analysis fields (kept loose because the legacy analyzer mints many)
  summary: BriefSummary;
  agent: AgentFindings | null;
  acquisitionScore: number;
  acquisitionReadiness: AcquisitionReadinessSummary;
  repoMeta: BriefRepoMeta;
  [key: string]: unknown;
}

export interface AnalyzeResponse extends BriefPayload {
  slug: string;
  briefId: string;
  shareUrl: string;
  agentTrace: AgentTraceStep[];
}

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
