# Travel list: turn articles into a shareable location guide

This is the repeatable process for making guides like Puebla on this site. It replaces the standalone HTML instructions with the current native Gatsby/React template.

## Start a new guide

Invoke the **travel-list** skill, or say:

> Travel list: make a guide for [CITY OR REGION] from these articles: [LINKS]. Use the existing travel-list template. If an article is blocked, ask me for its text. Show me a few sample notes before writing the rest.

Optionally attach a location image and personal recommendations. To publish as part of the same request, add:

> Once I've approved the preview, push it to my site and give me the shareable link.

The repository skill and this guide live in `skills/travel-list/`. A small entry at `.github/skills/travel-list/SKILL.md` points Copilot to that folder. The skill can also be started with `/travel-list` in clients that expose skill slash commands. Natural-language requests do not require that interface.

## What this makes

A native page at `/travel-lists/<location-slug>/` and a location card at `/travel-lists/`. The gallery is linked from About, not listed among the homepage projects.

Each place includes:

- A white underlined title linking to its verified Google Maps listing.
- A short source-credited note and a separate warning when necessary.
- Small article tags linking to the original sources.
- A Spectrum-style checkbox for saved places.
- **Copy note and open**, which copies the note, opens Maps, and ticks the place.
- **Show on map**, with a pin icon, which only opens Maps.

The guide includes a saved counter, Hide saved, a Skip these section when needed, and linked citations at the bottom. It has no article picker, instruction paragraph, visible copy-status footer, or verification-date disclaimer.

## Choices already settled

**Multi-location trips:** One guide can cover several cities or areas visited on the same trip. Keep its title understandable, label each place's area, and stay inside the user's stated boundaries. Do not assume nearby towns or famous day trips are included. Distinguish this from businesses with several branches: verify a specific branch and explain the choice rather than sharing one checkbox across different destinations.

**Coverage:** Prioritize food, sights, cafes, and nonalcoholic stops, with fewer bars and alcohol-focused recommendations. Include this note on the travel-list pages: "I don't drink, so these lists have fewer bars and alcohol-focused recommendations." Restaurants that serve alcohol remain eligible for their food; leave cocktail and wine-pairing suggestions out of their notes. Account for alcohol-only omissions without inventing nonalcoholic options.

**Writing:** Lowercase, casual notes; approximately one sentence per source. Begin with the publication and year, such as `nyt 2012 plaza by...`. Combine years when the same publication recommends the same thing: `nyt 2012/2013 ...`. Credit different publications individually: `nyt 2018 ... . forbes 2025 ...`.

Use the articles as evidence, but write original summaries rather than copying their sentences. Include why to go; leave out prices and hours that quickly become stale. Keep warnings separate from the note. Introductions and warnings are neutral, without first-person claims. Identify personal recommendations as such rather than attributing them to an article.

**Design:** Reuse the site's typography, colors, native page layout, shared travel components, heavier button labels, and responsive alignment. Source tags are 24px tall with 14px text and 8px gaps horizontally and vertically. Preserve keyboard access, visible focus, clear checked states, and appropriate touch targets without overlapping adjacent links.

**Images:** Use the supplied image. If there isn't one, use a clearly temporary illustration or placeholder and tell the user. Do not invent a location photograph or borrow an unlicensed one. Puebla's tile illustration is a placeholder, not a requirement for every city.

**Sharing:** Guides are public to anyone with the URL. Keep `noindex` and sitemap exclusions, but explain that these do not make the page private or password-protected. Each person's saved ticks live in their own browser; sharing a guide does not share saved progress.

## 1. Read the sources

Try every article link and read the full text, photo captions, and practical-information sections. If a source is blocked or unavailable, ask for pasted text; do not bypass restrictions, invent its recommendations, or silently replace it with another source.

Record the publication, year, article title, original URL, and a unique source ID. Use explicit source labels rather than assuming every numeric source ID means NYT.

Keep tags concise, such as `Eater 2024`. When an article is sponsored partner content, credit its host publication in the tags and notes and add an honest `disclosure` to that article's data for the bottom Sources section.

