"""Run ONCE on a computer with internet:   python tools/download_offline_maps.py
Saves satellite Earth imagery and country borders into js/data/offline_maps.js
so the presentation shows them even without internet. Standard library only."""
import base64, json, pathlib, urllib.request

SATELLITE = ["https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg",
             "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"]
BORDERS = ["https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@master/geojson/ne_50m_admin_0_countries.geojson",
           "https://cdn.jsdelivr.net/gh/vasturiano/globe.gl/example/datasets/ne_110m_admin_0_countries.geojson"]

def fetch(urls):
    for url in urls:
        try:
            print("Downloading", url)
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception as err:
            print("  failed:", err)
    return None

def slim(raw):
    """Keep only country codes and shapes, with rounded coordinates."""
    def rnd(x):
        return [rnd(i) for i in x] if isinstance(x, list) else round(x, 2)
    feats = []
    for f in json.loads(raw)["features"]:
        p = f["properties"]
        feats.append({"type": "Feature",
                      "properties": {k: p.get(k) for k in ("ISO_A2_EH", "ISO_A2")},
                      "geometry": {"type": f["geometry"]["type"], "coordinates": rnd(f["geometry"]["coordinates"])}})
    return json.dumps({"type": "FeatureCollection", "features": feats}, separators=(",", ":"))

out = []
img = fetch(SATELLITE)
if img:
    out.append('window.WD_OFFLINE_SATELLITE="data:image/jpeg;base64,%s";' % base64.b64encode(img).decode())
geo = fetch(BORDERS)
if geo:
    out.append("window.WD_OFFLINE_BORDERS=%s;" % slim(geo))
if out:
    target = pathlib.Path(__file__).resolve().parent.parent / "js" / "data" / "offline_maps.js"
    target.write_text("\n".join(out), encoding="utf-8")
    print("Saved", len(out), "of 2 items to", target)
else:
    print("Nothing downloaded. Check your internet connection and try again.")
