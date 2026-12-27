# OklaOSINTv2

Explore Oklahoma cameras, weather, road conditions and public data in a single browser map.

![Oklahoma county lines, earthquake locations and wildland fire incidents](docs/screenshots/oklaosint-v2.jpg)

Download [index.html](index.html) using GitHub’s Download raw file button. Open it in a current WebGL-enabled browser with an internet connection. No installation, Node.js or server is needed to use the map.

## Explore

- Set the reference ZIP code or choose Use location. Local and Statewide change the map extent.
- Expand a category and select layers. Core enables the cameras, stations and radar. None clears the map. Display preferences are saved in this browser.
- Select a report, polygon or observation, then **Nearby cameras**. Distances are measured from the clicked point. Choose one of five nearby cameras to start playback.
- Select Station readings and choose a measurement. Shading estimates values between stations. Zoom in for more labels. Wind arrows point downwind.
- Numbers beside layers show records loaded, including records outside the viewport. A zero means the source returned no matching records. Unavailable indicates a failed request. Stale feed means data failed a freshness check.

## Optional data

Traffic flow uses a personal TomTom key entered in Transportation. The page keeps the key in memory and sends it to TomTom for map tiles.

Traffic reports, highway signs and aircraft positions use a [short-lived snapshot](SOURCES.md). The preview branch receives a snapshot when its collector changes. Regular GitHub Actions schedules start after the workflow reaches the default branch. In the meantime, run `python .github/traffic_v2.py` with Python 3.9+ and select the resulting `traffic.json` under Transportation. The optional collector uses only the Python standard library.

Local data files accepts GeoJSON exports in longitude, latitude order. Choose a category and file. Each file replaces the corresponding local layer. Files remain in the tab and are cleared on reload. The limit is 5 MB and 5,000 features per file.

See [coverage and limitations](SOURCES.md) and [credits](CREDITS.md). Confirm urgent information with the issuing agency. The page does not deliver emergency notifications.
