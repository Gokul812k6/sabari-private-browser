# Ticket2Sabarimala 1.0

A private, simple Windows desktop browser dedicated to the official Sabarimala booking website
(https://sabarimalaonline.org/). It is built for pilgrims of every literacy level: big labelled
buttons, spoken guidance, six languages and a step-by-step booking guide.

The app **helps a person book by hand**. It never books, polls, pays or solves verification on
anyone's behalf.

It comes in three forms that share the same booking rules:

- **Web app**: runs in any browser. The official site opens in a new tab, and the step guide,
  checklist, dates, reminders and saved tickets are kept in that browser only.
- **Windows desktop app**: shows the official site inside the app and adds the network monitor,
  verification alerts, downloads and site zoom.
- **Android phone app** (`mobile/`): a plain, fast private browser for the official site only:
  big navigation buttons, loading and network status, and plain-language messages for the site's
  browser checks and puzzles. No helpers, reminders or saved data. See `mobile/APK-GUIDE.md`
  for how to build the `.apk`. After changing shared rules, run `npm run sync-shared` in `mobile/`.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install everything |
| `npm run dev` | Run the web app |
| `npm run dev:desktop` | Run the desktop app against the real website |
| `npm run dev:mock` | Run the app against the local practice server (port 4010) |
| `npm run mock` | Start only the practice server |
| `npm run test` | Run the automated tests |
| `npm run build` | Type-check and build both versions (web output in `dist/`) |
| `npm run dist` | Build a portable Windows `.exe` into `release/` (run on Windows) |

## For pilgrims (accessibility)

- **Simple mode** (on by default): large icon buttons with words underneath, fewer controls,
  and a step guide (Sign in, Verify, Date, Slot, Pilgrims, Review, Payment, Confirmed).
- **Voice guidance**: every page has a speaker button; in simple mode buttons speak their name on
  hover. Uses Windows voices; falls back to Indian English when a language voice is not installed.
- **Languages**: English, Malayalam, Tamil, Telugu, Kannada, Hindi (advanced screens stay in English).
- **Large text** slider (90 to 160 percent) and site zoom; light, dark or system theme.
- **Clear verification messages**: when the site asks "verify you are human", the app says so in
  plain words and out loud. The person solves it themselves.
- **Reminders** for booking opening times, and a **Tickets** tab for saved booking references
  and downloaded PDFs.

## Safety and privacy rules

- Only the official site and known payment gateways can be typed in the address bar. Pages may
  redirect to any HTTPS page (needed for bank 3-D Secure); the address bar warns when off the
  official site. Plain HTTP and addresses with embedded passwords are blocked.
- A separate, persistent website profile (`persist:sabari-official`). Camera, microphone,
  location and notifications from the website are denied.
- Network monitoring is **passive** (read-only). Headers, cookies, queries and bodies are never
  stored; diagnostics live in memory only (max 500 events) and exports are sanitized.
- AWS WAF detection: `202` + `x-amzn-waf-action: challenge` means browser check;
  `405` + `x-amzn-waf-action: captcha` means human check. These are never bypassed.
- A booking is marked **Confirmed** only when the person types the official reference and ticks
  "I saw the official confirmation". An HTTP 200 is never treated as a confirmed booking.
- No auto-polling, auto-booking, auto-payment, CAPTCHA solving, fingerprint changes, token replay,
  saved passwords or telemetry.
- Downloads: executable file types are refused; names are cleaned.

## Loading levels

0-3 s normal, 3-10 s waiting, 10-20 s slow, over 20 s extended, and a 504 response shows
"gateway timeout". These are local hints, not the server's own limits.

## What was verified, and what was not

Verified here: type-checking, the production build, and 39 automated tests (response
classification, loading levels, navigation and download rules, booking and reminder storage,
and the practice server's challenge, captcha, error, slow and dropped-connection routes).

Not verified here (needs a Windows machine): running the Electron window itself, real AWS WAF and
CAPTCHA behaviour on the live site, installed Windows voices for each language, and building the
portable `.exe`.

Phone app: not type-checked after the browser-only change (its packages could not be installed
here); the cloud build checks types before building. Not verified here: running it on a real phone, the live
site's checks inside the Android WebView (Android only reports the status code, so a `405` on the
official site is shown as a human check), and ticket downloads.
