/** Great-circle distance in kilometres. */
export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatHa(ha: number) {
  if (!ha || ha <= 0) return "area unlisted";
  const acres = ha * 2.47105;
  const haText = ha >= 100 ? `${Math.round(ha).toLocaleString("en-GB")} ha` : `${ha.toFixed(ha >= 10 ? 1 : 2)} ha`;
  const acText =
    acres >= 100 ? `${Math.round(acres).toLocaleString("en-GB")} acres` : `${acres.toFixed(0)} acres`;
  return `${haText} · ${acText}`;
}

export function formatWeight(lb: number, oz: number) {
  const pounds = Math.max(0, Math.floor(lb || 0));
  const ounces = Math.max(0, Math.round(oz || 0));
  if (!pounds && !ounces) return "weight not kept";
  if (!pounds) return `${ounces} oz`;
  if (!ounces) return `${pounds} lb`;
  return `${pounds} lb ${ounces} oz`;
}

export function totalOz(lb: number, oz: number) {
  return Math.max(0, Math.floor(lb || 0)) * 16 + Math.max(0, Math.round(oz || 0));
}

const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

export function compass(deg: number) {
  return COMPASS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
}

/** Traditional solunar sketch from the synodic month. Guidance only. */
export function solunar(date: Date) {
  const synodic = 29.530588853;
  const known = Date.UTC(2000, 0, 6, 18, 14, 0);
  const days = (date.getTime() - known) / 86_400_000;
  const age = ((days % synodic) + synodic) % synodic;
  const phase = age / synodic;
  const names = [
    [0.03, "New moon"],
    [0.22, "Waxing crescent"],
    [0.28, "First quarter"],
    [0.47, "Waxing gibbous"],
    [0.53, "Full moon"],
    [0.72, "Waning gibbous"],
    [0.78, "Last quarter"],
    [0.97, "Waning crescent"],
    [1, "New moon"],
  ] as const;
  const name = names.find(([p]) => phase < p)?.[1] ?? "New moon";
  const illumination = Math.round((1 - Math.cos(phase * 2 * Math.PI)) * 50);
  // Moon overhead drifts ~50 min a day from new-moon noon.
  const overheadMin = (12 * 60 + age * 50) % (24 * 60);
  const underfootMin = (overheadMin + 12 * 60) % (24 * 60);
  const window = (center: number) => {
    const start = (center - 45 + 24 * 60) % (24 * 60);
    const end = (center + 45) % (24 * 60);
    return `${clock(start)}–${clock(end)}`;
  };
  return {
    name,
    illumination,
    major: [window(overheadMin), window(underfootMin)],
    minor: [window((overheadMin + 6 * 60) % (24 * 60)), window((underfootMin + 6 * 60) % (24 * 60))],
  };
}

function clock(mins: number) {
  const h = Math.floor(mins / 60) % 24;
  const m = Math.floor(mins % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function licenceLine(nation: string) {
  if (nation === "Scotland") {
    return "Scotland has no national rod licence. You need the owner’s or club’s permission, and salmon or sea-trout dates follow the district, not the trout season.";
  }
  if (nation === "Northern Ireland") {
    return "Northern Ireland uses its own rod licence, not the England and Wales one. Permission from the fishery or club is still required on top.";
  }
  return "In England and Wales, carry a current Environment Agency rod licence unless an exemption truly applies. The licence is not permission to fish a private bank.";
}
