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

The Puebla checklist is available by direct link at `/travel-lists/puebla/` and is not listed on the homepage. This page uses the portfolio layout and embeds the supplied checklist from `static/travel-lists/puebla-list/index.html`, keeping its styles and behavior separate from the portfolio. A dedicated development-server route serves the same HTML file locally, since Gatsby's default development middleware skips standalone HTML files.

Both the portfolio page and the checklist have `noindex` tags. Travel-list pages are excluded from the sitemap; they are public to anyone with the link, not password-protected. Saved places stay in each visitor's browser under `puebla-saved`. Copying requires HTTPS (or localhost), and the embedded page is allowed to write to the clipboard.

## Who This Repo is For

This repo is mostly for me. I, like many of you, host my code on GitHub for reasons of portability, ease of work, and peace of mind. Beyond my own needs, I have also open-sourced this repo for you, the reader (and most likely developer), to explore the things that make my site tick.
