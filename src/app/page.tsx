"use client";

import { useState, useEffect, useCallback } from "react";
import { InputMode, GongCall, GenerateState } from "@/lib/types";
import InputTabs from "@/components/InputTabs";
import SearchInput from "@/components/SearchInput";
import TranscriptInput from "@/components/TranscriptInput";
import GenerateButton from "@/components/GenerateButton";
import WhatWeHeardImage from "@/components/WhatWeHeardImage";

export default function Home() {
  const [inputMode, setInputMode] = useState<InputMode>("paste");
  const [gongAvailable, setGongAvailable] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [selectedCall, setSelectedCall] = useState<GongCall | null>(null);
  const [state, setState] = useState<GenerateState>({ phase: "idle" });

  // Check if Gong is configured
  useEffect(() => {
    fetch("/api/gong/search?q=test")
      .then((res) => {
        if (res.status !== 501) {
          setGongAvailable(true);
          setInputMode("search");
        }
      })
      .catch(() => {});
  }, []);

  const canGenerate =
    (inputMode === "paste" && transcript.trim().length > 50) ||
    (inputMode === "search" && selectedCall !== null);

  const handleGenerate = useCallback(async () => {
    try {
      let transcriptText = transcript;

      // Step 1: Fetch transcript from Gong if needed
      if (inputMode === "search" && selectedCall) {
        setState({ phase: "fetching" });
        const res = await fetch("/api/gong/transcript", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ callId: selectedCall.id }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        transcriptText = data.transcript;
      }

      // Step 2: Analyze transcript with OpenAI
      setState({ phase: "analyzing" });
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: transcriptText,
          callTitle: selectedCall?.title,
          callId: selectedCall?.id,
        }),
      });
      const analysis = await analyzeRes.json();
      if (!analyzeRes.ok) throw new Error(analysis.error);

      // Step 3: Done - template renders client-side from analysis data
      setState({ phase: "done", analysis });
    } catch (error) {
      setState({
        phase: "error",
        error: error instanceof Error ? error.message : "Something went wrong",
        analysis: state.analysis,
      });
    }
  }, [inputMode, selectedCall, transcript, state.analysis]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center px-6 py-4">
          <h1 className="text-lg font-semibold text-[#362D59]">
            Value Framework Generator
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Input controls */}
        <div className="mb-6 flex flex-wrap items-end gap-4">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white shadow-sm">
            <InputTabs
              mode={inputMode}
              onModeChange={setInputMode}
              gongAvailable={gongAvailable}
            />
            <div className="p-4">
              {inputMode === "search" ? (
                <SearchInput
                  onCallSelect={setSelectedCall}
                  selectedCall={selectedCall}
                />
              ) : (
                <TranscriptInput
                  value={transcript}
                  onChange={setTranscript}
                />
              )}
            </div>
          </div>
          <div className="w-full max-w-xs">
            <GenerateButton
              state={state}
              disabled={!canGenerate}
              onClick={handleGenerate}
            />
          </div>
        </div>

        {/* Result */}
        <WhatWeHeardImage analysis={state.analysis} />
      </main>
    </div>
  );
}
