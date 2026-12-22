"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import ResultContent from "./result-content";
import confetti from "canvas-confetti";
import { findSample } from "@/lib/demo-policy";

export default function ResultClient() {
  const router = useRouter();

  const sampleId = findSample(useSearchParams().get("sample"))?.id;
  const initialError = sampleId ? null : "Choose a built-in fictional sample to continue.";

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(!initialError);
  const [error, setError] = useState<string | null>(initialError);

  const fetchTailoredResume = useCallback(async (signal?: AbortSignal) => {
    if (!sampleId) return;

    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleId }),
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
  }, [sampleId]);

  useEffect(() => {
    if (initialError) return;

    const controller = new AbortController();
    void fetchTailoredResume(controller.signal);

    return () => {
      controller.abort();
    };
  }, [initialError, fetchTailoredResume]);

  const handleRetry = () => {
    if (!sampleId) { router.push("/resume"); return; }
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
      onEditJob={() => router.push(sampleId ? `/job?sample=${encodeURIComponent(sampleId)}` : "/job")}
      onEditResume={() => router.push("/resume")}
    />
  );
}
