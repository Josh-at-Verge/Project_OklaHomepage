# Project Homepage

A single HTML start page for Oklahoma weather, radar and live cameras. No installation, build, local server or background updater is required.

[Open the live homepage](https://josh-at-verge.github.io/Project_OklaHomepage/)

## Screenshots

[![Yukon dashboard with Mesonet observations, radar, a live ODOT camera and nearby camera locations](docs/screenshots/homepage.jpg)](docs/screenshots/homepage.jpg)

| Camera grid | Camera map | Weather radar |
| --- | --- | --- |
| [![Four ODOT traffic cameras near Yukon](docs/screenshots/grid.jpg)](docs/screenshots/grid.jpg) | [![Camera locations around Oklahoma City in Bright mode](docs/screenshots/map.jpg)](docs/screenshots/map.jpg) | [![NWS radar with a two-hour playback timeline](docs/screenshots/radar.jpg)](docs/screenshots/radar.jpg) |

Select an image to view it full size. Weather and alerts shown here are snapshots from the time of capture.

## Open a local copy

1. [Download index.html](https://raw.githubusercontent.com/Josh-at-Verge/Project_OklaHomepage/main/index.html). If you see source text, use Save As and keep the .html extension.
2. Open the saved file in a modern browser with JavaScript and WebGL 2 enabled.
3. Copy its file URL into your browser homepage settings. Keep the file at that location.

Live feeds require internet access. Browser permissions can restrict location detection or third-party video. Enter a ZIP manually if needed. Preferences belong to the browser profile and may reset if the file moves.

## Features

- **Space Weather** combines [NOAA alerts and forecasts](https://www.spaceweather.gov/products/alerts-watches-and-warnings) with [NASA SDO](https://sdo.gsfc.nasa.gov/data/) 48-hour AIA 193 and 171 movies. Large widgets show both videos automatically. In smaller widgets, select **Sun · 48 h**.
- Automatic location or US ZIP override, local artwork and automatic, light or dark themes.
- Oklahoma Mesonet and National Weather Service observations, weather alerts and two-hour radar playback.
- KFOR, News 9 and News On 6 weather cameras, ODOT traffic cameras, distance-sorted grids and OpenFreeMap camera maps. Select **KFOR Cameras** in the camera widget, map or Grid View to see the 16 station embeds. The camera widget and Grid View request a 24-hour playback timeout from KFOR’s Videstra player. You can still pause manually. Network interruptions and provider limits may interrupt playback.
- **KWTV auto-refresh** reloads active News 9 and News On 6 players shortly before WetMet’s five-minute stop. Each feed briefly reconnects. Grid tiles refresh one at a time. Uncheck this setting to keep manually paused cameras paused. The preference applies to both views and is saved in your browser.
- **Widgets → BattleMetrics** shows a Rust server’s status, population, queue, map preview and active roster with session and total playtime. Click a player for their profile or the map for RustMaps.

### Set up BattleMetrics

Open the widget's gear menu and enter a Rust server ID or its BattleMetrics URL and your own BattleMetrics API key. The default server is 10008992. API access depends on your BattleMetrics account. Leave the key blank to keep your current key when switching servers.

The browser stores the key in local storage for this site. Use a trusted browser and a limited-access key. **Clear key** removes it. Never commit a personal key to the repository. The widget refreshes about once a minute while the dashboard is visible.

### Traffic overlays

- Optional TomTom traffic colors using your own browser-restricted key stored locally. Open OKTraffic for incidents, closures and highway sign messages.

Camera locations and ZIP codes are embedded. The ODOT player looks up current stream links by camera ID in this repository’s odot.json and falls back to bundled addresses if the directory cannot be reached. It retries stalled feeds automatically. Individual cameras may be offline. Providers can change stream links or restrict playback. Use ODOT cameras only for transportation purposes.

[Sources and credits](CREDITS.md)


## ODOT link maintenance

OKTraffic periodically changes its video playlist addresses. The Refresh ODOT camera directory workflow checks public Web camera links twice an hour after it reaches the default branch. It needs Actions enabled and permission to push odot.json. The homepage remains a standalone HTML file. Downloaded copies check the same directory.

If many feeds stop together, check the workflow logs and run the workflow manually from Actions. The updater rejects incomplete directories and checks for a playable HLS manifest before committing changed keys. A provider outage or a change to the API may require a manual fix. For a local maintenance check, run `python3 .github/refresh_odot.py` from the repository root and inspect the odot.json changes.
