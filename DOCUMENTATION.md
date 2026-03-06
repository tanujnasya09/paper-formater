# QuestionAI Documentation

## 📝 Overview
QuestionAI is a state-of-the-art SaaS platform designed exclusively for educators. It enables teachers to transform raw educational content—handwritten notes, printed textbook pages, or digital text—into professionally formatted, board-compliant question papers in seconds.

## ✨ Core Features

### 1. Neural OCR & Batch Processing
*   **High Precision Scanning:** Integrated with Sarvam AI's industrial-grade OCR engine.
*   **Batch Material Processing (Pro):** Process entire class materials or textbooks in one click. Perfect for converting full chapters into question banks.
*   **Math & Science Support:** Optimized for complex mathematical notations and scientific diagrams.
*   **Multilingual Support:** Seamlessly recognizes Hindi and English (en-IN) text.

### 2. AI Question Refiner (Pro)
*   **Difficulty Adjustment:** One-click conversion of questions between Easy (Recall), Medium (Conceptual), and Hard (HOTS/Analytical).
*   **Tone Transformation:** Switch between Academic Standard, Conversational/Real-world, and Concise styles to suit different exam types.
*   **Pedagogical Alignment:** AI ensures questions follow Bloom's Taxonomy and board standards.

### 3. Subject-wise Folder Organization
*   **Structured Management:** Organize papers into Subject and Class-based folders.
*   **Bulk ZIP Downloads:** Download an entire folder's worth of papers as a single ZIP workspace.
*   **Impact Analytics:** Track "Hours Saved" per folder/subject directly on your dashboard.

### 4. Premium Template Engine
*   **Board Compliance:** Pre-built templates for CBSE, ICSE, JEE Mains, and State Boards.
*   **Pixel-Perfect Previews:** Real-time dual-column previews with metadata summaries.
*   **Custom Branding:** Premium users can upload school logos for fully white-labeled papers.

### 5. Professional PDF Generation
*   **High-Fidelity Output:** Built with PDFKit for sharp, print-ready documents.
*   **Hindi Font Integration:** Native support for Devanagari (Noto Sans) fonts.
*   **Watermarking:** Automatic, non-obtrusive watermarking for Starter Pack users.

---

## 🔄 The QuestionAI Workflow

### Step 1: Organization & Prep
Create folders for your classes (e.g., "Class 10 - Biology"). This ensures all generated material stays organized and tracks your productivity impact.

### Step 2: Input Method
*   **Batch OCR Scanning:** Upload multiple images of class material for bulk extraction.
*   **Single Image Scanner:** Quick scan for a single page.
*   **Manual Builder:** Structured editor for typing questions.

### Step 3: AI Refinement (Optional)
Use the **AI Refiner** to adjust the tone or difficulty of individual questions after they've been scanned or typed.

### Step 4: Final Synthesis & Export
Review your paper in the live editor, apply a board-specific template (CBSE/ICSE), and export as a professional PDF.

---

## 🗺️ Visual Workflow
```mermaid
graph TD
    A[Public Landing / Pricing] --> B{Logged In?}
    B -- No --> C[Auth Page]
    B -- Yes --> D[Dashboard]
    D --> E[Folder Management]
    E --> F[Create/Select Folder]
    F --> G[Process Material]
    G -- Batch OCR --> H[Bulk Processing]
    G -- Manual --> I[Structured Editor]
    H --> J[AI Refinement Engine]
    I --> J
    J --> K[Template Application]
    K --> L[PDFKit Project Synthesis]
    L --> M[Download ZIP/PDF]
```

---

## 🛠️ Tech Stack

### Frontend
*   **React (Vite):** Core framework for a lightning-fast SPA.
*   **Shadcn UI & Tailwind:** For a premium, accessible design system.
*   **Framer Motion:** Smooth micro-animations and page transitions.
*   **TanStack Query:** Robust server-state management.

### Backend
*   **Node.js (Express):** High-performance API runtime.
*   **Drizzle ORM:** Type-safe SQL communication.
*   **PostgreSQL:** Relational database for papers, users, and transactions.

### Services
*   **Sarvam AI:** Neural OCR & LLM Chat APIs for extraction and refinement.
*   **PDFKit:** Low-level PDF generation for maximum layout control.
*   **Razorpay:** Secure payment orchestration.

---

## 📊 Plan Models

| Feature | Starter Pack | Exam Pack | School Pack |
| :--- | :--- | :--- | :--- |
| **Papers/Credits** | 3 Papers | 20 Papers | 100 Papers |
| **Watermark** | Included | **None** | **None** |
| **AI Refinement** | Locked | **Unlocked** | **Unlocked** |
| **Batch OCR** | Locked | **Unlocked** | **Unlocked** |
| **Organization** | Basic | **Folders + ZIP** | **Full Analytics** |
| **Custom Logo** | No | **Yes** | **Yes** |

---

## 🔒 Security & Privacy
*   **Data Encryption:** All uploaded images are processed in memory and never stored long-term unless requested.
*   **Secure Auth:** Password hashing with bcrypt and session isolation.
*   **Payment Safety:** PCI-DSS compliant payment processing via Razorpay.
