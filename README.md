# Abdulrahman & Omnia — wedding invitation

Arabic (RTL) wedding invitation: sealed envelope that opens onto the invitation card, music from 0:25, live countdowns,
add-to-calendar, and an RSVP that lands in a private Google Sheet. Static site + one Cloudflare Pages Function. No framework, no build dependencies.

## Layout
| Path | What |
|---|---|
| `index.html`, `css/`, `js/` | the site (ES modules, no bundler) |
| `functions/api/rsvp.js` | Pages Function: validates the RSVP and forwards it to Google Sheets |
| `google-sheets/Code.gs` | Apps Script that writes the row (deploy as a Web App) |
| `assets/` | `song.mp3`, poster (`invitation.jpg`, `invitation-640.jpg`, `invitation-share.jpg`, original `invitation.png`) |
| `_headers` | security headers + cache rules |
| `scripts/build.mjs` | copies only public files to `dist/` and sets the social-preview address |
| `tests/` | `node --test tests/` (RSVP function contract, calendar file) |

## Commands
```
npm test                                   # 17 tests, no installs needed
SITE_ORIGIN=https://<name>.pages.dev node scripts/build.mjs   # writes dist/
npx wrangler pages deploy dist --project-name <name>          # deploy
```

## RSVP setup (once)
1. Google Sheets → Extensions → Apps Script → paste `google-sheets/Code.gs`, set the script property `SPREADSHEET_ID`, deploy as a Web App (execute as you, access: anyone).
2. Cloudflare → Pages project → Settings → Variables and Secrets → add the **secret** `GOOGLE_APPS_SCRIPT_URL` (the Web App `/exec` address). Never commit it.

## Performance notes
- First paint does not wait for fonts (added from `js/boot.js`) or WebGL (starts when the browser is idle).
- Motion uses transform/opacity only; the stacked-section effect promotes a layer only while that section moves.
- `html.fx-low` (set by `boot.js` on ≤4 cores, ≤2 GB RAM or Data Saver) turns off grain, animated gradients, the writing reveal, shadows and the float; `prefers-reduced-motion` turns motion off entirely.
