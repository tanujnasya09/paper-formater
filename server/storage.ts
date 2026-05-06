import { db } from "./db";
import { eq, desc, gte, lte, ilike, or, and, sql } from "drizzle-orm";
import {
  users,
  papers,
  paperAnalytics,
  payments,
  type User,
  type InsertUser,
  type Paper,
  type InsertPaper,
  type UpdatePaper,
  type PaperAnalytic,
  type Payment,
  type InsertPayment,
  type BatchOcrJob,
  type InsertBatchOcrJob,
  type BatchOcrFile,
  type InsertBatchOcrFile,
  type Folder,
  type InsertFolder,
  type UpdateFolder,
  batchOcrJobs,
  batchOcrFiles,
  folders,
} from "./shared/schema";

// ── Interfaces ──────────────────────────────────────────────────────────

export interface DashboardFilters {
  startDate?: Date;
  endDate?: Date;
  filterType?: "week" | "month" | "year" | "custom";
  subject?: string;
  class?: string;
  searchQuery?: string;
  folderId?: number;
  page?: number;
  limit?: number;
}

export interface DashboardResult {
  papers: Paper[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  stats: {
    totalPapers: number;
    totalQuestions: number;
    avgMarks: number | null;
    subjectBreakdown: Record<string, number>;
    classBreakdown: Record<string, number>;
    weeklyCreation: Array<{ date: string; count: number }>;
  };
}

export interface IStorage {
  // ── Users ──────────────────────────────────────────────────────
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(userId: number, credits: number): Promise<User>;
  updateUserProfile(userId: number, data: Partial<User>): Promise<User>;

  // ── Papers (Original) ──────────────────────────────────────────
  createPaper(paper: InsertPaper): Promise<Paper>;
  getPaper(id: number): Promise<Paper | undefined>;
  listPapers(userId: number): Promise<Paper[]>;
  updatePaper(id: number, updates: Partial<InsertPaper>): Promise<Paper>;

  // ── Papers (Enhanced) ──────────────────────────────────────────
  deletePaper(id: number): Promise<void>;
  getPaperById(id: number): Promise<Paper | null>;
  getPapersByUserId(userId: number): Promise<Paper[]>;
  getDashboard(userId: number, filters: DashboardFilters): Promise<DashboardResult>;

  // ── Analytics ──────────────────────────────────────────────────
  trackPaperView(userId: number, paperId: number): Promise<void>;
  trackPaperDownload(userId: number, paperId: number): Promise<void>;
  getAnalytics(paperId: number): Promise<PaperAnalytic | undefined>;

  // ── Payments ───────────────────────────────────────────────────
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentByOrderId(orderId: string): Promise<Payment | undefined>;
  updatePaymentStatus(orderId: string, status: string, paymentId?: string): Promise<Payment>;
  getPaymentsByUserId(userId: number): Promise<Payment[]>;

  // ── Batch Operations ───────────────────────────────────────────
  getUserStats(userId: number): Promise<{
    totalPapers: number;
    totalQuestions: number;
    totalCreditsUsed: number;
    totalSpent: number;
    hoursSaved: number;
  }>;

  // ── Batch OCR ──────────────────────────────────────────────────
  createBatchOcrJob(job: InsertBatchOcrJob): Promise<BatchOcrJob>;
  updateBatchOcrJob(id: number, updates: Partial<BatchOcrJob>): Promise<BatchOcrJob>;
  getBatchOcrJob(id: number): Promise<BatchOcrJob | undefined>;
  getBatchOcrFiles(jobId: number): Promise<BatchOcrFile[]>;
  createBatchOcrFile(file: InsertBatchOcrFile): Promise<BatchOcrFile>;
  updateBatchOcrFile(id: number, updates: Partial<BatchOcrFile>): Promise<BatchOcrFile>;
  getUserBatchJobs(userId: number): Promise<BatchOcrJob[]>;

