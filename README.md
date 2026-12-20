# Project Homepage

A local browser start page with Oklahoma traffic and weather cameras, ZIP-aware weather, a two-hour radar loop, and a combined alert ticker.

## Windows standalone app

[Build, install and manage OklaHomepage.exe](windows/README.md) on Windows x64. The executable includes its own server and opens http://127.0.0.1:48778/ in your browser. Right-click the sun and cloud tray icon to reopen the page, enable quiet startup at login, or exit. No console window is required.

For unattended startup at boot, follow the [Windows service instructions](windows/README.md#install-as-a-windows-service). Use one mode at a time. This repository contains source code. Generated builds include provider links and stay local.

## Run locally from source

Install [Node.js](https://nodejs.org/) 22 or newer. Windows uses the included tar utility. On macOS or Linux install unzip if needed.

1. Clone this repository or extract a GitHub source ZIP.
2. On Windows, double-click **Start Homepage.cmd**. The first run builds the page and the launcher starts the local traffic updater.
3. On other platforms, run `node build.cjs`, then `node traffic.cjs` and open **Project Homepage.html** in a browser with WebGL 2 support.
4. Set the generated file as your browser home page. Keep the updater running for traffic reports and highway sign messages. Close it with Ctrl+C.

Rebuild with `node build.cjs` to refresh station listings, camera URLs and ZIP data. The page needs internet access. All downloads come from the providers listed in [Credits](CREDITS.md). No npm install or API key is needed for the base features.

## Features

- Use automatic location or enter a US ZIP. Yukon, Oklahoma is the fallback. Choose Mesonet within Oklahoma or Weather.gov nationally.
- Choose weather cameras, traffic cameras or both. Map groups expand on zoom. Grid View orders up to 20 locations by distance. High camera counts use more bandwidth.
- Open Radar to review the available NWS scans. Use the timeline to pause on a particular observation.
- Traffic alerts cover a 25-mile radius. OKTraffic reports indicate individual slowdowns. For continuous speed colors, enter your own TomTom key under Road speed colors. The key is stored in local browser storage, so use a restricted key suitable for client-side applications.

## Privacy and limitations

Location permission is optional. ZIP matching happens locally. Weather and map providers receive requests associated with the selected area. Browser settings, generated files, API credentials, and live traffic reports do not belong in Git. Keep the generated HTML private because it contains provider-provided player links.

The helper requests public OKTraffic data every two minutes. No video is recorded. Use ODOT cameras only for transportation purposes. Weather camera coordinates are approximate. Reports, station availability and third-party web formats can change. Check official warnings and road advisories before traveling.

[Sources, attribution and third-party licenses](CREDITS.md)
