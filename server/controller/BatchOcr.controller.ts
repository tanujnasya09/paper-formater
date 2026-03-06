import type { Request, Response } from "express";
import { storage } from "../storage";
import { OcrService } from "../services/Ocr.service.js";
import { AiService } from "../services/Ai.service";
import { RESTRICTIONS } from "../shared/plans";

const ocrService = new OcrService();
const aiService = new AiService();

export async function startBatchOcr(req: Request & { user?: any }, res: Response) {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    // 1. Paid Plan Check Disabled for Testing
    // 2. Credit Check Disabled for Testing


    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
    }

    // 3. Create Scalable Job Record
    const job = await storage.createBatchOcrJob({
        userId: user.id,
        totalFiles: files.length,
        status: "processing",
        processedFiles: 0,
        failedFiles: 0,
    });

    // 4. Respond immediately to keep it "instant"
    res.json({ jobId: job.id, message: "Batch processing started", totalFiles: files.length });

    // 5. Background Processing (Simulated Queue)
    // In a production environment, this would be pushed to a worker queue (BullMQ/Redis)
    processFilesInBackground(job.id, files, user.id);
}

async function processFilesInBackground(jobId: number, files: Express.Multer.File[], userId: number) {
    let processed = 0;
    let failed = 0;

    for (const file of files) {
        // Double check credits inside loop to prevent over-use if they start multiple batches
        const currentUser = await storage.getUser(userId);
        if (!currentUser || currentUser.credits < 1) {
            console.warn(`[BatchOCR] User ${userId} ran out of credits mid-batch.`);
            break;
        }

        // Track individual file progress
        const batchFile = await storage.createBatchOcrFile({
            jobId,
            fileName: file.originalname,
            status: "processing",
        });

        try {
            // Use high-performance Sarvam AI for the batch
            const result = await ocrService.extractText(file.buffer, "en-IN");

            await storage.updateBatchOcrFile(batchFile.id, {
                status: "completed",
                extractedText: result.text
            });

            // Credit deduction disabled for testing
            // await storage.updateUserCredits(userId, currentUser.credits - 1);

            processed++;
        } catch (err) {
            console.error(`[BatchOCR] File ${file.originalname} failed:`, err);
            await storage.updateBatchOcrFile(batchFile.id, {
                status: "failed",
                error: (err as Error).message
            });
            failed++;
        }

        // Update main job status after each file
        await storage.updateBatchOcrJob(jobId, {
            processedFiles: processed,
            failedFiles: failed
        });
    }

    // 6. Final Step: Combine all text and structure it as one paper
    let structuredData = null;
    if (processed > 0) {
        try {
            const allFiles = await storage.getBatchOcrFiles(jobId);
            const combinedText = allFiles
                .filter(f => f.status === "completed")
                .map(f => f.extractedText)
                .join("\n\n");

            console.info(`[BatchOCR] Structuring ${combinedText.length} chars of combined text...`);
            structuredData = await aiService.structureOcrText(combinedText);
        } catch (err) {
            console.error("[BatchOCR] Final structuring failed:", err);
        }
    }

    // Mark job as completed
    await storage.updateBatchOcrJob(jobId, {
        status: processed === 0 && files.length > 0 ? "failed" : "completed",
        completedAt: new Date(),
        structuredData: structuredData
    });
}

export async function getActiveJob(req: Request & { user?: any }, res: Response) {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    // Find the most recent unfinished job or the last completed one within 5 minutes
    // For simplicity, we'll just fetch the most recent job for the user
    // We can add a more sophisticated lookup if needed
    const jobs = await storage.getUserBatchJobs(user.id);
    if (!jobs || jobs.length === 0) return res.json(null);

    const latestJob = jobs[0];
    const files = await storage.getBatchOcrFiles(latestJob.id);

    res.json({ ...latestJob, files });
}

export async function getBatchStatus(req: Request, res: Response) {
    const { id } = req.params;
    const jobId = parseInt(id as string, 10);

    if (isNaN(jobId)) return res.status(400).json({ message: "Invalid Job ID" });

    const job = await storage.getBatchOcrJob(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const files = await storage.getBatchOcrFiles(job.id);

    // Calculate summary stats
    const hoursSaved = job.status === "completed" ? (job.processedFiles * 2) : 0;

    res.json({
        ...job,
        files,
        summary: {
            hoursSaved,
            message: `You processed ${job.processedFiles} papers and saved ${hoursSaved} hours.`
        }
    });
}
