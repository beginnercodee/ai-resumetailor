"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ResultContent from "./result-content";
import confetti from "canvas-confetti";

export default function ResultClient() {
  const searchParams = useSearchParams();
  const dataKey = searchParams.get("key");
  const jobParam = searchParams.get("job");
  const resumeParam = searchParams.get("resume");

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const abortController = new AbortController();

    const processAndGenerate = async () => {
      let resolvedJob: string | null = null;
      let resolvedResume: string | null = null;

      if (dataKey) {
        try {
          const storedData = sessionStorage.getItem(dataKey);
          if (storedData) {
            const parsed = JSON.parse(storedData);
            resolvedJob = parsed.job || null;
            resolvedResume = parsed.resume || null;

            setTimeout(() => {
              try {
                sessionStorage.removeItem(dataKey);
              } catch (e) {
                console.warn("Failed to clean up sessionStorage:", e);
              }
            }, 500);
          } else {
            if (isMounted) {
              setResult("❌ Error: Resume data not found. Please go back and try again.");
              setLoading(false);
            }
            return;
          }
        } catch (error) {
          console.error("Failed to read from sessionStorage:", error);
          if (isMounted) {
            setResult("❌ Error: Failed to load resume data. Please go back and try again.");
            setLoading(false);
          }
          return;
        }
      } else {
        resolvedJob = jobParam;
        resolvedResume = resumeParam;
      }

      if (!resolvedJob || !resolvedResume || resolvedJob.trim() === "" || resolvedResume.trim() === "") {
        if (isMounted) {
          setResult("❌ Error: Missing job description or resume. Please go back and try again.");
          setLoading(false);
        }
        return;
      }

      if (!isMounted) return;
      setLoading(true);

      try {
        const response = await fetch("/api/tailor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ job: resolvedJob, resume: resolvedResume }),
          signal: abortController.signal,
        });

        if (!isMounted) return;

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          if (response.status === 429) {
            throw new Error(
              errorData.error ||
              `⏳ Rate limit exceeded. The free tier has usage limits. Please wait a few minutes and try again. ${errorData.details || ''}`
            );
          }
          throw new Error(errorData.error || errorData.details || `API error: ${response.status}`);
        }

        const data = await response.json();
        if (!isMounted) return;

        const tailored = data.result || "No result found";
        setResult(tailored);

        if (tailored && tailored !== "No result found" && !tailored.startsWith("❌")) {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
          });
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (isMounted) {
          console.error("❌ Client error calling /api/tailor:", err);
          const errorMessage = err instanceof Error ? err.message : "Unknown error";
          setResult(`❌ Error generating resume: ${errorMessage}`);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    processAndGenerate();

    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, [dataKey, jobParam, resumeParam]);

  return <ResultContent result={result} loading={loading} />;
}
