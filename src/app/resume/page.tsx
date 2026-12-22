import Link from "next/link";
import StepProgress from "@/components/StepProgress";
import { SAMPLE_PROFILES } from "@/lib/sample-data";

export default function Page() {
  return (
    <main className="min-h-screen bg-[#16192b] text-white px-6 py-12">
      <div className="flex justify-center"><StepProgress currentStep={1} /></div>
      <section className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="text-blue-300">← Home</Link>
        <h1 className="text-3xl font-bold">Choose a fictional resume</h1>
        <p className="text-gray-300">The public demo uses built-in examples only. Real CV uploads and custom job descriptions are disabled.</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {SAMPLE_PROFILES.map((profile) => (
            <Link key={profile.id} href={`/job?sample=${encodeURIComponent(profile.id)}`}
              className="block rounded-xl border border-white/20 bg-white/5 p-5 hover:bg-white/10">
              <h2 className="font-semibold">{profile.role}</h2>
              <p className="text-sm text-gray-400 mt-2">Fictional resume and target role</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
