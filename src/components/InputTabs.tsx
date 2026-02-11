"use client";

import { InputMode } from "@/lib/types";

interface InputTabsProps {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  gongAvailable: boolean;
}

export default function InputTabs({
  mode,
  onModeChange,
  gongAvailable,
}: InputTabsProps) {
  return (
    <div className="flex border-b border-gray-200">
      {gongAvailable && (
        <button
          onClick={() => onModeChange("search")}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            mode === "search"
              ? "border-b-2 border-[#362D59] text-[#362D59]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Search Gong Call
        </button>
      )}
      <button
        onClick={() => onModeChange("paste")}
        className={`px-6 py-3 text-sm font-medium transition-colors ${
          mode === "paste"
            ? "border-b-2 border-[#362D59] text-[#362D59]"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        Paste Transcript
      </button>
    </div>
  );
}
