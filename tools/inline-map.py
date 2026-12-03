"""Injects the map SVG (from tools/map.json) into public/index.html between the MAP markers.
Run: python3 tools/inline-map.py
"""
import json, re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
m = json.loads((root / "tools" / "map.json").read_text())

tier = {"ch": "lived", "uk": "lived", "nl": "lived", "au": "lived", "il": "worked",
        "lt": "roots", "za": "roots", "mu": "roots"}
order = ["za", "au", "lt", "il", "nl", "ch", "uk"]  # small countries last so they sit on top

parts = [f'<path class="sphere" d="{m["sphere"]}"/>', f'<path class="land" d="{m["land"]}"/>', '<g class="countries">']
for k in order:
    if k in m["countries"]:
        parts.append(f'<path class="country c-{tier[k]}" data-id="{k}" d="{m["countries"][k]}"/>')
parts.append("</g>")
parts.append('<g class="arcs">')
for k, d in m["arcs"].items():
    parts.append(f'<path class="arc" data-id="{k}" d="{d}"/>')
parts.append("</g>")
parts.append('<g class="pins">')
for k, (x, y) in m["pins"].items():
    t = tier[k]
    parts.append(
        f'<g class="pin" data-id="{k}"><circle class="hit" cx="{x}" cy="{y}" r="12" fill="transparent"/>'
        f'<circle class="ring" cx="{x}" cy="{y}" r="9"/>'
        f'<circle class="core pin-{t}" cx="{x}" cy="{y}" r="4.6"/></g>'
    )
parts.append("</g>")
svg = "\n".join(parts)

html_path = root / "public" / "index.html"
html = html_path.read_text()
new = re.sub(r"<!--MAP:START-->.*?<!--MAP:END-->", lambda _: f"<!--MAP:START-->\n{svg}\n<!--MAP:END-->", html, flags=re.S)
html_path.write_text(new)
print("map injected:", len(svg), "chars")
