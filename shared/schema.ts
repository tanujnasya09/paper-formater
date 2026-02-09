import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email"),
  credits: integer("credits").default(1).notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const papers = pgTable("papers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Foreign key to users.id would need relations, simplified here
  title: text("title").notNull(),
  schoolName: text("school_name").notNull(),
  subject: text("subject").notNull(),
  class: text("class").notNull(),
  content: jsonb("content").notNull(), // Stores the structured questions
  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertPaperSchema = createInsertSchema(papers).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Paper = typeof papers.$inferSelect;
export type InsertPaper = z.infer<typeof insertPaperSchema>;

// OCR Response
export const ocrResponseSchema = z.object({
  text: z.string(),
  confidence: z.number().optional(),
});
export type OcrResponse = z.infer<typeof ocrResponseSchema>;

// Question Paper Structure
export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  marks: z.number().optional(),
  type: z.enum(['section_header', 'question', 'sub_question']).default('question'),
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
  sections: z.array(z.object({
    title: z.string().optional(),
    questions: z.array(questionSchema)
  }))
});
export type GeneratePdfRequest = z.infer<typeof generatePdfRequestSchema>;

export const generatePdfResponseSchema = z.object({
  pdfUrl: z.string(),
  paperId: z.number(),
  remainingCredits: z.number()
});

export * from "./models/auth";
