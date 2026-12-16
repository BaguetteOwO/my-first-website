# Abdulrahman & Omnia — wedding invitation

Arabic (RTL) wedding invitation: sealed envelope that opens onto the invitation card, music from 0:25, live countdowns,
add-to-calendar, and an RSVP that lands in a private Google Sheet. Static site + one Cloudflare Pages Function. No framework, no build dependencies.

## Layout
| Path | What |
|---|---|
| `index.html`, `404.html`, `css/`, `js/`, `fonts/` | the site (ES modules, no bundler, self-hosted open-licence fonts) |
| `functions/api/rsvp.js` | Pages Function: validates the RSVP and forwards it to Google Sheets |
| `functions/assets/song.mp3.js` | Pages Function: serves the song with byte ranges (iPhone needs them; also how it starts at 0:25) |
| `google-sheets/Code.gs` | Apps Script that writes the row (deploy as a Web App) |
| `assets/` | `song.mp3`, poster (`invitation.jpg`, `invitation-640.jpg`, `invitation-share.jpg`, original `invitation.png`) |
| `_headers` | security headers + cache rules |
| `scripts/build.mjs` | builds `dist/`: public files only, css/js/fonts under `/v/<content hash>/` so releases never mix in a browser cache |
| `tests/` | `node --test tests/` (RSVP and song functions, calendar file) |

## Commands
```
npm test                                   # no installs needed
SITE_ORIGIN=https://<name>.pages.dev node scripts/build.mjs   # writes dist/
npx wrangler pages deploy dist --project-name <name> --branch main   # deploy
```

## RSVP setup (once)
1. Google Sheets → Extensions → Apps Script → paste `google-sheets/Code.gs`, set the script property `SPREADSHEET_ID`, deploy as a Web App (execute as you, access: anyone).
2. `npx wrangler pages secret put GOOGLE_APPS_SCRIPT_URL --project-name <name>` and paste the Web App `/exec` address. Never commit it. Deploy again afterwards.

Phone numbers reach the sheet as `201xxxxxxxxx`: Sheets drops a leading zero, and the script finds a guest's earlier reply by phone.

## Performance notes
- Nothing runs while nothing moves: the gold dust stops once the envelope chapter is left, and a chapter slides over the last one with only one opacity changing.
- Motion uses transform and opacity only. No filters, no blend modes, no animated gradients.
- Chapters measure the screen as `100svh`, so a phone hiding its address bar does not move them.
- `prefers-reduced-motion` turns motion off entirely.
