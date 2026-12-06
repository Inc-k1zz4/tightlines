# Tightlines

A companion for UK stillwater fishing. The atlas covers the named lakes, lochs and reservoirs in the UKCEH inventory (about 12,000 waters of at least a hectare), with a written guide on the fisheries that have one. Everything else gets an honest regional briefing rather than invented rules.

Your sessions, catches, notes and pins stay in the browser. Nothing is uploaded.

## Run it

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:8080.

## What’s in the box

- Clustered map of the inventory, plus search by name or grid reference
- A dossier for known fisheries: access, species, seasons, methods, and what to watch
- Live weather and a solunar sketch for the water you have open
- A private journey log: sessions, personal bests, and waters you want to fish
- A pin for any pond the inventory missed

Fishing permission is never implied by a pin on the map. England and Wales need a rod licence and the owner’s permission. Scotland has no national rod licence, but you still need permission. Northern Ireland has its own licence.


## Fishing parties

Fishing parties are shared, scheduled meetups attached to a lake record. Open a lake and choose **Parties** to create a party, request to join a public party, allocate swims, GPS-check in, post catches and use the party chat. The atlas distinguishes live parties (amber markers) from upcoming parties (blue markers). Party records use the app's server-side PostgreSQL database; the local journey log remains browser-local. GPS check-in is approximate and currently checks within 800 metres of the lake inventory point.
