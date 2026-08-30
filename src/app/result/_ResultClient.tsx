"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import ResultContent from "./result-content";
import confetti from "canvas-confetti";
import { getJobFromStorage, getResumeFromStorage, saveJobToStorage, saveResumeToStorage } from "@/lib/storage";

export default function ResultClient() {
  const router = useRouter();

  // 1. Resolve inputs on initial render
  const [inputs] = useState<{ job: string; resume: string }>(() => {
    if (typeof window === "undefined") return { job: "", resume: "" };
    let job = getJobFromStorage();
    let resume = getResumeFromStorage();

    const searchParams = new URLSearchParams(window.location.search);
    if (!job) {
      const urlJob = searchParams.get("job");
      if (urlJob) {
        job = urlJob;
        saveJobToStorage(urlJob);
      }
    }

    if (!resume) {
      const urlResume = searchParams.get("resume");
      if (urlResume) {
        resume = urlResume;
        saveResumeToStorage(urlResume);
      }
    }

    return { job, resume };
  });

  const initialError = !inputs.resume.trim()
    ? "Resume content was not found. Please go back to Step 1 and upload or paste your resume."
    : !inputs.job.trim()
    ? "Job description was not found. Please go back to Step 2 and provide the target job description."
    : null;

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(!initialError);
  const [error, setError] = useState<string | null>(initialError);

  const fetchTailoredResume = useCallback(async (signal?: AbortSignal) => {
    if (!inputs.job.trim() || !inputs.resume.trim()) return;

    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job: inputs.job, resume: inputs.resume }),
        signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(
            data.details || "AI rate limit reached. Please wait a minute and try again."
          );
        }
        throw new Error(data.details || data.error || `Server error (${response.status})`);
      }

      const tailoredText = data.result || "";
      if (!tailoredText.trim()) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      setResult(tailoredText);
      setError(null);

      // Trigger celebration confetti on genuine success
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch (confettiErr) {
        console.warn("Confetti animation bypassed:", confettiErr);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      console.error("Error tailoring resume:", err);
      setError(err instanceof Error ? err.message : "Failed to generate tailored resume.");
    } finally {
      setLoading(false);
    }
  }, [inputs.job, inputs.resume]);

  useEffect(() => {
    if (initialError) return;

    const controller = new AbortController();
    void fetchTailoredResume(controller.signal);

    return () => {
      controller.abort();
    };
  }, [initialError, fetchTailoredResume]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    void fetchTailoredResume();
  };

  return (
    <ResultContent
      result={result}
      loading={loading}
      error={error}
      onRetry={handleRetry}
      onEditJob={() => router.push("/job")}
      onEditResume={() => router.push("/resume")}
    />
  );
}
