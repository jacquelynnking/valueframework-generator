"use client";

interface TranscriptInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function TranscriptInput({
  value,
  onChange,
}: TranscriptInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        Paste your call transcript
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full call transcript here..."
        rows={8}
        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-[#362D59] focus:outline-none focus:ring-1 focus:ring-[#362D59]"
      />
      <p className="text-xs text-gray-400">
        {value.length > 0 ? `${value.split(/\s+/).length} words` : ""}
      </p>
    </div>
  );
}
