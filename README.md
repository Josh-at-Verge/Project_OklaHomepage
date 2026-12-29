# Project Homepage

A single HTML start page for Oklahoma weather, radar, space weather and local utilities. No installation, build, local server or background updater is required. Camera views are available in OklaOSINT.

[Open the live homepage](https://josh-at-verge.github.io/Project_OklaHomepage/)

## Default dashboards

1. Mesonet, National Weather Service, BattleMetrics and ATT Modem in a responsive grid.
2. Weather Radar with a two-hour playback timeline.
3. Space Weather with forecasts, alerts and solar imagery.
4. Mesonet with local observations and forecasts.

The last three dashboards give one widget the available space. Use the arrows to switch dashboards and **Widgets** to customize them. Existing custom dashboards are kept after the defaults, with the retired camera widgets removed.

## Open a local copy

1. [Download index.html](https://raw.githubusercontent.com/Josh-at-Verge/Project_OklaHomepage/main/index.html). If you see source text, use Save As and keep the .html extension.
2. Open the saved file in a modern browser with JavaScript and WebGL 2 enabled.
3. Copy its file URL into your browser homepage settings. Keep the file at that location.

Live feeds require internet access. Browser permissions can restrict location detection or third-party video. Enter a ZIP manually if needed. Preferences belong to the browser profile and may reset if the file moves.

## Features

- **Space Weather** combines [NOAA alerts and forecasts](https://www.spaceweather.gov/products/alerts-watches-and-warnings) with [NASA SDO](https://sdo.gsfc.nasa.gov/data/) 48-hour AIA 193 and 171 movies. Large widgets show both videos automatically. In smaller widgets, select **Sun · 48 h**.
- Automatic location or US ZIP override, local artwork and Auto, Light, Medium or Dark themes. Medium uses a charcoal palette and the blue-gray OpenFreeMap Fiord radar basemap.
- Oklahoma Mesonet and National Weather Service observations, weather alerts and two-hour radar playback.
- **Widgets → BattleMetrics** shows a Rust server’s status, population, queue, map preview and active roster with session and total playtime. Click a player for their profile or the map for RustMaps.

### Set up BattleMetrics

Open the widget's gear menu and enter a Rust server ID or its BattleMetrics URL and your own BattleMetrics API key. The default server is 10008992. API access depends on your BattleMetrics account. Leave the key blank to keep your current key when switching servers.

The browser stores the key in local storage for this site. Use a trusted browser and a limited-access key. **Clear key** removes it. Never commit a personal key to the repository. The widget refreshes about once a minute while the dashboard is visible.

[Sources and credits](CREDITS.md)
