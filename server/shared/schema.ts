import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  credits: integer("credits").default(1).notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const papers = pgTable("papers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  examName: text("exam_name"),
  schoolName: text("school_name").notNull(),
  subject: text("subject").notNull(),
  class: text("class").notNull(),
  content: jsonb("content").notNull(),
  pdfUrl: text("pdf_url"),
  isWatermarked: boolean("is_watermarked").default(true).notNull(),
  totalQuestions: integer("total_questions").default(0),
  totalMarks: integer("total_marks"),
  duration: text("duration"), // e.g., "2h 30m"
  description: text("description"),
  tags: text("tags"), // Comma-separated tags
  folderId: integer("folder_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const folders = pgTable("folders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  subject: text("subject"),
  class: text("class"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Analytics table for tracking paper creation stats
export const paperAnalytics = pgTable("paper_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  paperId: integer("paper_id").notNull(),
  subject: text("subject").notNull(),
  class: text("class").notNull(),
  viewCount: integer("view_count").default(0),
  downloadCount: integer("download_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Batch OCR Tracking
export const batchOcrJobs = pgTable("batch_ocr_jobs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  status: text("status").default("processing").notNull(), // processing, completed, failed
  totalFiles: integer("total_files").notNull(),
  processedFiles: integer("processed_files").default(0).notNull(),
  failedFiles: integer("failed_files").default(0).notNull(),
  structuredData: jsonb("structured_data"), // AI-structured paper data
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const batchOcrFiles = pgTable("batch_ocr_files", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull(),
  fileName: text("file_name").notNull(),
  status: text("status").default("processing").notNull(), // processing, completed, failed
  extractedText: text("extracted_text"),
  paperId: integer("paper_id"), // Reference to generated paper
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Credits/Payments table
export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  orderId: text("order_id").unique(),
  paymentId: text("payment_id").unique(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default("INR"),
  creditsAdded: integer("credits_added").notNull(),
  status: text("status").default("pending"), // pending, completed, failed
  planId: text("plan_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert/Select Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertPaperSchema = createInsertSchema(papers).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const updatePaperSchema = createInsertSchema(papers).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
}).partial();

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertBatchOcrJobSchema = createInsertSchema(batchOcrJobs).omit({
  id: true,
  createdAt: true
});

export const insertBatchOcrFileSchema = createInsertSchema(batchOcrFiles).omit({
  id: true,
  createdAt: true
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const updateFolderSchema = createInsertSchema(folders).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
}).partial();

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Paper = typeof papers.$inferSelect;
export type InsertPaper = z.infer<typeof insertPaperSchema>;
export type UpdatePaper = z.infer<typeof updatePaperSchema>;
export type PaperAnalytic = typeof paperAnalytics.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type BatchOcrJob = typeof batchOcrJobs.$inferSelect;
export type BatchOcrFile = typeof batchOcrFiles.$inferSelect;
export type InsertBatchOcrJob = z.infer<typeof insertBatchOcrJobSchema>;
export type InsertBatchOcrFile = z.infer<typeof insertBatchOcrFileSchema>;
export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type UpdateFolder = z.infer<typeof updateFolderSchema>;

// ── Shared API Schemas ──────────────────────────────────────────────────

// OCR Response
export const ocrResponseSchema = z.object({
  text: z.string(),
  confidence: z.number().optional(),
  engine: z.enum(["tesseract", "sarvam"]).optional(),
});
export type OcrResponse = z.infer<typeof ocrResponseSchema>;

export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  marks: z.number().optional(),
  type: z.enum(['section_header', 'question', 'sub_question', 'mcq', 'vsa', 'sa', 'la', 'case_study']).default('question'),
  options: z.array(z.string()).optional(),
  answer: z.string().optional(),
  subQuestions: z.array(z.any()).optional(),
});
export type QuestionItem = z.infer<typeof questionSchema>;

export const generatePdfRequestSchema = z.object({
  schoolName: z.string(),
  examName: z.string().optional(),
  class: z.string(),
  subject: z.string(),
  time: z.string().optional(),
  maxMarks: z.number().optional(),
  instructions: z.array(z.string()).optional(),
  schoolLogo: z.string().optional(),
  sections: z.array(z.object({
    title: z.string().optional(),
    questions: z.array(questionSchema)
  }))
});
export type GeneratePdfRequest = z.infer<typeof generatePdfRequestSchema>;

export const generatePdfResponseSchema = z.object({
  pdfUrl: z.string(),
  paperId: z.number(),
  remainingCredits: z.number(),
  isWatermarked: z.boolean()
});
export type GeneratePdfResponse = z.infer<typeof generatePdfResponseSchema>;

// Dashboard Filters
export const dashboardFiltersSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  filterType: z.enum(['week', 'month', 'year', 'custom']).optional(),
  subject: z.string().optional(),
  class: z.string().optional(),
  searchQuery: z.string().optional(),
  folderId: z.coerce.number().int().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
export type DashboardFilters = z.infer<typeof dashboardFiltersSchema>;

// Dashboard API Response
export const dashboardResponseSchema = z.object({
  papers: z.array(z.custom<Paper>()),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  hasMore: z.boolean(),
  stats: z.object({
    totalPapers: z.number(),
    totalQuestions: z.number(),
    avgMarks: z.number().nullable(),
    hoursSaved: z.number(),
    subjectBreakdown: z.record(z.number()),
    classBreakdown: z.record(z.number()),
    weeklyCreation: z.array(z.object({
      date: z.string(),
      count: z.number(),
    })),
    folderBreakdown: z.array(z.object({
      id: z.number().nullable(),
      name: z.string(),
      count: z.number(),
      hoursSaved: z.number(),
    })).optional(),
  })
});
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;