"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Copy,
  Check,
  Download,
  RotateCcw,
  ArrowLeft,
  AlertCircle,
  FileEdit,
  Sparkles,
} from "lucide-react";
import useSound from "use-sound";
import ReactMarkdown from "react-markdown";
import StepProgress from "@/components/StepProgress";
import { Button } from "@/components/ui/button";

interface ResultContentProps {
  result: string | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onEditJob: () => void;
  onEditResume: () => void;
}

export default function ResultContent({
  result,
  loading,
  error,
  onRetry,
  onEditJob,
  onEditResume,
}: ResultContentProps) {
  const resumeRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const [play] = useSound("/sound-effect-4769.mp3", {
    onError: () => {
      // Gracefully ignore audio autoplay policy restrictions
    },
  });

  useEffect(() => {
    if (!loading && result && !error) {
      try {
        play();
      } catch {
        // Autoplay restrictions ignored
      }
    }
  }, [loading, result, error, play]);

  const handleDownloadPdf = async () => {
    if (!result || isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setPdfError(null);

    try {
      // 1. Fetch structured PDF from backend API
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: result,
          title: "Tailored Resume",
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "Tailored_Resume.pdf";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        return;
      }

      // 2. Fallback to client-side html2pdf if API returns error
      if (resumeRef.current) {
        const html2pdfModule = await import("html2pdf.js");
        const html2pdf = html2pdfModule.default;
        const opt = {
          margin: [10, 10, 10, 10],
          filename: "Tailored_Resume.pdf",
          image: { type: "jpeg" as const, quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false, backgroundColor: "#ffffff" },
          jsPDF: { unit: "mm" as const, format: "a4" as const, orientation: "portrait" as const },
        };
        await html2pdf().set(opt).from(resumeRef.current).save();
      }
    } catch (err) {
      console.error("PDF download error:", err);
      setPdfError("Failed to generate PDF download. You can still use the Copy Markdown button.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
      <StepProgress currentStep={3} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl border border-white/10 space-y-6"
      >
        {/* State 1: Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 space-y-6 text-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
              </div>
              <Sparkles className="w-5 h-5 text-indigo-400 absolute -top-1 -right-1 animate-bounce" />
            </div>

            <div className="space-y-2 max-w-md">
              <h2 className="text-2xl font-bold text-white">
                Tailoring the Fictional Resume...
              </h2>
              <p className="text-sm text-gray-300">
                Our AI is analyzing keywords, rephrasing impact bullets, and aligning your experience to the target role.
              </p>
            </div>

            {/* Skeleton bars */}
            <div className="w-full max-w-md space-y-3 pt-4">
              <div className="h-3 bg-white/10 rounded-full w-full animate-pulse" />
              <div className="h-3 bg-white/10 rounded-full w-4/5 mx-auto animate-pulse" />
              <div className="h-3 bg-white/10 rounded-full w-3/5 mx-auto animate-pulse" />
            </div>
          </div>
        )}

        {/* State 2: Error State */}
        {!loading && error && (
          <div className="py-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
              <AlertCircle className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <h2 className="text-2xl font-bold text-white">
                Tailoring Encountered an Issue
              </h2>
              <p className="text-sm text-red-300 bg-red-950/40 p-4 rounded-2xl border border-red-500/20 leading-relaxed">
                {error}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Button
                onClick={onRetry}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </Button>

              <Button
                variant="outline"
                onClick={onEditJob}
                className="px-5 py-2.5 rounded-xl border-white/20 text-gray-200 hover:bg-white/10 flex items-center gap-2"
              >
                <FileEdit className="w-4 h-4" />
                <span>Choose a Sample Job</span>
              </Button>

              <Button
                variant="outline"
                onClick={onEditResume}
                className="px-5 py-2.5 rounded-xl border-white/20 text-gray-200 hover:bg-white/10 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Choose a Sample Resume</span>
              </Button>
            </div>
          </div>
        )}

        {/* State 3: Success State */}
        {!loading && !error && result && (
          <>
            {/* Header & Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                  <span>🎯 Tailored Fictional Resume</span>
                </h2>
                <p className="text-xs sm:text-sm text-emerald-400 mt-1 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> ATS-optimized & ready to apply
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  onClick={handleCopy}
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-initial rounded-xl border-white/20 bg-white/[0.05] hover:bg-white/15 text-white text-xs sm:text-sm flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleDownloadPdf}
                  disabled={isDownloadingPdf}
                  size="sm"
                  className="flex-1 sm:flex-initial rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-medium shadow-md shadow-blue-500/20 flex items-center gap-1.5"
                >
                  {isDownloadingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Exporting PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {pdfError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pdfError}</span>
              </div>
            )}

            {/* Document Preview Canvas */}
            <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-2xl shadow-xl overflow-x-auto border border-gray-200">
              <div
                ref={resumeRef}
                className="prose max-w-none text-slate-800 font-sans leading-relaxed text-sm sm:text-base"
              >
                <ReactMarkdown
                  components={{
                    h1: ({ ...props }) => (
                      <h1
                        className="text-2xl sm:text-3xl font-extrabold text-blue-900 border-b-2 border-slate-200 pb-2 mb-4 mt-2 tracking-tight"
                        {...props}
                      />
                    ),
                    h2: ({ ...props }) => (
                      <h2
                        className="text-lg sm:text-xl font-bold text-blue-800 border-b border-slate-200 pb-1 mb-3 mt-6 uppercase tracking-wider"
                        {...props}
                      />
                    ),
                    h3: ({ ...props }) => (
                      <h3
                        className="text-base sm:text-lg font-semibold text-slate-900 mb-1 mt-4"
                        {...props}
                      />
                    ),
                    ul: ({ ...props }) => (
                      <ul className="list-disc pl-5 mb-4 space-y-1.5 text-slate-700" {...props} />
                    ),
                    ol: ({ ...props }) => (
                      <ol className="list-decimal pl-5 mb-4 space-y-1.5 text-slate-700" {...props} />
                    ),
                    li: ({ ...props }) => <li className="pl-1" {...props} />,
                    p: ({ ...props }) => (
                      <p className="mb-3 leading-relaxed text-slate-800" {...props} />
                    ),
                    strong: ({ ...props }) => (
                      <strong className="font-semibold text-slate-900" {...props} />
                    ),
                  }}
                >
                  {result}
                </ReactMarkdown>
              </div>
            </div>

            {/* Bottom Navigation & Secondary Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEditJob}
                  className="rounded-xl border-white/20 text-gray-300 hover:bg-white/10 hover:text-white text-xs sm:text-sm flex items-center gap-1.5"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>Choose a Sample Job</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEditResume}
                  className="rounded-xl border-white/20 text-gray-300 hover:bg-white/10 hover:text-white text-xs sm:text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Choose a Sample Resume</span>
                </Button>
              </div>

              <Button
                variant="default"
                size="sm"
                onClick={onEditResume}
                className="rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>Try Another Sample</span>
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
