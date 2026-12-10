# VHF & Rain: Lo-Fi Aviation Ambience Mixer

A focus-and-coding ambience mixer that looks like an ATC radar console, plus a live flight-tracking side. Rain on cockpit glass, distant thunder, cabin hum and VHF radio static are all synthesised live with the Web Audio API, with no audio files and no build step.

Three tabs:
- **Focus**: the ambience mixer, radar scope, VHF deck and oscilloscope.
- **Overhead**: pick a city (or use your location) and see every aircraft above it right now on a dark map with a radar sweep.
- **Airport**: pick any of 1,100+ airports and get live traffic around it, arrivals and departures boards, its real radio frequencies, and simulated ATC that talks to the actual flights nearby.

Shareable links open straight into a view: `#focus`, `#city-hyderabad-in`, `#airport-omdb`, `#airport-vohs`.

## Run it

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. Use a web server rather than double-clicking `index.html`: the Overhead and Airport tabs load their airport and city lists from `data/`, which browsers block on `file://` pages. The Focus tab works either way.

The Overhead and Airport tabs also need the free **live data proxy** below. Without it, browsers block the flight data.

## Features

**Procedural sound engine (`AmbienceEngine`)**
- **Rain on glass**: a decorrelated stereo pink-noise bed with a slow gust LFO, a brown-noise "sheet" layer, and about 26 randomly panned, band-passed droplet transients per second.
- **Distant thunder**: brown noise through a moving low-pass filter, with randomised multi-bump rolling envelopes every 16–48 s. There's also a manual "Roll thunder" button.
- **Cabin / server hum**: a low-passed brown-noise airframe drone plus slowly wobbling 60 / 120 / 180 Hz tones.
- **VHF radio**: 300–3000 Hz band-passed hiss through a squelch gate. You get key-up clicks, squelch tails, and random squelch bursts whenever no external stream is playing.
- **Simulated VHF chatter**: real spoken ATC phraseology ("Delta 4 1 2, runway 2 2 left, cleared to land") read by your browser's built-in speech voices, with a controller voice and a pilot voice that reads back. Each call is framed by a squelch key-up, carrier hiss and a squelch tail, and the RX log shows the text. Callsigns come from the scope. There's also a quiet 1020 Hz Morse ident of the airport every couple of minutes. If the browser has no voices, it falls back to formant-synth babble.
- Master knob, four channel knobs with mute toggles and level meters, and a soft compressor on the output.
- All loops use crossfaded seams, so you never hear a click when a noise loop repeats.

**Live stream deck (bring your own stream)**
- Paste any direct Icecast / Shoutcast / MP3 / AAC URL and press **TUNE**.
- **Radio bandpass filter** sends the stream through a cockpit EQ: 300 Hz high-pass, 3.2 kHz low-pass, and light tanh saturation.
- Airport presets: `KJFK TWR 119.10`, `EGLL APP 119.72`, `RJTT TWR 118.10`, `KSFO GND 121.80`, `KLAX TWR 120.95`. Picking one re-centres the radar and changes the Morse ident.
- **LOAD FILE** plays a local recording (MP3 / WAV / AAC), on a loop and through the full cockpit EQ and oscilloscope. Because it's local, it works offline and CORS never gets in the way.
- **ATTACH TO FREQ** saves the current URL on the selected preset (stored in `localStorage`). Selecting that preset later tunes it automatically.

**Overhead tab**
- Searchable list of 560+ cities (every city over 1 million people, from GeoNames), plus **MY LOCATION**.
- Live aircraft within 10 / 25 / 50 NM on a dark map, with the radar sweep, range rings, trails and data tags drawn on top.
- List of the nearest aircraft with route, type, altitude, and distance/bearing; anything within 3 NM is tagged **OVERHEAD**.
- **Overhead callout**: when a plane passes within 3 NM, a cabin chime plays and a voice announces it ("Speedbird 1 0 7, Boeing 777-300ER, 36 thousand feet, London to Singapore"). Each aircraft is announced at most once every 15 minutes.

