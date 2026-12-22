import json
import re
import urllib.request
from pathlib import Path

DIRECTORY = 'https://oktraffic.org/api/CameraPoles?filter=%7B%22fields%22%3A%5B%22id%22%5D%2C%22include%22%3A%7B%22relation%22%3A%22mapCameras%22%2C%22scope%22%3A%7B%22where%22%3A%7B%22type%22%3A%22Web%22%2C%22status%22%3A%22Free%22%2C%22blockAtis%22%3A%220%22%7D%2C%22fields%22%3A%5B%22id%22%2C%22direction%22%2C%22latitude%22%2C%22longitude%22%2C%22blockAtis%22%2C%22type%22%2C%22status%22%5D%2C%22include%22%3A%22streamDictionary%22%7D%7D%7D'

def read(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ProjectHomepage/1.0 (+https://github.com/Josh-at-Verge/Project_OklaHomepage)'}), timeout=25) as response:
        return response.read()

def collect(poles):
    feeds = {}
    for pole in poles:
        for camera in pole.get('mapCameras', []):
            if camera.get('type') != 'Web' or camera.get('status') != 'Free' or str(camera.get('blockAtis')) != '0':
                continue
            stream = camera.get('streamDictionary') or {}
            if stream.get('mapCameraId') != camera['id']:
                continue
            match = re.fullmatch(r'https://stream\.oktraffic\.org/delay-stream/([a-zA-Z0-9_-]{6,80})\.stream/playlist\.m3u8', stream.get('streamSrc') or '')
            if match:
                feeds[str(camera['id'])] = match[1]
    return feeds

if __name__ == '__main__':
    target = Path('odot.json')
    old = json.loads(target.read_text()) if target.exists() else {}
    feeds = collect(json.loads(read(DIRECTORY)))
    if len(feeds) < max(100, len(old) * .75):
        raise RuntimeError('Incomplete OKTraffic directory. Keeping the previous version.')
    if feeds != old:
        keys = list(feeds.values())
        for key in keys[::max(1,len(keys)//5)][:5]:
            try:
                if read('https://stream.oktraffic.org/delay-stream/'+key+'.stream/playlist.m3u8').startswith(b'#EXTM3U'):
                    break
            except OSError:
                continue
        else:
            raise RuntimeError('No sampled HLS manifest could be verified.')
        target.write_text(json.dumps(feeds, sort_keys=True, indent=2)+'\n', encoding='utf-8')
    print(len(feeds), 'public ODOT feeds')
