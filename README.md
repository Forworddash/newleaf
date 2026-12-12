# LeafWorks Software: website

A static, single-page site in plain HTML, CSS and JS. There's no build step.

## Preview locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Things to fill in before launch

| What | Where |
|---|---|
| About text | `index.html`, `#about` section (no photo; the panel shows the leaf icon and "5+ years") |
| Testimonials | `index.html`, `#testimonials` currently says "coming soon". Swap in real quotes when you have them (see the comment) |
| Contact form | Create a free form at https://formspree.io and replace `YOUR_FORM_ID` in `index.html`. Until then, the form opens the visitor's email app instead |
| Email address | Search for `hello@leafworkssoftware.ca` in `index.html` and `script.js` |
| Domain | `CNAME` and `og:url` in the `<head>` (currently leafworkssoftware.ca) |
| Prices | `#founding` and `#pricing` sections. Estimator prices are the `value="..."` on its options. |

## Hosting (free options)

- **Cloudflare Pages / Netlify:** connect this repo, with no build command and `/` as the output directory.
- **GitHub Pages:** go to repo Settings, then Pages, and deploy from the `main` branch root.

Then point your domain at the host. HTTPS is set up automatically on all three.

## Re-theming

All colours are CSS variables at the top of `styles.css`.

## Brand assets

Logo and icon SVGs live in `brand/`: `leafworks-logo.svg` (light backgrounds), `leafworks-logo-dark-bg.svg` (dark backgrounds), `leafworks-icon.svg` and `leafworks-icon-square.svg`. `favicon.svg` at the root is the square icon.
