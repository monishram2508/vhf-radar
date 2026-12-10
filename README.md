# VHF & Rain: Lo-Fi Aviation Ambience Mixer

A focus-and-coding ambience mixer that looks like an ATC radar console. Rain on cockpit glass, distant thunder, cabin hum and VHF radio static are all synthesised live with the Web Audio API. No audio files, no dependencies, no build step. It works offline as soon as you open it.

## Run it

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>. You can also double-click `index.html`, but some browsers restrict network requests from `file://` pages, so the OpenSky toggle works best over `http://localhost`.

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

**Top bar clocks**
- UTC, your local time, and the selected airport's local time, each with its time-zone abbreviation.

**Radar scope and oscilloscope**
- A 40 NM approach scope with a 4-second sweep, phosphor-fading blips, history trails, 1-minute velocity vectors and data tags (`DAL412 / FL350 460 KT`).
- Simulated traffic: arrivals descend and turn toward the field, departures climb, and overflights pass at FL300–410.
- **Live ADS-B** toggle: every 15 s it pulls real aircraft within 40 NM of the airport from [adsb.lol](https://adsb.lol) (free, no key). If that fails it tries the [OpenSky Network](https://opensky-network.org) API, and if both are unavailable (rate-limited, offline or blocked) it falls back to simulated traffic and says why.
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

## How it's built

One file, `index.html`, containing:

- `AmbienceEngine`: an `AudioContext` graph made of four channel buses into the master, then a compressor, then an analyser. Noise buffers are generated once (white, Paul Kellet pink, integrated brown). Droplets, thunder, squelch, chatter and Morse are scheduled ahead of time on the audio clock by a 100 ms scheduler.
- The radar and oscilloscope are drawn on `<canvas>` in a single `requestAnimationFrame` loop.
- The rotary knobs are accessible (`role="slider"`, keyboard support, `aria-valuenow`).

## Notes

- Browsers only allow audio to start after a click or key press, so press **ENGAGE** or `Space` to begin.
- The radio chatter and RX log are simulated and don't represent real ATC traffic.
- Live traffic comes from community ADS-B networks (adsb.lol, OpenSky). Coverage depends on volunteer receivers near each airport, and both services can change their limits or terms. Please credit them if you fork this.

## License

MIT
