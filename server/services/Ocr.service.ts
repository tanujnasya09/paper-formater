import { createWorker } from "tesseract.js";
import sharp from "sharp";

export interface OcrResult {
    text: string;
    confidence: number;
    engine: "sarvam" | "tesseract";
    language?: string;
}

export type SupportedLanguage =
    | "en-IN" | "hi-IN" | "bn-IN" | "ta-IN" | "te-IN"
    | "mr-IN" | "gu-IN" | "kn-IN" | "ml-IN" | "od-IN" | "pa-IN";

const SARVAM_VISION_URL = "https://api.sarvam.ai/vision";

export class OcrService {
    private readonly apiKey: string | null;

    constructor() {
        this.apiKey = process.env.SARVAM_API_KEY ?? null;
        if (!this.apiKey) console.info("[OcrService] No SARVAM_API_KEY — Tesseract only.");
    }

    async extractText(
        imageBuffer: Buffer,
        language: SupportedLanguage = "en-IN"
    ): Promise<OcrResult> {
        this.validateImageBuffer(imageBuffer);

        if (this.isHeif(imageBuffer)) {
            throw new OcrValidationError(
                "HEIC/HEIF (iPhone format) not supported. Please convert to JPEG or PNG before uploading."
            );
        }

        if (this.apiKey) {
            try {
                return await this.extractWithSarvam(imageBuffer, language);
            } catch (err) {
                console.warn("[OcrService] Sarvam failed, falling back to Tesseract:", err);
            }
        }

        return this.extractWithTesseract(imageBuffer);
    }

    private async extractWithSarvam(
        imageBuffer: Buffer,
        language: SupportedLanguage
    ): Promise<OcrResult> {
        // Resize + compress to stay under API payload limit
        const jpegBuffer = await sharp(imageBuffer, { failOn: "none" })
            .resize({ width: 1024, withoutEnlargement: true })
            .jpeg({ quality: 70 })
            .toBuffer();

        console.info("[Sarvam] Calling Vision API...");
        console.info("[Sarvam] Image size:", Math.round(jpegBuffer.length / 1024), "KB");

        const formData = new FormData();
        const blob = new Blob([jpegBuffer], { type: "image/jpeg" });
        formData.append("file", blob, "scan.jpg");
        formData.append("prompt_type", "default_ocr");
        formData.append("prompt", "Read the text in this image. Output only the text, preserving line breaks and structure.");

        const res = await fetch(SARVAM_VISION_URL, {
            method: "POST",
            headers: {
                "api-subscription-key": this.apiKey!,
            },
            body: formData,
        });

        const resBody = await res.text();
        console.info(`[Sarvam] Vision API → ${res.status}`);

        if (!res.ok) {
            console.error("[Sarvam] Error:", resBody.slice(0, 300));
            throw new Error(`Sarvam Vision API failed ${res.status}: ${resBody}`);
        }

        const data = JSON.parse(resBody) as { content: string; request_id: string };
        const text = data.content?.trim() ?? "";

        if (!text) throw new OcrValidationError("No text found. Try a clearer photo.");

        console.info("[Sarvam] request_id:", data.request_id);
        console.info("[Sarvam] Text length:", text.length, "chars");
        console.info("[Sarvam] Preview:", text.slice(0, 150));

        return { text, confidence: 90, engine: "sarvam", language };
    }

    private async extractWithTesseract(imageBuffer: Buffer): Promise<OcrResult> {
        console.info("[Tesseract] Starting OCR...");
        const processed = await this.preprocessForTesseract(imageBuffer);
        const worker = await createWorker("eng");
        try {
            const { data } = await worker.recognize(processed);
            console.info("[Tesseract] Done, confidence:", data.confidence);
            if (!data.text.trim()) throw new OcrValidationError("No text found. Try a clearer photo.");
            return { text: data.text, confidence: data.confidence, engine: "tesseract" };
        } finally {
            await worker.terminate();
        }
    }

    private isHeif(buffer: Buffer): boolean {
        if (buffer.length < 12) return false;
        const ftyp = buffer.slice(4, 8).toString("ascii");
        const brand = buffer.slice(8, 12).toString("ascii");
        return ftyp === "ftyp" && ["heic", "heix", "mif1", "msf1", "hevc"].includes(brand);
    }

    private async preprocessForTesseract(buffer: Buffer): Promise<Buffer> {
        return sharp(buffer, { failOn: "none" })
            .grayscale()
            .normalize()
            .sharpen()
            .png()
            .toBuffer();
    }

    private validateImageBuffer(buffer: Buffer): void {
        if (!buffer || buffer.length < 1000)
            throw new OcrValidationError("Image too small or corrupted. Please upload a clearer photo.");
    }
}

export class OcrValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "OcrValidationError";
    }
}