# QuestionAI - Comprehensive Feature & Requirements Analysis

## 📝 Overview
This document provides a detailed breakdown of all features within the **QuestionAI Paper Formatter** platform. It maps out current implementations across the **Client (Frontend)** and **Server (Backend)**, and lists all requirements for continuous local development and production deployment.

---

## 🎨 Core Feature Analysis & Implementation Status

### 1. Neural OCR & Batch Processing
*   **Feature Description:** Extract handwritten or printed text from raw materials/scans with industrial accuracy, using **Sarvam AI's OCR engine** (falling back to **Tesseract.js** if needed), and bulk-scanning multiple images to parse structured paper schemas.
*   **Client Implementation:**
    *   **Pages:** `create-paper.tsx` and `batch-ocr.tsx`.
    *   **Features:** Single image scanner interface, raw text output previews, and batch processing for pro users.
*   **Server Implementation:**
    *   **Service:** [Ocr.service.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/services/Ocr.service.ts)
    *   **Service:** [Ai.service.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/services/Ai.service.ts)
    *   **Controller:** [Ocr.controller.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/controller/Ocr.controller.ts) & [BatchOcr.controller.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/controller/BatchOcr.controller.ts)
    *   **What it does:** Resizes/compresses raw images using `sharp`, converts via Sarvam's AI vision API, or preprocesses using grayscale/sharpen filters for Tesseract. Parses the result into a clean JSON structure (Sections, questions, options, max marks).

### 2. AI Question Refiner
*   **Feature Description:** Converts individual questions or full question sections across three difficulty tiers (Easy, Medium, Hard) and three tones (Academic Standard, Conversational, Concise), adjusting pedagogical complexity using Bloom's Taxonomy.
*   **Client Implementation:**
    *   **Pages:** Integrated directly into `create-paper.tsx` as a refinement toolbox.
*   **Server Implementation:**
    *   **Service:** [Ai.service.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/services/Ai.service.ts)
    *   **Controller:** [Ai.controller.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/controller/Ai.controller.ts)
    *   **What it does:** Sends the individual question and user options to the Sarvam AI Chat completions endpoint to instantly rewrite content with targeted rules.

### 3. Subject-wise Folder Organization
*   **Feature Description:** Organize created exam papers into distinct folders based on subject and class. Enables high-level tracking of time saved, as well as bulk ZIP downloads.
*   **Client Implementation:**
    *   **Pages:** `dashboard.tsx` and `papers.tsx`.
*   **Server Implementation:**
    *   **Service & Controller:** [Folders.controller.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/controller/Folders.controller.ts)
    *   **Database Schema:** `folders` and `papers.folderId` in [schema.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/shared/schema.ts).
    *   **What it does:** Provides endpoints to create, update, and delete folders, move multiple papers between folders, and compile an entire folder of PDFs into a downloadable ZIP via `fflate`.

### 4. Premium Template Engine
*   **Feature Description:** One-click visual layout engine following board-compliance rules for CBSE, ICSE, JEE Mains, and State Boards. Supports white-labeling by letting premium users upload a school logo.
*   **Client Implementation:**
    *   **Pages:** `templates.tsx` and integrated preview tools in `create-paper.tsx`.
*   **Server Implementation:**
    *   **Files:** [Paper.service.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/services/Paper.service.ts).
    *   **What it does:** Accepts the template metadata and generates board-compliant spacing, headers, instructions, and double-column grids.

### 5. Professional PDF Generation & Watermarking
*   **Feature Description:** Native creation of high-fidelity, print-ready PDF files with built-in Hindi (Devanagari) font integration and selective Opacity-based watermarking.
*   **Client Implementation:**
    *   **Pages:** `create-paper.tsx` and `papers.tsx` (real-time generation triggering download).
*   **Server Implementation:**
    *   **Service:** [Paper.service.ts](file:///d:/Personal%20projects/Teacher-Tool/Paper-Formatter/server/services/Paper.service.ts)
    *   **What it does:** Leverages `pdfkit` for exact font placement and rendering. Applies watermarks automatically based on the user's tier (e.g., Starter pack users have the "SAMPLE" watermark overlay).

---

## 🔑 Requirements Checklist

To ensure a seamless run, the following elements are required:

### ⚙️ 1. Environment Configuration
Ensure your `server/.env` file contains all necessary configuration keys:
```env
# Database Credentials
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/teacher_tool

# AI Services
SARVAM_API_KEY=sk_xx4lengs_Wu208TSoyxGqXNcgKZh1zIHF

# Authentication & Sessions
JWT_SECRET=your-jwt-secret-here
SESSION_SECRET=your_secure_session_string

# Application URLs
CLIENT_URL=http://localhost:5173
PORT=5000

# Payments Integration
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=your_secret_key
```

### 🔡 2. PDF & Language Support (Fonts)
*   For flawless Hindi/Devanagari rendering, **Noto Sans Devanagari** fonts (Non-condensed variant) must be placed in the `server/fonts/` directory:
    *   `NotoSansDevanagari-Regular.ttf`
    *   `NotoSansDevanagari-Bold.ttf`
*   **System fallback:** The PDF engine also reads Microsoft's **Nirmala.ttf** (and Nirmalab.ttf) if available at `C:\Windows\Fonts`.

### 💳 3. Payment Processing Dependencies
*   Razorpay account keys (`RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`) are required for live and sandbox payment orchestration on the billing & checkout pages.

### 💾 4. Local Storage Structure
The system expects specific directories inside the `server/` directory:
*   `server/generated_papers/` — For storing all produced paper PDFs.
*   `server/fonts/` — For font files.

---

## 🚀 Recommended Next Steps
1. **Fonts Placement:** Ensure you have fetched the Non-Condensed Noto Sans Devanagari font and placed it in the server fonts folder.
2. **Setup Verification:** Run the tests/application in development mode via `npm run dev` to verify complete OCR extraction and PDF rendering end-to-end.
