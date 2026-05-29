# MappyCow

Compare [HappyCow](https://www.happycow.net) listings to [OpenStreetMap](https://www.openstreetmap.org) to find vegan/vegetarian venues missing from OSM.

**Live:** https://dkniffin.github.io/mappy-cow/

> **See also:** [MappyCow Extension](https://github.com/dkniffin/mappy-cow-extension) — a browser extension that does the same comparison automatically, directly on the HappyCow search map.

## Running locally

```
npx serve .
```

Then open the printed URL (usually `http://localhost:3000`).

## Usage

1. **Configure** which HappyCow categories to compare and which OSM tags to match
2. **Select an area** on the map by drawing a rectangle
3. **Scrape HappyCow** — paste the generated script into the console on happycow.net/veggiemap
4. **Upload** the downloaded `happycow.json`
5. **Fetch OSM data** — paste the generated script into the console on openstreetmap.org
6. **Upload** the downloaded `osm.json`

Results show which HappyCow venues are missing from OSM, already mapped, or exist only in OSM. The table is searchable and exportable as CSV.
