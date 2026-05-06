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
    questions: Array<{ text: string; marks?: number; type?: string; options?: string[] }>;
}

export interface GeneratePaperInput {
    schoolName: string;
    class: string;
    subject: string;
    examName?: string;
    time?: string;
    maxMarks?: number;
    instructions?: string[];
    schoolLogo?: string;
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
            const { schoolName, class: className, subject, examName, time, maxMarks, instructions, sections, schoolLogo } = input;

            const doc = new PDFDocument({ margin: 40, size: "A4" });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // ── Register fonts ───────────────────────────────────────────────────
            const winFont = "C:\\Windows\\Fonts\\Nirmala.ttf";
            const winFontBold = "C:\\Windows\\Fonts\\Nirmalab.ttf";
            
            let regularFontPath = FONT_REGULAR;
            let boldFontPath = fs.existsSync(FONT_BOLD) ? FONT_BOLD : FONT_REGULAR;

            if (fs.existsSync(winFont)) {
                regularFontPath = winFont;
                if (fs.existsSync(winFontBold)) {
                    boldFontPath = winFontBold;
                } else {
                    boldFontPath = winFont;
                }
            }

            if (fs.existsSync(regularFontPath)) {
                doc.registerFont("R", regularFontPath);
                doc.registerFont("B", boldFontPath);
            }
            const R = fs.existsSync(regularFontPath) ? "R" : "Helvetica";
            const B = fs.existsSync(regularFontPath) ? "B" : "Helvetica-Bold";

            // ── Header ───────────────────────────────────────────────────────────
            // Start at top — NO moveDown before header
            let currentY = 40;
            if (schoolLogo) {
                try {
                    const base64Data = schoolLogo.replace(/^data:image\/\w+;base64,/, "");
                    const logoBuffer = Buffer.from(base64Data, 'base64');
                    doc.image(logoBuffer, 275, 40, { width: 45, height: 45 });
                    currentY = 95;
                } catch (e) {
                    console.error("Failed to render logo:", e);
                }
            }
            doc.y = currentY;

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

                    if (q.options && q.options.length > 0 && q.type === "mcq") {
                        doc.moveDown(0.2);
                        const validOpts = q.options.filter(Boolean);
                        const startY = doc.y;
                        validOpts.forEach((opt: string, idx: number) => {
                            const col = idx % 2;
                            const row = Math.floor(idx / 2);
                            const labelStr = `(${String.fromCharCode(97 + idx)}) ${opt}`;
                            const x = 65 + col * 240;
                            const y = startY + row * 15;
                            doc.font(R).fontSize(10).fillColor("#333").text(labelStr, x, y);
                        });
                        const rowCount = Math.ceil(validOpts.length / 2);
                        doc.y = startY + rowCount * 15 + 5;
                    }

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