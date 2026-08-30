"use client";

import Link from "next/link";
import { FileQuestion, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f111a] via-[#16192b] to-[#0d0f18] text-white flex flex-col items-center justify-center px-4 text-center">
      <div className="p-8 sm:p-12 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl max-w-lg mx-auto space-y-6 shadow-2xl">
        <div className="w-20 h-20 rounded-3xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-400">
          <FileQuestion className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            404 - Page Not Found
          </h1>
          <p className="text-sm text-gray-300 leading-relaxed">
            The page you were looking for doesn&apos;t exist, or the link may have expired.
          </p>
        </div>

        <div className="pt-2">
          <Link href="/">
            <Button className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium shadow-lg shadow-blue-500/25 flex items-center gap-2 mx-auto">
              <ArrowLeft className="w-4 h-4" />
              <span>Return Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
