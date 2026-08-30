"use client";

import Link from "next/link";
import { CheckCircle2, FileText, Briefcase, Sparkles } from "lucide-react";

interface StepProgressProps {
  currentStep: 1 | 2 | 3;
}

const STEPS = [
  { step: 1, label: "Resume", icon: FileText, href: "/resume" },
  { step: 2, label: "Job Description", icon: Briefcase, href: "/job" },
  { step: 3, label: "Tailored Result", icon: Sparkles, href: "/result" },
];

export default function StepProgress({ currentStep }: StepProgressProps) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8 px-4">
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/10 -translate-y-1/2 z-0 rounded-full" />
        
        {/* Active track progress */}
        <div
          className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 -translate-y-1/2 z-0 rounded-full transition-all duration-500"
          style={{
            width: currentStep === 1 ? "0%" : currentStep === 2 ? "50%" : "100%",
          }}
        />

        {STEPS.map((item) => {
          const isCompleted = item.step < currentStep;
          const isCurrent = item.step === currentStep;
          const Icon = item.icon;

          return (
            <div key={item.step} className="flex flex-col items-center z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 shadow-md ${
                  isCompleted
                    ? "bg-emerald-500 text-white shadow-emerald-500/30"
                    : isCurrent
                    ? "bg-blue-600 text-white ring-4 ring-blue-500/30 shadow-blue-500/40 scale-110"
                    : "bg-slate-800 text-slate-400 border border-white/10"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`mt-2 text-xs font-medium tracking-wide transition-colors ${
                  isCurrent
                    ? "text-white font-semibold"
                    : isCompleted
                    ? "text-emerald-400"
                    : "text-slate-400"
                }`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
