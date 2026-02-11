import { GongCall } from "./types";

const GONG_BASE = "https://us-11211.api.gong.io";

function getAuthHeader(): string {
  const accessKey = process.env.GONG_ACCESS_KEY;
  const secretKey = process.env.GONG_SECRET_KEY;
  if (!accessKey || !secretKey) throw new Error("Gong API keys not configured");
  return `Basic ${Buffer.from(`${accessKey}:${secretKey}`).toString("base64")}`;
}

export function isGongConfigured(): boolean {
  return !!(process.env.GONG_ACCESS_KEY && process.env.GONG_SECRET_KEY);
}

interface GongRawCall {
  id?: string;
  title?: string;
  started?: string;
  scheduled?: string;
  parties?: Array<{
    name?: string;
    title?: string;
    emailAddress?: string;
    affiliation?: string;
  }>;
}

export async function searchCalls(query: string): Promise<GongCall[]> {
  const now = new Date();
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const matchedCalls: GongRawCall[] = [];
  let cursor: string | undefined;
  const queryLower = query.toLowerCase();

  // Paginate through all calls to find matches
  for (let page = 0; page < 20; page++) {
    const params = new URLSearchParams({
      fromDateTime: ninetyDaysAgo.toISOString(),
      toDateTime: now.toISOString(),
    });
    if (cursor) params.set("cursor", cursor);

    const response = await fetch(`${GONG_BASE}/v2/calls?${params}`, {
      method: "GET",
      headers: { Authorization: getAuthHeader() },
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Gong API error: ${response.status} ${text}`);
    }

    const data = await response.json();
    const pageCalls: GongRawCall[] = Array.isArray(data.calls)
      ? data.calls
      : [];

    // Filter this page for matches
    for (const call of pageCalls) {
      if (call.title && call.title.toLowerCase().includes(queryLower)) {
        matchedCalls.push(call);
      }
    }

    // Stop early if we have enough matches or no more pages
    if (matchedCalls.length >= 10) break;
    cursor = data.records?.cursor;
    if (!cursor) break;
  }

  return matchedCalls
    .map((call) => ({
      id: String(call.id || ""),
      title: call.title || "",
      started: call.started || call.scheduled || "",
      parties: (call.parties || []).map((p) => ({
        name: p.name || "",
        title: p.title || "",
        emailAddress: p.emailAddress || "",
        affiliation:
          (p.affiliation as "internal" | "external" | "unknown") || "unknown",
      })),
    }))
    .sort(
      (a, b) =>
        new Date(b.started).getTime() - new Date(a.started).getTime()
    )
    .slice(0, 10);
}

export async function fetchTranscript(
  callId: string
): Promise<{ transcript: string; parties: GongCall["parties"] }> {
  const transcriptResponse = await fetch(
    `${GONG_BASE}/v2/calls/transcript`,
    {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { callIds: [callId] },
      }),
    }
  );

  if (!transcriptResponse.ok) {
    const text = await transcriptResponse.text();
    throw new Error(
      `Gong transcript error: ${transcriptResponse.status} ${text}`
    );
  }

  const transcriptData = await transcriptResponse.json();
  const callTranscripts = transcriptData.callTranscripts || [];

  if (callTranscripts.length === 0) {
    throw new Error("No transcript found for this call");
  }

  const callTranscript = callTranscripts[0];
  const sentences: string[] = [];

  for (const entry of callTranscript.transcript || []) {
    const speakerName = entry.speakerName || entry.speakerId || "Unknown";
    for (const sentence of entry.sentences || []) {
      sentences.push(`${speakerName}: ${sentence.text}`);
    }
  }

  // Fetch call details for parties via POST /v2/calls/extensive
  let parties: GongCall["parties"] = [];
  try {
    const callResponse = await fetch(`${GONG_BASE}/v2/calls/extensive`, {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { callIds: [callId] },
        contentSelector: { exposedFields: { parties: true } },
      }),
    });

    if (callResponse.ok) {
      const callData = await callResponse.json();
      const calls = callData.calls || [];
      if (calls.length > 0) {
        parties = (calls[0].parties || []).map(
          (p: {
            name?: string;
            title?: string;
            emailAddress?: string;
            affiliation?: string;
          }) => ({
            name: p.name || "",
            title: p.title || "",
            emailAddress: p.emailAddress || "",
            affiliation: p.affiliation || "unknown",
          })
        );
      }
    }
  } catch {
    // parties are optional, continue without them
  }

  return {
    transcript: sentences.join("\n"),
    parties,
  };
}
