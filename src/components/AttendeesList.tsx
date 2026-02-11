"use client";

import { Attendee } from "@/lib/types";

interface AttendeesListProps {
  attendees: Attendee[];
}

export default function AttendeesList({ attendees }: AttendeesListProps) {
  if (!attendees || attendees.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-[#362D59]">
        Call Attendees
      </h3>
      <div className="flex flex-wrap gap-2">
        {attendees.map((attendee, i) => (
          <div
            key={i}
            className="rounded-lg bg-[#F8F7FC] px-3 py-1.5"
          >
            <span className="text-sm font-medium text-[#362D59]">
              {attendee.name}
            </span>
            {attendee.title && (
              <span className="ml-1 text-xs text-gray-500">
                - {attendee.title}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
