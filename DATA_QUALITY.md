# Tight Lines Atlas — lake data quality audit

Audit date: 5 December 2026

## Current inventory snapshot

The committed `src/data/lakes.ts` contains 12,375 records.

| Inventory nation code | Records |
| --- | ---: |
| England | 4,389 |
| Scotland | 7,409 |
| Wales | 549 |
| Northern Ireland | 28 |

A programmatic structural check of the current file found:
- No duplicate inventory IDs.
- No missing/non-numeric coordinates or area values.
- No coordinates outside the broad UK bounding box used for this check.
- Repeated names are common and are not automatically errors: many lochs share names, and 3,991 records are named "unnamed".

These checks establish basic structural integrity only. They do **not** prove that every name, centroid, area or nation assignment matches the source polygons.

## Authoritative reference

Use the UK Centre for Ecology & Hydrology UK Lakes Portal and its Spatial Inventory of UK Waterbodies (v3.6) as the primary reference for waterbody identity, mapped geometry, area and WBID. The dataset metadata page is:

https://www.data.gov.uk/dataset/899e3816-b760-4eb4-a1f1-34fc7858f705/spatial-inventory-of-uk-waterbodies

The source dataset includes WBIDs and computed area/perimeter, and notes that polygon geometry has been improved and new sites added over time. The portal describes an inventory of more than 40,000 waterbodies. The Atlas currently contains 12,375 records, so it must not be described as exhaustive UK coverage.

## Known gaps and cautions

- Northern Ireland has only 28 records in the current Atlas snapshot. This is a priority coverage check, not proof that only 28 qualifying lakes exist.
- The current inventory has many repeated and unnamed records. Do not merge same-name waters without checking coordinates and source identity.
- A map point and surface area are not proof of a fishery, public access, bank access, boat access, species presence, ticket price or permission to fish.
- The 326 site dossiers are editorial fishing guides, not fields supplied by the spatial inventory. Their access, rules, species and facilities need individual source verification and dated citations before being represented as confirmed current facts.
- Generic regional briefings are deliberately labelled as patterns, not site-specific facts.

## Fishery-source enrichment — first batch

As of 5 December 2026, 14 named fishery profiles have been linked to operator or fishery sources in `src/data/verified-fisheries.ts`:

- Rutland Water
- Grafham Water
- Pitsford Water
- Draycote Water
- Chew Valley Lake
- Blagdon Lake
- Bewl Water
- Farmoor Reservoir
- Llyn Brenig
- Alton Water
- Kielder Water
- Llyn Clywedog
- Lake Vyrnwy
- Lake of Menteith

The enriched fields include confirmed fishery status, operator-described species, access notes, dated source links, published ticket information where available, and direct permit links. Official peg, fishery and depth maps are linked where a source publishes them. Prices are explicitly labelled by season/year; they must not be treated as live quotes if the operator has since changed them.

The remaining dossiers and inventory records are not thereby verified. No source is inferred from a nearby venue or from a generic waterbody category.

## User-facing changes

Lake profiles now link to the UK Lakes Portal so users can check the underlying source record. The profile explicitly distinguishes inventory data from confirmation of fishing rights or fishery status.

## Next data work

1. Import the full permitted UKCEH v3.6 inventory, retaining source WBID and attribution, after checking the dataset's licence/OS reuse conditions.
2. Reconcile existing records by WBID rather than name; compare polygon-derived centroids and areas, and retain aliases for display.
3. Prioritise Northern Ireland and other low-coverage regions for completeness checks.
4. Attach a source URL, source date and verification status to every site-specific dossier.
5. Never fill unknown ticketing, access, species or rules with guesses. Mark those fields as unverified until checked with the fishery/operator or relevant authority.
