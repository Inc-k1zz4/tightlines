export type Nation = "England" | "Scotland" | "Wales" | "Northern Ireland";

export type RawLake = {
  i: number;
  n: string;
  a: number;
  y: number;
  x: number;
  c: 0 | 1 | 2 | 3;
  g: string;
  t: string;
};

export type SpeciesNote = { name: string; note: string };

export type Dossier = {
  ticketInfo?: string;
  bookingUrl?: string;
  pegMapUrl?: string;
  depthMapUrl?: string;
  fisheryMapUrl?: string;
  officialSource?: { label: string; url: string; checkedAt: string };
  name: string;
  lat: number;
  lng: number;
  aliases?: string[];
  /** Match radius in km. Default 16. */
  radiusKm?: number;
  ha?: number;
  kind: string;
  fishery: string;
  access: string;
  bank: string;
  boat: string;
  depth?: string;
  species: SpeciesNote[];
  summary: string;
  methods: string[];
  seasons: { label: string; text: string }[];
  rules: string[];
  facilities: string[];
  /** Months 1–12 when the water is usually at its best. */
  bestMonths: number[];
  tips: string[];
  watchouts: string[];
};

export type Water = {
  id: string;
  name: string;
  ha: number;
  lat: number;
  lng: number;
  nation: Nation;
  grid: string;
  tag: string;
  dossier: Dossier | null;
  custom?: boolean;
};