  // ── Folders ───────────────────────────────────────────────────
  createFolder(folder: InsertFolder): Promise<Folder>;
  getFolder(id: number): Promise<Folder | undefined>;
  listFolders(userId: number): Promise<Folder[]>;
  updateFolder(id: number, updates: UpdateFolder): Promise<Folder>;
  deleteFolder(id: number): Promise<void>;
  movePaperToFolder(paperId: number, folderId: number | null): Promise<Paper>;
  getPapersInFolder(folderId: number): Promise<Paper[]>;
}

// ── Implementation ──────────────────────────────────────────────────────

export class DatabaseStorage implements IStorage {
  // ── Users ──────────────────────────────────────────────────────

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserCredits(userId: number, credits: number): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ credits, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserProfile(userId: number, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // ── Papers (Original) ──────────────────────────────────────────

  async createPaper(paper: InsertPaper): Promise<Paper> {
    const [newPaper] = await db.insert(papers).values(paper).returning();
    return newPaper;
  }

  async getPaper(id: number): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers).where(eq(papers.id, id));
    return paper;
  }

  async listPapers(userId: number): Promise<Paper[]> {
    return await db
      .select()
      .from(papers)
      .where(eq(papers.userId, userId))
      .orderBy(desc(papers.createdAt));
  }

  async updatePaper(id: number, updates: Partial<InsertPaper>): Promise<Paper> {
    const [updated] = await db
      .update(papers)
      .set(updates)
      .where(eq(papers.id, id))
      .returning();
    return updated;
  }

  // ── Papers (Enhanced) ──────────────────────────────────────────

  async deletePaper(id: number): Promise<void> {
    await db.delete(papers).where(eq(papers.id, id));
  }

  async getPaperById(id: number): Promise<Paper | null> {
    const [paper] = await db.select().from(papers).where(eq(papers.id, id));
    return paper || null;
  }

  async getPapersByUserId(userId: number): Promise<Paper[]> {
    return await db
      .select()
      .from(papers)
      .where(eq(papers.userId, userId))
      .orderBy(desc(papers.createdAt));
  }

  async getDashboard(
    userId: number,
    filters: DashboardFilters
  ): Promise<DashboardResult> {
    const {
      startDate,
      endDate,
      filterType,
      subject,
      class: className,
      searchQuery,
      folderId,
      page = 1,
      limit = 10,
    } = filters;

    // ── Build date filter ──
    let dateStart: Date | null = null;
    let dateEnd: Date | null = null;

    if (filterType === "week") {
      const today = new Date();
      dateStart = new Date(today);
      dateStart.setDate(today.getDate() - 7);
    } else if (filterType === "month") {
      const today = new Date();
      dateStart = new Date(today);
      dateStart.setMonth(today.getMonth() - 1);
    } else if (filterType === "year") {
      const today = new Date();
      dateStart = new Date(today);
      dateStart.setFullYear(today.getFullYear() - 1);
    } else if (filterType === "custom" && startDate && endDate) {
      dateStart = startDate;
      dateEnd = endDate;
      dateEnd.setHours(23, 59, 59, 999);
    }

    // ── Build conditions ──
    const conditions: any[] = [eq(papers.userId, userId)];

    if (dateStart) {
      conditions.push(gte(papers.createdAt, dateStart));
    }
    if (dateEnd) {
      conditions.push(lte(papers.createdAt, dateEnd));
    }
    if (subject) {
      conditions.push(eq(papers.subject, subject));
    }
    if (className) {
      conditions.push(eq(papers.class, className));
    }
    if (searchQuery) {
      conditions.push(
        or(
          ilike(papers.title, `%${searchQuery}%`),
          ilike(papers.schoolName, `%${searchQuery}%`),
          ilike(papers.subject, `%${searchQuery}%`)
        )
      );
    }
    if (folderId) {
      conditions.push(eq(papers.folderId, folderId));
    }

    const whereClause = and(...conditions);

    // ── Get total count ──
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(papers)
      .where(whereClause);
    const total = countResult[0]?.count || 0;

    // ── Get paginated papers ──
    const offset = (page - 1) * limit;
    const papersList = await db
      .select()
      .from(papers)
      .where(whereClause)
      .orderBy(desc(papers.createdAt))
      .limit(limit)
      .offset(offset);

    // ── Calculate statistics ──
    const allUserPapers = await db
      .select()
      .from(papers)
      .where(eq(papers.userId, userId));

    const stats = {
      totalPapers: allUserPapers.length,
      totalQuestions: allUserPapers.reduce(
        (sum, p) => sum + (p.totalQuestions || 0),
        0
      ),
      hoursSaved: allUserPapers.length * 2,
      avgMarks:
        allUserPapers.length > 0
          ? Math.round(
            allUserPapers.reduce((sum, p) => sum + (p.totalMarks || 0), 0) /
            allUserPapers.length
          )
          : null,
      subjectBreakdown: this.groupBy(allUserPapers, "subject"),
      classBreakdown: this.groupBy(allUserPapers, "class"),
      weeklyCreation: this.getWeeklyStats(allUserPapers),
      folderBreakdown: await this.getFolderBreakdown(userId, allUserPapers),
    };

    return {
      papers: papersList,
      total,
      page,
      limit,
      hasMore: offset + limit < total,
      stats,
    };
  }

