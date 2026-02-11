import OpenAI from "openai";
import { AnalysisResult } from "./types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const ANALYSIS_SYSTEM_PROMPT = `You are an expert sales analyst. Given a sales call transcript, extract structured insights from the PROSPECT's perspective (not the seller's).

Return a JSON object with this exact structure:
{
  "customerName": "Company name of the prospect (infer from context)",
  "attendees": [
    { "name": "Full Name", "title": "Job Title if mentioned", "email": "" }
  ],
  "categories": {
    "currentChallenges": {
      "bullets": ["bullet 1", "bullet 2", ...],
      "notDiscussed": false
    },
    "impact": {
      "bullets": ["bullet 1", ...],
      "notDiscussed": false
    },
    "idealFutureState": {
      "bullets": ["bullet 1", ...],
      "notDiscussed": false
    },
    "highLevelBusinessMetrics": {
      "bullets": ["bullet 1", ...],
      "notDiscussed": false
    },
    "everydayMetrics": {
      "bullets": ["bullet 1", ...],
      "notDiscussed": false
    },
    "coreRequirements": {
      "bullets": ["bullet 1", ...],
      "notDiscussed": false
    }
  }
}

Category definitions:
1. **Current Challenges** - Pain points and problems the prospect described
2. **Impact** - Business impact of those challenges (cost, time lost, risk)
3. **Ideal Future State** - What success looks like for the prospect
4. **High-Level Business Metrics** - Revenue, customer satisfaction, time-to-market, growth metrics
5. **Everyday Metrics** - MTTR, deploy frequency, error rates, operational metrics
6. **Core Requirements** - Technical must-haves for the prospect to say yes

Rules:
- Extract 3-5 concise bullet points per category
- Each bullet should be 1-2 short sentences max
- Write from the prospect's perspective
- If a topic was NOT discussed in the call, set notDiscussed to true and provide an empty bullets array
- For attendees, list all people mentioned in the transcript with their names and titles
- Infer the customer/company name from context clues in the transcript`;

export async function analyzeTranscript(
  transcript: string
): Promise<AnalysisResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Analyze this sales call transcript and extract the structured insights:\n\n${transcript}`,
      },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");

  return JSON.parse(content) as AnalysisResult;
}

export async function generateImage(
  analysis: AnalysisResult
): Promise<string> {
  const { categories, customerName } = analysis;

  const formatBullets = (bullets: string[], notDiscussed: boolean) => {
    if (notDiscussed) return "• Not discussed in this call";
    return bullets.map((b) => `• ${b}`).join("\n");
  };

  const prompt = `Create a professional sales summary infographic image with the following exact layout and content. This is a "What We Heard" document for ${customerName || "the prospect"}.

LAYOUT SPECIFICATIONS:
- Landscape orientation (wide format)
- At the very top: a colorful zigzag/mountain range decorative border using colors: purple, pink, teal, yellow, orange
- Below the decoration: Title "What We Heard" in large bold dark purple text, centered
- Below title: subtitle "from ${customerName || "the prospect"}" in smaller gray text

CONTENT GRID - 2 rows of 3 boxes each:

TOP ROW (left to right), connected by red/pink arrows pointing right:
Box 1 - "Current Challenges" (purple header):
${formatBullets(categories.currentChallenges.bullets, categories.currentChallenges.notDiscussed)}

Box 2 - "Impact" (pink header):
${formatBullets(categories.impact.bullets, categories.impact.notDiscussed)}

Box 3 - "Ideal Future State" (blue header):
${formatBullets(categories.idealFutureState.bullets, categories.idealFutureState.notDiscussed)}

BOTTOM ROW (right to left), connected by red/pink arrows pointing left:
Box 4 - "High-Level Business Metrics" (green header):
${formatBullets(categories.highLevelBusinessMetrics.bullets, categories.highLevelBusinessMetrics.notDiscussed)}

Box 5 - "Everyday Metrics" (orange header):
${formatBullets(categories.everydayMetrics.bullets, categories.everydayMetrics.notDiscussed)}

Box 6 - "Core Requirements" (red header):
${formatBullets(categories.coreRequirements.bullets, categories.coreRequirements.notDiscussed)}

A vertical red/pink arrow connects the top-right box down to the bottom-right box.
A vertical red/pink arrow connects the bottom-left box back up, creating a flow cycle.

FOOTER: "CONFIDENTIAL" text centered at bottom, with Sentry branding.

STYLE:
- Clean, professional corporate look
- White background for content boxes with subtle shadows
- Each box header has its designated color as background with white text
- Body text in dark gray, well-spaced bullet points
- The text must be CLEARLY LEGIBLE and EXACTLY as provided above
- Use a clean sans-serif font throughout`;

  const response = await openai.images.generate({
    model: "gpt-image-1",
    prompt,
    n: 1,
    size: "1536x1024",
    quality: "high",
  });

  const imageData = response.data?.[0]?.b64_json;
  if (!imageData) throw new Error("No image generated");

  return `data:image/png;base64,${imageData}`;
}
