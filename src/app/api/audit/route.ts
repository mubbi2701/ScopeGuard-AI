import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import { NextResponse } from "next/server";
import { AuditInputSchema, AuditResultSchema } from "@/lib/schemas";
import { SYSTEM_PROMPT, buildPrompt } from "@/lib/prompts";
import { checkRateLimit } from "@/lib/ratelimit";

export const maxDuration = 60;

function pickModel() {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY)
    return google(process.env.GEMINI_MODEL || "gemini-3.5-flash-lite");
  if (process.env.OPENAI_API_KEY)
    return openai(process.env.OPENAI_MODEL || "gpt-4o-mini");
  return null;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const limit = checkRateLimit(ip);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many audits. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minutes.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const model = pickModel();
  if (!model) {
    return NextResponse.json(
      { error: "No API key configured. Set GOOGLE_GENERATIVE_AI_API_KEY or OPENAI_API_KEY." },
      { status: 500 },
    );
  }

  const parsed = AuditInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { sow, message, hourlyRate } = parsed.data;

  try {
    const { object } = await generateObject({
      model,
      schema: AuditResultSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(sow, message, hourlyRate),
      temperature: 0.2,
    });
    return NextResponse.json(object);
  } catch (err) {
    console.error("audit failed", err);
    return NextResponse.json({ error: "The audit failed. Try again in a moment." }, { status: 502 });
  }
}
