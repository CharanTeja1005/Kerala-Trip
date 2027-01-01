# Kerala trip map

A one-screen, phone-friendly map of the trip.

## Go live (once)
1. Create an empty repository on GitHub.
2. In the repository: **Settings → Pages → Source → GitHub Actions**.
3. Push this folder:

       git remote add origin https://github.com/<you>/<repo>.git
       git push -u origin main

The address appears on the **Actions** tab, on the `deploy` job:
`https://<you>.github.io/<repo>/`

## Change the plan
Edit `src/places.json` (one line per place, in trip order), then commit and push.
The site redeploys by itself. A new place needs a photo in `photos/` and a line
in `src/credits.json`; the build says what is wrong if something is missing.
Route lines are stored in `src/routes.json` and do not update by themselves.

## Preview locally

    python3 build.py && python3 -m http.server -d dist

## Credits
Map tiles: Esri. Route data: OpenStreetMap. Map library: Leaflet (BSD-2-Clause).
Photo licences and sources: `src/credits.json`, also linked from the page.
