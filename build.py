#!/usr/bin/env python3
"""Check the trip data and build the site into dist/. Standard library only."""
import json, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "dist"
read = lambda p: (ROOT / p).read_text(encoding="utf-8")

places = json.loads(read("src/places.json"))
routes = json.loads(read("src/routes.json"))
credits = json.loads(read("src/credits.json"))

errors = []
for n, p in enumerate(places, 1):
    where = f"place {n} ({p.get('name', '?')})"
    lost = [k for k in ("name", "ll", "day", "time", "how", "note", "missing", "img", "warn") if k not in p]
    if lost:
        errors.append(f"{where}: missing field(s) {', '.join(lost)}")
        continue
    lat, lon = p["ll"]
    if not (8 <= lat <= 13 and 74 <= lon <= 78):
        errors.append(f"{where}: {p['ll']} is not in or near Kerala (order is latitude, longitude)")
    if not (ROOT / "photos" / f"{p['img']}.jpg").is_file():
        errors.append(f"{where}: photos/{p['img']}.jpg not found")
    if p["img"] not in credits:
        errors.append(f"{where}: no entry for '{p['img']}' in src/credits.json")
if errors:
    sys.exit("\n".join(errors))

used = {p["img"]: p["name"] for p in places}
data = {"places": places, **routes, "credit": [{"what": name, **credits[k]} for k, name in used.items()]}
# "</" is escaped so that no text in the data can close the script tag
blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

page = read("src/shell.html")
for tag, value in (("/*LCSS*/", read("vendor/leaflet.css")), ("/*LJS*/", read("vendor/leaflet.js")),
                   ("/*DATA*/", blob), ("/*APP*/", read("src/app.js"))):
    if page.count(tag) != 1:
        sys.exit(f"src/shell.html must contain {tag} exactly once")
    page = page.replace(tag, value)

shutil.rmtree(OUT, ignore_errors=True)
(OUT / "photos").mkdir(parents=True)
(OUT / "index.html").write_text(page, encoding="utf-8")
for key in used:
    shutil.copy(ROOT / "photos" / f"{key}.jpg", OUT / "photos")
print(f"built dist/: {len(places)} places, {len(used)} photos, page {len(page) // 1024} KB")
