import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { catalog, displayName } from "@/data/catalog";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { authEnabled } from "@/lib/auth/client";
import { SignInButtons } from "@/lib/auth/gates";
import {
  checkInFishingParty,
  createFishingParty,
  joinFishingParty,
  leaveFishingParty,
  listFishingParties,
  listFishingPartyMessages,
  sendFishingPartyMessage,
} from "@/lib/fishing-parties.server";

type Party = {
  id: string;
  organiserId: string;
  organiserName: string;
  waterId: string;
  waterName: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  maxAnglers: number;
  status: string;
  memberCount: number;
  isMember: boolean;
  isCheckedIn: boolean;
};
type Message = { id: string; displayName: string; message: string; createdAt: string };

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(value));
}

export function FishingPartiesPanel() {
  const { user, isPending } = useCurrentUserState();
  const [parties, setParties] = useState<Party[]>([]);
  const [filter, setFilter] = useState<"all" | "live" | "upcoming" | "mine">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [waterId, setWaterId] = useState(catalog[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState(() => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
    date.setMinutes(0, 0, 0);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [endsAt, setEndsAt] = useState("");
  const [maxAnglers, setMaxAnglers] = useState("6");
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const display = user?.displayName?.trim() || "Angler";

  const refresh = useCallback(async () => {
    try {
      const rows = await listFishingParties();
      setParties(rows as Party[]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load fishing parties.");
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const selected = parties.find((party) => party.id === selectedId) ?? null;
  const visible = useMemo(() => {
    const now = Date.now();
    return parties.filter((party) => {
      const start = new Date(party.startsAt).getTime();
      const end = party.endsAt ? new Date(party.endsAt).getTime() : start + 12 * 60 * 60 * 1000;
      if (filter === "live") return start <= now && end >= now;
      if (filter === "upcoming") return start > now;
      if (filter === "mine") return party.isMember || party.organiserId === user?.id;
      return true;
    });
  }, [parties, filter, user?.id]);

  useEffect(() => {
    if (!selected?.isMember) {
      setMessages([]);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const rows = await listFishingPartyMessages({ data: { partyId: selected.id } });
        if (active) setMessages(rows as Message[]);
      } catch {
        if (active) setMessages([]);
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [selected?.id, selected?.isMember]);

  async function runAction(action: () => Promise<unknown>) {
    setBusy(true);
    setNotice("");
    try {
      await action();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function createParty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const water = catalog.find((item) => item.id === waterId);
    if (!water) return;
    await runAction(async () => {
      const result = await createFishingParty({
        data: {
          waterId: water.id,
          waterName: displayName(water),
          title: title.trim(),
          description: description.trim(),
          startsAt: new Date(startsAt).toISOString(),
          ...(endsAt ? { endsAt: new Date(endsAt).toISOString() } : {}),
          maxAnglers: Number(maxAnglers),
          displayName: display,
        },
      });
      setSelectedId(result.id);
      setTitle("");
      setDescription("");
      setShowCreate(false);
      setFilter("mine");
    });
  }

  async function postMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !message.trim()) return;
    await runAction(async () => {
      await sendFishingPartyMessage({ data: { partyId: selected.id, message: message.trim(), displayName: display } });
      setMessage("");
      const rows = await listFishingPartyMessages({ data: { partyId: selected.id } });
      setMessages(rows as Message[]);
    });
  }

  if (authEnabled && isPending) {
    return <div className="p-5 text-sm text-muted-foreground">Checking your account…</div>;
  }
  if (authEnabled && !user) {
    return (
      <div className="grid justify-items-center gap-3 p-5 text-center">
        <h2 className="font-serif text-lg">Join the angling community</h2>
        <p className="max-w-xs text-sm text-muted-foreground">Sign in to create parties, join sessions and chat with other anglers.</p>
        <SignInButtons />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-3">
        <div>
          <h2 className="font-serif text-lg">Fishing parties</h2>
          <p className="text-xs text-muted-foreground">Find anglers, plan a session and meet at the water</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => { setSelectedId(null); setShowCreate((v) => !v); }}>
          {showCreate ? "Close" : "Create party"}
        </button>
      </div>

      {notice ? <p role="status" className="px-3 py-2 text-sm text-danger">{notice}</p> : null}

      {showCreate ? (
        <form className="grid gap-3 overflow-y-auto p-3" onSubmit={createParty}>
          <label className="grid gap-1 text-sm">Party name
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Saturday carp session" minLength={3} maxLength={100} required />
          </label>
          <label className="grid gap-1 text-sm">Lake or fishery
            <select className="field" value={waterId} onChange={(e) => setWaterId(e.target.value)}>
              {catalog.map((water) => <option key={water.id} value={water.id}>{displayName(water)}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm">Starts
              <input className="field" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm">Ends (optional)
              <input className="field" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} min={startsAt} />
            </label>
          </div>
          <label className="grid gap-1 text-sm">Maximum anglers
            <select className="field" value={maxAnglers} onChange={(e) => setMaxAnglers(e.target.value)}>
              {[2,3,4,5,6,8,10,12,15,20,30].map((n) => <option key={n} value={n}>{n} anglers</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">Details
            <textarea className="field min-h-20" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What are you fishing for? Any plans or kit to share?" maxLength={500} />
          </label>
          <button className="btn-primary" type="submit" disabled={busy}>Publish fishing party</button>
          <p className="text-xs text-muted-foreground">Your party will appear in upcoming sessions and become live when its start time arrives.</p>
        </form>
      ) : selected ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <button type="button" className="chip mb-3" onClick={() => setSelectedId(null)}>← All parties</button>
          <h3 className="font-serif text-xl">{selected.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{selected.waterName}</p>
          <p className="mt-2 text-sm">{dateLabel(selected.startsAt)}{selected.endsAt ? " – " + dateLabel(selected.endsAt) : ""}</p>
          <p className="mt-1 text-sm text-muted-foreground">Organised by {selected.organiserName} · {selected.memberCount}/{selected.maxAnglers} anglers</p>
          {selected.description ? <p className="mt-3 text-sm">{selected.description}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {selected.isMember ? (
              <>
                {!selected.isCheckedIn ? <button type="button" className="btn-primary" disabled={busy} onClick={() => void runAction(() => checkInFishingParty({ data: { partyId: selected.id } }))}>Check in at lake</button> : <span className="chip chip-on">Checked in</span>}
                <button type="button" className="btn-ghost" disabled={busy} onClick={() => void runAction(() => leaveFishingParty({ data: { partyId: selected.id } }).then(() => setSelectedId(null)))}>Leave party</button>
              </>
            ) : <button type="button" className="btn-primary" disabled={busy || selected.memberCount >= selected.maxAnglers} onClick={() => void runAction(() => joinFishingParty({ data: { partyId: selected.id, displayName: display } }))}>Join party</button>}
          </div>
          {selected.isMember ? (
            <section className="mt-5 grid gap-2 border-t border-border pt-3">
              <h4 className="font-medium">Party chat</h4>
              <div className="grid max-h-56 gap-2 overflow-y-auto">
                {messages.length ? messages.slice().reverse().map((item) => <div key={item.id} className="rounded-lg bg-card p-2 text-sm"><span className="font-medium">{item.displayName}</span><p>{item.message}</p><span className="text-xs text-muted-foreground">{dateLabel(item.createdAt)}</span></div>) : <p className="text-sm text-muted-foreground">No messages yet. Say hello to the group.</p>}
              </div>
              <form className="flex gap-2" onSubmit={postMessage}>
                <input className="field min-w-0" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Message the party…" maxLength={1000} />
                <button className="btn-primary" type="submit" disabled={busy || !message.trim()}>Send</button>
              </form>
            </section>
          ) : null}
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto px-3 py-2">
            {([["all","All"],["live","Live now"],["upcoming","Upcoming"],["mine","My parties"]] as const).map(([id,label]) => (
              <button key={id} type="button" className={filter === id ? "chip chip-on" : "chip"} onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
            {visible.length ? visible.map((party) => {
              const now = Date.now();
              const start = new Date(party.startsAt).getTime();
              const end = party.endsAt ? new Date(party.endsAt).getTime() : start + 12 * 60 * 60 * 1000;
              const live = start <= now && end >= now;
              return <li key={party.id}>
                <button type="button" className="row border-b border-border/70" onClick={() => { setSelectedId(party.id); setShowCreate(false); }}>
                  <span className="flex items-center justify-between gap-2"><span className="font-medium">{party.title}</span><span className={live ? "text-xs font-semibold text-danger" : "text-xs text-muted-foreground"}>{live ? "LIVE NOW" : "UPCOMING"}</span></span>
                  <span className="mt-1 block text-sm text-muted-foreground">{party.waterName} · {dateLabel(party.startsAt)}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{party.organiserName} · {party.memberCount}/{party.maxAnglers} anglers{party.isMember ? " · Joined" : ""}</span>
                </button>
              </li>;
            }) : <li className="px-2 py-8 text-center text-sm text-muted-foreground">No {filter === "all" ? "" : filter + " "}parties yet. Create one and invite other anglers.</li>}
          </ul>
        </>
      )}
    </div>
  );
}