## 2. Inventory and merge places

Include places the articles give a reason to visit: restaurants, drinks, sights, shops, hotels, and day trips. Skip passing mentions without a reason to go, and account for these omissions.

Merge repeat recommendations into one place while retaining every relevant source and note. Distinct branches are not automatically duplicates. Group entries into Eat, Drink, See, Day trips, Shop, and Stay; omit empty groups or use another category when the content needs it.

Keep a working inventory of included, skipped, and unresolved places so every recommendation is accounted for.

## 3. Verify every Maps destination

Search within the correct city, open the matching listing, and obtain its exact `0x...:0x...` ID from the Maps URL. The page uses:

```text
https://www.google.com/maps/place/ENCODED_NAME/data=!4m2!3m1!1sLISTING_ID
```

Reuse `getMapsUrl` in `src/utils/travelLists.js`. Do not put Maps search links into guide data, invent listing IDs, or treat a successful HTTP response as evidence that a place is correct.

Compare the listing's name, address, and available phone number with the article. A matching phone at a new address can support a moved-location warning. For branches, translated names, or renamed hotels, verify the article's intended location rather than choosing an arbitrary match.

If a vendor has no listing, a nearby landmark is acceptable only if it is verified, clearly disclosed as an approximate destination, and approved by the user. Otherwise leave it unresolved or include it in Skip these; never imply an unrelated landmark is the business's exact listing.

Check permanent or temporary closures and recent information about major sights. A listing marked open does not prove every part of a site is accessible. Keep verification dates and evidence in working notes, not in a restored public footer disclaimer.

## 4. Approve the note style

Show 3-5 representative notes before writing the full set, including a repeated recommendation and a warning if available. Apply the user's feedback to the remaining notes.

Use only supported facts. Do not repeat questionable historical claims without checking them. Reorder awkward openings such as `nyt 2012 16th-century house`. Preserve source credit and keep warnings distinct.

## 5. Build from the native template

Read the current Puebla implementation before editing. Do not recreate its old iframe, standalone script, article picker, or separate loading step.

| What | File or setting |
|---|---|
| Guide data | `src/data/travel/<slug>.json` |
| Native route | `src/pages/travel-lists/<slug>.jsx`, modeled on `puebla.jsx` |
| Location card | Add the guide to `src/pages/travel-lists/index.jsx` using `LocationCard` |
| Checklist | Reuse `TravelChecklist`, `TravelPlace`, `TravelCheckbox`, `TravelSources`, and `TravelArticles` |
| Styles | Reuse `src/styles/components/_travel-list.scss` |
| Maps URLs and saved state | Reuse `src/utils/travelLists.js` |
| Image | An appropriate asset under `static/images/travel/` |
| Search metadata | Shared SEO plus `<meta name="robots" content="noindex" />` |
| Sitemap | Preserve both `/travel-lists/` and `/travel-lists/**` exclusions in `gatsby-config.js` |

Data shape:

```json
{
  "slug": "location-slug",
  "title": "Location name",
  "country": "Country",
  "image": "/images/travel/location-slug.svg",
  "storageKey": "location-slug-saved",
  "description": "A short, accurate introduction with the actual place count.",
  "articles": [
    {"id": "publication-year", "label": "Publication year", "href": "ORIGINAL_ARTICLE_URL"}
  ],
  "updatedIds": [],
  "groups": [
    {
      "category": "Eat",
      "places": [
        {
          "name": "Place name",
          "area": "City or area, with a branch when needed",
          "id": "VERIFIED_MAPS_LISTING_ID",
          "sources": ["publication-year"],
          "note": "publication year original summary of why to go",
          "warning": ""
        }
      ]
    }
  ],
  "skipped": [
    {"name": "Skipped place", "sources": ["publication-year"], "note": "Why it was skipped."}
  ]
}
```

