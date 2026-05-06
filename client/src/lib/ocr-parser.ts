import { type QuestionItem } from "@shared/schema";

/**
 * Patterns that indicate the START of a new question.
 * Covers common Indian exam formats:
 *   Q1.  Q.1  1.  1)  (1)  Question 1  प्र.1  Q 1.
 */
const QUESTION_START_PATTERNS = [
    /^Q[\s.]?\d+[\s.)\-]/i,        // Q1. Q.1 Q 1. Q-1
    /^Question\s+\d+/i,            // Question 1
    /^\d+[\s.)\-]+/,               // 1. 1) 1 . 1- 1 
    /^\(\d+\)\s*/,                 // (1)
    /^प्र\s*\.?\s*\d+/,            // Hindi: प्र.1
    /^प्रश्न\s*\d+/,               // Hindi: प्रश्न 1
    /^ప్రశ్న\s*\d+/,               // Telugu
    /^கேள்வி\s*\d+/i,              // Tamil
    /^ಪ್ರಶ್ನೆ\s*\d+/,              // Kannada
    /^প্রশ্ন\s*\d+/,               // Bengali
    /^[ivxlIVXL]+[.)]\s+/,         // Roman numerals: i. ii. iii.
];

/** Marks patterns: [5], (5), [5 marks], (5 marks), 5 marks */
const MARKS_PATTERNS = [
    /\[(\d+)\s*(?:marks?)?\]$/i,
    /\((\d+)\s*(?:marks?)?\)$/i,
    /(\d+)\s*marks?\.?$/i,
    /\[(\d+)\]$/,
];

/** Section header patterns: Section A, Part-1, Group B, Set C, etc. */
const SECTION_PATTERNS = [
    /^section\s*[a-z\d]/i,
    /^part\s*[- ]?[a-z\d]/i,
    /^group\s*[a-z\d]/i,
    /^set\s*[a-z\d]/i,
    /^unit\s*[a-z\d]/i,
    /^भाग\s+[अआइकखग]/,
    /^खण्ड\s+/,
    /^विभाग\s+/,
    /^instructions?\s*[:\-]?$/i, // General instructions
    /^note\s*[:\-]?/i,           // General notes
    /^नोट\s*[:\-]?/i,            // Hindi Note
];

/** MCQ Option patterns: (a), b), 1. , A. , (क) */
const MCQ_OPTION_PATTERNS = [
    /^\(?[a-d]\)[.\s]/i,      // (a) or a)
    /^[a-d]\.\s/i,            // a. 
    /^\(?[1-4]\)[.\s]/,       // (1) or 1)
    /^\(?[कखगघ]\)[.\s]?/,     // Hindi: (क), ख), (ग)
];

function isQuestionStart(line: string): boolean {
    return QUESTION_START_PATTERNS.some((p) => p.test(line.trim()));
}

function isSectionHeader(line: string): boolean {
    return SECTION_PATTERNS.some((p) => p.test(line.trim()));
}

function isMcqOption(line: string): boolean {
    return MCQ_OPTION_PATTERNS.some((p) => p.test(line.trim()));
}

function extractMarks(line: string): { text: string; marks: number } {
    for (const pattern of MARKS_PATTERNS) {
        const match = line.match(pattern);
        if (match) {
            return {
                text: line.replace(pattern, "").trim(),
                marks: parseInt(match[1], 10),
            };
        }
    }
    return { text: line.trim(), marks: 5 };
}

function makeId(): string {
    return Math.random().toString(36).slice(2, 11);
}

/**
 * Smarter OCR text → QuestionItem[] parser.
 *
 * Strategy:
 * 1. Split into lines, strip empty lines
 * 2. Group lines into question blocks using start-of-question patterns
 * 3. If no numbered pattern found, fall back to paragraph-based splitting
 * 4. Extract marks from each block
 * 5. Skip section headers (they become section titles, not questions)
 */
export function parseOcrToQuestions(rawText: string): {
    questions: QuestionItem[];
} {
    const lines = rawText
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 2);

    const questionBlocks: { lines: string[]; isHeader: boolean }[] = [];
    let currentBlock: string[] = [];
    let currentIsHeader = false;

    for (const line of lines) {
        const isHeader = isSectionHeader(line);
        const isStart = isQuestionStart(line);

        if (isHeader || isStart) {
            if (currentBlock.length > 0) {
                questionBlocks.push({ lines: currentBlock, isHeader: currentIsHeader });
            }
            currentBlock = [line];
            currentIsHeader = isHeader;
        } else {
            currentBlock.push(line);
        }
    }
    if (currentBlock.length > 0) {
        questionBlocks.push({ lines: currentBlock, isHeader: currentIsHeader });
    }

    // Convert blocks to QuestionItem
    const questions: QuestionItem[] = questionBlocks
        .map((block): QuestionItem | null => {
            const fullText = block.lines.join(" ").trim();
            if (!fullText || fullText.length < 3) return null;

            if (block.isHeader) {
                return {
                    id: makeId(),
                    text: fullText,
                    type: "section_header",
                    marks: 0,
                };
            }

            const { text, marks } = extractMarks(fullText);
            
            // Auto-detect MCQ type if any line within the block (except the first one which is the question) looks like an option
            // Or if the full text contains patterns like (a)... (b)...
            const isMcq = block.lines.some((l, idx) => idx > 0 && isMcqOption(l)) || 
                          /\([a-dकखगघ]\)/i.test(fullText) || 
                          /[a-d]\.\s/.test(fullText);

            let options: string[] | undefined = undefined;
            let finalText = text;

            if (isMcq) {
                const optionMatches = finalText.match(/\([a-dकखगघ]\)[^()]+/gi);
                if (optionMatches && optionMatches.length >= 2) {
                    options = optionMatches.map(o => o.replace(/^\([a-dकखगघ]\)\s*/i, '').trim());
                    finalText = finalText.replace(/\([a-dकखगघ]\)[^()]+/gi, '').trim();
                }
            }

            return {
                id: makeId(),
                text: finalText,
                type: (isMcq ? "mcq" : "question") as any,
                marks,
                options,
            };
        })
        .filter((q): q is QuestionItem => q !== null);

    return { questions };
}

/**
 * Returns a human-readable confidence label + color for the OCR confidence score.
 */
export function getConfidenceLabel(confidence: number): {
    label: string;
    hint: string;
    color: "emerald" | "yellow" | "red";
} {
    if (confidence >= 80) {
        return {
            label: `${Math.round(confidence)}% accuracy`,
            hint: "Great scan quality",
            color: "emerald",
        };
    }
    if (confidence >= 55) {
        return {
            label: `${Math.round(confidence)}% accuracy`,
            hint: "Decent scan — review carefully",
            color: "yellow",
        };
    }
    return {
        label: `${Math.round(confidence)}% accuracy`,
        hint: "Poor scan — consider retaking photo",
        color: "red",
    };
}