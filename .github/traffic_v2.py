"""Build a short-lived Oklahoma traffic export using public provider feeds."""
import json
import re
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

URLS = {"events":"https://oktraffic.org/api/WazeAlerts?filter=%7B%22order%22%3A%5B%22pubMillis%20DESC%22%5D%2C%22where%22%3A%7B%22and%22%3A%5B%7B%22confidence%22%3A%7B%22gt%22%3A0%7D%7D%2C%7B%22or%22%3A%5B%7B%22type%22%3A%22ROAD_CLOSED%22%7D%2C%7B%22type%22%3A%22ACCIDENT%22%7D%2C%7B%22type%22%3A%22JAM%22%7D%5D%7D%5D%7D%7D","signs":"https://oktraffic.org/api/Signs?filter=%7B%22include%22%3A%5B%7B%22relation%22%3A%22device%22%2C%22scope%22%3A%7B%22include%22%3A%7B%22relation%22%3A%22address%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22name%22%2C%22city%22%2C%22latitude%22%2C%22longitude%22%2C%22direction%22%5D%7D%7D%7D%7D%2C%7B%22relation%22%3A%22signType%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22modulePerLine%22%5D%7D%7D%2C%7B%22relation%22%3A%22dmsStatus%22%2C%22scope%22%3A%7B%22fields%22%3A%5B%22message%22%2C%22recordTime%22%5D%7D%7D%5D%7D","flight":"https://api.adsb.lol/v2/lat/35.5/lon/-97.5/dist/200"}

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent":"OklaOSINTv2/1.0 (+https://github.com/Josh-at-Verge/Project_OklaHomepage)"})
    with urllib.request.urlopen(req,timeout=25) as r:
        return json.load(r)

def row(x, y, title, details):
    if -103.01 <= float(x) <= -94.4 and 33.6 <= float(y) <= 37.01:
        return [float(x),float(y),title,details]

def events():
    for a in get(URLS["events"]):
        if a.get("dismissedBy") or a.get("dismissedAt"): continue
        if a["type"] != "ROAD_CLOSED" and time.time()-a["pubMillis"]/1000 > 10800: continue
        when=datetime.fromtimestamp(a["pubMillis"]/1000,timezone.utc).strftime("%b %d %H:%M UTC")
        yield row(a["longitude"],a["latitude"],a["type"].replace("_"," ")+" · "+(a.get("street") or "Road"),"OKTraffic / Waze · "+(a.get("city") or "")+"\nReported "+when)

def signs():
    for item in get(URLS["signs"]):
        a=(item.get("device") or {}).get("address") or {}
        d=item.get("dmsStatus") or {}
        msg=re.sub(r"\[[^\]]*\]"," ",d.get("message") or "")
        msg=" ".join(msg.split())
        if not msg or not a.get("longitude") or not a.get("latitude"): continue
        yield row(a["longitude"],a["latitude"],a.get("name") or "Highway sign",msg+"\nRecorded "+str(d.get("recordTime","")))

def flight():
    for a in get(URLS["flight"])["ac"]:
        if a.get("seen_pos",3600)>90 or not a.get("lat") or not a.get("lon"): continue
        alt=a.get("alt_baro")
        if not isinstance(alt,(int,float)):continue
        yield row(a["lon"],a["lat"],(a.get("flight") or "").strip() or "Aircraft",f"{alt:,} ft · {a.get('gs','—')} kt · {a.get('track','—')}°\nADS-B via adsb.lol")

if __name__=="__main__":
    result={"time":int(time.time()*1000)}
    for provider in (events,signs,flight):
        try:
            rows=list(filter(None,provider()))
            result[provider.__name__]=rows
            print(provider.__name__,len(rows))
        except Exception as exc:
            print(provider.__name__,type(exc).__name__)
    if len(result)==1: raise SystemExit("No sources responded")
    Path("traffic.json").write_text(json.dumps(result,separators=(",",":")),encoding="utf8")
