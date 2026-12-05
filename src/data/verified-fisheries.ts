import type { Dossier } from "./types";

type VerifiedVenueUpdate = Pick<
  Dossier,
  "access" | "ticketInfo" | "bookingUrl" | "officialSource"
>;

/**
 * Venue facts checked against the fishery operator's own pages.
 * Keep this deliberately small: only add a record when an official source
 * supports the claim. Missing prices or rules stay blank rather than guessed.
 */
export const verifiedVenueUpdates: Record<string, VerifiedVenueUpdate> = {
  "rutland water": {
    access: "Confirmed Anglian Water fishery. Bank and boat fly fishing for trout; separate predator permits and seasonal restrictions apply. Fish only permitted banks and follow the current rules.",
    ticketInfo:
      "2026 published trout day permits: £28 sporting (catch and release), £34 four-fish, or £40 eight-fish. Predator day permit: £34. Online day boat: £32; half day: £25. Check the booking page for current availability and any updated prices.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit",
    officialSource: {
      label: "Anglian Water Parks — Rutland Water fishing",
      url: "https://anglianwaterparks.co.uk/rutland-water-park/fishing",
      checkedAt: "2026-12-05",
    },
  },
  "grafham water": {
    access: "Confirmed Anglian Water fishery. Trout and predator fishing are available under separate permits, with boat and bank access subject to method-specific seasonal restrictions.",
    ticketInfo:
      "2026 published trout day permits across the Anglian Water fisheries include £28 sporting (catch and release), £34 four-fish, or £40 eight-fish. Predator day permit: £34. Online day boat: £32; half day: £25. Check the booking page for current availability and any updated prices.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit",
    officialSource: {
      label: "Anglian Water Parks — Grafham Water fishing",
      url: "https://anglianwaterparks.co.uk/grafham-water-park/fishing",
      checkedAt: "2026-12-05",
    },
  },
  "pitsford water": {
    access: "Confirmed Anglian Water fishery. Trout fishing is available from bank or boat; predator fishing has separate rules and restricted dates. Some reservoir areas are not open to anglers.",
    ticketInfo:
      "2026 published trout day permits: £28 sporting (catch and release), £34 four-fish, or £40 eight-fish. Boat hire and predator options are subject to availability and seasonal restrictions. Check the booking page for current prices and dates.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit",
    officialSource: {
      label: "Anglian Water Parks — Pitsford Water fishing",
      url: "https://anglianwaterparks.co.uk/pitsford-water-park/fishing",
      checkedAt: "2026-12-05",
    },
  },
  "draycote water": {
    access: "Confirmed fishery operated through Anglian Water Parks. Bank and boat trout fishing are advertised, with predator fishing also offered. Check the current permit and seasonal rules before travelling.",
    ticketInfo:
      "Current Draycote-specific ticket price was not confirmed on the official fishery overview. Check the operator's live permit page before booking.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit",
    officialSource: {
      label: "Anglian Water Parks — Draycote Water fishing",
      url: "https://anglianwaterparks.co.uk/draycote-water/fishing",
      checkedAt: "2026-12-05",
    },
  },
};