**Airport tab**
- Searchable list of 1,143 large airports with scheduled service (OurAirports data), including their published tower/ground/approach/departure frequencies and runways. Type an ICAO code, IATA code, name, or `RGIA`.
- **Live boards (free, no key)**: inbound and outbound flights built from radar data. A flight is an arrival or departure if its route says so (routes from adsb.lol); otherwise it's classed by how it's moving (descending toward the field, climbing away). Shows route, type, altitude and ETA or phase (FINAL, LANDED, TAXI, TAKEOFF, CLIMB). These boards only show flights already in the air or on the ground; they have no scheduled times or gates.
- **Scheduled boards (free key)**: real airline schedules (times, delays, gates, terminals, status) from [AeroDataBox](https://aerodatabox.com). Paste your own RapidAPI key in the app; it's stored only in your browser's `localStorage`, never in the code. Each refresh costs about 2 units of the free monthly quota, and results are cached for 15 minutes.
- **ATC for that airport**: choose a radio position (TWR / GND / APP / DEP). The simulated controller uses the airport's real frequency, facility name ("Heathrow Director", "Kennedy Tower") and runways, and it talks to the real aircraft around the field with phraseology that fits each flight's phase: landing clearances for flights on final, taxi instructions on ground, climbs for departures. The pilot reads back.
- **Listen to the real frequency on LiveATC**: opens LiveATC's page for that airport. Their live streams can't be embedded in other apps, so it's a link, not a player.
- Tap any plane on the map or any row for a details card: airline, route, aircraft type, registration, altitude, speed, vertical rate, squawk, and a photo when one exists (adsbdb / airport-data.com).

**Top bar clocks**
- UTC, your local time, and the selected airport's local time, each with its time-zone abbreviation.

**Radar scope and oscilloscope**
- A 40 NM approach scope with a 4-second sweep, phosphor-fading blips, history trails, 1-minute velocity vectors and data tags (`DAL412 / FL350 460 KT`).
- Simulated traffic: arrivals descend and turn toward the field, departures climb, and overflights pass at FL300–410.
- **Live ADS-B** toggle: pulls real aircraft within 40 NM of the tuned airport (same sources as below), falling back to simulated traffic and saying why if none respond.
- A real-time `AnalyserNode` oscilloscope with zero-crossing trigger, auto-gain and an RMS dBFS readout.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Space` | Play / pause (engages the console on first press) |
| `M` | Mute / unmute everything |
| `1` `2` `3` `4` | Toggle rain, thunder, hum, radio |
| Arrows / PgUp / PgDn / Home / End | Adjust the focused knob |

Knobs also respond to vertical or horizontal drag and the scroll wheel. Double-click a knob to reset it.

## Adding a custom live stream

1. Find the **direct audio URL**, not the web page with a player on it. Icecast and Shoutcast mounts look like `https://host:8000/stream` or end in `.mp3` / `.aac`.
2. If you only have a `.pls` or `.m3u` playlist, open it in a text editor and copy the `http…` line inside.
3. Paste the URL, press **TUNE**, and optionally **ATTACH TO FREQ** to keep it on a preset.

Only use streams you have the right to listen to, and check each provider's terms.

### When the browser blocks a stream

- **No CORS headers**: the deck can't route the audio through Web Audio, so it plays the stream directly instead. EQ and oscilloscope are bypassed and the status line says so.
- **Mixed content**: an `http://` stream won't play on an `https://` page. Run the app locally over `http://localhost`.
- **Fix both with a local CORS proxy:**

  ```bash
  npx local-cors-proxy --proxyUrl http://stream.example.com:8000
  ```

  Then tune `http://localhost:8010/proxy/stream`. The path after `/proxy` is the path on the original server.

## Live data proxy (free, about 2 minutes)

The free ADS-B services don't send CORS headers, so browsers won't let a web page read their responses. The app shows a **SET UP PROXY** button when that happens. The fix is a tiny Cloudflare Worker that you own: [`proxy/worker.js`](proxy/worker.js). It forwards requests only to the flight-data APIs this app uses, adds the CORS headers, and caches each answer for 5 seconds to stay inside the services' rate limits. It isn't an open proxy and it needs no API key.

**In the browser, no tools needed:**
1. Sign up free at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up).
2. **Workers & Pages → Create → Create Worker**, name it `vhf-rain-proxy`, click **Deploy**.
3. **Edit code**, replace everything with `proxy/worker.js`, click **Deploy**.
4. Copy the Worker's `…workers.dev` address and paste it into the app (**LIVE DATA PROXY** in the footer, or the **SET UP PROXY** button).

