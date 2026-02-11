import { NextRequest, NextResponse } from "next/server";
import { generateImage } from "@/lib/openai";
import { AnalysisResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const analysis: AnalysisResult = await req.json();

    if (!analysis?.categories) {
      return NextResponse.json(
        { error: "Analysis data is required" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    const imageUrl = await generateImage(analysis);
    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Image generation failed",
      },
      { status: 500 }
    );
  }
}

export const maxDuration = 120;
