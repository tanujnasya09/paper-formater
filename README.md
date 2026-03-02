# QuestionAI - Paper Formatter 📝

QuestionAI is a powerful tool designed for teachers to quickly format and generate professional question papers. It leverages OCR (Optical Character Recognition) to extract text from images and generates high-quality PDF papers with customizable layouts.

## 🚀 Features

- **OCR Text Extraction**: Effortlessly extract questions from photos of handwritten or printed text using Tesseract.js.
- **Professional PDF Generation**: Generate structured question papers with school headers, exam details, and custom sections.
- **Credit-Based System**: Integrated credit system for premium features.
- **Paper Management**: Save and access all your generated papers in one place.
- **User Authentication**: Secure login and registration system with JWT and httpOnly cookies.
- **Responsive Design**: Modern and sleek UI built with Framer Motion and Tailwind CSS.

## 📱 Pages and Functionality

- **Landing Page**: Information about QuestionAI and how it benefits teachers.
- **Authentication**: Secure login/signup using modern auth practices (JWT, httpOnly cookies).
- **Dashboard**: A personalized view of all your previously generated papers, with options to download or delete.
- **Create Paper**: The core interactive builder where you can:
  - Upload textbook images for OCR.
  - Automatically convert extracted text to question format.
  - Arrange questions into custom sections.
- **Pricing**: Transparent view of credits and upgrade options for premium, watermark-free PDFs.

## ⚙️ How it Works

### OCR Text Extraction
1.  **Upload**: Select an image with clear printed or written text.
2.  **Process**: The `Tesseract.js` worker runs in the server and extracts the raw textual data.
3.  **Format**: The extracted text is then editable by the user for refining before generating the PDF.

### PDF Generation
1.  **Sections**: Organize questions into different parts (e.g., Section A, Section B).
2.  **Marks**: Optionally assign marks to each question.
3.  **Metadata**: The tool automatically adds professional headers, dividers, and styling.
4.  **Credits**: If the user has 0 credits, a subtle watermark is added to the PDF.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React with Vite
- **Styling**: Tailwind CSS, Shadcn UI
- **Animations**: Framer Motion
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT, bcrypt, and httpOnly cookies
- **Libraries**:
  - `Tesseract.js` for OCR
  - `PDFKit` for PDF generation
  - `Multer` for file uploads
  - `Zod` for schema validation

## 📡 API Endpoints (Core)

- `POST /api/auth/register`: Create a new account.
- `POST /api/auth/login`: Sign in and receive a secure cookie.
- `POST /api/ocr/process`: Upload an image to extract text (Authenticated).
- `POST /api/papers/generate`: Create a PDF from structured question data (Authenticated).
- `GET /api/papers/list`: Fetch all papers for the logged-in user (Authenticated).

## 🏗️ Project Structure

```text
Paper-Formatter/
├── client/           # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── hooks/       # Custom React hooks (auth, etc.)
│   │   ├── pages/       # Page components
│   │   └── lib/         # Utility functions
├── server/           # Backend Express application
│   ├── shared/       # Shared types and database schema
│   ├── migrations/   # Drizzle database migrations
│   ├── generated_papers/ # Local storage for generated PDFs
│   ├── db.ts         # Database connection
│   ├── auth.ts       # Authentication logic
│   ├── routes.ts     # API routes
│   └── storage.ts    # Data access layer
└── script/           # Build and deployment scripts
```

## 🚥 Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL Database

### Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd Teacher-Tool/Paper-Formatter
    ```

2.  **Install dependencies**:
    ```bash
    # Install client dependencies
    cd client && npm install

    # Install server dependencies
    cd ../server && npm install
    ```

3.  **Environment Variables**:
    Create a `.env` file in the `server` directory:
    ```env
    DATABASE_URL=postgresql://user:password@localhost:5432/question_ai
    SECRET_KEY=your_secure_random_string
    PORT=5000
    ```

4.  **Database Setup**:
    Run the migrations to set up your database schema:
    ```bash
    cd server
    npx drizzle-kit push
    ```

5.  **Run the Application**:
    ```bash
    # Start the server (from the server directory)
    npm run dev

    # Start the client (from the client directory)
    npm run dev
    ```

## 📄 License

This project is licensed under the MIT License.

## 🤝 Acknowledgments

- [Tesseract.js](https://tesseract.projectnaptha.com/) for the amazing OCR engine.
- [PDFKit](https://pdfkit.org/) for the flexible PDF generation.
- [Shadcn UI](https://ui.shadcn.com/) for the beautiful UI components.

## 🔮 Future Roadmap
- [ ] Integration with AI (LLMs) to automatically generate questions based on textbook text.
- [ ] Support for multiple languages in OCR.
- [ ] Drag-and-drop question reordering.
- [ ] Export to Word/Google Docs format.
