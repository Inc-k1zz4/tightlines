import type { Dossier } from "./types";

type VerifiedVenueUpdate = Pick<
  Dossier,
  "access" | "ticketInfo" | "bookingUrl" | "pegMapUrl" | "officialSource" | "fishery" | "species"
>;

/**
 * Venue facts checked against the fishery operator's own pages.
 * Keep this deliberately small: only add a record when an official source
 * supports the claim. Missing prices or rules stay blank rather than guessed.
 */
export const verifiedVenueUpdates: Record<string, VerifiedVenueUpdate> = {
  "rutland water": {
    species: [
      { name: "Rainbow trout", note: "Stocked by the fishery; fly fishing only." },
      { name: "Brown trout", note: "A recognised fishery species; brown trout are protected by catch-and-release rules." },
      { name: "Pike", note: "Targeted under separate seasonal predator permits." },
      { name: "Perch", note: "Confirmed predator species." },
      { name: "Zander", note: "A recognised predator species at Rutland." },
    ],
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
    species: [
      { name: "Rainbow trout", note: "Stocked by the fishery." },
      { name: "Brown trout", note: "Included in the operator's 2026 stocking programme." },
      { name: "Pike", note: "Available under separate predator permits." },
      { name: "Perch", note: "Confirmed predator species." },
      { name: "Zander", note: "Confirmed predator species." },
    ],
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
    species: [
      { name: "Rainbow trout", note: "Stocked by the fishery." },
      { name: "Brown trout", note: "Stocked by the fishery." },
      { name: "Pike", note: "Available under separate predator permits and seasonal rules." },
      { name: "Perch", note: "Confirmed predator species." },
    ],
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
    species: [
      { name: "Rainbow trout", note: "Stocked by the fishery." },
      { name: "Brown trout", note: "Included in the operator's 2026 stocking programme." },
      { name: "Pike", note: "Available under separate boat-only predator permits." },
      { name: "Perch", note: "Included in the operator's predator fishery rules." },
      { name: "Zander", note: "Included in the operator's predator fishery rules." },
    ],
    access: "Confirmed fishery operated through Anglian Water Parks. Bank and boat trout fishing are advertised, with predator fishing also offered. Check the current permit and seasonal rules before travelling.",
    ticketInfo:
      "2026 predator day permit: £34. Day boat: £32; half day: £25. Predator season permit: £420 across the Anglian Water group waters. Trout day-ticket prices are listed on the operator's permit page. Predator fishing is boat-only and seasonal.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit",
    officialSource: {
      label: "Anglian Water Parks — Draycote Water fishing and predator permits",
      url: "https://anglianwaterparks.co.uk/draycote-water/predator-fishing",
      checkedAt: "2026-12-05",
    },
  },,
  "chew valley lake": {
    fishery: "Confirmed stocked trout fly fishery. Limited pike fishing is separately controlled and requires advance booking.",
    access: "Bristol Water permit required for angling. Bank and boat fishing are offered; access restrictions and exclusion zones apply. Public access is limited to designated paths and areas.",
    species: [
      { name: "Rainbow trout", note: "Stocked fish; confirmed by Bristol Water." },
      { name: "Brown trout", note: "Present, with official catch records." },
      { name: "Pike", note: "Special, limited-date pike fishing; check the current booking window and rules." },
    ],
    ticketInfo:
      "2027 published bank permits: £38 full eight-fish, £31 full two-fish sporting/catch-and-release, or £30 concession sporting. Boat permits: £64 full eight-fish or £56 full two-fish sporting/catch-and-release. A 50p online admin fee applies.",
    bookingUrl: "https://bristolwater.clubmate.co.uk/memberarea/bookings",
    officialSource: {
      label: "Bristol Water Fisheries — Chew Valley Lake",
      url: "https://www.bristolwaterfisheries.com/lakes/chew-valley-lake/activities",
      checkedAt: "2026-12-05",
    },
  },
  "blagdon lake": {
    fishery: "Confirmed stillwater trout fly fishery. Special pike-fly sessions are separate, limited offerings rather than general pike access.",
    access: "Bristol Water permit required for fishing. Bank and boat fishing are available to permit holders; most of the shoreline is not open public access. Boats should be booked in advance.",
    species: [
      { name: "Trout", note: "The operator identifies Blagdon as a stillwater trout fishery and publishes trout catch records." },
    ],
    ticketInfo:
      "2027 published bank permits for Blagdon and Chew: £38 full eight-fish, £31 full two-fish sporting/catch-and-release, or £30 concession sporting. Boat permits: £64 full eight-fish or £56 full two-fish sporting/catch-and-release. A 50p online admin fee applies.",
    bookingUrl: "https://bristolwater.clubmate.co.uk/memberarea/bookings",
    officialSource: {
      label: "Bristol Water Fisheries — About Blagdon Lake",
      url: "https://www.bristolwaterfisheries.com/lakes/blagdon-lake",
      checkedAt: "2026-12-05",
    },
  },
  "bewl water": {
    fishery: "Confirmed stocked stillwater trout and predator fishery, with separate seasonal options for trout, pike and perch.",
    access: "Day tickets and season permits are available. Bank fishing is fly-only; boats allow other methods subject to the permit. Environment Agency rod licence required.",
    species: [
      { name: "Rainbow trout", note: "Regularly stocked by the fishery." },
      { name: "Brown trout", note: "Listed by Bewl Water in its fishery FAQs." },
      { name: "Pike", note: "Predator season runs 31 October 2026 to 22 February 2027." },
      { name: "Perch", note: "Listed as a target predator species by the fishery." },
    ],
    ticketInfo:
      "Published 2026/27 prices: bank fly catch-and-release £27.50; two-trout ticket £32.50; eight-trout permit £37.50. Full-day boat hire £32.50 for one angler or £50 for two to three anglers. Fly season ticket £800. Check live availability before travelling.",
    bookingUrl: "https://www.bewlwater.co.uk/fishing/trout-fishing",
    officialSource: {
      label: "Bewl Water — Trout fishing and tickets",
      url: "https://www.bewlwater.co.uk/fishing/trout-fishing",
      checkedAt: "2026-12-05",
    },
  },
  "farmoor reservoir": {
    fishery: "Confirmed trout fishery with two reservoirs: one catch-and-release water and one water with take-home permits.",
    access: "Open year-round. Bank and boat fishing are offered. Book in advance by telephone; day tickets may be paid on arrival. Environment Agency rod licence required.",
    species: [
      { name: "Rainbow trout", note: "Listed by Thames Water." },
      { name: "Brown trout", note: "Listed by Thames Water." },
      { name: "Blue trout", note: "Listed by Thames Water." },
    ],
    ticketInfo:
      "Published prices: Farmoor 2 take-home four-fish full-day permit £34; two-fish last-seven-hours permit £24. Catch-and-release full day £32 or half day £25. Full-day boat hire £25 or half day £20. Phone 07747 640 707 to book.",
    officialSource: {
      label: "Thames Water — Farmoor Fishery",
      url: "https://www.thameswater.co.uk/about-us/community/days-out/farmoor-fishery",
      checkedAt: "2026-12-05",
    },
  },
  "llyn brenig": {
    fishery: "Confirmed stocked trout and seasonal pike fishery. Trout fishing is fly-only; pike fishing has separate bank, boat and night permits.",
    access: "Fishing is by permit. Main fishing shop and visitor centre provide permits; advance online booking is recommended. The west shore is currently temporarily closed due to low water and exposed deep mud.",
    species: [
      { name: "Rainbow trout", note: "Stocked weekly during the main March–September season." },
      { name: "Brown trout", note: "Present; the operator states brown trout must be returned." },
      { name: "Pike", note: "Seasonal pike fishing, with all pike returned." },
    ],
    ticketInfo:
      "2026 published trout prices: full day £28.50; part day £22; concession full day £27; concession part day £21. Winter full day £16. Night pike peg: £52 per angler for two rods, with extra rods charged separately. Check the live booking calendar for current permits.",
    bookingUrl: "https://widget.eola.co/940/7dbe6ee9-b0e1-4220-bcbe-f3ed9581efef",
    pegMapUrl: "https://llynbrenig.com/wp-content/uploads/2026/09/Pike-Fishing-Pegs-Info-and-Map.pdf",
    officialSource: {
      label: "Llyn Brenig — Fishing information",
      url: "https://llynbrenig.com/llyn-brenig-fishing/",
      checkedAt: "2026-12-05",
    },
  },
  "alton water": {
    fishery: "Confirmed coarse and predator fishery, with day and season permits.",
    access: "Anglian Water permit and current Environment Agency rod licence required. Day permits are sold through the operator's permit system and local tackle outlets. Season permit holders have dawn-to-dusk and 24-hour options.",
    species: [
      { name: "Roach", note: "A noted target species, including specimen fish." },
      { name: "Bream", note: "Shoals remain present according to the operator." },
      { name: "Carp", note: "Mirror and common carp have been stocked." },
      { name: "Pike", note: "Predator fishing is offered under separate permit rules." },
    ],
    ticketInfo:
      "Live permit page lists an adult day ticket at £12 and concession day ticket at £8. Coarse fishing is available year-round; predator deadbait and lure seasons have separate dates. Older season-permit prices on the information page are not treated as current.",
    bookingUrl: "https://anglianwaterparks.co.uk/bookings-permit/select-permit/1/fishing/168/coarse/new",
    officialSource: {
      label: "Anglian Water Parks — Alton Water coarse fishing",
      url: "https://anglianwaterparks.co.uk/alton-water-park/fishing/coarse-fishing",
      checkedAt: "2026-12-05",
    },
  }
};
