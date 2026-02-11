"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import html2canvas from "html2canvas-pro";
import * as Sentry from "@sentry/nextjs";
import { AnalysisResult } from "@/lib/types";
import WhatWeHeardTemplate from "./WhatWeHeardTemplate";

const TEMPLATE_W = 1624;
const TEMPLATE_H = 916;

interface WhatWeHeardImageProps {
  analysis: AnalysisResult | undefined;
}

export default function WhatWeHeardImage({ analysis }: WhatWeHeardImageProps) {
  const templateRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  // Compute scale to fit template into wrapper width
  useEffect(() => {
    if (!wrapperRef.current) return;
    const updateScale = () => {
      if (wrapperRef.current) {
        setScale(wrapperRef.current.offsetWidth / TEMPLATE_W);
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(wrapperRef.current);
    return () => ro.disconnect();
  }, []);

  const handleDownload = useCallback(async () => {
    if (!templateRef.current) return;
    const startTime = Date.now();
    try {
      const canvas = await html2canvas(templateRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const durationMs = Date.now() - startTime;

      Sentry.logger.info("Image generation complete", {
        customerName: analysis?.customerName || "unknown",
        durationMs,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        imageSizeBytes: Math.round((dataUrl.length * 3) / 4),
      });

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `what-we-heard${analysis?.customerName ? `-${analysis.customerName.replace(/\s+/g, "-").toLowerCase()}` : ""}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      Sentry.captureException(error);
      Sentry.logger.error("Image generation failed", {
        error: error instanceof Error ? error.message : "Unknown error",
        customerName: analysis?.customerName || "unknown",
      });
    }
  }, [analysis]);

  if (!analysis) {
    return (
      <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50" style={{ aspectRatio: `${TEMPLATE_W} / ${TEMPLATE_H}` }}>
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#F8F7FC]">
            <svg className="h-8 w-8 text-[#362D59] opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-400">
            Your &ldquo;What We Heard&rdquo; image will appear here
          </p>
          <p className="mt-1 text-xs text-gray-300">
            Search a Gong call or paste a transcript to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        ref={wrapperRef}
        className="overflow-hidden rounded-xl border border-gray-200 shadow-lg"
        style={{ position: "relative", height: TEMPLATE_H * scale }}
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            width: TEMPLATE_W,
            height: TEMPLATE_H,
          }}
        >
          <WhatWeHeardTemplate ref={templateRef} analysis={analysis} />
        </div>
      </div>

      <button
        onClick={handleDownload}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#362D59] px-4 py-2.5 text-sm font-medium text-[#362D59] transition-colors hover:bg-[#F8F7FC]"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Download PNG
      </button>
    </div>
  );
}
