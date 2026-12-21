# Project Homepage

A single HTML start page for Oklahoma weather, radar and live cameras. No installation, build, local server or background updater is required.

[Open the live homepage](https://josh-at-verge.github.io/Project_OklaHomepage/)

## Open a local copy

1. [Download index.html](https://raw.githubusercontent.com/Josh-at-Verge/Project_OklaHomepage/main/index.html). If you see source text, use Save As and keep the .html extension.
2. Open the saved file in a modern browser with JavaScript and WebGL 2 enabled.
3. Copy its file URL into your browser homepage settings. Keep the file at that location.

Live feeds require internet access. Browser permissions can restrict location detection or third-party video. Enter a ZIP manually if needed. Preferences belong to the browser profile and may reset if the file moves.

## Features

- Automatic location or US ZIP override, local artwork and automatic, light or dark themes.
- Oklahoma Mesonet and National Weather Service observations, weather alerts and two-hour radar playback.
- News 9 and News On 6 weather cameras, ODOT traffic cameras, distance-sorted grids and OpenFreeMap camera maps. KFOR opens on the station website to keep player tokens out of the repository.
- Optional TomTom traffic colors using your own browser-restricted key stored locally. Open OKTraffic for incidents, closures and highway sign messages.

Camera locations and ZIP codes are embedded. The ODOT player looks up current stream links by camera ID in this repository’s odot.json and falls back to bundled addresses if the directory cannot be reached. It retries stalled feeds automatically. Individual cameras may be offline. Providers can change stream links or restrict playback. Use ODOT cameras only for transportation purposes.

[Sources and credits](CREDITS.md)


## ODOT link maintenance

OKTraffic periodically changes its video playlist addresses. The Refresh ODOT camera directory workflow checks public Web camera links twice an hour after it reaches the default branch. It needs Actions enabled and permission to push odot.json. The homepage remains a standalone HTML file. Downloaded copies check the same directory.

If many feeds stop together, check the workflow logs and run the workflow manually from Actions. The updater rejects incomplete directories and checks for a playable HLS manifest before committing changed keys. A provider outage or a change to the API may require a manual fix. For a local maintenance check, run `python3 .github/refresh_odot.py` from the repository root and inspect the odot.json changes.
