import type { Request, Response } from "express";
import { z } from "zod";
import {
    generatePdfRequestSchema,
    updatePaperSchema,
    dashboardFiltersSchema,
} from "../shared/schema";
import { RESTRICTIONS } from "../shared/plans";
import { PaperService } from "../services/Paper.service";
import { storage } from "../storage";

const papersDir = process.env.PAPERS_DIR || "./generated_papers";
const paperService = new PaperService(papersDir);

// ── Generate Paper ────────────────────────────────────────────────────────

/**
 * POST /api/papers/generate
 * Generate a new PDF paper and persist it
 */
export async function generatePaper(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const input = generatePdfRequestSchema.parse(req.body);
        const { subject, class: className, schoolName, examName, maxMarks } = input;

        // Watermark if user is not premium
        const isWatermarked = !user.isPremium;

        const totalQuestions = input.sections.reduce(
            (sum, sec) => sum + sec.questions.length,
            0
        );

        // Generate PDF
        const { pdfUrl } = await paperService.generatePdf(input as any, isWatermarked);

        // Deduct 1 credit if not already 0
        let remainingCredits = user.credits;
        if (remainingCredits > 0) {
            remainingCredits -= 1;
            await storage.updateUserCredits(user.id, remainingCredits);
        }

        // Save paper
        const paper = await storage.createPaper({
            userId: user.id,
            title: `${subject} - ${className}`,
            examName,
            schoolName,
            subject,
            class: className,
            content: input,
            pdfUrl,
            isWatermarked,
            totalQuestions,
            totalMarks: maxMarks ? Number(maxMarks) : null,
            description: `${subject} question paper for class ${className}`,
        });

        res.json({
            pdfUrl,
            paperId: paper.id,
            remainingCredits,
            isWatermarked,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({
                message: "Invalid form data",
                field: error.errors[0].path.join("."),
            });
            return;
        }

        console.error("[PaperController] Generate error:", error);
        res.status(500).json({ message: "Failed to generate PDF" });
    }
}

// ── Dashboard with Filters ────────────────────────────────────────────────

/**
 * GET /api/papers/dashboard
 * Get dashboard with filters, pagination, and statistics
 */
export async function getDashboard(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        // Parse filters
        const parsed = dashboardFiltersSchema.safeParse(req.query);
        if (!parsed.success) {
            res.status(400).json({
                message: "Invalid filter parameters",
                errors: parsed.error.errors,
            });
            return;
        }

        const filters = parsed.data;

        // Convert string dates to Date objects if present
        const convertedFilters = {
            ...filters,
            startDate: filters.startDate ? new Date(filters.startDate) : undefined,
            endDate: filters.endDate ? new Date(filters.endDate) : undefined,
        };

        // Get dashboard data
        const result = await storage.getDashboard(user.id, convertedFilters);
        res.json(result);
    } catch (error: any) {
        console.error("[PaperController] Dashboard error:", String(error));
        res.status(500).json({ message: "Failed to fetch dashboard" });
    }
}

// ── Get Single Paper ──────────────────────────────────────────────────────

/**
 * GET /api/papers/:id
 * Get a single paper by ID
 */
export async function getPaper(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { id } = req.params;
        const paperId = parseInt(id as string, 10);

        if (isNaN(paperId)) {
            res.status(400).json({ message: "Invalid paper ID" });
            return;
        }

        const paper = await storage.getPaperById(paperId);
        if (!paper) {
            res.status(404).json({ message: "Paper not found" });
            return;
        }

        if (paper.userId !== user.id) {
            res.status(403).json({ message: "Unauthorized to access this paper" });
            return;
        }

        res.json(paper);
    } catch (error: any) {
        console.error("[PaperController] Get paper error:", String(error));
        res.status(500).json({ message: "Failed to fetch paper" });
    }
}

// ── Update Paper ──────────────────────────────────────────────────────────

/**
 * PATCH /api/papers/:id
 * Update paper metadata (title, examName, description, etc.)
 */
