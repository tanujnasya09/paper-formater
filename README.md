# QuestionAI - The Intelligent Paper Formatter 📝

**Engineered for speed. Designed for precision.** 

QuestionAI is a high-performance SaaS platform built for educators to bridge the gap between handwritten teaching material and professionally formatted exam papers. Leverage state-of-the-art Neural OCR and board-compliant templates to reclaim your teaching hours.

---

## 🚀 Key Features

- **Neural OCR (Sarvam AI)**: Extract handwritten or printed text with 99% accuracy. 
- **Board-Compliant Templates**: One-click layouts for CBSE, ICSE, JEE, and State Boards.
- **Credit-Based Economy**: Pay-as-you-go model for AI scanning and premium PDF generation.
- **White-Labeling**: Premium users can upload custom school logos and remove all watermarks.
- **Multilingual Support**: High-fidelity rendering for both Hindi (Devanagari) and English.
- **Responsive Dashboard**: Manage papers, track analytics, and handle billing in a sleek, modern UI.

## 📖 Documentation
For a deep dive into the architecture, features, and workflow, see the [Full Documentation](./DOCUMENTATION.md).

## 🛠️ Updated Tech Stack

### Frontend
- **React 18 (Vite)** + **TypeScript**
- **Tailwind CSS** & **Shadcn UI**
- **Framer Motion** for cinematic animations
- **TanStack Query** (React Query) for state management

### Backend
- **Node.js & Express**
- **PostgreSQL** with **Drizzle ORM**
- **Passport.js** for secure local authentication
- **Sarvam AI API** for OCR processing
- **PDFKit** for advanced document synthesis

---

## 🚥 Getting Started

### Installation

1.  **Clone & Install**:
    ```bash
    git clone <repository-url>
    cd Teacher-Tool/Paper-Formatter
    
    # Install dependencies
    cd client && npm install
    cd ../server && npm install
    ```

2.  **Environment Sync**:
    Create a `.env` file in the `server` directory:
    ```env
    DATABASE_URL=postgresql://user:password@localhost:5432/question_ai
    SESSION_SECRET=your_secure_string
    SARVAM_API_KEY=your_sarvam_key
    ```

3.  **Launch**:
    ```bash
    # Run the full stack
    npm run dev
    ```

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Community & Support
Built with ❤️ for the global teaching community. For institutional support or custom branding requests, please visit the [Billing Page](http://localhost:5173/billing).
