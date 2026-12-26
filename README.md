# Law Firm Website Demo

A bilingual website for a law firm, in Arabic and English. One Node.js script builds every page, with no framework and no database.

This is a demo copy of a real client project. The firm, people, contact details and logo are made up.

## What is in it

- 36 pages: practice areas, three branches, team, FAQ and booking
- Arabic (right to left) and English versions of every page, linked for search engines
- All office details in one file, so one change updates every page
- Structured data, a sitemap and security headers
- A checker that looks for broken links, missing titles and wrong page data

## Run it

You need Node.js 18 or newer. There is nothing to install.

```bash
node build.js
node tools/check.js
node tools/serve.js
```

Then open http://localhost:8080.

The booking form sends to a placeholder address, so it does not deliver messages in this demo.

## Folders

| Path | What is inside |
|---|---|
| `site.config.js` | Office details, branches and team |
| `content/` | Page texts in Arabic and English |
| `lib/` | Templates, icons, map and structured data |
| `src/` | CSS, JavaScript, fonts and icons |
| `tools/` | Checker, local server and image generators |

Built with AI-assisted coding.

Font: IBM Plex Sans Arabic (SIL OFL). Map data: Natural Earth (public domain).
