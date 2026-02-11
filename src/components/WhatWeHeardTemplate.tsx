"use client";

import { forwardRef } from "react";
import { AnalysisResult } from "@/lib/types";

interface WhatWeHeardTemplateProps {
  analysis: AnalysisResult;
}

// Pixel positions measured from the 1624x916 template image.
// Purple headers: top row y=219..283, bottom row y=539..610
// Box columns: left x=35..523, middle x=544..1072, right x=1095..1599
// Text goes in the white body BELOW each header with some padding.
const TEXT_REGIONS = [
  // Top row - body starts at y=290 (below header end at y=283)
  { key: "currentChallenges", left: 45, top: 290, width: 468, height: 230 },
  { key: "impact", left: 554, top: 290, width: 508, height: 230 },
  { key: "idealFutureState", left: 1105, top: 290, width: 484, height: 230 },
  // Bottom row - body starts at y=618 (below header end at y=610)
  { key: "coreRequirements", left: 45, top: 618, width: 468, height: 230 },
  { key: "everydayMetrics", left: 554, top: 618, width: 508, height: 230 },
  { key: "highLevelBusinessMetrics", left: 1105, top: 618, width: 484, height: 230 },
] as const;

const WhatWeHeardTemplate = forwardRef<HTMLDivElement, WhatWeHeardTemplateProps>(
  function WhatWeHeardTemplate({ analysis }, ref) {
    const { categories } = analysis;

    const renderBullets = (bullets: string[], notDiscussed: boolean) => {
      if (notDiscussed) {
        return (
          <div style={{ fontSize: 15, color: "#888", fontStyle: "italic" }}>
            Not discussed in this call
          </div>
        );
      }
      return bullets.map((bullet, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 10,
            fontSize: 15,
            color: "#222222",
            lineHeight: 1.5,
          }}
        >
          <span style={{ flexShrink: 0 }}>&middot;</span>
          <span>{bullet}</span>
        </div>
      ));
    };

    return (
      <div
        ref={ref}
        style={{
          width: 1624,
          height: 916,
          position: "relative",
          backgroundImage: "url(/template-bg.png)",
          backgroundSize: "1624px 916px",
          backgroundRepeat: "no-repeat",
          fontFamily: "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        }}
      >
        {TEXT_REGIONS.map(({ key, left, top, width, height }) => {
          const category = categories[key as keyof typeof categories];
          return (
            <div
              key={key}
              style={{
                position: "absolute",
                left,
                top,
                width,
                height,
                padding: "6px 10px",
                overflow: "hidden",
              }}
            >
              {renderBullets(category.bullets, category.notDiscussed)}
            </div>
          );
        })}
      </div>
    );
  }
);

export default WhatWeHeardTemplate;
