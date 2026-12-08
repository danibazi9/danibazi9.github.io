# danibazi9.github.io

Personal website of Danial (Daniel) Bazmandeh, PhD student in Computer Science
at Stony Brook University. Live at <https://danibazi9.github.io/>.

Plain HTML, CSS and JavaScript: no framework, no build step, no third-party
scripts, fonts or trackers.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Home page |
| `cv/index.html` | Full CV (also designed to print to PDF) |
| `cv/Danial-Bazmandeh-CV.pdf` | The CV as a PDF, linked from both pages |
| `assets/css/site.css` | All styles, light and dark |
| `assets/js/site.js` | Theme switch, email link and copy button, menu highlighting, scroll effects |
| `assets/img/` | Portrait, icons and the link-preview image (`og.png`) |
| `assets/fonts/` | Atkinson Hyperlegible Next (SIL Open Font License, see `LICENSE.md` there) |

## Updating

- **Text:** edit `index.html` and `cv/index.html` directly. Teaching, honours
  and experience appear on both pages, so change both.
- **CV PDF:** open `/cv/` in Chrome, choose *Print*, set *Destination* to
  *Save as PDF*, *Margins* to *Default* and turn *Headers and footers* off, then
  save it over `cv/Danial-Bazmandeh-CV.pdf`. The page has print styles, so the
  menu and buttons are left out automatically.
- **Date:** update "Updated …" in the footer and `<lastmod>` in `sitemap.xml`.
- **Styles and scripts:** after changing `site.css` or `site.js`, change the
  `?v=` value after its name in `index.html`, `cv/index.html` and `404.html`
  (any new value works). Browsers then load the new file instead of a copy
  they cached from the previous version.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.
