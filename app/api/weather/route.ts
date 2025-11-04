import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const location = searchParams.get("location") || "Johannesburg";

  // Geocode location
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`
  );
  const geo = await geoRes.json();
  const g = geo.results?.[0];
  const lat = g?.latitude ?? -26.2041;
  const lon = g?.longitude ?? 28.0473;
  const locName = g?.name ? `${g.name}, ${g.country}` : "Johannesburg, South Africa";

  // Fetch weather
  const wRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
  );
  const w = await wRes.json();

  const current = {
    temp: w.current_weather?.temperature ?? null,
    wind: w.current_weather?.windspeed ?? null,
    summary: "Current weather",
  };
  const outlook =
    (w.daily?.time || []).slice(0, 3).map((t: string, i: number) => {
      const max = w.daily?.temperature_2m_max?.[i];
      const min = w.daily?.temperature_2m_min?.[i];
      return `${t}: ${Math.round(min)}–${Math.round(max)}°C`;
    }) ?? [];

  return NextResponse.json({
    location: locName,
    lat,
    lon,
    current,
    outlook,
    source: "open-meteo",
    sourceUrl: "https://open-meteo.com/",
  });
}