import { NextResponse } from "next/server";
import { getStandards, type Buyer, type Crop } from "../../../lib/kb";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const buyer = (searchParams.get("buyer") || "Shoprite") as Buyer;
  const crop = (searchParams.get("crop") || "Leafy Greens") as Crop;

  const module = getStandards(buyer, crop);
  if (!module) {
    return NextResponse.json(
      { error: "Module not found", buyer, crop },
      { status: 404 }
    );
  }

  return NextResponse.json({
    buyer: module.buyer,
    crop: module.crop,
    lessons: module.lessons,
    checklist: module.checklist,
    source: "AgriStandard KB",
  });
}