import type { Dossier } from "./types";

type Brief = Omit<Dossier, "name" | "lat" | "lng" | "aliases" | "radiusKm" | "ha" | "depth">;

const commonWatch = [
  "A mapped outline is not a right of way, a launching slip, or a right to fish.",
  "Banks change with the level. What was a path last month may be private ground or deep water.",
];

export const briefs: Record<string, Brief> = {
  hl: {
    kind: "Highland loch",
    fishery: "Wild brown trout, sometimes ferox, salmon or sea trout",
    access: "Permission varies — estate, club, or hotel. Do not assume it is open.",
    bank: "Sometimes, where the ground allows",
    boat: "Often the only way to cover it",
    species: [
      { name: "Brown trout", note: "The default fish. Size follows the feeding, not the postcard." },
      { name: "Ferox trout", note: "Possible in the deeper, larger lochs. A rare fish, not a target to kill." },
    ],
    summary:
      "Highland lochs are wild trout water until a permit says otherwise. Stocked rainbows are the exception, usually at a named fishery with a hut.",
    methods: [
      "Traditional wet flies and a bushy dry on the wave",
      "A sinking line only where the rules allow it",
      "Spinning where the permit allows, more often for salmon than trout",
    ],
    seasons: [
      { label: "15 Mar–6 Oct", text: "The usual Scottish brown-trout season. Confirm locally before you travel in March or October." },
      { label: "May–June", text: "The classic rise, if the weather settles. Hatches are a bonus, not a promise." },
      { label: "Salmon", text: "If the loch is on a salmon system, district dates apply and are often shorter than the trout season." },
    ],
    rules: [
      "Assume you need permission from an estate, association, or hotel.",
      "Many beats are boat-only, with a ghillie, and booked ahead.",
      "Kill limits, barbless hooks, and fly-only rules are common even on wild water.",
    ],
    facilities: ["Often none. The nearest shop may be a long drive.", "A bothy or hotel pier is a luxury, not the standard."],
    bestMonths: [5, 6, 7, 8, 9],
    tips: [
      "Fish the windward shore, where the wave concentrates food.",
      "A flat, bright day on a big loch is hard work. A ripple is your friend.",
      "Ask in the village what took fish last week. Local pattern names matter more than a catalogue.",
    ],
    watchouts: [
      ...commonWatch,
      "Weather turns quickly. A loch that was flat at breakfast can be unsafe for a small boat by lunch.",
    ],
  },
  sl: {
    kind: "Scottish loch",
    fishery: "Brown trout, with pike on the richer waters",
    access: "Club, estate, or fishery ticket. Check before you rig up.",
    bank: "Often possible on the roadside shores",
    boat: "Worth it once the loch gets big",
    species: [
      { name: "Brown trout", note: "Still the main fish on most southern and central lochs." },
      { name: "Pike", note: "Present in many lower, richer lochs. They change how you fish the margins." },
    ],
    summary:
      "South of the true Highlands the lochs are more mixed: roadside trout water, a few well-run stocked fisheries, and pike lochs with a head of coarse fish.",
    methods: ["Wet fly and dry fly", "Spinning for pike where permitted", "A boat if you want to reach the drifts"],
    seasons: [
      { label: "Trout", text: "Wild brown trout traditionally 15 March to 6 October in Scotland." },
      { label: "Pike", text: "Often a winter sport on the richer lochs. Some waters close pike fishing in the trout season." },
    ],
    rules: [
      "Permission is required. Scotland has no national rod licence to fall back on.",
      "Stocked fisheries publish their own rules, bag limits, and boat hours. Read them.",
    ],
    facilities: ["Town lochs may have a pier and a permit outlet.", "Hill lochs usually have neither."],
    bestMonths: [4, 5, 6, 7, 8, 9],
    tips: [
      "If you can see the bottom across a shallow bay, trout will see you too.",
      "Pike anglers should carry long forceps and a big net, and kneel, not stand, in a boat.",
    ],
    watchouts: commonWatch,
  },
  rs: {
    kind: "Reservoir",
    fishery: "Either stocked trout or a coarse-club water — confirm which",
    access: "Day ticket, club book, or closed. The dam is not an invitation.",
    bank: "Usually the main method",
    boat: "Hired boats on the larger trout reservoirs",
    species: [
      { name: "Rainbow trout", note: "The usual stock fish where a trout ticket is sold." },
      { name: "Brown trout", note: "Stocked alongside rainbows, or wild in the upland reservoirs." },
      { name: "Coarse fish", note: "On non-trout reservoirs: pike, perch, bream, roach, tench or carp, depending on the water." },
    ],
    summary:
      "A reservoir is a working water body first. Some are excellent ticket trout fisheries. Others are club coarse waters, nature reserves, or simply closed.",
    methods: [
      "Bank fishing with a floating line and a team of lures or nymphs, on trout tickets",
      "Boat drifts across the wind on the larger trout waters",
      "Feeder, float or deadbait on coarse reservoirs, only if that is what the permit is for",
    ],
    seasons: [
      { label: "Trout tickets", text: "Many English and Welsh stocked reservoirs fish from March into November, some all year. Bags and hook rules change each season." },
      { label: "Coarse", text: "The river close season does not automatically apply to stillwaters, but the club’s own dates do." },
    ],
    rules: [
      "Buy the current permit and fish only the banks it names.",
      "Nature-reserve ends of reservoirs are often closed, even if the map shows water.",
      "Boats are hired, not brought, unless the fishery says otherwise.",
    ],
    facilities: ["Larger ticket waters: car park, toilets, sometimes a lodge.", "Upland dams: a lay-by and a long walk."],
    bestMonths: [4, 5, 6, 7, 9, 10],
    tips: [
      "On trout reservoirs, start on the bank the wind is blowing toward.",
      "Clear, calm days favour a longer leader and a smaller fly. A big wave lets you fish closer.",
      "Check the level. A falling reservoir pulls fish with the water; a rising one floods new ground.",
    ],
    watchouts: [
      ...commonWatch,
      "Dams, valve towers and spillways are not fishing spots. Stay off structures.",
    ],
  },
  tn: {
    kind: "Tarn or fell water",
    fishery: "Small wild brown trout",
    access: "Foot access, often a permit from a local association or the estate",
    bank: "Yes — this is walk-and-cast water",
    boat: "No",
    species: [{ name: "Brown trout", note: "Usually small, perfectly formed, and easily spooked in clear water." }],
    summary:
      "Tarns and small fell waters are short-session places. The walk is part of the fishing, and the trout are wild.",
    methods: ["A single dry fly or a small wet fly", "Light tackle, short casts, knees down"],
    seasons: [
      { label: "April–September", text: "Settled days after the worst of the snowmelt. Evenings fish better than bright middays." },
    ],
    rules: [
      "A hill path is not proof the fishing is free.",
      "Keep to the path on the way in. Blanket bog and rare plants are easily cut up.",
      "Kill nothing you do not mean to eat, and nothing the permit forbids.",
    ],
    facilities: ["None at the water. Park where you are allowed, not in a passing place."],
    bestMonths: [4, 5, 6, 7, 8, 9],
    tips: [
      "If the tarn is flat and the sky is bright, fish the ripple under the far shore or wait for cloud.",
      "One good trout from a tarn is a proper result.",
    ],
    watchouts: [...commonWatch, "Fell weather and a dead phone battery are the real hazards. Tell someone where you have gone."],
  },
  wl: {
    kind: "Welsh lake",
    fishery: "Wild brown trout in the hills; ticket trout or coarse fish lower down",
    access: "Club, Welsh Water, an estate, or a day ticket. Confirm.",
    bank: "Usually",
    boat: "On the larger ticket reservoirs",
    species: [
      { name: "Brown trout", note: "The native fish of the upland llyns." },
      { name: "Rainbow trout", note: "Stocked in several of the larger ticket reservoirs." },
      { name: "Pike and coarse fish", note: "On the richer lowland lakes, not in the acid hill llyns." },
    ],
    summary:
      "Wales splits cleanly. High llyns are small wild-trout places. The big reservoirs are organised ticket waters, and a few lowland lakes are coarse and pike.",
    methods: ["Dry fly and wet fly on the llyns", "Lure and nymph on stocked reservoirs", "Deadbait or lure for pike only where the rules allow"],
    seasons: [
      { label: "Spring to autumn", text: "Upland llyns wake up once the water has a little colour and warmth, often from April." },
      { label: "Reservoir tickets", text: "Follow the fishery’s own opening, bag and hook rules." },
    ],
    rules: [
      "England and Wales rod licence, plus the fishery permit.",
      "Some llyns sit in Eryri or the Beacons. Parking and path rules are part of the day.",
    ],
    facilities: ["Ticket reservoirs often have a car park and toilets.", "Hill llyns do not."],
    bestMonths: [4, 5, 6, 7, 8, 9],
    tips: [
      "A west wind on an upland llyn can make the downwind bank the only comfortable place to stand.",
      "If the water is gin clear, lengthen the leader before you change the fly.",
    ],
    watchouts: commonWatch,
  },
  ni: {
    kind: "Irish lough",
    fishery: "Coarse and pike on the great loughs; brown trout on the upland reservoirs",
    access: "DAERA rod licence plus a permit, club card, or estate let",
    bank: "Limited on the great loughs",
    boat: "The serious way to fish the big ones",
    species: [
      { name: "Pike", note: "The headline predator on the Erne, Neagh and many smaller loughs." },
      { name: "Perch, roach, bream", note: "The everyday catch on the richer loughs." },
      { name: "Brown trout", note: "Strong on many upland reservoirs and on Lough Melvin’s famous trout forms." },
    ],
    summary:
      "Northern Ireland’s stillwaters run from huge, serious loughs to small trout reservoirs in the hills. Treat each one as its own fishery.",
    methods: ["Deadbait and lure for pike, from a boat", "Fly for trout on the reservoirs and on Melvin", "Feeder and float for roach, bream and perch"],
    seasons: [
      { label: "Trout reservoirs", text: "Often a spring-to-autumn game season set by the club." },
      { label: "Pike and coarse", text: "Much of the year, but breeding closures and club dates still apply." },
    ],
    rules: [
      "A Northern Ireland rod licence does not replace the fishery permit.",
      "The border runs through some western loughs. Know which jurisdiction you are standing in.",
    ],
    facilities: ["Town-edge reservoirs can be simple to reach.", "Open loughs need a proper launch, not a hedge gap."],
    bestMonths: [4, 5, 6, 7, 8, 9, 10],
    tips: [
      "On the great loughs, hire or go with someone who knows a bay. Blank miles of reed are easy to find.",
      "Carry a big net and unhooking tools if pike are the plan.",
    ],
    watchouts: [
      ...commonWatch,
      "Big loughs get serious waves. If you would not take the boat out on a reservoir at home, do not take it out here.",
    ],
  },
  pt: {
    kind: "Pit, pond or commercial stillwater",
    fishery: "Usually coarse — often carp — but confirm",
    access: "Day ticket or syndicate. Book the peg.",
    bank: "Yes, from swims",
    boat: "Rarely. Some specimen waters allow bait boats.",
    species: [
      { name: "Carp", note: "The usual reason these waters exist." },
      { name: "Tench, bream, roach", note: "Often present, sometimes the better sport on a pressured carp water." },
    ],
    summary:
      "Named pits and ponds in lowland Britain are often commercial or club fisheries with swims, rules, and a bailiff. The map does not show whether today’s ticket is on sale.",
    methods: ["Hair-rig and boilie or particle for carp", "Float or feeder for the silver fish and tench", "Surface fishing in warm weather, if the fishery allows it"],
    seasons: [
      { label: "Most of the year", text: "Commercial stillwaters often stay open through winter. Some close for spawning or for a midweek match." },
    ],
    rules: [
      "Read the gate rules: barbless, unhooking mat, weigh sling, keepnets, nuts, bait boats.",
      "One swim, one angler, unless you have paid for more. Pegs are the fishery’s to give.",
    ],
    facilities: ["Usually a car park and a toilet. Lodges vary."],
    bestMonths: [4, 5, 6, 7, 8, 9, 10],
    tips: [
      "Ask what the lake has been doing this week before you soak a bucket of bait.",
      "Fish the windward bank in summer unless the fishery has a reason not to.",
    ],
    watchouts: [...commonWatch, "Do not turn up at dawn expecting a peg on a booked-out specimen water."],
  },
  ll: {
    kind: "Lowland lake",
    fishery: "Mixed — coarse, pike, sometimes trout",
    access: "Club, day ticket, or private. Find out which.",
    bank: "Often",
    boat: "Sometimes",
    species: [
      { name: "Pike and perch", note: "The most reliable predators in richer lowland lakes." },
      { name: "Roach, bream, tench, carp", note: "Possible. Fertility and the club’s history decide which." },
    ],
    summary:
      "Lowland lakes are the mixed bag of the atlas: park waters, estate lakes, old mill ponds and flooded pits. Species and tickets are local knowledge.",
    methods: ["Float and feeder", "Lure or deadbait for pike and perch", "Fly where trout are actually stocked"],
    seasons: [
      { label: "Warmer months", text: "Tench and carp wake up properly once the water holds some heat." },
      { label: "Winter", text: "Pike and perch often become the point of the trip." },
    ],
    rules: [
      "England and Wales rod licence, and the owner’s permission.",
      "Park lakes can look public and still be club-only, or closed to angling entirely.",
    ],
    facilities: ["Anything from a town car park to a locked gate."],
    bestMonths: [5, 6, 7, 8, 9, 10],
    tips: [
      "If you can see bread bags and no swims, it may not be a fishery. Ask before you set up.",
      "Dawn and the last two hours of light are worth more than a bright Saturday afternoon.",
    ],
    watchouts: commonWatch,
  },
  gl: {
    kind: "Great water",
    fishery: "A whole fishery in one lake — predators, trout, sometimes rare whitefish",
    access: "Permits, boats and local rules. Never ‘just the rod licence’.",
    bank: "A small part of the answer",
    boat: "How the water is really fished",
    species: [
      { name: "Pike", note: "Almost always present, and often the fish people come for." },
      { name: "Brown trout", note: "Wild, sometimes ferox in the deep basins." },
      { name: "Rare whitefish", note: "Schelly, vendace, powan, gwyniad or pollan may live here. They are not a target. Return them at once." },
    ],
    summary:
      "Great waters deserve a plan: a boat, a weather window, and someone who knows a bay. Bank fishing catches the edges, not the lake.",
    methods: ["Trolling or drifting for pike and ferox, where legal", "Fly for trout in the shallower bays", "Deadbait from a boat along known features"],
    seasons: [
      { label: "Late spring to early autumn", text: "Settled weather is the constraint. The fish are there in a gale; you should not be." },
    ],
    rules: [
      "Check protected species before you fish. Whitefish and some char populations are conservation animals.",
      "Launch only at recognised slips. Private jetties are not a favour you can take.",
    ],
    facilities: ["Towns on the shore usually have tackle, permits and boat hire.", "The middle of the lake has none of that."],
    bestMonths: [5, 6, 7, 8, 9],
    tips: [
      "Pick one bay for the day. Motoring the full length is a boat ride, not a fishing plan.",
      "Watch the forecast the evening before, not from the slipway.",
    ],
    watchouts: [
      ...commonWatch,
      "These lakes kill people in bad boats. Lifejackets, a working engine, and a reason to turn back.",
    ],
  },
};

export const tagLabel: Record<string, string> = {
  hl: "Highland loch",
  sl: "Scottish loch",
  rs: "Reservoir",
  tn: "Tarn or fell water",
  wl: "Welsh lake",
  ni: "Irish lough",
  pt: "Pit or pond",
  ll: "Lowland lake",
  gl: "Great water",
};