  // ── Analytics ──────────────────────────────────────────────────

  async trackPaperView(userId: number, paperId: number): Promise<void> {
    const existing = await db
      .select()
      .from(paperAnalytics)
      .where(eq(paperAnalytics.paperId, paperId));

    if (existing.length > 0) {
      await db
        .update(paperAnalytics)
        .set({ viewCount: (existing[0].viewCount || 0) + 1 })
        .where(eq(paperAnalytics.paperId, paperId));
    } else {
      const paper = await this.getPaperById(paperId);
      if (paper) {
        await db.insert(paperAnalytics).values({
          userId,
          paperId,
          subject: paper.subject,
          class: paper.class,
          viewCount: 1,
        });
      }
    }
  }

  async trackPaperDownload(userId: number, paperId: number): Promise<void> {
    const existing = await db
      .select()
      .from(paperAnalytics)
      .where(eq(paperAnalytics.paperId, paperId));

    if (existing.length > 0) {
      await db
        .update(paperAnalytics)
        .set({ downloadCount: (existing[0].downloadCount || 0) + 1 })
        .where(eq(paperAnalytics.paperId, paperId));
    } else {
      const paper = await this.getPaperById(paperId);
      if (paper) {
        await db.insert(paperAnalytics).values({
          userId,
          paperId,
          subject: paper.subject,
          class: paper.class,
          downloadCount: 1,
        });
      }
    }
  }

  async getAnalytics(paperId: number): Promise<PaperAnalytic | undefined> {
    const [analytic] = await db
      .select()
      .from(paperAnalytics)
      .where(eq(paperAnalytics.paperId, paperId));
    return analytic;
  }

