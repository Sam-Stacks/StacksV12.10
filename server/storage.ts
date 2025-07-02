import { 
  users, 
  userProfiles, 
  repositories, 
  analysisResults, 
  analysisProgress,
  type User, 
  type InsertUser, 
  type UserProfile, 
  type InsertUserProfile,
  type Repository,
  type InsertRepository,
  type AnalysisResult,
  type InsertAnalysisResult,
  type AnalysisProgress,
  type InsertAnalysisProgress
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

// Enhanced interface with GitHub-specific CRUD methods
export interface IStorage {
  // Legacy user methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // GitHub user profile methods
  getUserProfile(id: string): Promise<UserProfile | undefined>;
  getUserProfileByGithubId(githubId: number): Promise<UserProfile | undefined>;
  getUserProfileByGithubLogin(githubLogin: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(id: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;
  
  // Repository methods
  getRepository(id: string): Promise<Repository | undefined>;
  getRepositoriesByUserId(userId: string): Promise<Repository[]>;
  getRepositoryByFullName(userId: string, fullName: string): Promise<Repository | undefined>;
  createRepository(repo: InsertRepository): Promise<Repository>;
  updateRepository(id: string, repo: Partial<InsertRepository>): Promise<Repository>;
  deleteRepository(id: string): Promise<void>;
  
  // Analysis results methods
  getAnalysisResult(id: string): Promise<AnalysisResult | undefined>;
  getAnalysisResultsByUserId(userId: string): Promise<AnalysisResult[]>;
  getAnalysisResultByRepository(userId: string, repositoryId: string): Promise<AnalysisResult | undefined>;
  createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult>;
  updateAnalysisResult(id: string, result: Partial<InsertAnalysisResult>): Promise<AnalysisResult>;
  
  // Analysis progress methods
  getAnalysisProgress(id: string): Promise<AnalysisProgress | undefined>;
  getAnalysisProgressByAnalysisId(analysisId: string): Promise<AnalysisProgress | undefined>;
  createAnalysisProgress(progress: InsertAnalysisProgress): Promise<AnalysisProgress>;
  updateAnalysisProgress(id: string, progress: Partial<InsertAnalysisProgress>): Promise<AnalysisProgress>;
}

export class DatabaseStorage implements IStorage {
  // Legacy user methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // GitHub user profile methods
  async getUserProfile(id: string): Promise<UserProfile | undefined> {
    const result = await db.select().from(userProfiles).where(eq(userProfiles.id, id)).limit(1);
    return result[0];
  }

  async getUserProfileByGithubId(githubId: number): Promise<UserProfile | undefined> {
    const result = await db.select().from(userProfiles).where(eq(userProfiles.githubId, githubId)).limit(1);
    return result[0];
  }

  async getUserProfileByGithubLogin(githubLogin: string): Promise<UserProfile | undefined> {
    const result = await db.select().from(userProfiles).where(eq(userProfiles.githubLogin, githubLogin)).limit(1);
    return result[0];
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const result = await db.insert(userProfiles).values(profile).returning();
    return result[0];
  }

  async updateUserProfile(id: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const result = await db.update(userProfiles).set(profile).where(eq(userProfiles.id, id)).returning();
    return result[0];
  }

  // Repository methods
  async getRepository(id: string): Promise<Repository | undefined> {
    const result = await db.select().from(repositories).where(eq(repositories.id, id)).limit(1);
    return result[0];
  }

  async getRepositoriesByUserId(userId: string): Promise<Repository[]> {
    return await db.select().from(repositories).where(eq(repositories.userId, userId)).orderBy(desc(repositories.cachedAt));
  }

  async getRepositoryByFullName(userId: string, fullName: string): Promise<Repository | undefined> {
    const result = await db.select().from(repositories)
      .where(and(eq(repositories.userId, userId), eq(repositories.fullName, fullName)))
      .limit(1);
    return result[0];
  }

  async createRepository(repo: InsertRepository): Promise<Repository> {
    const result = await db.insert(repositories).values(repo).returning();
    return result[0];
  }

  async updateRepository(id: string, repo: Partial<InsertRepository>): Promise<Repository> {
    const result = await db.update(repositories).set(repo).where(eq(repositories.id, id)).returning();
    return result[0];
  }

  async deleteRepository(id: string): Promise<void> {
    await db.delete(repositories).where(eq(repositories.id, id));
  }

  // Analysis results methods
  async getAnalysisResult(id: string): Promise<AnalysisResult | undefined> {
    const result = await db.select().from(analysisResults).where(eq(analysisResults.id, id)).limit(1);
    return result[0];
  }

  async getAnalysisResultsByUserId(userId: string): Promise<AnalysisResult[]> {
    return await db.select().from(analysisResults).where(eq(analysisResults.userId, userId)).orderBy(desc(analysisResults.createdAt));
  }

  async getAnalysisResultByRepository(userId: string, repositoryId: string): Promise<AnalysisResult | undefined> {
    const result = await db.select().from(analysisResults)
      .where(and(eq(analysisResults.userId, userId), eq(analysisResults.repositoryId, repositoryId)))
      .orderBy(desc(analysisResults.createdAt))
      .limit(1);
    return result[0];
  }

  async createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult> {
    const analysisResult = await db.insert(analysisResults).values(result).returning();
    return analysisResult[0];
  }

  async updateAnalysisResult(id: string, result: Partial<InsertAnalysisResult>): Promise<AnalysisResult> {
    const analysisResult = await db.update(analysisResults).set(result).where(eq(analysisResults.id, id)).returning();
    return analysisResult[0];
  }

  // Analysis progress methods
  async getAnalysisProgress(id: string): Promise<AnalysisProgress | undefined> {
    const result = await db.select().from(analysisProgress).where(eq(analysisProgress.id, id)).limit(1);
    return result[0];
  }

  async getAnalysisProgressByAnalysisId(analysisId: string): Promise<AnalysisProgress | undefined> {
    const result = await db.select().from(analysisProgress).where(eq(analysisProgress.analysisId, analysisId)).limit(1);
    return result[0];
  }

  async createAnalysisProgress(progress: InsertAnalysisProgress): Promise<AnalysisProgress> {
    const result = await db.insert(analysisProgress).values(progress).returning();
    return result[0];
  }

  async updateAnalysisProgress(id: string, progress: Partial<InsertAnalysisProgress>): Promise<AnalysisProgress> {
    const result = await db.update(analysisProgress).set(progress).where(eq(analysisProgress.id, id)).returning();
    return result[0];
  }
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private userProfiles: Map<string, UserProfile>;
  private repositories: Map<string, Repository>;
  private analysisResults: Map<string, AnalysisResult>;
  private analysisProgress: Map<string, AnalysisProgress>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.userProfiles = new Map();
    this.repositories = new Map();
    this.analysisResults = new Map();
    this.analysisProgress = new Map();
    this.currentId = 1;
  }

  // Legacy user methods (keeping for compatibility)
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // GitHub user profile methods (stubbed for memory storage)
  async getUserProfile(id: string): Promise<UserProfile | undefined> {
    return this.userProfiles.get(id);
  }

  async getUserProfileByGithubId(githubId: number): Promise<UserProfile | undefined> {
    return Array.from(this.userProfiles.values()).find(p => p.githubId === githubId);
  }

  async getUserProfileByGithubLogin(githubLogin: string): Promise<UserProfile | undefined> {
    return Array.from(this.userProfiles.values()).find(p => p.githubLogin === githubLogin);
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const id = crypto.randomUUID();
    const userProfile: UserProfile = { 
      ...profile,
      githubName: profile.githubName ?? null,
      avatarUrl: profile.avatarUrl ?? null,
      email: profile.email ?? null,
      bio: profile.bio ?? null,
      location: profile.location ?? null,
      company: profile.company ?? null,
      blog: profile.blog ?? null,
      publicRepos: profile.publicRepos ?? 0,
      followers: profile.followers ?? 0,
      following: profile.following ?? 0,
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.userProfiles.set(id, userProfile);
    return userProfile;
  }

  async updateUserProfile(id: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const existing = this.userProfiles.get(id);
    if (!existing) throw new Error(`UserProfile with id ${id} not found`);
    const updated = { ...existing, ...profile, updatedAt: new Date() };
    this.userProfiles.set(id, updated);
    return updated;
  }

  // Repository methods (stubbed for memory storage)
  async getRepository(id: string): Promise<Repository | undefined> {
    return this.repositories.get(id);
  }

  async getRepositoriesByUserId(userId: string): Promise<Repository[]> {
    return Array.from(this.repositories.values()).filter(r => r.userId === userId);
  }

  async getRepositoryByFullName(userId: string, fullName: string): Promise<Repository | undefined> {
    return Array.from(this.repositories.values()).find(r => r.userId === userId && r.fullName === fullName);
  }

  async createRepository(repo: InsertRepository): Promise<Repository> {
    const id = crypto.randomUUID();
    const repository: Repository = { 
      id,
      userId: repo.userId,
      githubId: repo.githubId,
      name: repo.name,
      fullName: repo.fullName,
      description: repo.description ?? null,
      private: repo.private ?? false,
      fork: repo.fork ?? false,
      language: repo.language ?? null,
      size: repo.size ?? 0,
      stargazersCount: repo.stargazersCount ?? 0,
      watchersCount: repo.watchersCount ?? 0,
      forksCount: repo.forksCount ?? 0,
      openIssuesCount: repo.openIssuesCount ?? 0,
      topics: repo.topics ?? [],
      licenseName: repo.licenseName ?? null,
      licenseSpdxId: repo.licenseSpdxId ?? null,
      defaultBranch: repo.defaultBranch ?? "main",
      createdAt: null,
      updatedAt: null,
      pushedAt: repo.pushedAt ?? null,
      cachedAt: new Date() 
    };
    this.repositories.set(id, repository);
    return repository;
  }

  async updateRepository(id: string, repo: Partial<InsertRepository>): Promise<Repository> {
    const existing = this.repositories.get(id);
    if (!existing) throw new Error(`Repository with id ${id} not found`);
    const updated = { ...existing, ...repo };
    this.repositories.set(id, updated);
    return updated;
  }

  async deleteRepository(id: string): Promise<void> {
    this.repositories.delete(id);
  }

  // Analysis results methods (stubbed for memory storage)
  async getAnalysisResult(id: string): Promise<AnalysisResult | undefined> {
    return this.analysisResults.get(id);
  }

  async getAnalysisResultsByUserId(userId: string): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values()).filter(r => r.userId === userId);
  }

  async getAnalysisResultByRepository(userId: string, repositoryId: string): Promise<AnalysisResult | undefined> {
    return Array.from(this.analysisResults.values()).find(r => r.userId === userId && r.repositoryId === repositoryId);
  }

  async createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult> {
    const id = crypto.randomUUID();
    const analysisResult: AnalysisResult = { 
      ...result,
      analysisType: result.analysisType ?? "comprehensive",
      overallScore: result.overallScore ?? null,
      technicalDebtHours: result.technicalDebtHours ?? 0,
      technicalDebtCost: result.technicalDebtCost ?? null,
      eslintErrors: result.eslintErrors ?? 0,
      eslintWarnings: result.eslintWarnings ?? 0,
      eslintFixable: result.eslintFixable ?? 0,
      duplicatePercentage: result.duplicatePercentage ?? "0",
      typescriptErrors: result.typescriptErrors ?? 0,
      circularDependencies: result.circularDependencies ?? 0,
      fileCount: result.fileCount ?? 0,
      criticalIssues: result.criticalIssues ?? [],
      recommendedActions: result.recommendedActions ?? [],
      aiInsights: result.aiInsights ?? null,
      detailedResults: result.detailedResults ?? null,
      actionPlan: result.actionPlan ?? null,
      estimatedValue: result.estimatedValue ?? null,
      smartCacheUsed: result.smartCacheUsed ?? false,
      githubTokenUsed: result.githubTokenUsed ?? false,
      openaiKeyUsed: result.openaiKeyUsed ?? false,
      analysisDurationMs: result.analysisDurationMs ?? null,
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.analysisResults.set(id, analysisResult);
    return analysisResult;
  }

  async updateAnalysisResult(id: string, result: Partial<InsertAnalysisResult>): Promise<AnalysisResult> {
    const existing = this.analysisResults.get(id);
    if (!existing) throw new Error(`AnalysisResult with id ${id} not found`);
    const updated = { ...existing, ...result, updatedAt: new Date() };
    this.analysisResults.set(id, updated);
    return updated;
  }

  // Analysis progress methods (stubbed for memory storage)
  async getAnalysisProgress(id: string): Promise<AnalysisProgress | undefined> {
    return this.analysisProgress.get(id);
  }

  async getAnalysisProgressByAnalysisId(analysisId: string): Promise<AnalysisProgress | undefined> {
    return Array.from(this.analysisProgress.values()).find(p => p.analysisId === analysisId);
  }

  async createAnalysisProgress(progress: InsertAnalysisProgress): Promise<AnalysisProgress> {
    const id = crypto.randomUUID();
    const analysisProgressItem: AnalysisProgress = { 
      id,
      userId: progress.userId,
      repositoryId: progress.repositoryId,
      analysisId: progress.analysisId,
      status: progress.status ?? "queued",
      currentStep: progress.currentStep ?? null,
      progressPercentage: progress.progressPercentage ?? 0,
      stepsCompleted: progress.stepsCompleted ?? [],
      stepsTotal: progress.stepsTotal ?? ['fetch_files', 'eslint_analysis', 'duplicate_detection', 'complexity_analysis', 'typescript_check', 'ai_insights', 'generate_report'],
      errorMessage: progress.errorMessage ?? null,
      startedAt: progress.startedAt ?? null,
      completedAt: progress.completedAt ?? null,
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.analysisProgress.set(id, analysisProgressItem);
    return analysisProgressItem;
  }

  async updateAnalysisProgress(id: string, progress: Partial<InsertAnalysisProgress>): Promise<AnalysisProgress> {
    const existing = this.analysisProgress.get(id);
    if (!existing) throw new Error(`AnalysisProgress with id ${id} not found`);
    const updated = { ...existing, ...progress, updatedAt: new Date() };
    this.analysisProgress.set(id, updated);
    return updated;
  }
}

// Use DatabaseStorage for production, MemStorage for development if needed
export const storage = new DatabaseStorage();
