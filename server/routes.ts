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

// Controllers
import { processOcr } from "./controller/Ocr.controller.js";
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

  return httpServer;
}