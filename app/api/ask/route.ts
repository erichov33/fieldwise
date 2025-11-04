import { NextResponse } from "next/server";
import { hfRespond } from "../../../lib/hf";

type UserInfo = {
  name: string;
  crop: string;
  location: string;
};

export async function POST(req: Request) {
  const { message, user, topic, imageBase64 } = (await req.json()) as {
    message: string;
    user: { name: string; crop: string; location: string };
    topic?: string;
    imageBase64?: string | null;
  };

  // Log 1/2: request summary (no image data logged)
  const started = Date.now();
  console.log("[api/ask] request", {
    user: { name: user?.name, crop: user?.crop, location: user?.location },
    topic,
    hasImage: Boolean(imageBase64),
    messagePreview: String(message || "").slice(0, 140),
  });

  // Derive origin from incoming request for server-internal fetches
  const origin = new URL(req.url).origin;

  // Pull external context when available
  const sources: string[] = [];
  const contextParts: string[] = [];

  try {
    if (topic === "Weather" && user?.location) {
      const weatherRes = await fetch(
        `${origin}/api/weather?location=${encodeURIComponent(user.location)}`,
        { cache: "no-store" }
      );
      const w = await weatherRes.json();
      contextParts.push(
        `Weather at ${w.location}: ${w.current.summary}, ${w.current.temp}°C, wind ${w.current.wind}m/s. Next 3 days: ${w.outlook.join("; ")}`
      );
      sources.push(w.sourceUrl ?? "https://open-meteo.com/");
    }
  } catch (e) {
    console.debug("[api/ask] weather error", e);
  }

  try {
    if (topic === "Market Prices" && user?.crop) {
      const marketRes = await fetch(
        `${origin}/api/market?crop=${encodeURIComponent(user.crop)}`,
        { cache: "no-store" }
      );
      const m = await marketRes.json();
      contextParts.push(
        `Market for ${m.crop}: price ${m.price.value} ${m.price.currency} (${m.source}). Trend: ${m.trend}`
      );
      if (m.sourceUrl) sources.push(m.sourceUrl);
    }
  } catch (e) {
    console.debug("[api/ask] market error", e);
  }

  try {
    if ((topic === "Soil" || topic === "Fertilizer") && user?.crop) {
      const soilRes = await fetch(
        `${origin}/api/soil?crop=${encodeURIComponent(user.crop)}`,
        { cache: "no-store" }
      );
      const s = await soilRes.json();
      contextParts.push(
        `Soil guidance for ${s.crop}: recommended NPK ${s.npk.n}-${s.npk.p}-${s.npk.k}. Notes: ${s.notes}`
      );
      sources.push("https://openfarm.cc/en");
    }
  } catch (e) {
    console.debug("[api/ask] soil error", e);
  }

  // Build a context-rich prompt for the advisor
  const intro =
    "You are FieldWise, an AI advisor for smallholder farmers in South Africa. Provide safe, practical, step-by-step guidance tailored to the user's crop and location. Be concise and reference any external context when available.";
  const userLine = `User: ${user?.name || "Farmer"} — Crop: ${user?.crop || "unknown"} — Location: ${user?.location || "unknown"}.`;
  const context =
    contextParts.length > 0 ? `Context:\n- ${contextParts.join("\n- ")}` : "";
  const imageNote = imageBase64
    ? "Note: A photo was provided. Perform a simulated diagnosis and mention common issues and checks."
    : "";
  const question = `Question: ${message?.trim() || (topic ? `Request: ${topic}` : "General guidance")}`;
  const prompt = [intro, userLine, context, imageNote, question]
    .filter(Boolean)
    .join("\n\n");

  const reply = await hfRespond(prompt);

  // Log 2/2: response summary
  console.log("[api/ask] response", {
    ms: Date.now() - started,
    sourcesCount: Array.isArray(sources) ? sources.length : 0,
    replyPreview: String(reply).slice(0, 160),
    replyChars: String(reply).length,
  });

  return NextResponse.json({
    reply,
    sources,
  });
}