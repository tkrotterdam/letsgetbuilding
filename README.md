# Tamsin Kaplan · personal site

A static, no-build-step page: open `index.html`, or serve the folder (`python3 -m http.server`).

- `index.html`, `styles.css`, `script.js`: the page
- `assets/`: avatar (`tamsin.jpg`) and group photo (`wigs.jpg`)
- `tools/`: regenerates the world map (`gen-map.mjs` then `inline-map.py`)

## Things to set
- **CV download:** put the PDF at `assets/cv.pdf` and set `CV_URL = "assets/cv.pdf"` at the top of `script.js`.
- **Per-company greeting:** add `?company=Name` to the link, e.g. `/?company=Acme%20Health`.
- **Contact:** the form opens the visitor's email app. The address is assembled in `script.js`, not printed on the page.
