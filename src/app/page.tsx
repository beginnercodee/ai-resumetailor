"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, ShieldCheck, FileCheck, Zap, Download } from "lucide-react";
import { SAMPLE_PROFILES } from "@/lib/sample-data";
import { saveResumeToStorage, saveJobToStorage } from "@/lib/storage";

export default function HomePage() {
  const router = useRouter();

  const handleLaunchDemo = (profileIndex = 0) => {
    const profile = SAMPLE_PROFILES[profileIndex] || SAMPLE_PROFILES[0];
    saveResumeToStorage(profile.resume);
    saveJobToStorage(profile.jobDescription);
    router.push("/job");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f111a] via-[#16192b] to-[#0d0f18] text-white flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      {/* Navigation Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-blue-200">
            ResumeTailor <span className="text-blue-400 font-black">AI</span>
          </span>
        </div>

        <Button
          onClick={() => router.push("/resume")}
          variant="outline"
          size="sm"
          className="border-white/20 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs sm:text-sm"
        >
          Start Building
        </Button>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-12 text-center max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold tracking-wide shadow-inner">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered ATS Resume Optimization</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight">
            Land More Interviews with a{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
              Tailored Resume
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Instantly align your skills, experience, and accomplishments with any job description. Export clean, ATS-friendly resumes in formatted PDF.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button
              onClick={() => router.push("/resume")}
              className="w-full sm:w-auto text-base px-8 py-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold shadow-xl shadow-blue-500/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Tailor My Resume</span>
              <ArrowRight className="w-5 h-5" />
            </Button>

            <Button
              onClick={() => handleLaunchDemo(0)}
              variant="outline"
              className="w-full sm:w-auto text-base px-6 py-6 rounded-2xl border-white/20 bg-white/5 hover:bg-white/10 text-gray-200 transition-all hover:scale-105"
            >
              <span>⚡ Try 1-Click Demo</span>
            </Button>
          </div>
        </motion.div>

        {/* Feature Cards Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 w-full text-left"
        >
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">ATS Keyword Matching</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Analyzes job requirements and naturally injects matching industry keywords and action verbs.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">PDF & Text Extraction</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Client-side PDF text extraction and instant copy-to-clipboard markdown formatting.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Download className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Ready-to-Apply PDF</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Generate pixel-perfect, beautifully structured formatted PDF resumes ready for submission.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-6 border-t border-white/10 text-center text-xs text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>© {new Date().getFullYear()} ResumeTailor AI. Designed for modern careers.</span>
        <div className="flex items-center gap-4 text-gray-400">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Client-Side Privacy
          </span>
        </div>
      </footer>
    </main>
  );
}
