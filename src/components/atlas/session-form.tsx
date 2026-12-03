import { useState } from "react";
import type { CatchEntry, Session } from "@/lib/journey";

const SPECIES = ["Brown trout", "Rainbow trout", "Pike", "Perch", "Roach", "Bream", "Tench", "Carp", "Salmon", "Sea trout"];

type Props = {
  waterId: string;
  waterName: string;
  onSave: (session: Session) => void;
};

export function SessionForm({ waterId, waterName, onSave }: Props) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [hours, setHours] = useState("4");
  const [method, setMethod] = useState("Fly");
  const [weather, setWeather] = useState("");
  const [rating, setRating] = useState(3);
  const [notes, setNotes] = useState("");
  const [species, setSpecies] = useState(SPECIES[0]);
  const [customSpecies, setCustomSpecies] = useState("");
  const [lb, setLb] = useState("");
  const [oz, setOz] = useState("");
  const [bait, setBait] = useState("");
  const [released, setReleased] = useState(true);
  const [catches, setCatches] = useState<CatchEntry[]>([]);
  const [saved, setSaved] = useState(false);

  function addCatch() {
    const name = (species === "Other" ? customSpecies : species).trim();
    if (!name) return;
    setCatches((list) => [
      ...list,
      {
        id: crypto.randomUUID(),
        species: name,
        lb: Number(lb) || 0,
        oz: Number(oz) || 0,
        lengthCm: null,
        bait: bait.trim(),
        released,
      },
    ]);
    setLb("");
    setOz("");
    setBait("");
  }

  function save() {
    const hoursNum = Number(hours);
    onSave({
      id: crypto.randomUUID(),
      waterId,
      waterName,
      date,
      hours: Number.isFinite(hoursNum) && hoursNum > 0 ? hoursNum : 0,
      method: method.trim() || "Not noted",
      weather: weather.trim(),
      rating,
      notes: notes.trim(),
      catches,
    });
    setCatches([]);
    setNotes("");
    setSaved(true);
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="grid gap-1 text-sm">
          Date
          <input className="field" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm">
          Hours
          <input
            className="field"
            inputMode="decimal"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Method
        <input className="field" value={method} onChange={(e) => setMethod(e.target.value)} />
      </label>
      <label className="grid gap-1 text-sm">
        Weather
        <input
          className="field"
          value={weather}
          placeholder="Wind, light, temperature"
          onChange={(e) => setWeather(e.target.value)}
        />
      </label>
      <fieldset className="grid gap-1">
        <legend className="text-sm">How was it?</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={value <= rating ? "chip chip-on min-w-11" : "chip min-w-11"}
              aria-pressed={value === rating}
              onClick={() => setRating(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm">
        Notes
        <textarea className="field min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      <fieldset className="grid gap-2 rounded-lg border border-border p-3">
        <legend className="px-1 text-sm">A fish, if you want it on the card</legend>
        <label className="grid gap-1 text-sm">
          Species
          <select className="field" value={species} onChange={(e) => setSpecies(e.target.value)}>
            {SPECIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
            <option>Other</option>
          </select>
        </label>
        {species === "Other" ? (
          <input
            className="field"
            placeholder="Species"
            value={customSpecies}
            onChange={(e) => setCustomSpecies(e.target.value)}
          />
        ) : null}
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            lb
            <input className="field" inputMode="numeric" value={lb} onChange={(e) => setLb(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm">
            oz
            <input className="field" inputMode="numeric" value={oz} onChange={(e) => setOz(e.target.value)} />
          </label>
        </div>
        <label className="grid gap-1 text-sm">
          Bait or fly
          <input className="field" value={bait} onChange={(e) => setBait(e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={released} onChange={(e) => setReleased(e.target.checked)} />
          Returned
        </label>
        <button type="button" className="btn-ghost" onClick={addCatch}>
          Add this fish
        </button>
        {catches.length > 0 ? (
          <ul className="grid gap-1 text-sm">
            {catches.map((fish) => (
              <li key={fish.id} className="flex items-center justify-between gap-2">
                <span>
                  {fish.species}
                  {fish.lb || fish.oz ? ` · ${fish.lb} lb ${fish.oz} oz` : ""}
                  {fish.released ? " · returned" : ""}
                </span>
                <button
                  type="button"
                  className="text-danger"
                  onClick={() => setCatches((list) => list.filter((item) => item.id !== fish.id))}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </fieldset>

      <button type="submit" className="btn-primary">
        Save session
      </button>
      {saved ? <p className="text-sm text-muted-foreground">Saved on this phone. Nothing was uploaded.</p> : null}
    </form>
  );
}
