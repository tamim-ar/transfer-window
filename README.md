# TransferWindow

Dynamic live countdown tracker for **8 major football leagues** — Premier League, La Liga, Serie A, Bundesliga, Ligue 1, **Saudi Pro League**, **MLS (USA)**, and **Brasileirão Série A (Brazil)**.

**Live site:** [tamim-ar.github.io/transfer-window](https://tamim-ar.github.io/transfer-window/)

## Features

- **Dynamic Auto-Shifting Engine:** Automatically transitions every league between **Opening Soon / Upcoming**, **Open Now**, **Closing Soon**, and **Deadline Day** — no manual page edits needed when a window opens or closes.
- **Season Roadmap:** Displays each league's previous closed window, current or incoming window, and following window.
- **Confirmed + Projected Schedule:** Uses explicit confirmed dates (Summer 2026 & Winter/Summer 2027 where announced) and projects future windows automatically with weekend rollover handling.
- **Dual Clocks Everywhere:** Always displays the big primary clock in **Bangladesh Time (BDT)** and the small secondary clock in each league's local country time.
- **Status Filters & Live Summary:** Filter boards by `All`, `Open`, `Upcoming`, or `Closing`, with live hero summary stats and a broadcast ticker strip.
- **Football Stadium UI:** Pitch-inspired dark aesthetic with floodlight glows, subtle pitch geometry, corner-bracket LED scoreboard frame, and animated split-flap digits.
- **Fully Responsive:** Tested across `1920`, `1440`, `1024`, `768`, `390`, and `320` viewport widths with zero horizontal overflow.

## Run Locally

```bash
git clone https://github.com/tamim-ar/transfer-window.git
cd transfer-window
python -m http.server 8000
```

Then open [localhost:8000](http://localhost:8000).

## Updating Confirmed Window Dates

Confirmed transfer windows and annual recurrence rules are defined near the top of [`script.js`](script.js) inside the `LEAGUES` array. Add an entry to a league's `confirmedWindows` array (with ISO-8601 timestamps including explicit UTC offsets) to override any projected window.

## Tech Stack

- HTML5 & responsive CSS
- Vanilla JavaScript (zero build step)
- Tailwind CSS via CDN
- Google Fonts: Bebas Neue, IBM Plex Mono, and Inter
- Native `Intl.DateTimeFormat` for timezone conversions

## Disclaimer

Confirmed dates reflect official published schedules; future windows labeled **Projected** follow historical patterns. Always verify with official league or club announcements.

TransferWindow is not affiliated with any football league or federation.
