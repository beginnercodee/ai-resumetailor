"use client";

import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Upload, Loader2, FileText, Sparkles, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import StepProgress from "@/components/StepProgress";
import { saveResumeToStorage, getResumeFromStorage } from "@/lib/storage";
import { SAMPLE_PROFILES } from "@/lib/sample-data";

// Type definitions for PDF.js CDN
interface PDFTextItem {
  str: string;
  dir?: string;
  width?: number;
  height?: number;
  transform?: number[];
  fontName?: string;
}

interface PDFTextContent {
  items: PDFTextItem[];
}

interface PDFPageProxy {
  getTextContent(): Promise<PDFTextContent>;
}

interface PDFDocumentProxy {
  numPages: number;
  getPage(pageNumber: number): Promise<PDFPageProxy>;
}

interface PDFJSStatic {
  getDocument(options: { data: Uint8Array }): {
    promise: Promise<PDFDocumentProxy>;
  };
  GlobalWorkerOptions: {
    workerSrc: string;
  };
}

declare global {
  interface Window {
    pdfjsLib: PDFJSStatic;
  }
}

export default function ResumeEditor() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resumeText, setResumeText] = useState<string>(() => {
    return typeof window !== "undefined" ? getResumeFromStorage() : "";
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const router = useRouter();

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_PROFILES.find((p) => p.id === sampleId) || SAMPLE_PROFILES[0];
    setResumeText(sample.resume);
    saveResumeToStorage(sample.resume);
    setStatusMessage({
      type: "success",
      text: `Loaded sample profile: ${sample.role}. Click "Next" to continue!`,
    });
  };

  const processPdfFile = async (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setStatusMessage({
        type: "error",
        text: "Please upload a valid PDF document.",
      });
      return;
    }

    setIsProcessing(true);
    setStatusMessage(null);

    try {
        const win = window as unknown as { pdfjsLib?: PDFJSStatic };
        if (!win.pdfjsLib) {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load PDF library"));
            document.head.appendChild(script);
          });
        }

        const pdfjs = (window as unknown as { pdfjsLib: PDFJSStatic }).pdfjsLib;
        if (pdfjs?.GlobalWorkerOptions) {
          pdfjs.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        }

        const fileReader = new FileReader();
        fileReader.onload = async () => {
          try {
            const typedArray = new Uint8Array(fileReader.result as ArrayBuffer);
            const activePdfjs = (window as unknown as { pdfjsLib: PDFJSStatic }).pdfjsLib;
            const pdf = await activePdfjs.getDocument({ data: typedArray }).promise;

            let fullText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              const pageText = textContent.items
                .map((item: PDFTextItem) => item.str || "")
                .join(" ");
              fullText += pageText + "\n";
            }

            const trimmed = fullText.trim();
            if (!trimmed) {
              throw new Error("No readable text found in PDF (might be an image-only scan).");
            }

            setResumeText(trimmed);
            saveResumeToStorage(trimmed);
            setStatusMessage({
              type: "success",
              text: `Successfully extracted text from ${file.name} (${pdf.numPages} ${pdf.numPages === 1 ? 'page' : 'pages'}).`,
            });
          } catch (err) {
            console.error("Error parsing PDF:", err);
            setStatusMessage({
              type: "error",
              text: err instanceof Error ? err.message : "Failed to extract text. You can copy-paste your resume directly below.",
            });
          } finally {
            setIsProcessing(false);
          }
        };

        fileReader.readAsArrayBuffer(file);
    } catch (err) {
      console.error("Error loading PDF processor:", err);
      setStatusMessage({
        type: "error",
        text: "Could not initialize PDF reader. Please paste your resume text manually.",
      });
      setIsProcessing(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await processPdfFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processPdfFile(file);
    }
  };

  const handleNext = () => {
    if (!resumeText.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please paste your resume or upload a PDF first.",
      });
      return;
    }
    saveResumeToStorage(resumeText);
    router.push("/job");
  };

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#1a1c2e] via-[#1f2338] to-[#141624] text-white px-4 py-10 flex flex-col items-center">
      <StepProgress currentStep={1} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl w-full max-w-3xl space-y-6 border border-white/10"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
            Step 1: Your Resume
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Upload your existing PDF resume, paste text, or load a sample profile.
          </p>
        </div>

        {/* Quick Sample Selector for Reviewers / Recruiters */}
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Quick Demo Presets for Testing
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleLoadSample(profile.id)}
                className="text-xs px-3.5 py-2 rounded-xl bg-indigo-900/40 hover:bg-indigo-700/60 border border-indigo-500/30 text-indigo-100 transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
              >
                <span>⚡ Load {profile.role}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Drag & Drop PDF Upload Box */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleUploadClick}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-blue-400 bg-blue-500/10 scale-[1.01]"
              : "border-white/20 bg-white/[0.02] hover:border-blue-400/60 hover:bg-white/[0.05]"
          }`}
        >
          <input
            type="file"
            accept="application/pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-400/20 flex items-center justify-center text-blue-400">
              {isProcessing ? (
                <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
              ) : (
                <Upload className="w-6 h-6" />
              )}
            </div>
            <div className="text-sm font-semibold text-gray-200">
              {isProcessing ? "Extracting text from PDF..." : "Click to upload or drag & drop PDF"}
            </div>
            <p className="text-xs text-gray-400">PDF files up to 10MB</p>
          </div>
        </div>

        {/* Status Message */}
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3.5 rounded-xl text-xs sm:text-sm flex items-start gap-2.5 border ${
              statusMessage.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : statusMessage.type === "error"
                ? "bg-red-500/10 border-red-500/30 text-red-300"
                : "bg-blue-500/10 border-blue-500/30 text-blue-300"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </motion.div>
        )}

        {/* Resume Textarea */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-gray-300">
            <label htmlFor="resumeText" className="font-medium flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-400" /> Resume Content:
            </label>
            <span>{wordCount} words</span>
          </div>

          <Textarea
            id="resumeText"
            placeholder="Paste your resume text here, upload a PDF above, or click a demo preset..."
            value={resumeText}
            onChange={(e) => {
              setResumeText(e.target.value);
              if (statusMessage) setStatusMessage(null);
            }}
            className="min-h-[220px] text-sm leading-relaxed text-white placeholder:text-gray-500 bg-white/[0.04] border border-white/15 focus:border-blue-400 rounded-xl transition font-mono"
          />
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <Button
            variant="outline"
            onClick={() => {
              setResumeText("");
              saveResumeToStorage("");
              setStatusMessage(null);
            }}
            disabled={!resumeText}
            className="text-xs sm:text-sm border-white/20 text-gray-300 hover:bg-white/10 hover:text-white rounded-xl"
          >
            Clear Text
          </Button>

          <Button
            onClick={handleNext}
            disabled={!resumeText.trim()}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/25 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
          >
            <span>Next: Job Description</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>
    </main>
  );
}
