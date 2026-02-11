import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { isGongConfigured, searchCalls } from "@/lib/gong";

export async function GET(req: NextRequest) {
  return Sentry.withServerActionInstrumentation(
    "api.gong.search",
    { recordResponse: true },
    async () => {
      try {
        if (!isGongConfigured()) {
          return NextResponse.json(
            { error: "Gong API keys not configured" },
            { status: 501 }
          );
        }

        const query = req.nextUrl.searchParams.get("q");
        if (!query) {
          return NextResponse.json(
            { error: "Search query is required" },
            { status: 400 }
          );
        }

        Sentry.setTag("gong.search_query", query);
        Sentry.logger.info("Searching Gong calls", { query });

        const calls = await Sentry.startSpan(
          { name: "gong.search_calls", op: "http.client" },
          async () => searchCalls(query)
        );

        Sentry.logger.info("Gong search complete", {
          query,
          resultCount: calls.length,
        });

        return NextResponse.json({ calls });
      } catch (error) {
        Sentry.captureException(error);
        Sentry.logger.error("Gong search failed", {
          error: error instanceof Error ? error.message : "Unknown error",
        });
        return NextResponse.json(
          { error: error instanceof Error ? error.message : "Search failed" },
          { status: 500 }
        );
      }
    }
  );
}
