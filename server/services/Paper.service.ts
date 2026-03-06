import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Font Setup ─────────────────────────────────────────────────────────────
// Requires Noto Sans Devanagari (NON-Condensed) from:
// https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari
// Place in server/fonts/:
//   NotoSansDevanagari-Regular.ttf
//   NotoSansDevanagari-Bold.ttf
// NOTE: Make sure it's NOT the Condensed variant

const FONTS_DIR = path.join(__dirname, "..", "fonts");
const FONT_REGULAR = path.join(FONTS_DIR, "NotoSansDevanagari-Regular.ttf");
const FONT_BOLD = path.join(FONTS_DIR, "NotoSansDevanagari-Bold.ttf");
const hasFonts = fs.existsSync(FONT_REGULAR);

if (!hasFonts) {
    console.warn("[PaperService] ⚠️  Devanagari font missing — Hindi will appear garbled.");
} else {
    // Warn if condensed variant detected
    const fontName = FONT_REGULAR.toLowerCase();
    if (fontName.includes("condensed")) {
        console.warn("[PaperService] ⚠️  Condensed font detected — download NON-condensed NotoSansDevanagari for best results.");
    } else {
        console.info("[PaperService] ✅ Devanagari fonts loaded.");
    }
}

// ── Types ──────────────────────────────────────────────────────────────────

export interface PaperSection {
    title?: string;
    questions: Array<{ text: string; marks?: number; type?: string }>;
}

export interface GeneratePaperInput {
    schoolName: string;
    class: string;
    subject: string;
    examName?: string;
    time?: string;
    maxMarks?: number;
    instructions?: string[];
    sections: PaperSection[];
}

export interface GeneratePaperResult {
    filename: string;
    filePath: string;
    pdfUrl: string;
}

// ── Service ────────────────────────────────────────────────────────────────

export class PaperService {
    private readonly papersDir: string;

    constructor(papersDir: string) {
        this.papersDir = papersDir;
        this.ensurePapersDir();
    }

    private ensurePapersDir(): void {
        if (!fs.existsSync(this.papersDir)) {
            fs.mkdirSync(this.papersDir, { recursive: true });
        }
    }

    async generatePdf(input: GeneratePaperInput, isWatermarked: boolean): Promise<GeneratePaperResult> {
        const filename = `paper_${Date.now()}.pdf`;
        const filePath = path.join(this.papersDir, filename);
        await this.writePdf(input, filePath, isWatermarked);
        return { filename, filePath, pdfUrl: `/papers/${filename}` };
    }

    async deletePdf(pdfUrl: string): Promise<void> {
        try {
            const filename = pdfUrl.split("/").pop();
            if (!filename) throw new Error("Invalid PDF URL");
            const filePath = path.join(this.papersDir, filename);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (error: any) {
            throw new Error(`Failed to delete PDF: ${error.message}`);
        }
    }

    private writePdf(input: GeneratePaperInput, filePath: string, isWatermarked: boolean): Promise<void> {
        return new Promise((resolve, reject) => {
            const { schoolName, class: className, subject, examName, time, maxMarks, instructions, sections } = input;

            const doc = new PDFDocument({ margin: 40, size: "A4" });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // ── Register fonts ───────────────────────────────────────────────────
            if (hasFonts) {
                doc.registerFont("R", FONT_REGULAR);
                doc.registerFont("B", fs.existsSync(FONT_BOLD) ? FONT_BOLD : FONT_REGULAR);
            }
            const R = hasFonts ? "R" : "Helvetica";
            const B = hasFonts ? "B" : "Helvetica-Bold";

            // ── Header ───────────────────────────────────────────────────────────
            // Start at top — NO moveDown before header
            doc.font(B).fontSize(15).fillColor("#000")
                .text(schoolName.toUpperCase(), { align: "center" });

            if (examName) {
                doc.moveDown(0.3);
                doc.font(B).fontSize(12).text(examName, { align: "center" });
            }

            doc.moveDown(0.3);
            doc.font(R).fontSize(10).fillColor("#333");
            const parts: string[] = [];
            if (className) parts.push(`Class: ${className}`);
            if (subject) parts.push(`Subject: ${subject}`);
            if (time) parts.push(`Time: ${time}`);
            if (maxMarks) parts.push(`Max Marks: ${maxMarks}`);
            doc.text(parts.join("   |   "), { align: "center" });

            // Divider
            doc.moveDown(0.6);
            doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor("#999").lineWidth(0.5).stroke();
            doc.moveDown(0.5);

            // ── Instructions ─────────────────────────────────────────────────────
            if (instructions?.length) {
                doc.font(B).fontSize(9).fillColor("#000").text("General Instructions:");
                doc.moveDown(0.2);
                doc.font(R).fontSize(9).fillColor("#444");
                instructions.forEach((inst, i) => {
                    doc.text(`${i + 1}. ${inst}`, { lineGap: 1 });
                });
                doc.moveDown(0.5);
            }

            // ── Questions ────────────────────────────────────────────────────────
            let qNum = 1;
            sections.forEach((section, si) => {
                if (section.title) {
                    doc.moveDown(0.2);
                    doc.font(B).fontSize(11).fillColor("#000").text(section.title.toUpperCase(), { align: "center" });
                    doc.moveDown(0.4);
                }

                section.questions.forEach((q) => {
                    const isHeader = q.type === "section_header";
                    const isSub = q.type === "sub_question";

                    if (isHeader) {
                        doc.moveDown(0.4);
                        doc.font(B).fontSize(11).fillColor("#000").text(q.text, { underline: true });
                        doc.moveDown(0.2);
                        return; // Don't increment qNum
                    }

                    const marks = q.marks ? `  [${q.marks}]` : "";
                    let label = "";
                    let indent = 0;

                    if (isSub) {
                        label = "  ↳";
                        indent = 15;
                    } else {
                        label = `Q${qNum}.`;
                        qNum++;
                    }

                    const text = ` ${q.text}${marks}`;

                    doc.font(B).fontSize(10).fillColor("#000")
                        .text(label, 40 + indent, doc.y, { continued: true, lineBreak: false });
                    doc.font(R).fontSize(10).fillColor("#333")
                        .text(text, { lineBreak: true });

                    doc.moveDown(0.4);
                });

                if (si < sections.length - 1) doc.moveDown(0.3);
            });

            // ── Watermark — drawn LAST so it overlays content ────────────────────
            // Uses absolute positioning so it doesn't affect layout
            if (isWatermarked) {
                const range = doc.bufferedPageRange();
                for (let i = range.start; i < range.start + range.count; i++) {
                    doc.switchToPage(i);
                    doc.save();
                    doc.opacity(0.06);
                    doc.font(R).fontSize(55).fillColor("#888")
                        .rotate(45, { origin: [297, 421] })
                        .text("SAMPLE", 0, 380, { align: "center", width: 595, lineBreak: false });
                    doc.restore();
                }
            }

            doc.end();
            stream.on("finish", resolve);
            stream.on("error", reject);
        });
    }
}