  // ── Payments ───────────────────────────────────────────────────

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db
      .insert(payments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async getPaymentByOrderId(orderId: string): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId));
    return payment;
  }

  async updatePaymentStatus(
    orderId: string,
    status: string,
    paymentId?: string
  ): Promise<Payment> {
    const update: any = {
      status,
      updatedAt: new Date(),
    };
    if (paymentId) update.paymentId = paymentId;

    const [updated] = await db
      .update(payments)
      .set(update)
      .where(eq(payments.orderId, orderId))
      .returning();
    return updated;
  }

  async getPaymentsByUserId(userId: number): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.createdAt));
  }

  // ── Batch Operations ───────────────────────────────────────────

  async getUserStats(userId: number): Promise<{
    totalPapers: number;
    totalQuestions: number;
    totalCreditsUsed: number;
    totalSpent: number;
    hoursSaved: number;
  }> {
    const userPapers = await this.getPapersByUserId(userId);
    const userPayments = await this.getPaymentsByUserId(userId);

    const totalPapers = userPapers.length;
    const totalQuestions = userPapers.reduce(
      (sum, p) => sum + (p.totalQuestions || 0),
      0
    );

    return {
      totalPapers,
      totalQuestions,
      totalCreditsUsed: userPapers.filter((p) => !p.isWatermarked).length,
      totalSpent: userPayments
        .filter((p) => p.status === "completed")
        .reduce((sum, p) => sum + parseFloat(p.amount), 0),
      hoursSaved: totalPapers * 2,
    };
  }

  // ── Batch OCR ──────────────────────────────────────────────────

  async createBatchOcrJob(job: InsertBatchOcrJob): Promise<BatchOcrJob> {
    const [newJob] = await db.insert(batchOcrJobs).values(job).returning();
    return newJob;
  }

  async updateBatchOcrJob(id: number, updates: Partial<BatchOcrJob>): Promise<BatchOcrJob> {
    const [updated] = await db.update(batchOcrJobs).set(updates).where(eq(batchOcrJobs.id, id)).returning();
    return updated;
  }

  async getBatchOcrJob(id: number): Promise<BatchOcrJob | undefined> {
    const [job] = await db.select().from(batchOcrJobs).where(eq(batchOcrJobs.id, id));
    return job;
  }

  async getBatchOcrFiles(jobId: number): Promise<BatchOcrFile[]> {
    return db.select().from(batchOcrFiles).where(eq(batchOcrFiles.jobId, jobId));
  }

  async createBatchOcrFile(file: InsertBatchOcrFile): Promise<BatchOcrFile> {
    const [newFile] = await db.insert(batchOcrFiles).values(file).returning();
    return newFile;
  }

  async updateBatchOcrFile(id: number, updates: Partial<BatchOcrFile>): Promise<BatchOcrFile> {
    const [updated] = await db.update(batchOcrFiles).set(updates).where(eq(batchOcrFiles.id, id)).returning();
    return updated;
  }

  async getUserBatchJobs(userId: number): Promise<BatchOcrJob[]> {
    return db.select().from(batchOcrJobs).where(eq(batchOcrJobs.userId, userId)).orderBy(desc(batchOcrJobs.createdAt));
  }

  // ── Folders ───────────────────────────────────────────────────

  async createFolder(folder: InsertFolder): Promise<Folder> {
    const [newFolder] = await db.insert(folders).values(folder).returning();
    return newFolder;
  }

  async getFolder(id: number): Promise<Folder | undefined> {
    const [folder] = await db.select().from(folders).where(eq(folders.id, id));
    return folder;
  }

  async listFolders(userId: number): Promise<Folder[]> {
    return await db.select().from(folders).where(eq(folders.userId, userId)).orderBy(desc(folders.createdAt));
  }

  async updateFolder(id: number, updates: UpdateFolder): Promise<Folder> {
    const [updated] = await db.update(folders).set({ ...updates, updatedAt: new Date() }).where(eq(folders.id, id)).returning();
    return updated;
  }

  async deleteFolder(id: number): Promise<void> {
    // Also clear folderId from papers
    await db.update(papers).set({ folderId: null }).where(eq(papers.folderId, id));
    await db.delete(folders).where(eq(folders.id, id));
  }

  async movePaperToFolder(paperId: number, folderId: number | null): Promise<Paper> {
    const [updated] = await db.update(papers).set({ folderId }).where(eq(papers.id, paperId)).returning();
    return updated;
  }

  async getPapersInFolder(folderId: number): Promise<Paper[]> {
    return await db.select().from(papers).where(eq(papers.folderId, folderId)).orderBy(desc(papers.createdAt));
  }
  // ── Helper Methods ────────────────────────────────────────────

  private groupBy(
    items: any[],
    field: string
  ): Record<string, number> {
    const result: Record<string, number> = {};
    items.forEach((item) => {
      const key = item[field] || "Unknown";
      result[key] = (result[key] || 0) + 1;
    });
    return result;
  }

  private async getFolderBreakdown(userId: number, allPapers: Paper[]) {
    const userFolders = await this.listFolders(userId);
    const breakdown: Array<{ id: number | null; name: string; count: number; hoursSaved: number; }> = userFolders.map(f => {
      const folderPapers = allPapers.filter(p => p.folderId === f.id);
      return {
        id: f.id,
        name: f.name,
        count: folderPapers.length,
        hoursSaved: folderPapers.length * 2
      };
    });

    // Add "Unorganized" category
    const unorganized = allPapers.filter(p => !p.folderId);
    if (unorganized.length > 0) {
      breakdown.push({
        id: null,
        name: "Unorganized",
        count: unorganized.length,
        hoursSaved: unorganized.length * 2
      });
    }

    return breakdown;
  }

  private getWeeklyStats(allPapers: Paper[]): Array<{ date: string; count: number }> {
    const stats: Record<string, number> = {};
    const today = new Date();

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      stats[dateStr] = 0;
    }

    // Count items per day
    allPapers.forEach((item) => {
      const createdDate = new Date(item.createdAt);
      const dateStr = createdDate.toISOString().split("T")[0];
      if (stats.hasOwnProperty(dateStr)) {
        stats[dateStr]++;
      }
    });

    return Object.entries(stats).map(([date, count]) => ({
      date,
      count,
    }));
  }
}

// ── Singleton Export ────────────────────────────────────────────────────

export const storage = new DatabaseStorage();