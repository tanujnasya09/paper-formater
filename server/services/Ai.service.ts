import { z } from "zod";

export interface RefineOptions {
    difficulty: "easy" | "medium" | "hard";
    tone: "academic" | "conversational" | "concise";
}

const SARVAM_CHAT_URL = "https://api.sarvam.ai/chat/completions";

export class AiService {
    private readonly apiKey: string | null;

    constructor() {
        this.apiKey = process.env.SARVAM_API_KEY ?? null;
        if (!this.apiKey) console.info("[AiService] No SARVAM_API_KEY — AI refinement disabled.");
    }

    async refineQuestion(text: string, options: RefineOptions): Promise<string> {
        if (!this.apiKey) {
            console.warn("[AiService] API key missing, returning original text.");
            return text;
        }

        const prompt = `
            Refine the following question for a school exam.
            
            Target Difficulty: ${options.difficulty}
            Target Tone: ${options.tone}
            
            Strict Rules:
            1. Keep the core subject matter the same.
            2. For 'hard' difficulty, use higher-order thinking skills (HOTS) like analysis or evaluation.
            3. For 'easy' difficulty, keep the language simple and direct.
            4. Output ONLY the refined question text. No preamble or explanations.
            
            Question:
            "${text}"
        `;

        const res = await fetch(SARVAM_CHAT_URL, {
            method: "POST",
            headers: {
                "api-subscription-key": this.apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "sarvam-1",
                messages: [
                    { role: "system", content: "You are an expert curriculum designer and exam paper creator." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.7,
            }),
        });

        if (!res.ok) {
            const error = await res.text();
            console.error("[AiService] Sarvam Chat Error:", error);
            return text; // Return original on error for safety
        }

        const data = await res.json();
        const refinedText = data.choices?.[0]?.message?.content?.trim();

        return refinedText ? refinedText.replace(/^["']|["']$/g, '') : text;
    }

    async structureOcrText(rawText: string): Promise<any> {
        if (!this.apiKey) {
            console.warn("[AiService] No API key for structuring. Returning basic structure.");
            return {
                schoolName: "Modern School",
                sections: [{ title: "Section A", questions: [{ text: rawText, type: "question" }] }]
            };
        }

        const prompt = `
            You are an expert Indian School Exam Paper Formatter. 
            Analyze the following raw OCR text and convert it into a structured JSON for a school exam paper.

            TEXT TO ANALYZE:
            """
            ${rawText}
            """

            STRUCTURING RULES:
            1. Identify: School Name, Exam Name (e.g. Annual Examination 2024-25), Class, Subject, Max Marks.
            2. Split questions into Sections (Section A: Multiple Choice, Section B: Short Answer, etc.).
            3. For MCQs, ensure options are parsed correctly.
            4. Each question object MUST have: 'text', 'marks' (number), and 'type' (MUST be exactly one of: 'question', 'mcq', 'vsa', 'sa', 'la', 'case_study', 'sub_question', 'section_header').
            5. If a line is just a section heading like "Section A", use type "section_header".
            6. Output ONLY a valid JSON object matching this structure:
               {
                 "schoolName": string,
                 "examName": string,
                 "class": string,
                 "subject": string,
                 "maxMarks": number,
                 "sections": [
                   {
                     "title": string,
                     "questions": [{ "text": string, "marks": number, "type": string }]
                   }
                 ]
               }

            If data is missing, use sensible defaults (e.g. "Modern School").
        `;

        try {
            const res = await fetch(SARVAM_CHAT_URL, {
                method: "POST",
                headers: {
                    "api-subscription-key": this.apiKey,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "sarvam-1",
                    messages: [
                        { role: "system", content: "You are a specialized parser that converts raw text into structured JSON exam papers." },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.1, // Low temperature for consistent JSON
                }),
            });

            if (!res.ok) throw new Error("Sarvam API failed during structuring");

            const data = await res.json();
            const content = data.choices?.[0]?.message?.content?.trim();

            // Extract JSON if AI wrapped it in markdown
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            const jsonText = jsonMatch ? jsonMatch[0] : content;

            const parsed = JSON.parse(jsonText);
            if (parsed && parsed.sections) {
                parsed.sections.forEach((sec: any) => {
                    if (sec.questions) {
                        sec.questions.forEach((q: any) => {
                            if (q.type === "short" || q.type === "vsa") q.type = "sa";
                            if (q.type === "long") q.type = "la";
                            if (!["question", "mcq", "vsa", "sa", "la", "case_study", "sub_question", "section_header"].includes(q.type)) {
                                q.type = "question";
                            }
                        });
                    }
                });
            }
            return parsed;
        } catch (error) {
            console.error("[AiService] Structuring failed:", error);
            return {
                schoolName: "Modern School",
                sections: [{ title: "Imported Questions", questions: [{ text: rawText, type: "question" }] }]
            };
        }
    }
}
