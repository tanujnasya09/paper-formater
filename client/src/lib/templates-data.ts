export interface TemplateSection {
    id: string;
    title: string;
    marks: number;
    type: string;
    count?: number;
}

export interface Template {
    id: string;
    name: string;
    title?: string;
    description: string;
    icon?: string;
    board: string;
    marks: string | number;
    image: string;
    popular?: boolean;
    premium?: boolean;
    color?: string;
    defaults?: {
        subject: string;
        className: string;
        marks: number;
    };
    sections: TemplateSection[];
}

export const TEMPLATES: Template[] = [
    {
        id: "cbse-10-standard",
        name: "CBSE Class 10 (2024-25)",
        title: "CBSE Class 10 (2024-25)",
        description: "80 marks theory. 50% Competency (MCQ/Case), 20% MCQ, 30% Fixed (SA/LA). Aligned with latest NEP guidelines.",
        board: "CBSE",
        marks: 80,
        image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2070&auto=format&fit=crop",
        popular: true,
        premium: false,
        color: "from-blue-500 to-indigo-600",
        defaults: { subject: "Science", className: "10th", marks: 80 },
        sections: [
            { id: "A", title: "Section A: Multiple Choice Questions", marks: 20, count: 20, type: "mcq" },
            { id: "B", title: "Section B: Very Short Answer", marks: 10, count: 5, type: "vsa" },
            { id: "C", title: "Section C: Short Answer", marks: 18, count: 6, type: "sa" },
            { id: "D", title: "Section D: Long Answer", marks: 20, count: 4, type: "la" },
            { id: "E", title: "Section E: Case Based / Competency", marks: 12, count: 3, type: "case_study" }
        ]
    },
    {
        id: "cbse-12-standard",
        name: "CBSE Class 12 (2024-25)",
        title: "CBSE Class 12 (2024-25)",
        description: "70/80 marks. Increased 50% Competency focus. Specifically designed for Science/Commerce/Arts streams.",
        board: "CBSE",
        marks: "70/80",
        image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022&auto=format&fit=crop",
        popular: true,
        premium: false,
        color: "from-blue-500 to-indigo-600",
        defaults: { subject: "Physics", className: "12th", marks: 70 },
        sections: [
            { id: "A", title: "Section A: MCQs & Assertion-Reason", marks: 16, count: 16, type: "mcq" },
            { id: "B", title: "Section B: Short Answer - I", marks: 10, count: 5, type: "sa" },
            { id: "C", title: "Section C: Short Answer - II", marks: 21, count: 7, type: "sa" },
            { id: "D", title: "Section D: Case Study / Source Based", marks: 8, count: 2, type: "case_study" },
            { id: "E", title: "Section E: Long Answer Questions", marks: 15, count: 3, type: "la" }
        ]
    },
    {
        id: "icse-10-standard",
        name: "ICSE Class 10 Board",
        title: "ICSE Class 10 Board",
        description: "80 marks external. Compulsory Section A (40 marks) + Optional Section B (Choice of 4/6).",
        board: "ICSE",
        marks: 80,
        image: "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?q=80&w=2127&auto=format&fit=crop",
        popular: true,
        premium: false,
        color: "from-emerald-500 to-teal-600",
        defaults: { subject: "Mathematics", className: "10th", marks: 80 },
        sections: [
            { id: "I", title: "Section I: Compulsory Objective", marks: 40, count: 4, type: "fixed" },
            { id: "II", title: "Section II: Optional Subjective", marks: 40, count: 4, type: "choice" }
        ]
    },
    {
        id: "igcse-standard",
        name: "IGCSE Core/Extended",
        title: "IGCSE Core/Extended",
        description: "Cambridge Assessment International Education (CAIE) standard format for IGCSE papers.",
        board: "IGCSE",
        marks: 100,
        image: "https://images.unsplash.com/photo-1523050335392-9bef867a4975?q=80&w=2070&auto=format&fit=crop",
        popular: false,
        premium: true,
        color: "from-purple-500 to-indigo-500",
        defaults: { subject: "Economics", className: "Grade 10", marks: 100 },
        sections: [
            { id: "P1", title: "Paper 1: Multiple Choice", marks: 40, count: 40, type: "mcq" },
            { id: "P2", title: "Paper 2: Structured Questions", marks: 60, count: 6, type: "structured" }
        ]
    },
    {
        id: "unit-test-standard",
        name: "Unit Test / Formative",
        title: "Unit Test / Formative",
        description: "Quick 25-mark assessment format for regular classroom evaluations and weekly tests.",
        board: "Internal",
        marks: 25,
        image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=2073&auto=format&fit=crop",
        popular: false,
        premium: false,
        color: "from-purple-500 to-pink-500",
        defaults: { subject: "History", className: "8th", marks: 25 },
        sections: [
            { id: "PA", title: "Part I: Objective Type (MCQ/VSA)", marks: 10, count: 10, type: "fixed" },
            { id: "PB", title: "Part II: Descriptive / SA Questions", marks: 15, count: 5, type: "fixed" }
        ]
    },
    {
        id: "jee-mains-mock",
        name: "JEE Mains (Mock Pattern)",
        title: "JEE Mains (Mock Pattern)",
        description: "National Testing Agency (NTA) standard. 90 Questions (30 each PCM). 20 MCQ + 10 Numerical.",
        board: "Competitive",
        marks: 300,
        image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop",
        popular: false,
        premium: true,
        color: "from-orange-500 to-red-600",
        defaults: { subject: "Physics", className: "JEE/XII", marks: 300 },
        sections: [
            { id: "P", title: "Physics: MCQ (20) + Numerical (10)", marks: 100, count: 30, type: "jee_mains" },
            { id: "C", title: "Chemistry: MCQ (20) + Numerical (10)", marks: 100, count: 30, type: "jee_mains" },
            { id: "M", title: "Mathematics: MCQ (20) + Numerical (10)", marks: 100, count: 30, type: "jee_mains" }
        ]
    }
];
