import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  byRelevance,
  catalog,
  displayName,
  filterWaters,
  inBounds,
  nationFrom,
  type Bounds,
} from "@/data/catalog";
import type { Nation, Water } from "@/data/types";
import { formatHa } from "@/lib/geo";
import { useJourney } from "@/lib/journey";
import { AtlasMap } from "./map-view";
import type { FlyTo } from "./map-canvas";
import { JourneyPanel } from "./journey-panel";
import { LakePanel } from "./lake-panel";
import { listMapFishingParties } from "@/lib/fishing-parties";

const NATIONS: Array<Nation | "All"> = ["All", "England", "Scotland", "Wales", "Northern Ireland"];

export function Shell() {
  const [view, setView] = useState<"atlas" | "journey">("atlas");
  const [partyStatuses, setPartyStatuses] = useState<Record<string, "live" | "upcoming">>({});

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const rows = await listMapFishingParties();
        if (!active) return;
        setPartyStatuses(Object.fromEntries((rows as Array<{lake_id:string;party_status:"live"|"upcoming"}>).map((row) => [row.lake_id, row.party_status])));
      } catch { /* The atlas remains usable when party data is unavailable. */ }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 20000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  const [query, setQuery] = useState("");
  const [nation, setNation] = useState<Nation | "All">("All");
  const [countryReady, setCountryReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("tightlines-country");
    if (saved && NATIONS.includes(saved as Nation)) chooseNation(saved as Nation);
    setCountryReady(true);
  }, []);

  useEffect(() => {
    if (countryReady) window.localStorage.setItem("tightlines-country", nation);
  }, [nation, countryReady]);

  function chooseNation(next: Nation | "All") {
    setNation(next);
    setSelectedId(null);
    const focus: Record<Nation | "All", { lat: number; lng: number; zoom: number }> = {
      All: { lat: 54.55, lng: -3.8, zoom: 6 },
      England: { lat: 52.75, lng: -1.55, zoom: 6.7 },
      Scotland: { lat: 56.65, lng: -4.1, zoom: 6.4 },
      Wales: { lat: 52.35, lng: -3.75, zoom: 7.5 },
      "Northern Ireland": { lat: 54.65, lng: -6.75, zoom: 8 },
    };
    const target = focus[next];
    setFlyTo({ id: `country-${next}`, ...target, token: Date.now() });
  }
  const [size, setSize] = useState<"all" | "tarn" | "lake" | "great">("all");
  const [guided, setGuided] = useState(false);
  const [includeUnnamed, setIncludeUnnamed] = useState(false);
  const [unnamedPreferenceReady, setUnnamedPreferenceReady] = useState(false);

  useEffect(() => {
    setIncludeUnnamed(window.localStorage.getItem("tightlines-include-unnamed") === "true");
    setUnnamedPreferenceReady(true);
  }, []);

  useEffect(() => {
    if (unnamedPreferenceReady) {
      window.localStorage.setItem("tightlines-include-unnamed", String(includeUnnamed));
    }
  }, [includeUnnamed, unnamedPreferenceReady]);
  const [onlyFished, setOnlyFished] = useState(false);
  const [onlyWish, setOnlyWish] = useState(false);
  const [near, setNear] = useState<{ lat: number; lng: number } | null>(null);
  const [geoNote, setGeoNote] = useState<string | null>(null);
  const [basemap, setBasemap] = useState<"chart" | "hills">("chart");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [flyTo, setFlyTo] = useState<FlyTo | null>(null);
  const [pinName, setPinName] = useState("");
  const centreRef = useRef({ lat: 54.55, lng: -3.8 });

  const sessions = useJourney((s) => s.sessions);
  const wishlist = useJourney((s) => s.wishlist);
  const custom = useJourney((s) => s.custom);
  const addCustom = useJourney((s) => s.addCustom);

  useEffect(() => {
    void useJourney.persist.rehydrate();
  }, []);

  const waters = useMemo(() => {
    if (custom.length === 0) return catalog;
    const pins: Water[] = custom.map((pin) => ({
      id: pin.id,
      name: pin.name,
      ha: 0,
      lat: pin.lat,
      lng: pin.lng,
      nation: nationFrom(pin.lat, pin.lng),
      grid: "Your pin",
      tag: "ll",
      dossier: null,
      custom: true,
    }));
    return [...pins, ...catalog];
  }, [custom]);

  const fishedIds = useMemo(() => new Set(sessions.map((session) => session.waterId)), [sessions]);
  const wishIds = useMemo(() => new Set(wishlist), [wishlist]);
  const idFilter = useMemo(() => {
    if (!onlyFished && !onlyWish) return null;
    if (onlyFished && onlyWish) {
      const both = new Set<string>();
      for (const id of fishedIds) if (wishIds.has(id)) both.add(id);
      return both;
    }
    return onlyFished ? fishedIds : wishIds;
  }, [onlyFished, onlyWish, fishedIds, wishIds]);

  const filtered = useMemo(
    () => filterWaters(waters, { query, nation, size, guided, ids: idFilter, near, includeUnnamed }),
    [waters, query, nation, size, guided, idFilter, near, includeUnnamed],
  );

  const listed = useMemo(() => {
    const ranked = byRelevance(filtered, query);
    if (query.trim() || guided || onlyFished || onlyWish || near || nation !== "All" || size !== "all") {
      return ranked.slice(0, 60);
    }
    if (!bounds) return ranked.slice(0, 40);
    return ranked.filter((water) => inBounds(water, bounds)).slice(0, 40);
  }, [filtered, query, guided, onlyFished, onlyWish, near, nation, size, bounds]);

  const selected = waters.find((water) => water.id === selectedId) ?? null;

  const onBounds = useCallback((next: Bounds) => setBounds(next), []);
  const onCentre = useCallback((centre: { lat: number; lng: number }) => {
    centreRef.current = centre;
  }, []);
  const onSelect = useCallback((id: string) => {
    setSelectedId(id);
    setView("atlas");
  }, []);

  function openWater(water: Water, zoom: boolean) {
    setSelectedId(water.id);
    setView("atlas");
    if (zoom) {
      setFlyTo({
        id: water.id,
        lat: water.lat,
        lng: water.lng,
        zoom: water.ha > 800 ? 11 : 13,
        token: Date.now(),
      });
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setGeoNote("This browser will not share a location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setNear(next);
        setGeoNote(null);
        setFlyTo({ id: "me", lat: next.lat, lng: next.lng, zoom: 10, token: Date.now() });
      },
      () => setGeoNote("Location was denied. The map still works."),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  const showDetail = view === "atlas" && selected;

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center gap-3 border-b border-border px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="font-serif text-xl leading-none">Tightlines</p>
          <p className="text-xs text-muted-foreground">{catalog.length.toLocaleString("en-GB")} UK waters</p>
        </div>
        <div className="flex gap-1" role="tablist" aria-label="App sections">
          <button
            type="button"
            role="tab"
            aria-selected={view === "atlas"}
            className={view === "atlas" ? "chip chip-on" : "chip"}
            onClick={() => setView("atlas")}
          >
            Atlas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "journey"}
            className={view === "journey" ? "chip chip-on" : "chip"}
            onClick={() => setView("journey")}
          >
            Journey
          </button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 md:left-96">
          <AtlasMap
            waters={filtered}
            partyStatuses={partyStatuses}
            selectedId={selectedId}
            basemap={basemap}
            flyTo={flyTo}
            onSelect={onSelect}
            onBounds={onBounds}
            onCentre={onCentre}
          />
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap gap-2">
            <button
              type="button"
              className="chip pointer-events-auto shadow-sm"
              onClick={() => setBasemap((map) => (map === "chart" ? "hills" : "chart"))}
            >
              {basemap === "chart" ? "Hills" : "Chart"}
            </button>
            <button type="button" className="chip pointer-events-auto shadow-sm" onClick={locate}>
              {near ? "Near you" : "Use my location"}
            </button>
            <label className="pointer-events-auto flex items-center gap-2 rounded-full border border-border bg-background/95 px-3 py-1.5 text-sm shadow-sm">
              <span className="text-muted-foreground">Focus</span>
              <select
                aria-label="Focus map on a country"
                className="max-w-36 bg-transparent font-medium outline-none"
                value={nation}
                onChange={(event) => chooseNation(event.target.value as Nation | "All")}
              >
                {NATIONS.map((item) => <option key={item} value={item}>{item === "All" ? "All UK" : item}</option>)}
              </select>
            </label>
          </div>
        </div>

        <section
          className={
            "absolute inset-x-0 bottom-0 z-20 flex flex-col border-t border-border bg-background " +
            "md:inset-y-0 md:right-auto md:w-96 md:border-t-0 md:border-r " +
            (showDetail || view === "journey" ? "h-[82%] md:h-auto" : "h-[52%] md:h-auto")
          }
        >
          {view === "journey" ? (
            <JourneyPanel
              onOpen={(id) => {
                const water = waters.find((item) => item.id === id);
                if (water) openWater(water, true);
              }}
            />
          ) : showDetail && selected ? (
            <LakePanel water={selected} onBack={() => setSelectedId(null)} />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col">
              <form
                className="px-3 pt-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const first = listed[0];
                  if (first) openWater(first, true);
                }}
              >
                <label className="grid gap-1 text-sm">
                  <span className="sr-only">Search lakes</span>
                  <input
                    className="field"
                    value={query}
                    placeholder="Search a lake, loch or grid reference"
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
              </form>
              <div className="flex gap-2 overflow-x-auto px-3 py-2">
                {NATIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={nation === item ? "chip chip-on" : "chip"}
                    onClick={() => chooseNation(item)}
                  >
                    {item}
                  </button>
                ))}
                {(
                  [
                    ["all", "Any size"],
                    ["tarn", "Under 10 ha"],
                    ["lake", "10–200 ha"],
                    ["great", "Over 200 ha"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={size === id ? "chip chip-on" : "chip"}
                    onClick={() => setSize(id)}
                  >
                    {label}
                  </button>
                ))}
                <button type="button" className={guided ? "chip chip-on" : "chip"} onClick={() => setGuided((v) => !v)}>
                  With a guide
                </button>
                <button
                  type="button"
                  className={includeUnnamed ? "chip chip-on" : "chip"}
                  aria-pressed={includeUnnamed}
                  onClick={() => setIncludeUnnamed((v) => !v)}
                >
                  {includeUnnamed ? "Unnamed included" : "Include unnamed lakes"}
                </button>
                <button
                  type="button"
                  className={onlyFished ? "chip chip-on" : "chip"}
                  onClick={() => setOnlyFished((v) => !v)}
                >
                  Fished
                </button>
                <button type="button" className={onlyWish ? "chip chip-on" : "chip"} onClick={() => setOnlyWish((v) => !v)}>
                  Want to fish
                </button>
              </div>
              {geoNote ? <p className="px-3 text-sm text-danger">{geoNote}</p> : null}
              <p className="px-3 pb-1 text-xs text-muted-foreground">
                {query.trim() ? `${filtered.length.toLocaleString("en-GB")} matches` : "Largest in view, then the rest of the country"}
              </p>
              <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
                {listed.length === 0 ? (
                  <li className="px-2 py-6 text-sm text-muted-foreground">
                    Nothing matches. Clear a filter, or drop a pin for a water the inventory missed.
                  </li>
                ) : (
                  listed.map((water) => (
                    <li key={water.id}>
                      <button type="button" className="row" onClick={() => openWater(water, true)}>
                        <span className="block font-medium">{displayName(water)}</span>
                        <span className="block text-sm text-muted-foreground">
                          {water.nation} · {formatHa(water.ha)}
                          {water.name.trim() === "" || /^unnamed(?:\s|$)/i.test(water.name) ? " · unnamed inventory water" : ""}
                          {water.dossier ? " · guide" : ""}
                          {fishedIds.has(water.id) ? " · fished" : ""}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
              <form
                className="grid gap-2 border-t border-border p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const name = pinName.trim();
                  if (name.length < 2) return;
                  const centre = centreRef.current;
                  const id = `pin-${crypto.randomUUID()}`;
                  addCustom({ id, name, lat: centre.lat, lng: centre.lng });
                  setPinName("");
                  setFlyTo({ id, lat: centre.lat, lng: centre.lng, zoom: 14, token: Date.now() });
                  setSelectedId(id);
                }}
              >
                <label className="grid gap-1 text-sm">
                  Missing water
                  <input
                    className="field"
                    value={pinName}
                    placeholder="Name it, then drop it at the map centre"
                    onChange={(event) => setPinName(event.target.value)}
                  />
                </label>
                <button type="submit" className="btn-ghost">
                  Pin at the centre of the map
                </button>
              </form>
              <p className="px-3 pb-3 text-xs leading-relaxed text-muted-foreground">
                Named waters of at least a hectare, from the UKCEH lakes inventory. Northern Ireland is thin in that set — pin anything missing. A guide means the fishery was written up. Everything else is an honest regional briefing, not a claim the bank was walked.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
