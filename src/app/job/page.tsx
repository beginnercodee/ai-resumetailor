"use client";

import { useEffect, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Briefcase, ArrowLeft, ArrowRight, Sparkles, FileText, CheckCircle2, AlertTriangle } from "lucide-react";
import StepProgress from "@/components/StepProgress";
import { getResumeFromStorage, saveJobToStorage, getJobFromStorage, saveResumeToStorage } from "@/lib/storage";
import { SAMPLE_PROFILES } from "@/lib/sample-data";

export default function JobDescriptionPage() {
  const router = useRouter();
  const [jobDesc, setJobDesc] = useState<string>(() => {
    return typeof window !== "undefined" ? getJobFromStorage() : "";
  });
  const [resumeText, setResumeText] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const stored = getResumeFromStorage();
    if (stored) return stored;
    const searchParams = new URLSearchParams(window.location.search);
    const paramResume = searchParams.get("resume") || "";
    if (paramResume) {
      saveResumeToStorage(paramResume);
    }
    return paramResume;
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_PROFILES.find((p) => p.id === sampleId) || SAMPLE_PROFILES[0];
    setJobDesc(sample.jobDescription);
    saveJobToStorage(sample.jobDescription);
    if (!resumeText) {
      setResumeText(sample.resume);
      saveResumeToStorage(sample.resume);
    }
    setErrorMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDesc.trim()) {
      setErrorMessage("Please enter or paste a job description.");
      return;
    }

    if (!resumeText.trim()) {
      setErrorMessage("No resume found. Please go back to Step 1 to upload or paste your resume.");
      return;
    }

    // Save job description to sessionStorage
    saveJobToStorage(jobDesc.trim());
    setErrorMessage(null);
    router.push("/result");
  };

  const resumeWordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const jobWordCount = jobDesc.trim() ? jobDesc.trim().split(/\s+/).length : 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#1a1c2e] via-[#1f2338] to-[#141624] text-white px-4 py-10 flex flex-col items-center">
      <StepProgress currentStep={2} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white/5 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl w-full max-w-3xl space-y-6 border border-white/10"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
            Step 2: Target Job Description
          </h1>
          <p className="text-sm sm:text-base text-gray-300">
            Paste the job posting you want to tailor your resume for.
          </p>
        </div>

        {/* Attached Resume Status Pill */}
        <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {resumeText ? (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            )}
            <div>
              <div className="text-xs font-semibold text-gray-200">
                {resumeText ? "Resume Loaded" : "No Resume Detected"}
              </div>
              <p className="text-[11px] text-gray-400">
                {resumeText ? `${resumeWordCount} words ready for tailoring` : "Please go back to Step 1 or load a preset"}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/resume")}
            className="text-xs border-white/20 text-gray-300 hover:bg-white/10 hover:text-white rounded-xl"
          >
            {resumeText ? "Edit Resume" : "Upload Resume"}
          </Button>
        </div>

        {/* Quick Sample Job Presets */}
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Quick Sample Job Descriptions
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleLoadSample(profile.id)}
                className="text-xs px-3.5 py-2 rounded-xl bg-indigo-900/40 hover:bg-indigo-700/60 border border-indigo-500/30 text-indigo-100 transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
              >
                <span>🎯 Match with {profile.role}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 rounded-xl text-xs sm:text-sm bg-red-500/10 border border-red-500/30 text-red-300 flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-gray-300">
              <label htmlFor="jobText" className="font-medium flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-blue-400" /> Job Description:
              </label>
              <span>{jobWordCount} words</span>
            </div>

            <Textarea
              id="jobText"
              value={jobDesc}
              onChange={(e) => {
                setJobDesc(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Paste the job description, requirements, and responsibilities here..."
              className="min-h-[220px] text-sm leading-relaxed text-white placeholder:text-gray-500 bg-white/[0.04] border border-white/15 focus:border-blue-400 rounded-xl transition font-sans"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/resume")}
              className="text-xs sm:text-sm border-white/20 text-gray-300 hover:bg-white/10 hover:text-white rounded-xl flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Resume</span>
            </Button>

            <Button
              type="submit"
              disabled={!jobDesc.trim() || !resumeText.trim()}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/25 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:hover:scale-100"
            >
              <span>Tailor Resume</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </motion.div>
    </main>
  );
}
