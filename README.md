# Exposants JISAD

Each exhibitor finds their logo, taps it, sees their flyer and downloads it with one button.
Flyers are generated in the browser from the official template, so adding a company only takes a line of data and a logo.

## Run it locally

The site must be served over http (opened straight from the disk, browsers block the PNG export).

```bash
cd jisad-exposants
python3 -m http.server 4173
# then open http://localhost:4173
```

## Add or change an exhibitor

1. Put the logo in `logos/` (PNG with a transparent background or SVG; square or wide, at least 800 px).
2. Add a block to `data/exposants.js`:

```js
{
  nom: "Nom de l'entreprise",
  categorie: "Activité",
  description: "Une à trois phrases, 220 caractères maximum.",
  logo: "logos/nom-du-fichier.png",
  stand: "A12",                    // optional
  telephone: "+237 6 00 00 00 00", // optional
  site: "entreprise.cm",           // optional (website or email)
},
```

That's all. The list is sorted alphabetically and searchable. Each company gets its own link,
for example `https://your-site/#/nom-de-l-entreprise`, which you can send to them directly.

The 10 companies in the file now are **samples** (made-up names and logos). Replace them before going live.

## Put it online

It is a static folder: upload it as is to Netlify, Vercel, GitHub Pages, Cloudflare Pages or any web host.

## Files

| Path | Role |
| --- | --- |
| `data/exposants.js` | The list of exhibitors (the only file to edit) |
| `logos/` | Exhibitor logos |
| `assets/flyer/base.jpg` | The template with its placeholder text removed (2890 × 2380) |
| `assets/js/flyer.js` | Draws the name, category, description, contact and logo onto the template |
| `assets/js/app.js` | Logo wall, search, flyer page, download and share |
| `assets/css/app.css` | Styles (colours and fonts taken from the flyer) |

To change where text sits on the flyer, edit the `C` values at the top of `assets/js/flyer.js`
(they are in the template's own units, 289 × 238).
# JISAD
