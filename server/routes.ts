/**
 * routes.ts
 *
 * This file is intentionally thin. All business logic lives in:
 *   - server/services/   — pure logic, no HTTP concerns
 *   - server/controllers/ — HTTP adapters that call services
 *
 * Adding a new feature?
 *   1. Create a service in server/services/
 *   2. Create a controller in server/controllers/
 *   3. Register the route here
 */

import type { Express } from "express";
import type { Server } from "http";
import express from "express";
import path from "path";
import multer from "multer";
import { fileURLToPath } from "url";

import { setupAuth, isAuthenticated } from "./auth";
import { api } from "./shared/routes";
import { storage } from "./storage";

// Controllers
import { processOcr } from "./controller/Ocr.controller.js";
import { startBatchOcr, getBatchStatus, getActiveJob } from "./controller/BatchOcr.controller";
import { refineQuestion } from "./controller/Ai.controller";
import {
  generatePaper,
  getDashboard,
  getPaper,
  updatePaper,
  deletePaper,
  listPapers,
  trackView,
  trackDownload,
  getUserStats,
} from "./controller/paper.controller";
import {
  listPayments,
  createOrder,
  verifyPayment,
  razorpayWebhook,
} from "./controller/payments.controller";
import {
  listFolders,
  createFolder,
  updateFolder,
  deleteFolder,
  movePapers,
  downloadFolder,
} from "./controller/Folders.controller";

// ─── Multer setup ──────────────────────────────────────────────────────────
// 5 MB file-size limit; buffer is passed directly to the OCR service.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Route registration ────────────────────────────────────────────────────

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Authentication middleware (sets up /api/auth/* routes internally)
  setupAuth(app);

  // Serve generated PDFs as static files
  const papersDir = path.join(__dirname, "generated_papers");
  app.use("/papers", express.static(papersDir));

  // ── OCR ────────────────────────────────────────────────────────────────
  app.post(
    api.ocr.process.path,
    isAuthenticated,
    upload.single("image"),
    processOcr
  );

  app.post(
    api.ocr.batchProcess.path,
    isAuthenticated,
    upload.array("images", 20),
    startBatchOcr
  );

  app.get(
    api.ocr.getBatchStatus.path,
    isAuthenticated,
    getBatchStatus
  );

  app.get(
    api.ocr.activeJob.path,
    isAuthenticated,
    getActiveJob
  );

  // ── Folders ────────────────────────────────────────────────────────────
  app.get(api.folders.list.path, isAuthenticated, listFolders);
  app.post(api.folders.create.path, isAuthenticated, createFolder);
  app.patch(api.folders.update.path, isAuthenticated, updateFolder);
  app.delete(api.folders.delete.path, isAuthenticated, deleteFolder);
  app.post(api.folders.movePapers.path, isAuthenticated, movePapers);
  app.get(api.folders.download.path, isAuthenticated, downloadFolder);

  // ── AI ────────────────────────────────────────────────────────────────
  app.post(api.ai.refine.path, isAuthenticated, refineQuestion);

  // ── Papers ─────────────────────────────────────────────────────────────

  // Generate PDF
  app.post(api.papers.generate.path, isAuthenticated, generatePaper);

  // Dashboard (with filters, pagination, and stats)
  app.get("/api/papers/dashboard", isAuthenticated, getDashboard);

  // Get user statistics
  app.get("/api/papers/stats", isAuthenticated, getUserStats);

  // List all papers (for backwards compatibility)
  app.get(api.papers.list.path, isAuthenticated, listPapers);

  // Get single paper
  app.get("/api/papers/:id", isAuthenticated, getPaper);

  // Update paper metadata
  app.patch("/api/papers/:id", isAuthenticated, updatePaper);

  // Delete paper
  app.delete(api.papers.delete.path, isAuthenticated, deletePaper);

  // Track paper view (analytics)
  app.post("/api/papers/:id/view", isAuthenticated, trackView);

  // Track paper download (analytics)
  app.post("/api/papers/:id/download", isAuthenticated, trackDownload);

  // Get dynamic real-time notifications
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;

      // 1. Fetch latest 5 papers
      const userPapers = await storage.getPapersByUserId(userId);
      const latestPapers = userPapers.slice(0, 5);

      // 2. Fetch latest 5 payments
      const userPayments = await storage.getPaymentsByUserId(userId);
      const latestPayments = userPayments.slice(0, 5);

      // 3. Fetch latest 5 batch OCR jobs
      const userJobs = await storage.getUserBatchJobs(userId);
      const latestJobs = userJobs.slice(0, 5);

      // 4. Combine and format
      const notifications: any[] = [];

      latestPapers.forEach((paper) => {
        notifications.push({
          id: `paper-${paper.id}`,
          title: "Paper Generated",
          time: paper.createdAt,
          desc: `${paper.title} is ready for download.`,
          icon: "FileText",
          color: "text-blue-500",
        });
      });

      latestPayments.forEach((payment) => {
        if (payment.status === "completed") {
          notifications.push({
            id: `payment-${payment.id}`,
            title: "Credits Added",
            time: payment.createdAt,
            desc: `You added ${payment.creditsAdded} papers to your account.`,
            icon: "Zap",
            color: "text-emerald-500",
          });
        }
      });

      latestJobs.forEach((job) => {
        const isCompleted = job.status === "completed";
        notifications.push({
          id: `job-${job.id}`,
          title: isCompleted ? "AI Sync Complete" : "AI Sync Processing",
          time: job.completedAt || job.createdAt,
          desc: isCompleted 
            ? `Batch OCR processed ${job.processedFiles}/${job.totalFiles} files successfully.`
            : `Batch OCR is currently processing (${job.processedFiles}/${job.totalFiles}).`,
          icon: "Sparkles",
          color: isCompleted ? "text-indigo-500" : "text-amber-500",
        });
      });

      // Sort notifications by time descending
      notifications.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

      // Limit to latest 10
      const limitedNotifications = notifications.slice(0, 10);

      res.json(limitedNotifications);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // ── Payments ────────────────────────────────────────────────────────
  app.get(api.payments.list.path, isAuthenticated, listPayments);
  app.post(api.payments.createOrder.path, isAuthenticated, createOrder);
  app.post(api.payments.verify.path, isAuthenticated, verifyPayment);
  app.post("/api/payments/webhook", razorpayWebhook);

  return httpServer;
}