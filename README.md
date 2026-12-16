# Abdulrahman & Omnia — wedding invitation

Arabic (RTL) wedding invitation staged as a paper theatre (v3): a sealed envelope in front of a velvet curtain, then six scenes
of cut paper scenery. Music from 0:25, live countdowns, add-to-calendar, and an RSVP that lands in a private Google Sheet. Static site + one Cloudflare Pages Function. No framework, no build dependencies.

## Layout
| Path | What |
|---|---|
| `index.html`, `404.html`, `css/`, `js/`, `fonts/` | the site (ES modules, no bundler, self-hosted open-licence fonts) |
| `functions/api/rsvp.js` | Pages Function: validates the RSVP and forwards it to Google Sheets |
| `functions/assets/song.mp3.js` | Pages Function: serves the song with byte ranges (iPhone needs them; also how it starts at 0:25) |
| `google-sheets/Code.gs` | Apps Script that writes the row (deploy as a Web App) |
| `js/director.js`, `js/stage.js`, `js/scenes.js` | which scene is on; how scenes are swapped; the cue sheet of every scene |
| `js/cues.js`, `js/curtain.js`, `js/input.js`, `js/showtime.js` | cue player; velvet curtain; swipe, wheel and keys; the show playing by itself |
| `css/theatre.css`, `css/scenes.css`, `css/form.css` | frame, controls, type and envelope; each scene at rest; reply slip and ticket |
| `art/`, `scripts/art/` | the scenery, and the code that draws it |
| `docs/v3-plan.md` | the production plan, and where the build differs from it |
| `assets/` | `song.mp3`, poster (`invitation.jpg`, `invitation-640.jpg`, `invitation-share.jpg`, original `invitation.png`) |
| `_headers` | security headers + cache rules |
| `scripts/build.mjs` | builds `dist/`: public files only, css/js/fonts/art under `/v/<content hash>/` so releases never mix in a browser cache |
| `tests/` | `node --test tests/` (RSVP and song functions, calendar file, the logic of the show) |

## Commands
```
npm test                                   # no installs needed
node scripts/art/draw.mjs                  # redraws art/*.webp with a headless Edge (only after changing scripts/art)
SITE_ORIGIN=https://<name>.pages.dev node scripts/build.mjs   # writes dist/
npx wrangler pages deploy dist --project-name <name> --branch main   # deploy
```

## RSVP setup (once)
1. Google Sheets → Extensions → Apps Script → paste `google-sheets/Code.gs`, set the script property `SPREADSHEET_ID`, deploy as a Web App (execute as you, access: anyone).
2. `npx wrangler pages secret put GOOGLE_APPS_SCRIPT_URL --project-name <name>` and paste the Web App `/exec` address. Never commit it. Deploy again afterwards.

Phone numbers reach the sheet as `201xxxxxxxxx`: Sheets drops a leading zero, and the script finds a guest's earlier reply by phone.

## Performance notes
- The page never scrolls and one scene exists at a time; the others are `display: none`.
- A scene's pictures are fetched and decoded while the one before it is being read.
- Motion uses transform, translate, scale, rotate, clip-path and opacity only.
- Heights follow `dvh`, so a phone's address bar never hides the stage edge.
- `prefers-reduced-motion` turns motion and the self-playing show off.
