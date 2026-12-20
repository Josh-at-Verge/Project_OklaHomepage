# Project Homepage

A local browser start page with Oklahoma traffic and weather cameras, ZIP-aware weather, a two-hour radar loop, and a combined alert ticker.

## Run locally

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

## Optional Tempest home station

The integration is off until configured. Get your station ID and personal access token from the [Tempest quick start](https://apidocs.tempestwx.com/reference/quick-start). Set these environment variables for the Node helper only.

| Variable | Purpose |
| --- | --- |
| TEMPEST_STATION_ID | Numeric station ID, distinct from the device ID |
| TEMPEST_ZIP | Five-digit US ZIP for the station |
| TEMPEST_TOKEN | Personal access token |

On Windows, first build with `node build.cjs` and open the generated page normally. Stop any existing traffic helper. In a separate PowerShell window in this directory run the following commands. Keep this window open and press Ctrl+C to stop.

```powershell
$env:TEMPEST_STATION_ID = Read-Host 'Station ID'
$env:TEMPEST_ZIP = Read-Host 'Home ZIP'
$secret = Read-Host 'Personal access token' -AsSecureString
try {
    $env:TEMPEST_TOKEN = [System.Net.NetworkCredential]::new('', $secret).Password
    node traffic.cjs
} finally {
    Remove-Item Env:TEMPEST_TOKEN -ErrorAction SilentlyContinue
    $secret.Dispose()
}
```

When the selected ZIP matches and a recent reading arrives, choose **Tempest** on the weather card. The page remembers that preference for your home ZIP. The helper polls every two minutes. Missing or expired observations fall back to Mesonet in Oklahoma and Weather.gov elsewhere. The artwork, radar and alerts continue to use NWS data.

The helper sends the token only to the Tempest API in an authorization header. It writes normalized readings and your home ZIP to the ignored local traffic-data.js file. Do not share this file. Stop the helper and delete the file to remove cached observations. Run `node --test tempest.test.cjs` to test with simulated observations without credentials.
