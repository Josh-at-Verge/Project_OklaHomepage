# Sources and credits

Project Homepage is independent of the following providers. Their services and media remain subject to their own terms. The repository contains integration code and a manually prepared camera location index. It does not redistribute footage.

## Weather, radar and location

- [Oklahoma Mesonet](https://www.mesonet.org/) (University of Oklahoma and Oklahoma State University) provides station metadata and local observations. The [Mesonet widget](https://www.mesonet.org/more/widgets) inspired the observation card.
- [NOAA National Weather Service](https://www.weather.gov/documentation/services-web-api) provides forecasts, observations, time zones and alerts through api.weather.gov. [NWS Radar](https://radar.weather.gov/) and [NOAA NCEP OpenGeo](https://opengeo.ncep.noaa.gov/) supply base reflectivity scans.
- [GeoNames](https://www.geonames.org/) provides the [US postal code dataset](https://download.geonames.org/export/zip/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The build selects ZIP, city, state and coordinates and indexes them by ZIP.

## Cameras and traffic

- [KFOR News 4](https://kfor.com/kfor-weather-camera-network/) and Nexstar provide weather cameras through Videstra.
- [KWTV News 9](https://www.news9.com/skycam-network) and [KOTV News On 6](https://www.newson6.com/skycam-network) share Griffin Media skycams through WMVision / WeatherMetrics. Shared cameras appear once.
- [Oklahoma Department of Transportation and OKTraffic](https://oktraffic.org/#/map) provide traffic camera locations, directional video and sign messages. [HBE Systems](https://hbesystems.com/) operates the site technology. [OKTraffic terms](https://oktraffic.org/#/static/terms) apply. Camera imagery is for transportation use only unless otherwise approved.
- [Waze](https://www.waze.com/) supplies incident, closure and congestion reports through OKTraffic.
- [TomTom Traffic](https://developer.tomtom.com/traffic-api/documentation/tomtom-maps/traffic-flow/raster-flow-tiles) provides optional speed tiles using the viewer's API key.

## Maps, playback and search

- [OpenFreeMap](https://openfreemap.org/) serves Bright, Dark and Liberty styles with [OpenMapTiles](https://openmaptiles.org/) and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). OpenStreetMap data is under the Open Database License.
- [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) renders maps and 3D buildings. [hls.js](https://github.com/video-dev/hls.js) plays HLS video. The build retrieves pinned assets from [jsDelivr](https://www.jsdelivr.com/), verifies their SHA-256 checksums and includes upstream license notices in the generated page.
- [Google Search](https://www.google.com/) receives searches submitted through the banner.

## Optional home observations

[Tempest by WeatherFlow](https://tempest.earth/) supplies owner-authorized station observations through the [Tempest Weather API](https://apidocs.tempestwx.com/reference/getstationobservation). A station and personal access token are required only for this optional source.
