// import PDFDocument from "pdfkit";
// import fs from "fs";
// import path from "path";
// import { fileURLToPath } from "url";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const FONTS_DIR = path.join(__dirname, "..", "fonts");
// const FONT_REGULAR = path.join(FONTS_DIR, "NotoSansDevanagari-Regular.ttf");
// const FONT_BOLD = path.join(FONTS_DIR, "NotoSansDevanagari-Bold.ttf");

// const hasFonts = fs.existsSync(FONT_REGULAR);

// if (!hasFonts) {
//     console.warn(
//         "[PaperService] ⚠️  Devanagari font missing at server/fonts/NotoSansDevanagari-Regular.ttf"
//     );
// }

// export interface PaperSection {
//     title?: string;
//     questions: Array<{ text: string; marks?: number }>;
// }

// export interface GeneratePaperInput {
//     schoolName: string;
//     class: string;
//     subject: string;
//     examName?: string;
//     time?: string;
//     maxMarks?: string;
//     instructions?: string[];
//     sections: PaperSection[];
// }

// export interface GeneratePaperResult {
//     filename: string;
//     filePath: string;
//     pdfUrl: string;
// }

// export class PaperService {
//     private readonly papersDir: string;

//     constructor(papersDir: string) {
//         this.papersDir = papersDir;
//         this.ensurePapersDir();
//     }

//     private ensurePapersDir(): void {
//         if (!fs.existsSync(this.papersDir)) {
//             fs.mkdirSync(this.papersDir, { recursive: true });
//         }
//     }

//     async generatePdf(input: GeneratePaperInput, isWatermarked: boolean): Promise<GeneratePaperResult> {
//         const filename = `paper_${Date.now()}.pdf`;
//         const filePath = path.join(this.papersDir, filename);
//         await this.writePdf(input, filePath, isWatermarked);
//         return { filename, filePath, pdfUrl: `/papers/${filename}` };
//     }

//     async deletePdf(pdfUrl: string): Promise<void> {
//         try {
//             const filename = pdfUrl.split('/').pop();
//             if (!filename) throw new Error("Invalid PDF URL");

//             const filePath = path.join(this.papersDir, filename);
//             if (!fs.existsSync(filePath)) {
//                 console.warn(`PDF file not found: ${filePath}`);
//                 return;
//             }

//             fs.unlinkSync(filePath);
//             console.log(`PDF deleted: ${filename}`);
//         } catch (error: any) {
//             console.error(`Error deleting PDF: ${error.message}`);
//             throw new Error(`Failed to delete PDF: ${error.message}`);
//         }
//     }

//     // ✅ IMPROVED: Professional PDF format
//     private writePdf(input: GeneratePaperInput, filePath: string, isWatermarked: boolean): Promise<void> {
//         return new Promise((resolve, reject) => {
//             const { schoolName, class: className, subject, examName, time, maxMarks, instructions, sections } = input;

//             // ✅ Reduce margins for more content per page
//             const doc = new PDFDocument({
//                 margin: 35,  // Reduced from 50
//                 size: "A4"
//             });
//             const stream = fs.createWriteStream(filePath);
//             doc.pipe(stream);

//             // Register fonts
//             const R = hasFonts ? "Regular" : "Helvetica";
//             const B = hasFonts ? "Bold" : "Helvetica-Bold";

//             if (hasFonts) {
//                 doc.registerFont("Regular", FONT_REGULAR);
//                 doc.registerFont("Bold", fs.existsSync(FONT_BOLD) ? FONT_BOLD : FONT_REGULAR);
//             }

//             // ── Watermark ──────────────────────────────────────────────────
//             if (isWatermarked) {
//                 doc.save();
//                 doc.opacity(0.05).font(R).fontSize(60).fillColor("gray")
//                     .rotate(45, { origin: [297, 421] })
//                     .text("SAMPLE", 0, 340, { align: "center", width: 595 });
//                 doc.restore();
//             }

//             // ── Header Section (Compact) ───────────────────────────────────
//             doc.font(B).fontSize(14).fillColor("black")
//                 .text(schoolName.toUpperCase(), { align: "center" });

