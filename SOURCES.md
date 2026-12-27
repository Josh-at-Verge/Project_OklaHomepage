# Coverage and limitations

## Map layers

| Category | Coverage and timing |
| --- | --- |
| Cameras | KFOR, News 9 / News On 6 and ODOT. Provider availability and stream addresses can change. |
| Weather | NWS reflectivity, NOAA nowCOAST lightning density and GOES infrared and visible mosaics. Visible imagery depends on sunlight. |
| Mesonet | Visible Oklahoma stations, temperature, downwind vectors, gusts, humidity, dew point, station pressure, altimeter pressure, solar radiation, apparent temperature, estimated heat index and wind chill, and 1, 6, 12 and 24 hour rain. The page caches readings for five minutes. Gaps are possible. Shading uses inverse distance weighting. |
| Alerts | NWS watches, warnings and advisories with polygons or affected forecast zones. SPC day one outlook and reports over the last 24 hours via Iowa Environmental Mesonet. |
| Transportation | ODOT closures and project inventory, public rail crossings, public EV charging sites, optional TomTom congestion tiles and timestamped OKTraffic and adsb.lol observations. Project letting dates do not establish active work. Charger availability is not measured. |
| Environment | USGS earthquakes over seven days, gauge height, streamflow and reservoir storage. WFIGS fire incidents, NASA VIIRS thermal anomalies over 24 hours via Esri, Oklahoma Forestry burn bans, drought and EPA AirNow observations. A hotspot does not confirm a wildfire. |
| Geography | Census boundaries and 2020 population density, historical tornado tracks for 2000–2017, approximate day/night shading and FEMA flood hazard tiles from zoom 12. |
| Public safety | County matches from the latest 100 FEMA Oklahoma declaration records. These include historical designations. |
| Infrastructure | PowerOutage.com county records via ArcGIS are suppressed after one hour. The feed was stale during testing. Use the utility links for current updates. |

## Other coverage

Mesonet soil moisture and burning index open as provider images in the details pane. Links open provider pages for live road conditions, detours, fuel prices, aircraft tracking, reservoir information, emergency agencies, shelter information, utility service and outages. Red Cross shelter listings do not establish tornado shelter availability.

No verified statewide direct feed was connected for pavement temperatures, blocked crossings, current detours, local fuel prices, OKC or Tulsa fire dispatch, county emergency notices, public storm shelter availability, or utility-specific electricity, water and internet disruptions. Local data files supports these categories when you have a GeoJSON FeatureCollection with Point, LineString, MultiLineString, Polygon or MultiPolygon geometry. Use a title or name property and include provider and observation time. The map does not verify imported records.

## Snapshot handling

The optional collector reads public OKTraffic reports and highway sign messages and an adsb.lol regional aircraft snapshot. It filters records to an Oklahoma bounding box that includes parts of adjacent states. A generated snapshot is public when committed by GitHub Actions. Locally selected files are not uploaded.

The map checks the main and preview branches for traffic.json. Reports and signs expire after 30 minutes, aircraft after 15. Times shown beside those sources reflect collection in Central time. Individual reports and messages may be older. Aircraft coverage is partial and positions are historical snapshots. The workflow requests a run every ten minutes on the default branch. GitHub may delay or skip runs. A failed provider is omitted from that snapshot.

Camera links and viewing options remain available without the optional collector. Dark, Bright and 3D use the same layer selections.
