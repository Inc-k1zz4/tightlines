import { catalog, displayName } from "@/data/catalog";
import { formatWeight, totalOz } from "@/lib/geo";
import { useJourney } from "@/lib/journey";

export function JourneyPanel({ onOpen }: { onOpen: (id: string) => void }) {
  const sessions = useJourney((s) => s.sessions);
  const custom = useJourney((s) => s.custom);
  const wantedIds = useJourney((s) => s.wishlist);
  const removeSession = useJourney((s) => s.removeSession);

  const waters = new Set(sessions.map((session) => session.waterId));
  const hours = sessions.reduce((sum, session) => sum + (session.hours || 0), 0);
  const fish = sessions.reduce((sum, session) => sum + session.catches.length, 0);
  const best = new Map<string, { species: string; lb: number; oz: number; water: string }>();
  for (const session of sessions) {
    for (const fish of session.catches) {
      const key = fish.species.toLowerCase();
      const prev = best.get(key);
      if (!prev || totalOz(fish.lb, fish.oz) > totalOz(prev.lb, prev.oz)) {
        best.set(key, { species: fish.species, lb: fish.lb, oz: fish.oz, water: session.waterName });
      }
    }
  }
  const bests = [...best.values()].sort((a, b) => totalOz(b.lb, b.oz) - totalOz(a.lb, a.oz));
  const wanted = wantedIds.map((id) => {
    const known = catalog.find((water) => water.id === id);
    if (known) return { id, name: displayName(known), nation: known.nation };
    const pin = custom.find((water) => water.id === id);
    if (pin) return { id, name: pin.name, nation: "Your pin" };
    return null;
  }).filter((water) => water != null);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
      <h2 className="font-serif text-3xl">Your fishing</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Kept on this device only. Clearing the browser clears the book.
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-2">
        <Stat label="Waters" value={String(waters.size)} />
        <Stat label="Sessions" value={String(sessions.length)} />
        <Stat label="Hours" value={String(Math.round(hours))} />
        <Stat label="Fish noted" value={String(fish)} />
      </dl>

      {bests.length > 0 ? (
        <section className="mt-6">
          <h3 className="text-sm font-semibold">Best of each</h3>
          <ul className="mt-2 grid gap-2">
            {bests.map((item) => (
              <li key={item.species} className="rounded-lg border border-border px-3 py-2 text-sm">
                <span className="font-medium">{item.species}</span>
                <span className="text-muted-foreground">
                  {" "}
                  · {formatWeight(item.lb, item.oz)} · {item.water}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-6">
        <h3 className="text-sm font-semibold">Sessions</h3>
        {sessions.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Open a lake, go to Yours, and log the day. Blanks count.
          </p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {sessions.map((session) => (
              <li key={session.id} className="rounded-lg border border-border p-3">
                <button type="button" className="text-left" onClick={() => onOpen(session.waterId)}>
                  <p className="font-medium">{session.waterName}</p>
                  <p className="text-sm text-muted-foreground">
                    {session.date} · {session.hours} h · {session.method} · {session.catches.length} fish
                  </p>
                </button>
                <button type="button" className="mt-2 text-sm text-danger" onClick={() => removeSession(session.id)}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h3 className="text-sm font-semibold">Want to fish</h3>
        {wanted.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Mark a lake from its Yours tab.</p>
        ) : (
          <ul className="mt-2 grid gap-1">
            {wanted.map((water) => (
              <li key={water.id}>
                <button type="button" className="row" onClick={() => onOpen(water.id)}>
                  <span>{water.name}</span>
                  <span className="text-sm text-muted-foreground">{water.nation}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-serif text-2xl">{value}</dd>
    </div>
  );
}
