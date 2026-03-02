import type { Request, Response } from "express";
import { OcrService, OcrValidationError, type SupportedLanguage } from "../services/Ocr.service.js";

const ocrService = new OcrService();

const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
    "en-IN", "hi-IN", "bn-IN", "ta-IN", "te-IN",
    "mr-IN", "gu-IN", "kn-IN", "ml-IN", "od-IN", "pa-IN",
];

export async function processOcr(req: Request, res: Response): Promise<void> {
    if (!req.file) {
        res.status(400).json({ message: "Please upload an image." });
        return;
    }

    const rawLang = (req.body?.language as string) ?? "en-IN";
    const language: SupportedLanguage = SUPPORTED_LANGUAGES.includes(rawLang as SupportedLanguage)
        ? (rawLang as SupportedLanguage)
        : "en-IN";

    try {
        const result = await ocrService.extractText(req.file.buffer, language);
        res.json(result);
    } catch (error) {
        if (error instanceof OcrValidationError) {
            res.status(400).json({ message: error.message });
            return;
        }
        console.error("[OcrController] Unexpected error:", error);
        res.status(500).json({ message: "Failed to read text from image." });
    }
}