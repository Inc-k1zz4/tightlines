import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CatchEntry = {
  id: string;
  species: string;
  lb: number;
  oz: number;
  lengthCm: number | null;
  bait: string;
  released: boolean;
};

export type Session = {
  id: string;
  waterId: string;
  waterName: string;
  date: string;
  hours: number;
  method: string;
  weather: string;
  rating: number;
  notes: string;
  catches: CatchEntry[];
};

export type WaterNote = {
  text: string;
  access: string;
  species: string;
  updated: string;
};

export type CustomWater = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

type JourneyState = {
  sessions: Session[];
  notes: Record<string, WaterNote>;
  wishlist: string[];
  custom: CustomWater[];
  addSession: (session: Session) => void;
  removeSession: (id: string) => void;
  saveNote: (waterId: string, note: WaterNote) => void;
  toggleWish: (waterId: string) => void;
  addCustom: (water: CustomWater) => void;
  removeCustom: (id: string) => void;
};

export const useJourney = create<JourneyState>()(
  persist(
    (set) => ({
      sessions: [],
      notes: {},
      wishlist: [],
      custom: [],
      addSession: (session) => set((s) => ({ sessions: [session, ...s.sessions] })),
      removeSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),
      saveNote: (waterId, note) => set((s) => ({ notes: { ...s.notes, [waterId]: note } })),
      toggleWish: (waterId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(waterId)
            ? s.wishlist.filter((id) => id !== waterId)
            : [waterId, ...s.wishlist],
        })),
      addCustom: (water) => set((s) => ({ custom: [water, ...s.custom.filter((c) => c.id !== water.id)] })),
      removeCustom: (id) =>
        set((s) => ({
          custom: s.custom.filter((c) => c.id !== id),
          wishlist: s.wishlist.filter((w) => w !== id),
          notes: Object.fromEntries(Object.entries(s.notes).filter(([k]) => k !== id)),
        })),
    }),
    { name: "tightlines-journey", skipHydration: true },
  ),
);
