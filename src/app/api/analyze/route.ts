import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { analyzeTranscript } from "@/lib/openai";

export async function POST(req: NextRequest) {
  return Sentry.withServerActionInstrumentation(
    "api.analyze",
    { recordResponse: true },
    async () => {
      try {
        const { transcript, callTitle, callId } = await req.json();

        if (!transcript || typeof transcript !== "string") {
          Sentry.logger.warn("Analyze called with invalid transcript input");
          return NextResponse.json(
            { error: "Transcript text is required" },
            { status: 400 }
          );
        }

        if (!process.env.OPENAI_API_KEY) {
          Sentry.logger.error("OpenAI API key not configured");
          return NextResponse.json(
            { error: "OpenAI API key not configured" },
            { status: 500 }
          );
        }

        // Tag the transaction with call context
        Sentry.setTag("call.title", callTitle || "pasted_transcript");
        Sentry.setTag("call.id", callId || "manual");
        Sentry.setTag("input.source", callId ? "gong" : "paste");

        const wordCount = transcript.split(/\s+/).length;
        Sentry.logger.info("Analyzing transcript", {
          wordCount,
          charCount: transcript.length,
          callTitle: callTitle || "pasted_transcript",
          callId: callId || "manual",
        });

        const analysis = await analyzeTranscript(transcript);

        // Tag with the discovered customer name
        Sentry.setTag("customer.name", analysis.customerName || "unknown");
        Sentry.setTag("attendee.count", String(analysis.attendees.length));

        Sentry.logger.info("Analysis complete", {
          customerName: analysis.customerName,
          attendees: analysis.attendees.map((a) => a.name).join(", "),
          attendeeCount: analysis.attendees.length,
          categoriesExtracted: Object.keys(analysis.categories).length,
        });

        return NextResponse.json(analysis);
      } catch (error) {
        Sentry.captureException(error);
        Sentry.logger.error("Analysis failed", {
          error: error instanceof Error ? error.message : "Unknown error",
        });
        return NextResponse.json(
          { error: error instanceof Error ? error.message : "Analysis failed" },
          { status: 500 }
        );
      }
    }
  );
}
