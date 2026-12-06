import { useEffect, useMemo, useState } from "react";
import { displayName, fishingProfile } from "@/data/catalog";
import type { Water } from "@/data/types";
import { compass, formatHa, formatWeight, licenceLine, solunar } from "@/lib/geo";
import { useJourney, type Session } from "@/lib/journey";
import { SessionForm } from "./session-form";
import { FishingParties } from "./fishing-parties";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TABS = [
  ["brief", "Brief"],
  ["fishing", "Fishing"],
  ["bank", "Bank"],
  ["yours", "Yours"],
  ["parties", "Parties"],
] as const;

type Tab = (typeof TABS)[number][0];

function weatherLabel(code: number) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Cloud";
  if (code <= 48) return "Fog";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  return "Storms";
}

export function LakePanel({ water, onBack }: { water: Water; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>("brief");
  const profile = fishingProfile(water);
  const title = displayName(water);
  const wished = useJourney((s) => s.wishlist.includes(water.id));
  const toggleWish = useJourney((s) => s.toggleWish);
  const allSessions = useJourney((s) => s.sessions);
  const sessions = useMemo(
    () => allSessions.filter((session) => session.waterId === water.id),
    [allSessions, water.id],
  );
  const note = useJourney((s) => s.notes[water.id]);
  const saveNote = useJourney((s) => s.saveNote);
  const addSession = useJourney((s) => s.addSession);
  const removeSession = useJourney((s) => s.removeSession);
  const removeCustom = useJourney((s) => s.removeCustom);
  const [month, setMonth] = useState<number | null>(null);
  const [sky, setSky] = useState<ReturnType<typeof solunar> | null>(null);
  const [forecast, setForecast] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    setMonth(now.getMonth() + 1);
    setSky(solunar(now));
  }, [water.id]);

  useEffect(() => {
    const ctrl = new AbortController();
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${water.lat}&longitude=${water.lng}` +
      `&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m` +
      `&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max` +
      `&timezone=Europe%2FLondon&forecast_days=1&wind_speed_unit=mph`;
    fetch(url, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("weather"))))
      .then((data) => {
        const current = data.current;
        const day = data.daily;
        if (!current) return;
        const high = day?.temperature_2m_max?.[0];
        const low = day?.temperature_2m_min?.[0];
        setForecast(
          `${Math.round(current.temperature_2m)}°C, ${weatherLabel(current.weather_code).toLowerCase()}, ` +
            `${compass(current.wind_direction_10m)} ${Math.round(current.wind_speed_10m)} mph` +
            (high != null && low != null ? `. Today ${Math.round(low)}–${Math.round(high)}°C.` : "."),
        );
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setForecast("Live weather did not load. The forecast is not part of the fishing advice.");
      });
    return () => ctrl.abort();
  }, [water.lat, water.lng]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start gap-2 border-b border-border px-4 py-3">
        <button type="button" className="btn-ghost shrink-0" onClick={onBack}>
          Back
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-2xl leading-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {water.nation} · {formatHa(water.ha)} · {water.grid}
          </p>
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto px-3 py-2" role="tablist" aria-label="Lake sections">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "chip chip-on" : "chip"}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8" role="tabpanel">
        {tab === "brief" ? (
          <div className="grid gap-4">
            <p className="text-base leading-relaxed">{profile.summary}</p>
            {!water.dossier ? (
              <p className="rounded-lg bg-muted px-3 py-2 text-sm leading-relaxed">
                No site-by-site guide for this one. What follows is the pattern for this kind of water, plus whatever you write in Yours.
              </p>
            ) : null}
            <dl className="grid gap-2 text-sm">
              <Fact label="Kind" value={profile.kind} />
              <Fact label="Fishery" value={profile.fishery} />
              <Fact
                label="Data status"
                value={
                  profile.officialSource
                    ? `Official fishery source checked ${profile.officialSource.checkedAt}`
                    : "Fishery details not yet checked against an official operator or club source"
                }
              />
              {profile.depth ? <Fact label="Depth" value={profile.depth} /> : null}
              {water.dossier && water.dossier.name !== water.name ? (
                <Fact label="Mapped as" value={water.name} />
              ) : null}
            </dl>
            {profile.officialSource ? (
              <section className="rounded-lg border border-border bg-card p-3 text-sm">
                <h3 className="font-semibold">Official fishery information</h3>
                <a
                  className="mt-1 inline-flex font-medium underline underline-offset-4"
                  href={profile.officialSource.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {profile.officialSource.label}
                </a>
                <p className="mt-1 text-xs text-muted-foreground">
                  Checked {profile.officialSource.checkedAt}
                </p>
              </section>
            ) : null}
            <div>
              <h3 className="mb-2 text-sm font-semibold">Usually worth the trip</h3>
              <div className="flex flex-wrap gap-1">
                {MONTHS.map((label, index) => {
                  const on = profile.bestMonths.includes(index + 1);
                  const now = month === index + 1;
                  return (
                    <span key={label} className={on ? "month month-on" : "month"} data-now={now ? "true" : undefined}>
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>
            <section>
              <h3 className="mb-2 text-sm font-semibold">Species</h3>
              <ul className="grid gap-2">
                {profile.species.map((fish) => (
                  <li key={fish.name}>
                    <p className="font-medium">{fish.name}</p>
                    <p className="text-sm text-muted-foreground">{fish.note}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-lg border border-border bg-card p-3 text-sm">
              <h3 className="font-semibold">On the bank today</h3>
              <p className="mt-1">{forecast || "Fetching the wind…"}</p>
              {sky ? (
                <p className="mt-2 text-muted-foreground">
                  {sky.name}, about {sky.illumination}% lit. Major bite windows {sky.major.join(" and ")}. Minor {sky.minor.join(" and ")}. A sketch, not a promise.
                </p>
              ) : null}
            </section>
            <p className="text-sm text-muted-foreground">{licenceLine(water.nation)}</p>
            <section className="rounded-lg border border-border bg-card p-3 text-sm">
              <h3 className="font-semibold">Check the source record</h3>
              <p className="mt-1 text-muted-foreground">
                The mapped name, position and surface area are inventory data, not confirmation that the water is a fishery or that fishing is permitted. Check the official UK Lakes Portal for the latest available lake record.
              </p>
              <a
                className="mt-2 inline-flex font-medium underline underline-offset-4"
                href="https://uklakes.ceh.ac.uk/"
                target="_blank"
                rel="noreferrer"
              >
                Open UK Lakes Portal
              </a>
            </section>
          </div>
        ) : null}

        {tab === "fishing" ? (
          <div className="grid gap-4">
            <section>
              <h3 className="mb-2 text-sm font-semibold">Methods</h3>
              <ul className="grid list-disc gap-1 pl-5 text-sm">
                {profile.methods.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-semibold">Season</h3>
              <ul className="grid gap-3">
                {profile.seasons.map((item) => (
                  <li key={item.label}>
                    <p className="font-medium">{item.label}</p>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-semibold">Worth knowing</h3>
              <ul className="grid list-disc gap-1 pl-5 text-sm">
                {profile.tips.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {tab === "bank" ? (
          <div className="grid gap-4 text-sm">
            <Fact label="Access" value={profile.access} />
            {profile.ticketInfo ? <Fact label="Tickets and prices" value={profile.ticketInfo} /> : null}
            {profile.bookingUrl ? (
              <a
                className="inline-flex font-medium underline underline-offset-4"
                href={profile.bookingUrl}
                target="_blank"
                rel="noreferrer"
              >
                Check permits and book
              </a>
            ) : null}
            {profile.pegMapUrl ? (
              <a
                className="inline-flex font-medium underline underline-offset-4"
                href={profile.pegMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open official peg map
              </a>
            ) : null}
            {profile.depthMapUrl ? (
              <a
                className="inline-flex font-medium underline underline-offset-4"
                href={profile.depthMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open depth map
              </a>
            ) : null}
            {profile.fisheryMapUrl ? (
              <a
                className="inline-flex font-medium underline underline-offset-4"
                href={profile.fisheryMapUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open fishery map
              </a>
            ) : null}
            <Fact label="Bank" value={profile.bank} />
            <Fact label="Boat" value={profile.boat} />
            <section>
              <h3 className="mb-2 font-semibold">Rules</h3>
              <ul className="grid list-disc gap-1 pl-5">
                {profile.rules.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-2 font-semibold">Facilities</h3>
              <ul className="grid list-disc gap-1 pl-5">
                {profile.facilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-2 font-semibold">Watch</h3>
              <ul className="grid list-disc gap-1 pl-5">
                {profile.watchouts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {tab === "parties" ? <FishingParties water={water} /> : null}

        {tab === "yours" ? (
          <Yours
            water={water}
            title={title}
            wished={wished}
            noteText={note?.text ?? ""}
            noteAccess={note?.access ?? ""}
            noteSpecies={note?.species ?? ""}
            sessions={sessions}
            onWish={() => toggleWish(water.id)}
            onSaveNote={(text, access, species) =>
              saveNote(water.id, {
                text,
                access,
                species,
                updated: new Date().toISOString(),
              })
            }
            onSaveSession={addSession}
            onRemoveSession={removeSession}
            onRemove={() => {
              removeCustom(water.id);
              onBack();
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}

function Yours({
  water,
  title,
  wished,
  noteText,
  noteAccess,
  noteSpecies,
  sessions,
  onWish,
  onSaveNote,
  onSaveSession,
  onRemoveSession,
  onRemove,
}: {
  water: Water;
  title: string;
  wished: boolean;
  noteText: string;
  noteAccess: string;
  noteSpecies: string;
  sessions: Session[];
  onWish: () => void;
  onSaveNote: (text: string, access: string, species: string) => void;
  onSaveSession: (session: Session) => void;
  onRemoveSession: (id: string) => void;
  onRemove: () => void;
}) {
  const [text, setText] = useState(noteText);
  const [access, setAccess] = useState(noteAccess);
  const [species, setSpecies] = useState(noteSpecies);

  useEffect(() => {
    setText(noteText);
    setAccess(noteAccess);
    setSpecies(noteSpecies);
  }, [water.id, noteText, noteAccess, noteSpecies]);

  return (
    <div className="grid gap-4">
      <button type="button" className={wished ? "btn-primary" : "btn-ghost"} onClick={onWish}>
        {wished ? "On your list" : "Save for later"}
      </button>
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSaveNote(text.trim(), access.trim(), species.trim());
        }}
      >
        <label className="grid gap-1 text-sm">
          What you found
          <textarea className="field min-h-20" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          Access, as you learned it
          <input className="field" value={access} onChange={(e) => setAccess(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          Species you actually saw
          <input className="field" value={species} onChange={(e) => setSpecies(e.target.value)} />
        </label>
        <button type="submit" className="btn-ghost">
          Save notes
        </button>
      </form>
      {sessions.length > 0 ? (
        <ul className="grid gap-2">
          {sessions.map((session) => (
            <li key={session.id} className="rounded-lg border border-border p-3 text-sm">
              <p className="font-medium">
                {session.date} · {session.hours} h · {session.method}
              </p>
              {session.notes ? <p className="mt-1">{session.notes}</p> : null}
              {session.catches.length > 0 ? (
                <ul className="mt-1 text-muted-foreground">
                  {session.catches.map((fish) => (
                    <li key={fish.id}>
                      {fish.species} · {formatWeight(fish.lb, fish.oz)}
                      {fish.bait ? ` · ${fish.bait}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-muted-foreground">Blank, or nothing recorded.</p>
              )}
              <button type="button" className="mt-2 text-danger" onClick={() => onRemoveSession(session.id)}>
                Delete session
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No sessions here yet.</p>
      )}
      <SessionForm waterId={water.id} waterName={title} onSave={onSaveSession} />
      {water.custom ? (
        <button type="button" className="text-sm text-danger" onClick={onRemove}>
          Remove this pin
        </button>
      ) : null}
    </div>
  );
}
