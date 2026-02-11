"use client";

import { Categories } from "@/lib/types";
import { CATEGORY_CONFIG } from "@/lib/constants";

interface InsightsPanelProps {
  categories: Categories;
}

export default function InsightsPanel({ categories }: InsightsPanelProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CATEGORY_CONFIG.map(({ key, label, color }) => {
        const category = categories[key];
        return (
          <div
            key={key}
            className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
          >
            <div
              className="px-4 py-2.5"
              style={{ backgroundColor: color }}
            >
              <h3 className="text-sm font-semibold text-white">{label}</h3>
            </div>
            <div className="p-4">
              {category.notDiscussed ? (
                <p className="text-sm italic text-gray-400">
                  Not discussed in this call
                </p>
              ) : (
                <ul className="space-y-2">
                  {category.bullets.map((bullet, i) => (
                    <li
                      key={i}
                      className="flex gap-2 text-sm text-gray-700"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
