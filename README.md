# VHF Radar

Live air traffic and VHF ambience in one page: a procedural rain, thunder, cabin and radio mixer, a live map of planes above any city, and airport views with arrivals, departures and simulated ATC that talks to the real flights.

**Live:** https://monishram2508.github.io/vhf-radar/

## Tabs

- **Focus**: ambience mixer, radar scope, VHF deck with spoken chatter or your own stream, oscilloscope.
- **Overhead**: live aircraft over a city (560+) or your location, with an optional spoken callout when one passes overhead.
- **Airport**: 1,143 airports with live traffic, arrivals and departures, real frequencies, simulated ATC and a LiveATC link.

Links open a view directly: `#city-hyderabad-in`, `#airport-vohs`, `#airport-omdb`.

| Key | Action |
|---|---|
| `Space` | Play / pause |
| `M` | Mute all |
| `1`–`4` | Toggle rain, thunder, hum, radio |

## Run locally

```bash
python3 -m http.server 8080
```

Open http://localhost:8080. The Overhead and Airport tabs load `data/`, so `file://` won't work.

## Live data proxy

Browsers block the flight-data APIs directly, so live data goes through a Cloudflare Worker, [`proxy/worker.js`](proxy/worker.js). It forwards only to those APIs and adds CORS headers. The live site already uses one.

To run your own: Cloudflare → **Workers & Pages → Create Worker** → paste `proxy/worker.js` → **Deploy** (or `cd proxy && npx wrangler deploy`). Then paste its `.workers.dev` address under **PROXY** in the app, or set `PROXY_DEFAULT` in `index.html`.

Positions come from adsb.lol (500 requests/day per IP without a key), with airplanes.live, adsb.fi and OpenSky as fallbacks.

## Scheduled boards (optional)

Real schedules need a free [AeroDataBox key on RapidAPI](https://rapidapi.com/aedbx-aedbx/api/aerodatabox) (Basic plan: 400 units/month, about 2 per board). Paste it under **Airport → Scheduled**. It stays in your browser.

## Credits

Data from [adsb.lol](https://adsb.lol) (ODbL), [airplanes.live](https://airplanes.live), [adsb.fi](https://adsb.fi), [OpenSky Network](https://opensky-network.org), [adsbdb](https://www.adsbdb.com), [AeroDataBox](https://aerodatabox.com), [OurAirports](https://ourairports.com), [airportsdata](https://github.com/mborsetti/airportsdata) and [GeoNames](https://www.geonames.org) (CC BY 4.0). Map © OpenStreetMap contributors via [Leaflet](https://leafletjs.com). ATC chatter is generated, not real.

## License

[MIT](LICENSE)
