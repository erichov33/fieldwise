import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const crop = (searchParams.get("crop") || "Maize").trim().toLowerCase();

  // Try OpenFarm guides for crop context
  let notes = "Use locally appropriate NPK rates and soil testing where possible.";
  try {
    const guidesRes = await fetch(
      `https://openfarm.cc/api/v1/crops?filter=${encodeURIComponent(crop)}`
    );
    const guides = await guidesRes.json();
    if (guides?.data?.length) {
      const first = guides.data[0];
      notes = `Guide: ${first.attributes?.name}. ${first.attributes?.description?.slice(0, 160) || ""}…`;
    }
  } catch {}

  // Simple NPK suggestion (illustrative; consult local extension services)
  const npk = (() => {
    if (crop.includes("maize") || crop.includes("corn")) return { n: 100, p: 60, k: 40 };
    if (crop.includes("wheat")) return { n: 80, p: 40, k: 20 };
    if (crop.includes("sunflower")) return { n: 60, p: 30, k: 60 };
    return { n: 70, p: 40, k: 30 };
  })();

  return NextResponse.json({
    crop,
    npk,
    notes,
    sources: ["https://openfarm.cc/en"],
  });
}