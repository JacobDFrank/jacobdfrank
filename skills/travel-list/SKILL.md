---
name: travel-list
description: Create or update a shareable travel-note guide on this portfolio from travel articles, using the existing Puebla page and reusable travel-list components. Use when the user says "travel list", asks for a new location guide or save list, or wants to add articles and places to an existing guide.
---

# Travel list

Read and follow `skills/travel-list/HOW-TO-MAKE-A-SAVE-LIST.md` before researching or editing. It defines the complete process, approved note style, Maps verification, native page template, source citations, saved-state behavior, responsive design, and publishing rules.

Ask only for missing information: the location, article links or pasted text, and optionally a location image or personal recommendations.

A guide may cover several locations within one trip. Confirm and preserve the user's geographic limits, identify each entry's area, and do not expand the itinerary just because an article recommends somewhere else. A business may also have multiple branches: verify the branch intended by the source and label it clearly instead of combining unrelated listing IDs.

These lists prioritize food, sights, and nonalcoholic stops, with little alcohol-focused coverage. Include the user-approved note on the travel pages: "I don't drink, so these lists have fewer bars and alcohol-focused recommendations." Do not remove worthwhile restaurants or cafes merely because they also serve alcohol; focus their notes on food and nonalcoholic offerings.

Use the current Puebla guide and shared components, not standalone HTML or an iframe:

- Data: `src/data/travel/puebla.json`.
- Page: `src/pages/travel-lists/puebla.jsx`.
- Gallery: `src/pages/travel-lists/index.jsx`.
- Components: `src/components/travel/`.
- Styles: `src/styles/components/_travel-list.scss`.

Read every source, verify every Maps listing, and show 3-5 sample notes for approval before writing the full set. Preserve linked source tags, bottom citations, map-only and copy-and-open actions, accessible checkboxes, saved progress, and indexing exclusions.

Add new location cards to the guide gallery only, never the homepage projects. Present a local preview and publish only when requested. Report the shareable URL only after verifying the live page, or clearly say deployment is pending.
