import { NextResponse } from "next/server";

const SAMPLE = {
  Maize: { value: 3900, currency: "ZAR/ton", trend: "stable", source: "sample" },
  Wheat: { value: 5200, currency: "ZAR/ton", trend: "rising", source: "sample" },
  Sunflower: { value: 9300, currency: "ZAR/ton", trend: "softening", source: "sample" },
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const crop = (searchParams.get("crop") || "Maize").trim();

  const apiKey = process.env.COMMODITIES_API_KEY;

  // If key available, try real-time commodity data (example provider).
  if (apiKey) {
    try {
      // CORN used for maize as a proxy
      const res = await fetch(
        `https://commodities-api.com/api/latest?access_key=${apiKey}&base=ZAR&symbols=CORN`
      );
      const data = await res.json();

      if (data?.data?.rates?.CORN) {
        const value = Number(data.data.rates.CORN);
        return NextResponse.json({
          crop,
          price: { value, currency: "ZAR/unit" },
          trend: "unknown",
          source: "commodities-api",
          sourceUrl: "https://commodities-api.com/",
        });
      }
    } catch {}
  }

  // Fallback sample
  const sample = SAMPLE[crop as keyof typeof SAMPLE] ?? SAMPLE.Maize;
  return NextResponse.json({
    crop,
    price: sample,
    trend: sample.trend,
    source: sample.source,
    sourceUrl: null,
  });
}