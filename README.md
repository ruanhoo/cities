# Cartoon city maps 🌀

All the cartoon city maps in one repo, published together on GitHub Pages.

| Folder | City | Map | Living city |
| --- | --- | --- | --- |
| `xian/` | Xi'an 西安 | `xian/` | `xian/city/` |
| `vancouver/` | Vancouver 温哥华 | `vancouver/` | `vancouver/living/` |
| `maldives/` | Maldives 马尔代夫 | `maldives/` | `maldives/island/` |
| `banff-jasper/` | Banff & Jasper 班夫与贾斯珀 | `banff-jasper/` | `banff-jasper/living/` |
| `tokyo/` | Tokyo 东京 | `tokyo/` | `tokyo/living/` |

Shared pieces:
- `teleport/`: the portal between cities. `cities.json` is the only list of cities; see `teleport/README.md`.
- `vendor/`: one copy of Leaflet and Leaflet.markercluster, used by every city map.
- `index.html`: sends visitors to the teleport picker.

Each folder was a separate repo before; its full history was kept when it was imported (`git log -- xian/`).

## Run locally

    python3 -m http.server 8000

Then open http://localhost:8000/. All links are relative, so the teleport works locally with no extra setup.

## Visit log

Every page loads `shared/s.js`, which silently posts one ping per page view to a Cloudflare Worker (`worker/`). The Worker stores it in the D1 database `cities-log`: time, IP, location, network, device, OS, browser, page, referrer, language, screen and time zone. Nothing is sent from localhost or from the picker when it opens as a popup.

    cd worker
    npx wrangler d1 execute cities-log --remote --command "SELECT ts, ip, city, country, device, browser, page FROM visits ORDER BY id DESC LIMIT 50"
    npx wrangler deploy      # after changing worker/src/index.js

In a browser: `https://cities-log.ruanhoo.workers.dev/view?key=<VIEW_KEY>` (options: `days=30`, `bots=1`, `limit=500`). The key is a Worker secret; change it with `npx wrangler secret put VIEW_KEY`. Without the right key the page returns an empty 204 like every other request.