The example's uppercase strings are placeholders, never valid publishable data. Each source ID must resolve to an article or an explicitly labeled personal source. Do not invent URLs for personal recommendations; if those are included, adapt the shared source presentation minimally so citations remain honest.

Give each guide its own storage key. Preserve saved data compatibility:

```json
{"saved": ["listing-id"], "seen": ["listing-id"], "art": "", "hide": false}
```

`art` is retained for compatibility but no longer filters the page. New guides start with an empty `updatedIds`. Keep listing IDs stable when editing; otherwise existing saved ticks will no longer match.

The gallery and count should use the guide's actual data. Add a new card without putting it on the homepage. Do not rewrite the About copy for each city.

## 6. Verify the result

Check every listing, not just a sample, against the actual Maps destination. Confirm unique listing IDs, complete source coverage, accurate counts, and exact notes. Review all article-tag links and bottom citations.

Exercise:

- Copy note and open: exact note copied, correct Maps listing opened, tick immediate, collapse after successful feedback.
- Show on map and title link: correct listing opened without copying or changing saved state.
- Checkbox, keyboard focus, unticking, saved count, Hide saved, and refresh persistence.
- Blocked copying: visible guidance and a note that stays available for manual copying.
- Blocked or corrupt storage: explicit feedback, no silent success, and no overwrite merely from visiting.
- Changed-note notices for previously saved places.
- Mobile and desktop layouts, especially around 800px and a 400px viewport at 150% zoom. Titles, tags, notes, and actions should align through the compact layout; wrapping tags must keep 8px gaps.
- Immediate notes in built HTML without an iframe, page errors, `noindex`, and absence from the sitemap.

Run `npm run lint` if available, the focused existing checks, and `npm run build`. This repository currently has no `lint` script; report that limitation accurately and use the installed ESLint with `.eslintrc` for touched JavaScript/React files. Do not introduce unrelated tooling or claim an unavailable command passed.

Focused saved-state and Maps tests:

```bash
node --experimental-default-type=module --test src/utils/travelLists.test.js
```

Use the Node version in `.nvmrc`. Stop the Gatsby development server before a production build to avoid shared cache conflicts, then restore and verify the local preview. Tell the user about any verification that could not be completed.

## 7. Preview, publish, and share

Show the local guide at `http://127.0.0.1:8000/travel-lists/<slug>/`. Localhost links are previews on this machine, not links other people can use.

Do not publish without the user's request. When publishing is requested, inspect the diff, fetch the intended target branch, preserve unrelated work, commit the approved files, and push without force. The current site deploys from `master`; confirm the configured target when executing rather than assuming every repository uses it.

Use the repository's linked personal GitHub account for publishing; do not store tokens or change global authentication as an unrequested shortcut. If authentication fails, surface the blocker without claiming the push succeeded.

After a successful push, check deployment and the actual HTTPS guide URL. The site's public URL pattern is `https://www.jacobdfrank.com/travel-lists/<slug>/`. Do not call deployment complete just because Git accepted the push.

Give a concise handoff: number of places, important closures or unresolved matches, and the verified shareable link (or clearly say deployment is pending).

## Adding articles later

Read the new sources and separate new places from existing ones. Verify new destinations, append the new source's note without unnecessarily rewriting old text, and update source tags and bottom citations.

For a changed note that people may already have saved, add its listing ID to `updatedIds`. The current acknowledgment uses `seen` IDs and supports a single changed-note notice per place; do not promise repeated versioned notices without implementing and testing version tracking.

Update descriptions and counts, preserve stable IDs and storage keys, and repeat preview and verification. Publish only when asked.

## Done when

- Every recommendation is included, skipped with a reason, or explicitly accounted for.
- Every Maps listing and source link is verified or clearly marked unresolved.
- Notes credit sources; closures, moves, and uncertainty have separate warnings.
- Current shared components and the approved design are preserved.
- A gallery card and native guide page work locally; no homepage project card is added.
- Saved state, copying, map-only actions, narrow layouts, and indexing exclusions are checked.
- Publishing status and the appropriate preview or public link are reported honestly.
