import type { Request, Response } from "express";
import { AiService } from "../services/Ai.service";
import { storage } from "../storage";
import { RESTRICTIONS } from "../shared/plans";
import { z } from "zod";

const aiService = new AiService();

const refineRequestSchema = z.object({
    text: z.string().min(5),
    difficulty: z.enum(["easy", "medium", "hard"]),
    tone: z.enum(["academic", "conversational", "concise"]),
});

export async function refineQuestion(req: Request & { user?: any }, res: Response) {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    // AI Refinement is a Premium Feature
    if (!user.isPremium) {
        return res.status(403).json({
            message: "AI Question Refinement is a Premium feature. Upgrade to change difficulty or tone in one click!"
        });
    }

    try {
        const body = refineRequestSchema.parse(req.body);

        // Check for sufficient credits (optional: maybe 1 credit for 5-10 refinements?)
        // For now, let's keep it simple: 1 credit per refinement to prevent abuse.
        if (user.credits < 1) {
            return res.status(403).json({ message: "Insufficient credits for AI refinement." });
        }

        const refinedText = await aiService.refineQuestion(body.text, {
            difficulty: body.difficulty,
            tone: body.tone,
        });

        // Deduct 1 credit for successful AI work
        const remainingCredits = user.credits - 1;
        await storage.updateUserCredits(user.id, remainingCredits);

        res.json({
            refinedText,
            remainingCredits
        });
    } catch (err: any) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ message: "Invalid refinement options." });
        }
        res.status(500).json({ message: err.message || "AI Refinement failed. Please try again." });
    }
}
