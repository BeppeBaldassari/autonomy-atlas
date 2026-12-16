# Autonomy Atlas

A sourced global tracker for robotaxis, autonomous shuttles, and freight.

[Open Autonomy Atlas](https://beppebaldassari.github.io/autonomy-atlas/) · [Source checks and updates](https://beppebaldassari.github.io/autonomy-atlas/#updates)

## Publishing and refresh

GitHub Actions runs the source monitor at 06:23 and 18:23 UTC, on pushes to `main`, and on manual dispatch. The workflow retains `monitor/state.json` in Git and publishes the built site to GitHub Pages. The monitor keeps previously published observations when fetching or parsing a source fails.

The feed distinguishes source announcements, changes in Waymo’s rider directory, and file additions or changes in the Robotaxi Tracker boundary archive. Boundary changes describe the community archive. Waymo records can advance to an operator-listed status when the source explicitly adds a market and the atlas has coordinates. Booking and supervision remain unset until supported. Other operator headlines are published in Updates and leave existing deployment classifications in place.

## Local build

Run `python3 build.py public/index.html` and open the result in a browser. The build uses the stored monitor state and works offline.

Run `python3 monitor/refresh.py` from the repository to check the sources, then rebuild. Edit `data.js` to update the curated directory and the date of its last review. The directory’s CSV export follows the active filters.

## Bundled assets

- Basemap geometry from Natural Earth, public domain, distributed as `world-atlas@2/countries-110m.json`. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) · [World Atlas](https://github.com/topojson/world-atlas)
- Inter, used under the SIL Open Font License 1.1. The license is in `assets/inter-license.txt` and in the built file.
