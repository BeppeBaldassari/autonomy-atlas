"""Bundle the tracker and its vendored assets into one HTML document."""
import argparse
import base64
import json
from pathlib import Path


def decode_arc(points, scale, translate):
    x = y = 0
    decoded = []
    for dx, dy in points:
        x += dx
        y += dy
        decoded.append([
            round(x * scale[0] + translate[0], 3),
            round(y * scale[1] + translate[1], 3),
        ])
    return decoded


def world_geometry(topology):
    transform = topology["transform"]
    arcs = [
        decode_arc(arc, transform["scale"], transform["translate"])
        for arc in topology["arcs"]
    ]
    countries = []
    for country in topology["objects"]["countries"]["geometries"]:
        if country.get("properties", {}).get("name") == "Antarctica":
            continue
        polygons = country["arcs"]
        if country["type"] == "Polygon":
            polygons = [polygons]
        rings = []
        for polygon in polygons:
            for ring in polygon:
                points = []
                for index in ring:
                    part = arcs[index] if index >= 0 else arcs[~index][::-1]
                    points.extend(part if not points else part[1:])
                rings.append(points)
        countries.append(rings)
    return countries


def build(root, assets, destination):
    topology = json.loads((assets / "countries.json").read_text())
    geometry = json.dumps(world_geometry(topology), separators=(",", ":"), ensure_ascii=False)
    font = base64.b64encode((assets / "inter.woff2").read_bytes()).decode()
    css = (root / "style.css").read_text().replace("ATLAS_FONT", font)
    data = (root / "data.js").read_text()
    app = (root / "app.js").read_text()
    monitor = json.loads((root / "monitor" / "state.json").read_text(encoding="utf-8"))
    live_data = json.dumps(monitor, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    license_text = (assets / "inter-license.txt").read_text().replace("--", "—")
    html = (root / "index.template.html").read_text()
    components = {
        "/* ATLAS_STYLES */": css,
        "/* ATLAS_MAP */": "const atlasGeometry = " + geometry + ";",
        "/* ATLAS_DATA */": data,
        "/* ATLAS_APP */": app,
        "/* ATLAS_LIVE */": "const atlasLive = " + live_data + ";",
        "</head>": "<!-- Bundled Inter typeface license\n" + license_text + "\n-->\n</head>",
    }
    for placeholder, content in components.items():
        html = html.replace(placeholder, content)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--assets", type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    build(root, args.assets or root / "assets", args.destination)
