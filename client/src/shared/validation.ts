import { z } from "zod";

export const ocrResponseSchema = z.object({
  text: z.string(),
  confidence: z.number().optional(),
});

export const questionSchema = z.object({
  id: z.string(),
  text: z.string(),
  marks: z.number().optional(),
  type: z.enum(['section_header', 'question', 'sub_question']).default('question'),
});

export const generatePdfRequestSchema = z.object({
  schoolName: z.string(),
  examName: z.string().optional(),
  class: z.string(),
  subject: z.string(),
  time: z.string().optional(),
  maxMarks: z.number().optional(),
  instructions: z.array(z.string()).optional(),
  sections: z.array(
    z.object({
      title: z.string().optional(),
      questions: z.array(questionSchema),
    })
  ),
});

export const generatePdfResponseSchema = z.object({
  pdfUrl: z.string(),
  paperId: z.number(),
  remainingCredits: z.number(),
  isWatermarked: z.boolean(),
});
