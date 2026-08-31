<div align="center">

# ✨ ResumeTailor AI

### *AI-Powered Applicant Tracking System (ATS) Resume Optimization Engine*

[![Next.js](https://img.shields.io/badge/Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript%205-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS%204-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**Instantly analyze, restructure, and tailor candidate resumes against specific job descriptions using advanced Gemini LLMs with automated model fallbacks and vector-grade PDF generation.**

[Explore Live Demo](https://github.com/beginnercodee/ai-resumetailor) • [Report Issue](https://github.com/beginnercodee/ai-resumetailor/issues) • [Request Feature](https://github.com/beginnercodee/ai-resumetailor/issues)

---

</div>

## 📑 Table of Contents

- [📌 Critical Notes & Context](#-critical-notes--context)
- [🎯 Project Overview](#-project-overview)
- [🚀 Key Features & Deep Technical Breakdown](#-key-features--deep-technical-breakdown)
  - [🤖 Multi-Tier Gemini AI Engine & Prompt Architecture](#-multi-tier-gemini-ai-engine--prompt-architecture)
  - [📄 Client-Side PDF Parsing & Document Ingestion](#-client-side-pdf-parsing--document-ingestion)
  - [🎨 Dual-Engine High-Fidelity PDF Generation](#-dual-engine-high-fidelity-pdf-generation)
  - [🛡️ Anti-Truncation Client Storage Pipeline](#️-anti-truncation-client-storage-pipeline)
  - [⚡ Sensory Micro-Interactions & UI/UX Polish](#-sensory-micro-interactions--uiux-polish)
- [🏗️ Architecture & Data Flow](#️-architecture--data-flow)
- [🛠️ Tech Stack Matrix](#️-tech-stack-matrix)
- [📂 Project Structure](#-project-structure)
- [💻 Getting Started & Installation](#-getting-started--installation)
  - [Prerequisites](#prerequisites)
  - [Installation Steps](#installation-steps)
  - [Environment Variables](#environment-variables)
- [📜 Available Scripts](#-available-scripts)
- [🌐 Deployment & Production Setup](#-deployment--production-setup)
- [👨‍💻 Author & Attribution](#-author--attribution)
- [📄 License](#-license)

---

## 📌 Critical Notes & Context

> [!IMPORTANT]
> **API Key Requirements**: This application requires a valid Google Gemini API Key (`GOOGLE_API_KEY`). The engine executes requests against `gemini-2.5-flash` with automatic fallback cascade to `gemini-1.5-flash` and `gemini-2.0-flash` to safeguard against rate limits (`HTTP 429`) and model quotas on the free tier.

> [!NOTE]
> **Privacy-First Architecture**: Resume text and job descriptions are stored exclusively in client-side `sessionStorage`. No candidate resumes, personal identifiers, or job postings are persisted to a central database or external storage bucket.

---

## 🎯 Project Overview

Modern Applicant Tracking Systems (ATS) automatically filter out up to 75% of qualified applicants due to semantic mismatches, missing keyword density, and unstructured formatting. **ResumeTailor AI** bridges this gap by acting as an automated Executive Resume Consultant.

### Core Problems Solved:
1. **Semantic ATS Keyword Matching**: Analyzes target job responsibilities and naturally weaves industry keywords, technical terminology, and action verbs into candidate bullet points without fabricating qualifications.
2. **Context-Aware Impact Quantification**: Reframes passive duty descriptions into high-impact, results-driven metrics (e.g., Google XYZ formula: *"Accomplished [X] as measured by [Y], by doing [Z]"*).
3. **Format Normalization**: Eliminates graphical elements, tables, and unconventional columns that confuse ATS parsers, outputting clean, standardized Markdown and ATS-compliant PDFs.
4. **Instant Turnaround**: Reduces the manual tailoring process from 45+ minutes per application to under 10 seconds.

---

## 🚀 Key Features & Deep Technical Breakdown

### 🤖 Multi-Tier Gemini AI Engine & Prompt Architecture
- **Model Fallback Cascade**: Built with `@google/generative-ai`, the backend API (`/api/tailor`) implements a fault-tolerant failover strategy across Gemini models:
  ```
  gemini-2.5-flash  ──(on failure / quota limit)──>  gemini-1.5-flash  ──(fallback)──>  gemini-2.0-flash
  ```
- **Strict Factual Invariance**: The system prompt enforces 100% factual accuracy, locking candidate names, employment dates, company names, and degrees while optimizing phrasing and relevance.
- **Safety Character Bounds**: Pre-truncation safety limits (`MAX_JOB_CHARS = 4000`, `MAX_RESUME_CHARS = 6000`) protect token context budgets and prevent payload denial-of-service.
- **Rate-Limit Resilience**: Specific catch handlers capture HTTP 429 responses and return formatted retry guidance.

### 📄 Client-Side PDF Parsing & Document Ingestion
- **In-Browser PDF.js Worker**: Parses raw `.pdf` files client-side using dynamically imported PDF.js workers (`pdfjs-dist`), extracting multi-page text streams without uploading unvetted binaries to the server.
- **Drag-and-Drop Dropzone**: Interactive dropzone with live visual feedback, drag state indicators, and file validation.
- **Live Monospace Text Editor**: Integrated character/word counter with real-time editing capability.

### 🎨 Dual-Engine High-Fidelity PDF Generation
- **Primary Server-Side jsPDF Engine** (`/api/generate-pdf`):
  - Formatted A4 layout (210mm x 297mm) with 16mm margins.
  - Automatic page break computation (`checkPageBreak`) based on line height and element spacing.
  - Semantic typography hierarchy: 18pt Dark Navy (`#1E3A8A`) headers, 12pt Royal Blue (`#1E40AF`) section titles with slate dividing rules, 10.5pt subheadings, and 9.5pt formatted bullet points.
  - Dynamic page numbering footer on every generated page (`Page X of Y • AI Resume Tailor`).
- **Secondary Client-Side HTML-to-PDF Fallback**: Employs `html2pdf.js` with `html2canvas` rendering if network conditions interrupt backend stream responses.

### 🛡️ Anti-Truncation Client Storage Pipeline
- **SessionStorage Abstraction** (`src/lib/storage.ts`): Resolves the HTTP 414 (*URI Too Long*) issue caused by passing large resume payloads via URL search parameters.
- **Bi-Directional Hydration**: Automatically syncs state between URL query params (for shareable links) and `sessionStorage` (for heavy payloads).

### ⚡ Sensory Micro-Interactions & UI/UX Polish
- **Celebration Confetti**: Triggers `canvas-confetti` particle explosions on successful tailoring completions.
- **Auditory Feedback**: Plays an audio chime (`use-sound`) upon result delivery with automatic catch handlers for browser autoplay policies.
- **Fluid Layout Animations**: Powered by `framer-motion` for step transitions, skeleton loading bars, and interactive hover states.
- **1-Click Demo Presets**: Includes pre-configured profiles for **Senior Full-Stack Engineer** and **Product Designer (UI/UX)** for instant reviewer evaluation.

---

## 🏗️ Architecture & Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Candidate / User
    participant UI as 💻 Next.js Client (App Router)
    participant Storage as 🗄️ Browser SessionStorage
    participant Worker as 📄 PDF.js Web Worker
    participant TailorAPI as ⚡ /api/tailor (Node.js)
    participant Gemini as 🧠 Google Gemini AI Cascade
    participant PdfAPI as 🖨️ /api/generate-pdf (jsPDF)

    %% Step 1: Input Ingestion
    User->>UI: Upload PDF or Paste Resume Text
    alt PDF File Uploaded
        UI->>Worker: Parse PDF Binary via PDF.js
        Worker-->>UI: Extracted Text Content
    end
    UI->>Storage: saveResumeToStorage(resumeText)
    
    %% Step 2: Job Description
    User->>UI: Input Target Job Description
    UI->>Storage: saveJobToStorage(jobDesc)
    UI->>UI: Navigate to /result

    %% Step 3: AI Processing
    UI->>TailorAPI: POST { job, resume } (JSON)
    Note over TailorAPI: Validate inputs & sanitize token size
    TailorAPI->>Gemini: Request ATS Optimization (gemini-2.5-flash)
    alt Model 1 Fails (429 / Quota)
        TailorAPI->>Gemini: Fallback to gemini-1.5-flash / gemini-2.0-flash
    end
    Gemini-->>TailorAPI: Formatted Markdown Resume
    TailorAPI-->>UI: 200 OK { result: markdownText }

    %% Step 4: Sensory & Export
    UI->>UI: Trigger Confetti + Audio Chime + Render ReactMarkdown
    opt User clicks "Download PDF"
        UI->>PdfAPI: POST { text: markdownText, title }
        PdfAPI-->>UI: Binary PDF Stream (A4 Paginated)
        UI->>User: Save Tailored_Resume.pdf
    end
```

---

## 🛠️ Tech Stack Matrix

| Layer | Technology | Version | Purpose / Role |
| :--- | :--- | :--- | :--- |
| **Framework** | [Next.js](https://nextjs.org/) | `^16.3.3` | App Router, Server/Client Components, Turbopack, and Node.js Route Handlers |
| **UI Library** | [React](https://react.dev/) | `19.1.0` | Declarative component model and hooks |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `^5.0.0` | End-to-end type safety, interfaces, and compile-time verification |
| **AI / LLM** | [@google/generative-ai](https://ai.google.dev/) | `^0.24.1` | Gemini API client with model fallback orchestration |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | `^4.0.0` | Utility-first responsive design and OKLCH color token system |
| **Animations** | [Framer Motion](https://www.framer.com/motion/) | `^12.23.12` | Fluid page transitions, enter/exit animations, and interactive elements |
| **PDF Extraction** | [PDF.js](https://mozilla.github.io/pdf.js/) | `^5.4.54` | Client-side text parsing from uploaded resume PDF documents |
| **PDF Generation** | [jsPDF](https://github.com/parallax/jsPDF) | `^4.2.1` | Server-side vector PDF generation with custom layout & pagination |
| **PDF Fallback** | [html2pdf.js](https://ekoopmans.github.io/html2pdf.js/) | `^0.10.3` | Client-side DOM canvas snapshot rendering fallback |
| **Markdown** | [React Markdown](https://github.com/remarkjs/react-markdown) | `^10.1.0` | Semantic HTML rendering for ATS-structured Markdown output |
| **Icons** | [Lucide React](https://lucide.react.dev/) | `^0.536.0` | Crisp SVG iconography across the interface |
| **Sensory UX** | [Canvas Confetti](https://www.npmjs.com/package/canvas-confetti) & [Use-Sound](https://www.npmjs.com/package/use-sound) | `^1.9.3` / `^5.0.0` | Particle celebrations and auditory cue dispatchers |
| **Primitives** | [@radix-ui/react-slot](https://www.radix-ui.com/) | `^1.2.3` | Composable slot primitives for UI components |

---

## 📂 Project Structure

```
ai-resumetailor/
├── .git/                         # Git version control metadata
├── .gitignore                    # Git untracked patterns
├── components.json               # Shadcn/ui component configuration
├── eslint.config.mjs             # ESLint 9 flat configuration
├── next.config.ts                # Next.js configuration (Turbopack & Strict Mode)
├── package.json                  # Project manifest, dependencies, and npm scripts
├── postcss.config.js             # PostCSS Tailwind plugins
├── public/                       # Static public assets
│   ├── favicon.ico               # Application favicon
│   ├── file.svg                  # SVG asset
│   ├── globe.svg                 # SVG asset
│   ├── next.svg                  # Next.js branding
│   ├── sound-effect-4769.mp3     # Success celebration sound effect
│   ├── vercel.svg                # Vercel deployment branding
│   └── window.svg                # SVG asset
├── src/                          # Application source code
│   ├── app/                      # Next.js App Router root
│   │   ├── api/                  # Backend Route Handlers
│   │   │   ├── generate-pdf/     # jsPDF A4 vector generation route
│   │   │   │   └── route.ts
│   │   │   └── tailor/           # Gemini ATS prompt & fallback route
│   │   │       └── route.ts
│   │   ├── job/                  # Step 2: Target job description page
│   │   │   └── page.tsx
│   │   ├── result/               # Step 3: Tailored resume preview & export
│   │   │   ├── ResultSkeleton.tsx
│   │   │   ├── _ResultClient.tsx # Client-side orchestrator & confetti trigger
│   │   │   ├── page.tsx          # Suspense boundary container
│   │   │   └── result-content.tsx # Markdown renderer & action toolbar
│   │   ├── resume/               # Step 1: Resume input & PDF extraction page
│   │   │   ├── ResumeEditor.tsx  # PDF dropzone & text editor
│   │   │   └── page.tsx
│   │   ├── error.tsx             # Global Next.js error boundary
│   │   ├── favicon.ico           # Route favicon
│   │   ├── globals.css           # Global Tailwind CSS v4 & OKLCH variables
│   │   ├── layout.tsx            # Root layout with Geist font configuration & SEO
│   │   ├── not-found.tsx         # Custom 404 page handler
│   │   ├── page.tsx              # Interactive landing page with feature cards
│   │   ├── robots.ts             # Search engine crawler configuration
│   │   └── sitemap.ts            # Dynamic XML sitemap generator
│   ├── components/               # Shared reusable React components
│   │   ├── StepProgress.tsx      # Multi-step progress indicator component
│   │   └── ui/                   # Core atomic UI primitives
│   │       ├── button.tsx        # CVA-styled button component
│   │       ├── skeleton.tsx      # Pulsing skeleton placeholder
│   │       └── textarea.tsx      # Standardized textarea primitive
│   ├── lib/                      # Business logic, helpers, and data
│   │   ├── sample-data.ts        # Built-in demo profiles (Fullstack & UI/UX)
│   │   ├── storage.ts            # Safe sessionStorage persistence utility
│   │   └── utils.ts              # Tailwind clsx/twMerge utility helper
│   └── types/                    # Ambient TypeScript declaration files
│       ├── canvas-confetti.d.ts  # Canvas confetti type definitions
│       ├── html2pdf.d.ts         # html2pdf library type definitions
│       ├── pdf-worker.d.ts       # PDF.js worker typings
│       ├── pdfjs-legacy.d.ts     # Legacy PDF.js fallbacks
│       └── pdfjs.d.ts            # PDF.js DOM window bindings
├── tailwind.config.ts            # Tailwind CSS configuration
└── tsconfig.json                 # TypeScript compiler configuration
```

---

## 💻 Getting Started & Installation

### Prerequisites
- **Node.js**: `v20.x` or higher installed ([Download Node.js](https://nodejs.org/))
- **Package Manager**: `npm` (bundled with Node), `pnpm`, `yarn`, or `bun`
- **Google AI Studio Key**: A free Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### Installation Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/beginnercodee/ai-resumetailor.git
   cd ai-resumetailor
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   # or
   pnpm install
   # or
   yarn install
   # or
   bun install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```bash
   touch .env.local
   ```
   Add your Google Gemini API key:
   ```env
   GOOGLE_API_KEY=your_gemini_api_key_here
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```

5. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000) to access the application.

---

### Environment Variables

| Variable | Required | Description | Example |
| :--- | :---: | :--- | :--- |
| `GOOGLE_API_KEY` | **Yes** | Google Gemini API key for LLM tailoring requests | `AIzaSyD...` |

---

## 📜 Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| **`dev`** | `npm run dev` | Starts the Next.js development server with Turbopack on `http://localhost:3000` |
| **`build`** | `npm run build` | Compiles the production build, optimizes bundles, and generates static pages |
| **`start`** | `npm run start` | Boots the compiled production server |
| **`lint`** | `npm run lint` | Runs ESLint 9 across all source files to identify syntax and style violations |

---

## 🌐 Deployment & Production Setup

### Deploying to Vercel (Recommended)

1. Push your repository to GitHub.
2. Log in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Import the `ai-resumetailor` repository.
4. Under **Environment Variables**, add:
   - **Key**: `GOOGLE_API_KEY`
   - **Value**: `your_actual_gemini_api_key`
5. Click **Deploy**. Vercel will automatically run `npm run build` and deploy the application to a global edge network.

### Production Readiness Checklist
- [x] Node.js 20+ runtime compatibility verified.
- [x] Turbopack support enabled in `next.config.ts`.
- [x] SEO metadata, OpenGraph tags, dynamic `sitemap.ts`, and `robots.ts` configured.
- [x] Global error boundaries (`error.tsx`) and 404 handler (`not-found.tsx`) implemented.
- [x] API routes configured with `export const dynamic = 'force-dynamic'` and `runtime = 'nodejs'` for consistent serverless behavior.

---

## 👨‍💻 Author & Attribution

- **Developer**: Jamal Nadeem
- **GitHub**: [@beginnercodee](https://github.com/beginnercodee)
- **Email**: [jamalnadeem2004@gmail.com](mailto:jamalnadeem2004@gmail.com)
- **Repository**: [beginnercodee/ai-resumetailor](https://github.com/beginnercodee/ai-resumetailor)

---

## 📄 License

This project is open-source and licensed under the **[MIT License](LICENSE)**. Feel free to fork, customize, and build upon it for personal and commercial projects.

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/beginnercodee">Jamal Nadeem</a> using Next.js 16, React 19, and Google Gemini.</sub>
</div>
