// Only half-degree cells leave the browser. Keep the host and radius fixed.
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "https://srinu346.github.io");
  const { lat, lon } = req.query;
  const valid = (value, limit) =>
    typeof value === "string" &&
    /^-?\d{1,3}(\.5)?$/.test(value) &&
    Math.abs(Number(value)) <= limit;
  if (req.method !== "GET" || !valid(lat, 90) || !valid(lon, 180)) {
    return res.status(400).json({ error: "Invalid area" });
  }
  try {
    // 80 nautical miles covers a 100 km search plus the rounding margin.
    const response = await fetch(
      "https://api.adsb.lol/v2/lat/" +
        Number(lat) +
        "/lon/" +
        Number(lon) +
        "/dist/80",
      {
        headers: { "User-Agent": "www.srinivasakella.page flight viewer" },
        signal: AbortSignal.timeout(7500),
      },
    );
    if (response.status === 429) {
      res.setHeader(
        "Retry-After",
        response.headers.get("retry-after") || "120",
      );
      return res.status(429).json({ error: "Feed limit reached" });
    }
    if (!response.ok) throw Error();
    const { now, ac } = await response.json();
    if (
      !Number.isFinite(now) ||
      !Array.isArray(ac) ||
      Math.abs(Date.now() - now) > 90000
    )
      throw Error();
    const flights = ac
      .filter(
        (a) =>
          Number.isFinite(a.lat) &&
          Number.isFinite(a.lon) &&
          Number.isFinite(a.seen_pos) &&
          a.seen_pos <= 45 &&
          a.alt_baro !== "ground" &&
          (Number.isFinite(a.alt_baro) || Number.isFinite(a.alt_geom)) &&
          a.hex,
      )
      .map((a) => ({
        id: a.hex,
        code: a.flight?.trim() || a.r || a.hex.toUpperCase(),
        model: a.t,
        lat: a.lat,
        lon: a.lon,
        alt: a.alt_baro ?? a.alt_geom,
        speed: a.gs,
        track: a.track,
        time: now - a.seen_pos * 1000,
      }));
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=15");
    return res.json({ now, flights });
  } catch {
    return res.status(503).json({ error: "Flight feed unavailable" });
  }
}
