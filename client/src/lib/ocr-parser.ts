import { type QuestionItem } from "@shared/schema";

/**
 * Patterns that indicate the START of a new question.
 * Covers common Indian exam formats:
 *   Q1.  Q.1  1.  1)  (1)  Question 1  प्र.1  Q 1.
 */
const QUESTION_START_PATTERNS = [
    /^Q[\s.]?\d+[\s.)]/i,          // Q1. Q.1 Q 1.
    /^Question\s+\d+/i,            // Question 1
    /^\d+\s*[.)]\s+/,              // 1. 1) 1 .
    /^\(\d+\)\s+/,                 // (1)
    /^प्र\s*\.?\s*\d+/,            // Hindi: प्र.1
    /^ప్రశ్న\s*\d+/,               // Telugu
    /^கேள்வி\s*\d+/i,              // Tamil
    /^ಪ್ರಶ್ನೆ\s*\d+/,              // Kannada
    /^প্রশ্ন\s*\d+/,               // Bengali
    /^[ivxlIVXL]+[.)]\s+/,        // Roman numerals: i. ii. iii.
];

/** Marks patterns: [5], (5), [5 marks], (5 marks), 5 marks */
const MARKS_PATTERNS = [
    /\[(\d+)\s*(?:marks?)?\]$/i,
    /\((\d+)\s*(?:marks?)?\)$/i,
    /(\d+)\s*marks?\.?$/i,
    /\[(\d+)\]$/,
];

/** Section header patterns */
const SECTION_PATTERNS = [
    /^section\s+[a-z]/i,
    /^part\s+[a-z\d]/i,
    /^भाग\s+[अआइ]/,
    /^खण्ड\s+/,
];

function isQuestionStart(line: string): boolean {
    return QUESTION_START_PATTERNS.some((p) => p.test(line.trim()));
}

function isSectionHeader(line: string): boolean {
    return SECTION_PATTERNS.some((p) => p.test(line.trim()));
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
    sections: string[];
} {
    const lines = rawText
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 2);

    const sections: string[] = [];
    const questionBlocks: string[][] = [];
    let currentBlock: string[] = [];
    let hasNumberedQuestions = false;

    // First pass: check if ANY line looks like a numbered question
    hasNumberedQuestions = lines.some(isQuestionStart);

    if (hasNumberedQuestions) {
        // Group lines into numbered question blocks
        for (const line of lines) {
            if (isSectionHeader(line)) {
                sections.push(line);
                if (currentBlock.length > 0) {
                    questionBlocks.push(currentBlock);
                    currentBlock = [];
                }
                continue;
            }

            if (isQuestionStart(line) && currentBlock.length > 0) {
                questionBlocks.push(currentBlock);
                currentBlock = [line];
            } else {
                currentBlock.push(line);
            }
        }
        if (currentBlock.length > 0) questionBlocks.push(currentBlock);
    } else {
        // Fallback: split by blank-line-separated paragraphs
        // (better than splitting every single line)
        const paragraphs = rawText
            .split(/\n\s*\n/)
            .map((p) => p.replace(/\n/g, " ").trim())
            .filter((p) => p.length > 5);

        for (const para of paragraphs) {
            questionBlocks.push([para]);
        }
    }

    // Convert blocks to QuestionItem
    const questions: QuestionItem[] = questionBlocks
        .map((block): QuestionItem | null => {
            const fullText = block.join(" ").trim();
            if (!fullText || fullText.length < 3) return null;

            const { text, marks } = extractMarks(fullText);

            return {
                id: makeId(),
                text,
                type: "question" as const,
                marks,
            };
        })
        .filter((q): q is QuestionItem => q !== null);

    return { questions, sections };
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