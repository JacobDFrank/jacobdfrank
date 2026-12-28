# Hello, Good Evening, and Welcome

Welcome to the innards of [my website](https://www.jacobdfrank.com).

## Installation

If you want to run this site locally:

- `git clone` it somewhere
- Install [Gatsby](https://www.gatsbyjs.org/): `npm i -g gatsby-cli`
- Run `npm install` or `yarn` to install dependencies
- Run `gatsby develop`
- Party.

To build for production, run `gatsby build`.

## Travel lists

The location-guide gallery is at `/travel-lists/`, linked from About rather than the homepage project cards. It includes Puebla at `/travel-lists/puebla/` and a 40-place Playa del Carmen guide with Cancún and Tulum-area stops at `/travel-lists/playa-del-carmen/`. Puebla uses a temporary tile illustration; Playa del Carmen uses the supplied turtle/snorkelling photo, optimized as WebP.

Guides use the portfolio layout and native React components in `src/components/travel/`: location cards, saved-place controls, place rows, linked source tags, and bottom-of-page citations. There is no article picker. Each row offers **Copy note and open** (copies, opens Maps, and ticks the place) and **Show on map** (opens Maps without copying or ticking). The initial checklist is rendered into the page, without an iframe or a separate loading step. Puebla's places, exact Maps listing IDs, notes, and sources are in `src/data/travel/puebla.json`. The old `/travel-lists/puebla-list/index.html` link redirects to the native page.

All travel pages have `noindex` tags, and both `/travel-lists/` and all `/travel-lists/**` pages are excluded from the sitemap. They are public to anyone with the link, not password-protected. Existing saved ticks, acknowledged notes, and the hide-saved preference remain compatible with the browser's `puebla-saved` entry; old article-filter choices are ignored so they cannot hide places after the picker is removed. Storage failures are shown on the page; merely opening the guide never overwrites existing saved data. Copying requires HTTPS (or localhost); blocked copying keeps the note open for manual selection.

Run the focused saved-state, filtering, and Maps-link checks with Node 22: `node --experimental-default-type=module --test src/utils/travelLists.test.js`.

Place titles are white underlined Maps links. On narrow screens, titles, tags, notes, and actions share the same left alignment beside the checkbox, with stacked actions at the smallest widths. `TravelCheckbox` provides an outlined unchecked box and a high-contrast checked state while retaining a native keyboard-accessible input. Source tags wrap with 8px gaps in both directions.

The site uses the native cursor; `OrangeJuiceCursor` only adds the orange juice burst at mouse-click positions, respecting touch input and reduced-motion preferences.

Create future guides with the repository's `travel-list` skill in `skills/travel-list/`, discovered through `.github/skills/travel-list/SKILL.md`. It covers multi-location trips, source reading, sample-note approval, exact Maps verification, and publishing. Guide rows can include an `area` label; articles can include a `disclosure` shown beside the bottom citations. Eater's 2024 sponsored map keeps the compact **Eater 2024** tag, with its partner-content disclosure in Sources. A shared coverage note explains the limited alcohol-focused recommendations. Closed, out-of-area, and unresolved recommendations are accounted for in Skip these.

The Playa del Carmen guide also cites user-supplied Reddit comments, summarized in English and linked to their discussion. Conflicting preferences remain attributed opinions rather than replacing article recommendations as fact. Undated comments are not assigned a guessed year, and old prices, cash advice, and language availability are not presented as current guarantees.

## Who This Repo is For

This repo is mostly for me. I, like many of you, host my code on GitHub for reasons of portability, ease of work, and peace of mind. Beyond my own needs, I have also open-sourced this repo for you, the reader (and most likely developer), to explore the things that make my site tick.
