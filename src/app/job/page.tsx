"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import StepProgress from "@/components/StepProgress";
import { SAMPLE_PROFILES } from "@/lib/sample-data";
import { findSample } from "@/lib/demo-policy";

function JobDescriptionPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [id, setId] = useState(() => findSample(params.get("sample"))?.id ?? SAMPLE_PROFILES[0].id);
  const profile = findSample(id)!;

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#1a1c2e] via-[#1f2338] to-[#141624] text-white px-4 py-10 flex flex-col items-center">
      <StepProgress currentStep={2} />
      <section className="w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-6 space-y-5">
        <h1 className="text-3xl font-extrabold">Step 2: Review the fictional sample</h1>
        <label className="block text-gray-300" htmlFor="sample">Choose a sample profile</label>
        <select id="sample" className="w-full bg-[#1f2338] rounded-xl border border-white/20 p-3"
          value={id} onChange={(e) => setId(e.target.value)}>
          {SAMPLE_PROFILES.map((item) => <option key={item.id} value={item.id}>{item.role}</option>)}
        </select>
        <details className="rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer font-semibold">View fictional resume</summary>
          <pre className="mt-3 text-sm text-gray-300 whitespace-pre-wrap">{profile.resume}</pre>
        </details>
        <div className="rounded-xl border border-white/10 p-3 space-y-2">
          <h2 className="font-semibold">Fictional job description</h2>
          <pre className="text-sm text-gray-300 whitespace-pre-wrap">{profile.jobDescription}</pre>
        </div>
        <aside className="rounded-xl border border-blue-400/40 bg-blue-500/10 p-4 text-sm text-blue-100" aria-label="Data processing notice">
          <strong>How this demo processes data:</strong> The underlying PDF editor extracts text in your browser.
          This public demo accepts only a built-in fictional example. When you select Tailor sample,
          the sample resume and job description are processed on our server and sent to Google Gemini.
          The generated sample text is sent to our server if you choose PDF export.
          Do not enter personal information.
        </aside>
        <div className="flex justify-between items-center gap-3">
          <Link href="/resume" className="text-blue-300 text-sm">← Choose another sample</Link>
          <Button onClick={() => router.push(`/result?sample=${encodeURIComponent(id)}`)}>Tailor sample</Button>
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<main className="p-8 text-white bg-[#141624]">Loading samples…</main>}><JobDescriptionPage /></Suspense>;
}
