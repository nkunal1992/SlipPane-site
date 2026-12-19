# SlipPane-site — public marketing site

Static site published to GitHub Pages: https://nkunal1992.github.io/SlipPane-site/

`index.html` is the home page, `features.html` the product deep-dive, `download.html`
the Microsoft Store release-status page, and `support.html`/`privacy.html` the trust
pages. Shared styling and behavior live in `assets/site.css` and `assets/site.js`.

## Rules

- Never link to the private SlipPane application repository. Public support links go to
  this repository's issue tracker.
- Do not claim that the Microsoft Store listing is live until there is an authoritative
  public Store URL. Until then keep the honest "submission/certification pending" copy.
- Do not claim SlipPane replaces every Windows Open/Save dialog or uses COM interception.
  The accurate claim is optional, reversible, per-user folder integration.
- Every product capability claim must be verifiable in the shipping SlipPane app.
- Product media is real Windows application capture. Do not replace it with mockups or
  hand-edited UI composites.
- Product videos exist in both themes: dark under `assets/{v,p}` and light under
  `assets/{v-light,p-light}`. Every product `<video>` needs `data-src`, `poster`,
  `data-src-light`, and `data-poster-light`; screenshots that swap themes need
  `data-src-light`.
- Loops are silent, 1280x720 MP4, lazy-loaded, and must remain usable with reduced motion
  (controls enabled, no autoplay).
- Keep the OS cursor out of captured product media where possible.

## Deploy

```
git add -A && git commit -m "..." && git push
# Pages rebuilds within about a minute; verify pages and referenced assets with HTTP checks.
```

## Local verification

Serve locally, then check desktop/mobile rendering, console errors, media playback,
reduced-motion behavior, horizontal overflow, and theme switching:

```
python3 -m http.server 8877
# use Chromium/Playwright or another browser automation harness against http://127.0.0.1:8877/
```

Also verify that every local `src`, `href`, `poster`, `data-src`, `data-src-light`, and
`data-poster-light` reference exists before pushing.
