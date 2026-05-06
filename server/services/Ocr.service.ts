import { createWorker } from "tesseract.js";
import sharp from "sharp";
import { SarvamAIClient } from "sarvamai";
import { unzipSync } from "fflate";
import fs from "fs";
import path from "path";

export interface OcrResult {
    text: string;
    confidence: number;
    engine: "sarvam" | "tesseract";
    language?: string;
}

export type SupportedLanguage =
    | "en-IN" | "hi-IN" | "bn-IN" | "ta-IN" | "te-IN"
    | "mr-IN" | "gu-IN" | "kn-IN" | "ml-IN" | "od-IN" | "pa-IN";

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

        console.info("[Sarvam] Using Document Intelligence to extract text via official SDK...");
        console.info("[Sarvam] Image size:", Math.round(jpegBuffer.length / 1024), "KB");

        const client = new SarvamAIClient({
            apiSubscriptionKey: this.apiKey!,
        });

        const tempDir = path.resolve("scratch");
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        const tempFilePath = path.join(tempDir, `scan_${Date.now()}.jpg`);
        fs.writeFileSync(tempFilePath, jpegBuffer);

        try {
            const job = await client.documentIntelligence.createJob({
                language: language,
                outputFormat: "md",
            });
            await job.uploadFile(tempFilePath);
            await job.start();
            await job.waitUntilComplete();

            const tempZipPath = path.join(tempDir, `output_${Date.now()}.zip`);
            await job.downloadOutput(tempZipPath);

            const zipBuffer = fs.readFileSync(tempZipPath);
            const unzipped = unzipSync(new Uint8Array(zipBuffer));
            let text = "";

            for (const [filename, fileData] of Object.entries(unzipped)) {
                if (filename.endsWith(".md") || filename.endsWith(".html")) {
                    text = Buffer.from(fileData).toString("utf8");
                    break;
                }
            }

            // Cleanup temp files
            try { fs.unlinkSync(tempFilePath); } catch (err) {}
            try { fs.unlinkSync(tempZipPath); } catch (err) {}

            text = text.replace(/<\/?table[^>]*>/gi, "");
            text = text.replace(/<\/?thead[^>]*>/gi, "");
            text = text.replace(/<\/?tbody[^>]*>/gi, "");
            text = text.replace(/<\/?tr[^>]*>/gi, "\n");
            text = text.replace(/<\/?td[^>]*>/gi, " ");
            text = text.replace(/<\/?th[^>]*>/gi, " ");
            text = text.replace(/<[^>]+>/g, ""); 
            text = text.replace(/\n\s*\n/g, "\n");

            text = text.trim();
            if (!text) throw new OcrValidationError("No text found. Try a clearer photo.");

            console.info("[Sarvam] Text length:", text.length, "chars");
            return { text, confidence: 95, engine: "sarvam", language };
        } catch (err: any) {
            try { fs.unlinkSync(tempFilePath); } catch (e) {}
            throw err;
        }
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