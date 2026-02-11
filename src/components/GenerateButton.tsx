"use client";

import { GenerateState } from "@/lib/types";

interface GenerateButtonProps {
  state: GenerateState;
  disabled: boolean;
  onClick: () => void;
}

const PHASE_LABELS: Record<string, string> = {
  idle: "Generate What We Heard",
  fetching: "Fetching transcript...",
  analyzing: "Analyzing with AI...",
  done: "Generate Again",
  error: "Try Again",
};

export default function GenerateButton({
  state,
  disabled,
  onClick,
}: GenerateButtonProps) {
  const isLoading = ["fetching", "analyzing"].includes(state.phase);

  return (
    <div className="space-y-2">
      <button
        onClick={onClick}
        disabled={disabled || isLoading}
        className="w-full rounded-lg bg-gradient-to-r from-[#362D59] to-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="flex items-center justify-center gap-2">
          {isLoading && (
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          )}
          {PHASE_LABELS[state.phase] || "Generate"}
        </span>
      </button>
      {state.error && (
        <p className="text-center text-sm text-red-600">{state.error}</p>
      )}
    </div>
  );
}