//             if (examName) {
//                 doc.font(B).fontSize(11).text(examName, { align: "center" });
//             }

//             // Compact metadata in one line
//             doc.font(R).fontSize(10).fillColor("#333");
//             const metaLine = `Class: ${className}  |  Subject: ${subject}  |  Time: ${time || "—"}  |  Max Marks: ${maxMarks || "—"}`;
//             doc.text(metaLine, { align: "center" });

//             // ── Thin Divider ───────────────────────────────────────────────
//             doc.moveTo(35, doc.y + 5).lineTo(560, doc.y + 5)
//                 .strokeColor("#666").lineWidth(0.5).stroke();

//             doc.moveDown(0.4); // Minimal spacing

//             // ── Instructions (Compact) ──────────────────────────────────────
//             if (instructions?.length) {
//                 doc.font(B).fontSize(10).fillColor("black").text("General Instructions:");
//                 doc.font(R).fontSize(9).fillColor("#333");

//                 instructions.forEach((inst, i) => {
//                     doc.text(`${i + 1}. ${inst}`, {
//                         indent: 10,
//                         lineGap: 2  // Minimal line spacing
//                     });
//                 });

//                 doc.moveDown(0.3); // Minimal spacing
//             }

//             // ── Questions Section (Professional Format) ────────────────────
//             let questionNumber = 1;

//             sections.forEach((section, sectionIndex) => {
//                 // Section title if exists
//                 if (section.title) {
//                     doc.moveDown(0.2);
//                     doc.font(B).fontSize(11).fillColor("#000")
//                         .text(`${section.title}`, { align: "center" });
//                     doc.moveDown(0.25);
//                 }

//                 // Questions in section
//                 section.questions.forEach((q) => {
//                     const marks = q.marks ? ` [${q.marks} Marks]` : "";

//                     // Question number + text
//                     doc.font(B).fontSize(10).fillColor("#000");
//                     doc.text(`Q${questionNumber}.`, { continued: true });

//                     doc.font(R).fontSize(10).fillColor("#333");
//                     doc.text(` ${q.text}${marks}`, {
//                         indent: -15, // Align with Q number
//                         lineGap: 1
//                     });

//                     // Minimal spacing between questions
//                     doc.moveDown(0.25);

//                     questionNumber++;
//                 });

//                 // Minimal spacing between sections
//                 if (sectionIndex < sections.length - 1) {
//                     doc.moveDown(0.15);
//                 }
//             });

//             // ── Footer ──────────────────────────────────────────────────────
//             doc.on("pageAdded", () => {
//                 const pageNum = doc.bufferedPageRange().count;

//                 // Page number at bottom
//                 doc.font(R).fontSize(8).fillColor("#999")
//                     .text(
//                         `Generated by QuestionAI | Page ${pageNum}`,
//                         35, 750,
//                         { align: "center", width: 525 }
//                     );
//             });

//             doc.end();
//             stream.on("finish", resolve);
//             stream.on("error", reject);
//         });
//     }
// }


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
    questions: Array<{ text: string; marks?: number }>;
}

export interface GeneratePaperInput {
    schoolName: string;
    class: string;
    subject: string;
    examName?: string;
    time?: string;
    maxMarks?: string;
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
                    doc.font(B).fontSize(11).fillColor("#000").text(section.title, { align: "center" });
                    doc.moveDown(0.4);
                }

                section.questions.forEach((q) => {
                    const marks = q.marks ? `  [${q.marks}]` : "";
                    const label = `Q${qNum}.`;
                    const text = ` ${q.text}${marks}`;

                    // Write Q number bold, then rest in regular — on same line
                    const labelWidth = doc.widthOfString(label, { font: B, fontSize: 10 });
                    const xStart = 40;

                    doc.font(B).fontSize(10).fillColor("#000")
                        .text(label, xStart, doc.y, { continued: true, lineBreak: false });
                    doc.font(R).fontSize(10).fillColor("#333")
                        .text(text, { lineBreak: true });

                    doc.moveDown(0.4);
                    qNum++;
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