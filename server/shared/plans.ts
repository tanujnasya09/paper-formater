export interface Plan {
    id: string;
    name: string;
    price: number;
    credits: number;
    description: string;
    features: string[];
    isPremium: boolean;
    monthly?: boolean;
}

export const CREDIT_PLANS: Plan[] = [
    {
        id: "free",
        name: "Free Trial",
        price: 0,
        credits: 3,
        description: "Experience the magic of AI formatting",
        isPremium: false,
        features: [
            "3 Paper Generations",
            "Watermark on PDF",
            "Sarvam AI OCR (High Accuracy)",
            "Standard Templates",
            "Max 20 Questions/Paper"
        ]
    },
    {
        id: "starter",
        name: "Starter Pack",
        price: 99,
        credits: 3,
        description: "Perfect for a single unit test",
        isPremium: true,
        features: [
            "3 Professional Papers",
            "No Watermark",
            "Unlimited Sections",
            "Sarvam AI OCR (High Accuracy)",
            "AI Question Refiner",
            "Custom School Logo"
        ]
    },
    {
        id: "pro",
        name: "Exam Pack",
        price: 299,
        credits: 20,
        description: "Best for mid-term & final exams",
        isPremium: true,
        features: [
            "20 Professional Papers",
            "No Watermark",
            "Unlimited Sections",
            "AI Question Refiner",
            "Batch OCR Scan",
            "Custom Logo & Branding"
        ]
    },
    {
        id: "school",
        name: "School Pack",
        price: 999,
        credits: 100,
        description: "For institutions & coaching centers",
        isPremium: true,
        features: [
            "100 Professional Papers",
            "No Watermark",
            "Unlimited Sections",
            "Bulk OCR Support",
            "AI Question Refiner",
            "Dedicated Support Manager"
        ]
    }
];

export const SUBSCRIPTION_PLANS: Plan[] = [
    {
        id: "basic_sub",
        name: "Basic Monthly",
        price: 199,
        credits: 20,
        description: "Consistency for your classes",
        isPremium: true,
        monthly: true,
        features: [
            "20 Papers per month",
            "No Watermark",
            "AI Question Refiner",
            "All Templates"
        ]
    },
    {
        id: "pro_sub",
        name: "Pro Monthly",
        price: 499,
        credits: 9999, // Represented as unlimited in UI
        description: "Unlimited power for creators",
        isPremium: true,
        monthly: true,
        features: [
            "Unlimited Papers",
            "No Watermark",
            "Batch OCR Enabled",
            "Premium Patterns"
        ]
    },
    {
        id: "institute_sub",
        name: "Institute",
        price: 1499,
        credits: 9999,
        description: "Multi-user school license",
        isPremium: true,
        monthly: true,
        features: [
            "Unlimited Everything",
            "3 User Accounts",
            "Brand White-labeling",
            "Advanced Analytics"
        ]
    }
];

export const RESTRICTIONS = {
    free: {
        maxSections: 1,
        maxQuestions: 20,
        allowOcr: true, // Core OCR quality for everyone
        allowBatchOcr: false,
        allowAiRefinement: false,
        allowWatermarkRemoval: false,
        allowWordDownload: false,
        allowCustomLogo: false,
        allowEditingAfterGeneration: false
    },
    paid: {
        maxSections: 99,
        maxQuestions: 500,
        allowOcr: true,
        allowBatchOcr: true,
        allowAiRefinement: true,
        allowWatermarkRemoval: true,
        allowWordDownload: true,
        allowCustomLogo: true,
        allowEditingAfterGeneration: true
    }
};
