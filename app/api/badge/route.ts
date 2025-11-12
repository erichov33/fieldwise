import { NextResponse } from "next/server";

type BadgeRequest = {
  buyer: "Shoprite" | "Woolworths" | "Export";
  crop: "Leafy Greens" | "Tomatoes" | "Herbs";
  traineeName?: string;
};

export async function POST(req: Request) {
  const { buyer, crop, traineeName } = (await req.json()) as BadgeRequest;

  const id = crypto.randomUUID();
  const issuedAt = new Date();
  const validUntil = new Date(issuedAt);
  validUntil.setMonth(validUntil.getMonth() + 6);

  const badgeName = `${buyer}-Aligned Market Ready: ${crop}`;
  const payload = {
    id,
    badgeName,
    buyer,
    crop,
    traineeName: traineeName || "Farmer",
    issuedAt: issuedAt.toISOString(),
    validUntil: validUntil.toISOString(),
  };

  // Simple QR preview via public QR service (no blockchain yet)
  const qrData = encodeURIComponent(JSON.stringify(payload));
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${qrData}`;

  return NextResponse.json({
    ...payload,
    qrUrl,
  });
}