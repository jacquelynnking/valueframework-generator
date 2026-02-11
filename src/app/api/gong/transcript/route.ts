import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { isGongConfigured, fetchTranscript } from "@/lib/gong";

export async function POST(req: NextRequest) {
  return Sentry.withServerActionInstrumentation(
    "api.gong.transcript",
    { recordResponse: true },
    async () => {
      try {
        if (!isGongConfigured()) {
          return NextResponse.json(
            { error: "Gong API keys not configured" },
            { status: 501 }
          );
        }

        const { callId } = await req.json();
        if (!callId) {
          return NextResponse.json(
            { error: "Call ID is required" },
            { status: 400 }
          );
        }

        Sentry.setTag("call.id", callId);
        Sentry.logger.info("Fetching Gong transcript", { callId });

        const result = await Sentry.startSpan(
          { name: "gong.fetch_transcript", op: "http.client" },
          async () => fetchTranscript(callId)
        );

        Sentry.logger.info("Transcript fetched", {
          callId,
          transcriptLength: result.transcript.length,
          partyCount: result.parties.length,
        });

        return NextResponse.json(result);
      } catch (error) {
        Sentry.captureException(error);
        Sentry.logger.error("Transcript fetch failed", {
          error: error instanceof Error ? error.message : "Unknown error",
        });
        return NextResponse.json(
          {
            error:
              error instanceof Error
                ? error.message
                : "Transcript fetch failed",
          },
          { status: 500 }
        );
      }
    }
  );
}
