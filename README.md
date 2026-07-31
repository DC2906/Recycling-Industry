# EcoMap Intelligence — Recycling & Waste Industry Dashboard

An interactive, dark-mode map dashboard visualising **436 recycling and waste management facility locations** across Australia from three major industry operators.

## Live Dashboard

> 🌐 **[View Live Dashboard](https://DC2906.github.io/Recycling-Industry/)**

---

## Data Sources

| Company | Facilities | Source |
|---|---|---|
| **Cleanaway** | 223 | cleanaway.com.au |
| **Visy** | 156 | visy.com |
| **Re.Group** | 57 | re-group.com |
| **Total** | **436** | |

## Features

- 🗺️ **Interactive dark-mode map** powered by [Leaflet.js](https://leafletjs.com) with CartoDB Dark Matter tiles
- 📍 **436 facility markers** with colour-coded pins per company and marker clustering
- 🏢 **Company filter toggles** — Cleanaway, Visy, Re.Group
- ⚙️ **Operation type filter** — MRF & Sorting, Container Return & Depot, Glass Processing, Landfill, Manufacturing, and more
- 🔍 **Live search bar** — filter by facility name, suburb, or address
- 📋 **Side panel** with click-to-fly navigation to any facility

## Publishing (GitHub Pages)

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Source**, select your branch (e.g. `main`) and set folder to `/docs`.
4. Click **Save** — your dashboard will be live at `https://DC2906.github.io/Recycling-Industry/`.

## File Structure

```
docs/               ← GitHub Pages publish folder (dashboard files only)
├── index.html      ← Main dashboard UI
├── styles.css      ← Dark-mode stylesheet
├── app.js          ← Leaflet map logic and filters
└── all_locations.json  ← Consolidated facility dataset (436 locations)
```
