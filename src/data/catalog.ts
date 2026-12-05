import { briefs } from "./briefings";
import { dossiers } from "./dossiers";
import { lakes } from "./lakes";
import { verifiedVenueUpdates } from "./verified-fisheries";
import type { Dossier, Nation, Water } from "./types";
import { haversineKm } from "@/lib/geo";

const NATIONS: Nation[] = ["England", "Scotland", "Wales", "Northern Ireland"];

function norm(value: string) {
  return value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function nameKeys(value: string) {
  const keys = new Set<string>();
  const full = norm(value);
  if (full) keys.add(full);
  const stripped = norm(value.replace(/\(.*?\)/g, " "));
  if (stripped) keys.add(stripped);
  const head = norm((value.split(/\bor\b/i)[0] ?? value).replace(/\(.*?\)/g, " "));
  if (head) keys.add(head);
  return [...keys];
}

export function nationFrom(lat: number, lng: number): Nation {
  if (lat > 53.95 && lat < 55.4 && lng < -5.35 && lng > -8.3) return "Northern Ireland";
  if (lat > 55.32) return "Scotland";
  if (lat > 54.98 && lng < -2.05) return "Scotland";
  if (lng < -2.68 && lat < 53.48 && lat > 51.28) return "Wales";
  return "England";
}

function cleanTag(name: string, tag: string) {
  if (tag === "pt" && !/\bpit\b/i.test(name) && !/pond/i.test(name)) return "ll";
  return tag;
}

function buildCatalog(): Water[] {
  const index = new Map<string, Dossier[]>();
  for (const dossier of dossiers) {
    for (const label of [dossier.name, ...(dossier.aliases ?? [])]) {
      for (const key of nameKeys(label)) {
        const list = index.get(key);
        if (list) list.push(dossier);
        else index.set(key, [dossier]);
      }
    }
  }

  const used = new Set<Dossier>();
  const waters: Water[] = lakes.map((raw) => {
    let best: { dossier: Dossier; distance: number } | null = null;
    const seen = new Set<Dossier>();
    for (const key of nameKeys(raw.n)) {
      for (const dossier of index.get(key) ?? []) {
        if (seen.has(dossier)) continue;
        seen.add(dossier);
        const distance = haversineKm(raw.y, raw.x, dossier.lat, dossier.lng);
        const radius = dossier.radiusKm ?? 16;
        if (distance <= radius && (!best || distance < best.distance)) {
          best = { dossier, distance };
        }
      }
    }
    if (best) used.add(best.dossier);
    return {
      id: `w${raw.i}`,
      name: raw.n,
      ha: raw.a,
      lat: raw.y,
      lng: raw.x,
      nation: NATIONS[raw.c] ?? "England",
      grid: raw.g,
      tag: cleanTag(raw.n, raw.t),
      dossier: best?.dossier ?? null,
    };
  });

  let added = 0;
  for (const dossier of dossiers) {
    if (used.has(dossier)) continue;
    added += 1;
    waters.push({
      id: `extra-${added}`,
      name: dossier.name,
      ha: dossier.ha ?? 0,
      lat: dossier.lat,
      lng: dossier.lng,
      nation: nationFrom(dossier.lat, dossier.lng),
      grid: "—",
      tag: "ll",
      dossier,
    });
  }

  return waters;
}

export const catalog = buildCatalog();

export function isUnnamedWater(water: Water) {
  const name = water.name.trim();
  return !name || /^unnamed(?:\s|$)/i.test(name);
}

export function displayName(water: Water) {
  if (isUnnamedWater(water)) return "Unnamed water";
  return water.dossier?.name ?? water.name;
}

export function fishingProfile(water: Water): Dossier {
  const key = norm(water.dossier?.name ?? water.name);
  const verified = verifiedVenueUpdates[key];
  if (water.dossier) {
    return verified ? { ...water.dossier, ...verified } : water.dossier;
  }
  const brief = briefs[water.tag] ?? briefs.ll;
  const size =
    water.ha >= 1000
      ? `${water.name} covers a great deal of water. The weather is part of the plan.`
      : water.ha >= 50
        ? `${water.name} is large enough that the bank you start on matters.`
        : water.ha > 0
          ? `${water.name} is small enough to learn in a day, if the banks are actually open.`
          : `${water.name} is on the map, but this inventory has no area for it.`;
  const profile: Dossier = {
    name: water.name,
    lat: water.lat,
    lng: water.lng,
    ...brief,
    summary: `${size} ${brief.summary}`,
    watchouts: [
      "This is a regional briefing, not a survey of this bank. Tickets, closed shores and local byelaws are not invented here.",
      ...brief.watchouts,
    ],
  };
  return verified ? { ...profile, ...verified } : profile;
}

export type Bounds = { west: number; south: number; east: number; north: number };

export function inBounds(water: Water, bounds: Bounds) {
  return (
    water.lat <= bounds.north &&
    water.lat >= bounds.south &&
    water.lng <= bounds.east &&
    water.lng >= bounds.west
  );
}

export type WaterFilter = {
  query: string;
  nation: Nation | "All";
  size: "all" | "tarn" | "lake" | "great";
  guided: boolean;
  ids: Set<string> | null;
  near: { lat: number; lng: number } | null;
  includeUnnamed: boolean;
};

export function filterWaters(waters: Water[], filter: WaterFilter) {
  const query = filter.query.trim().toLowerCase();
  const gridQuery = query.replace(/\s+/g, "");
  return waters.filter((water) => {
    if (!filter.includeUnnamed && isUnnamedWater(water)) return false;
    if (filter.nation !== "All" && water.nation !== filter.nation) return false;
    if (filter.size === "tarn" && !(water.ha > 0 && water.ha < 10)) return false;
    if (filter.size === "lake" && !(water.ha >= 10 && water.ha < 200)) return false;
    if (filter.size === "great" && !(water.ha >= 200)) return false;
    if (filter.guided && !water.dossier) return false;
    if (filter.ids && !filter.ids.has(water.id)) return false;
    if (filter.near && haversineKm(water.lat, water.lng, filter.near.lat, filter.near.lng) > 40) {
      return false;
    }
    if (!query) return true;
    const name = water.name.toLowerCase();
    const titled = water.dossier?.name.toLowerCase() ?? "";
    const grid = water.grid.toLowerCase().replace(/\s+/g, "");
    return (
      name.includes(query) ||
      titled.includes(query) ||
      (gridQuery.length >= 3 && grid.includes(gridQuery))
    );
  });
}

export function byRelevance(waters: Water[], query: string) {
  const q = query.trim().toLowerCase();
  return waters.slice().sort((a, b) => {
    const score = (water: Water) => {
      if (!q) return 0;
      const name = displayName(water).toLowerCase();
      if (name === q) return 0;
      if (name.startsWith(q)) return 1;
      if (name.includes(q)) return 2;
      return 3;
    };
    return score(a) - score(b) || b.ha - a.ha || displayName(a).localeCompare(displayName(b));
  });
}