export async function updatePaper(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { id } = req.params;
        const paperId = parseInt(id as string, 10);

        if (isNaN(paperId)) {
            res.status(400).json({ message: "Invalid paper ID" });
            return;
        }

        // Get paper
        const paper = await storage.getPaperById(paperId);
        if (!paper) {
            res.status(404).json({ message: "Paper not found" });
            return;
        }

        if (paper.userId !== user.id) {
            res.status(403).json({ message: "Unauthorized to update this paper" });
            return;
        }

        // Validate input
        const parsed = updatePaperSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                message: "Invalid update data",
                errors: parsed.error.errors,
            });
            return;
        }

        const updates = parsed.data;

        // Update paper
        const updated = await storage.updatePaper(paperId, updates);
        res.json(updated);
    } catch (error: any) {
        console.error("[PaperController] Update paper error:", String(error));
        res.status(500).json({ message: "Failed to update paper" });
    }
}

// ── Delete Paper ──────────────────────────────────────────────────────────

/**
 * DELETE /api/papers/:id
 * Delete a paper and its PDF file
 */
export async function deletePaper(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { id } = req.params;
        const paperId = parseInt(id as string, 10);

        if (isNaN(paperId)) {
            res.status(400).json({ message: "Invalid paper ID" });
            return;
        }

        // Get paper
        const paper = await storage.getPaperById(paperId);
        if (!paper) {
            res.status(404).json({ message: "Paper not found" });
            return;
        }

        if (paper.userId !== user.id) {
            res.status(403).json({ message: "Unauthorized to delete this paper" });
            return;
        }

        // Delete PDF file
        if (paper.pdfUrl) {
            await paperService.deletePdf(paper.pdfUrl).catch((err) => {
                console.warn("[PaperController] Failed to delete PDF file:", err);
                // Don't fail if file deletion fails
            });
        }

        // Delete paper record
        await storage.deletePaper(paperId);

        res.json({ success: true });
    } catch (error: any) {
        console.error("[PaperController] Delete paper error:", String(error));
        res.status(500).json({ message: "Failed to delete paper" });
    }
}

// ── List Papers (Simple) ──────────────────────────────────────────────────

/**
 * GET /api/papers
 * Get all papers for the user (for backwards compatibility)
 */
export async function listPapers(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const papers = await storage.listPapers(user.id);
        res.json(papers);
    } catch (error: any) {
        console.error("[PaperController] List papers error:", String(error));
        res.status(500).json({ message: "Failed to fetch papers" });
    }
}

// ── Track View ────────────────────────────────────────────────────────────

/**
 * POST /api/papers/:id/view
 * Track paper view (for analytics)
 */
export async function trackView(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { id } = req.params;
        const paperId = parseInt(id as string, 10);

        if (isNaN(paperId)) {
            res.status(400).json({ message: "Invalid paper ID" });
            return;
        }

        await storage.trackPaperView(user.id, paperId);
        res.json({ success: true });
    } catch (error: any) {
        console.error("[PaperController] Track view error:", String(error));
        res.status(500).json({ message: "Failed to track view" });
    }
}

// ── Track Download ────────────────────────────────────────────────────────

/**
 * POST /api/papers/:id/download
 * Track paper download (for analytics)
 */
export async function trackDownload(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const { id } = req.params;
        const paperId = parseInt(id as string, 10);

        if (isNaN(paperId)) {
            res.status(400).json({ message: "Invalid paper ID" });
            return;
        }

        await storage.trackPaperDownload(user.id, paperId);
        res.json({ success: true });
    } catch (error) {
        console.error("[PaperController] Track download error:", error);
        res.status(500).json({ message: "Failed to track download" });
    }
}

// ── Get User Stats ────────────────────────────────────────────────────────

/**
 * GET /api/papers/stats
 * Get user statistics
 */
export async function getUserStats(
    req: Request & { user?: any },
    res: Response
): Promise<void> {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }

        const stats = await storage.getUserStats(user.id);
        res.json(stats);
    } catch (error) {
        console.error("[PaperController] Get stats error:", error);
        res.status(500).json({ message: "Failed to fetch stats" });
    }
}