**Or from the terminal:** `cd proxy && npx wrangler deploy`

The address is saved in that browser. To make it the default for every visitor and device, set `PROXY_DEFAULT` near the top of the live-data section in `index.html`. Workers' free plan allows 100,000 requests a day, far more than this app uses.

## Live data sources

All free and keyless, tried in this order (through your proxy if one is set). A source that fails or rate-limits is skipped for a few minutes, and the status line says why.

| Source | Used for | Limits / terms |
|---|---|---|
| [airplanes.live](https://airplanes.live) | aircraft positions | 1 request/s, non-commercial |
| [adsb.fi](https://adsb.fi) | aircraft positions | 1 request/s, personal non-commercial, attribution required |
| [adsb.lol](https://adsb.lol) | positions, and routes (`/api/0/routeset`) | positions capped at 500 requests/day per IP without a key; data under ODbL |
| [OpenSky Network](https://opensky-network.org) | aircraft positions | 400 credits/day anonymous, non-commercial |
| [adsbdb](https://www.adsbdb.com) | aircraft details and photos | — |
| [AeroDataBox](https://aerodatabox.com) | scheduled boards (optional, your key) | free Basic plan quota |

The app only polls the tab you're looking at (every 15 s) and pauses when the page is hidden. Through a Cloudflare Worker proxy, airplanes.live, adsb.fi and OpenSky currently refuse requests, so adsb.lol carries the load; its unkeyed limit is 500 requests a day per IP, roughly two hours of continuous live view. When a source refuses or rate-limits, the app backs off and the status line says which. Coverage depends on volunteer receivers, so some regions show fewer aircraft than are really flying.

Static data in `data/` was generated from [OurAirports](https://ourairports.com/data/) (public domain), [airportsdata](https://github.com/mborsetti/airportsdata) (MIT) for time zones, and [GeoNames](https://www.geonames.org) cities (CC BY 4.0). The map uses OpenStreetMap's standard tiles (© OpenStreetMap contributors), darkened with a CSS filter and drawn with [Leaflet](https://leafletjs.com). CARTO's dark tiles now require an API key, so they aren't used.

## How it's built

`index.html` (everything: markup, styles, script) plus `data/airports.json`, `data/cities.json` and the optional `proxy/` Worker. The only library is Leaflet, loaded from cdnjs for the map tabs. The script contains:

- `AmbienceEngine`: an `AudioContext` graph made of four channel buses into the master, then a compressor, then an analyser. Noise buffers are generated once (white, Paul Kellet pink, integrated brown). Droplets, thunder, squelch, chatter and Morse are scheduled ahead of time on the audio clock by a 100 ms scheduler.
- The radar and oscilloscope are drawn on `<canvas>` in a single `requestAnimationFrame` loop.
- The rotary knobs are accessible (`role="slider"`, keyboard support, `aria-valuenow`).
- The Overhead and Airport tabs put a transparent canvas over a Leaflet map. The canvas draws the scope, sweep and aircraft in screen space using the map's projection, so the map can still be panned and zoomed. Positions are dead-reckoned between polls so blips move smoothly.

## Notes

- Browsers only allow audio to start after a click or key press, so press **ENGAGE** or `Space` to begin.
- The radio chatter and RX log are simulated. In the Airport tab they use the real callsigns, runways and frequencies of the flights around the field, but the instructions are generated, not real ATC.
- The community data services can change their limits or terms at any time. Please keep the attributions if you fork this.

## License

MIT
