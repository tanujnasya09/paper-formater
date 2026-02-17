# Question Paper Generator for Teachers (India)

## Overview
A mobile-first web application designed for school teachers in India to quickly convert photos of handwritten or printed questions into professionally formatted question paper PDFs. This tool eliminates the need for expensive and slow cyber cafe visits.

## Core Features (MVP)
- [x] **Replit Auth Integration**: Secure login system.
- [x] **Admin Test Login**: Bypasses full OIDC for rapid testing.
- [x] **OCR Processing**: English text extraction from images using Tesseract.js.
- [x] **Structured Data Model**: Database schema for users, credits, and papers.
- [x] **Professional PDF Generation**: Automatic formatting with school name, class, subject, and instructions.
- [x] **Mobile-First UI**: Simple, high-contrast interface optimized for mobile browsers.
- [x] **Credit Management**: Logic for tracking paper generation limits.

## Project Architecture

### Frontend
- **Framework**: React with Vite
- **Routing**: `wouter`
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React

### Backend
- **Server**: Node.js + Express
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OIDC)
- **OCR**: Tesseract.js
- **PDF Generation**: PDFKit

## API Endpoints
- `GET /api/auth/user`: Get current user info.
- `POST /api/ocr/process`: Upload image and get extracted text.
- `POST /api/papers/generate`: Create a formatted PDF from structured question data.
- `GET /api/papers`: List all previously generated papers.
- `GET /api/papers/:id`: Get specific paper details.

## Deployment
The application is designed to be deployed directly on Replit using the "Start application" workflow.

---
*Last Updated: February 17, 2026*
