import type { Request, Response } from "express";
import { storage } from "../storage";
import { folders, insertFolderSchema, updateFolderSchema } from "../shared/schema";
import path from "path";
import fs from "fs";
import { zipSync } from "fflate";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PAPERS_DIR = process.env.PAPERS_DIR || "./generated_papers";

export async function listFolders(req: Request & { user?: any }, res: Response) {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const result = await storage.listFolders(user.id);
    res.json(result);
}

export async function createFolder(req: Request & { user?: any }, res: Response) {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    try {
        const data = insertFolderSchema.parse({ ...req.body, userId: user.id });
        const folder = await storage.createFolder(data);
        res.status(201).json(folder);
    } catch (err: any) {
        res.status(400).json({ message: err.message });
    }
}

export async function updateFolder(req: Request, res: Response) {
    const { id } = req.params;
    const folderId = parseInt(id as string, 10);
    if (isNaN(folderId)) return res.status(400).json({ message: "Invalid ID" });

    try {
        const data = updateFolderSchema.parse(req.body);
        const updated = await storage.updateFolder(folderId, data);
        res.json(updated);
    } catch (err: any) {
        res.status(400).json({ message: err.message });
    }
}

export async function deleteFolder(req: Request, res: Response) {
    const { id } = req.params;
    const folderId = parseInt(id as string, 10);
    if (isNaN(folderId)) return res.status(400).json({ message: "Invalid ID" });

    await storage.deleteFolder(folderId);
    res.json({ success: true });
}

export async function movePapers(req: Request, res: Response) {
    const { id } = req.params;
    const folderId = id === "null" ? null : parseInt(id as string, 10);
    const { paperIds } = req.body;

    if (folderId !== null && isNaN(folderId)) return res.status(400).json({ message: "Invalid Folder ID" });
    if (!Array.isArray(paperIds)) return res.status(400).json({ message: "paperIds must be an array" });

    for (const paperId of paperIds) {
        await storage.movePaperToFolder(paperId, folderId);
    }

    res.json({ success: true });
}

export async function downloadFolder(req: Request & { user?: any }, res: Response) {
    const { id } = req.params;
    const folderId = parseInt(id as string, 10);
    if (isNaN(folderId)) return res.status(400).json({ message: "Invalid ID" });

    const folder = await storage.getFolder(folderId);
    if (!folder) return res.status(404).json({ message: "Folder not found" });

    const papers = await storage.getPapersInFolder(folderId);
    if (papers.length === 0) return res.status(400).json({ message: "Folder is empty" });

    // Create ZIP using fflate
    const zipData: Record<string, Uint8Array> = {};

    for (const paper of papers) {
        if (paper.pdfUrl) {
            const fileName = path.basename(paper.pdfUrl);
            const filePath = path.join(PAPERS_DIR, fileName);
            if (fs.existsSync(filePath)) {
                zipData[fileName] = new Uint8Array(fs.readFileSync(filePath));
            }
        }
    }

    if (Object.keys(zipData).length === 0) {
        return res.status(404).json({ message: "No PDF files found for this folder" });
    }

    const zipped = zipSync(zipData);

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${folder.name.replace(/\s+/g, '_')}_papers.zip"`);
    res.send(Buffer.from(zipped));
}
