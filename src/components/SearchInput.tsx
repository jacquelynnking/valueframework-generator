"use client";

import { useState, useCallback } from "react";
import { GongCall } from "@/lib/types";

interface SearchInputProps {
  onCallSelect: (call: GongCall) => void;
  selectedCall: GongCall | null;
}

export default function SearchInput({
  onCallSelect,
  selectedCall,
}: SearchInputProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GongCall[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState("");

  const search = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setError("");
    try {
      const res = await fetch(
        `/api/gong/search?q=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.calls || []);
      setShowDropdown(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, [query]);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Search by call title
      </label>
      <div className="relative">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Enter call title..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-[#362D59] focus:outline-none focus:ring-1 focus:ring-[#362D59]"
          />
          <button
            onClick={search}
            disabled={searching || !query.trim()}
            className="rounded-lg bg-[#362D59] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2247] disabled:opacity-50"
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </div>
        {showDropdown && results.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
            {results.map((call) => (
              <button
                key={call.id}
                onClick={() => {
                  onCallSelect(call);
                  setShowDropdown(false);
                }}
                className="block w-full px-4 py-3 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
              >
                <div className="text-sm font-medium text-gray-900">
                  {call.title}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(call.started).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </button>
            ))}
          </div>
        )}
        {showDropdown && results.length === 0 && !searching && (
          <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white p-4 text-center text-sm text-gray-500 shadow-lg">
            No calls found matching &ldquo;{query}&rdquo;
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {selectedCall && (
        <div className="rounded-lg bg-[#F8F7FC] p-3">
          <p className="text-sm font-medium text-[#362D59]">
            Selected: {selectedCall.title}
          </p>
          <p className="text-xs text-gray-500">
            {new Date(selectedCall.started).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
      )}
    </div>
  );
}
