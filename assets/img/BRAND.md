# VoltYazilim brand assets

Hand-written SVGs for voltyazilim.github.io and the organization's READMEs. No external fonts, images, scripts, gradients, shadows, glows, or blur.

## Wire format

The visual system is the anatomy of a proxy connection: parsed tokens, fixed-width type, square surfaces, and labeled field rules. Backgrounds are flat; do not add a grid, constellation, globe network, or oversized watermark.

- Data and headings: `ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, monospace`.
- Body copy: the system sans stack.
- Corner radius is **0**. Diagram rules are flat 1px strokes.
- A field rule is a horizontal line with 6px vertical ticks at each end. A short line descends from its midpoint to a centered field label: `scheme`, `user`, `pass`, `host`, or `port`.
- Use the canonical string `socks5://USER-type-residential-country-us:PASS@p1.hasproxy.com:11000`. Align each token to a fixed character grid. The visible password is a solid redaction block, not literal text.

## Colors

| Role | Hex | Use |
| --- | --- | --- |
| Background | `#0C0C0D` | Covers, bare-mark dark surface, text on volt |
| Surface | `#141415` | Figure panels, square logo badge, Apple icon |
| Border | `#2A2A2C` | 1px panel and badge outlines |
| Strong rule / redaction | `#6E6E73` | Field rules, solid password block |
| Text | `#EDEDE8` | Headings and neutral icon strokes |
| Muted | `#A0A09A` | Scheme, delimiters, labels, captions |
| **Volt** | `#C8FF2E` | Flat fills only: the brand mark and HasProxy host/indicator fills |
| User / sky | `#6CC7FF` | User token, network and browser strokes, logo branch |
| Port / mint | `#5FE0A5` | Port token, verification and success strokes |
| Geo / amber | `#FFB65C` | `-country-us` token and location motifs |

**Volt is fill-only and reserved for the brand mark and HasProxy-owned elements.** Never use volt for text or a stroke. On the proxy figure, only the HasProxy host receives a volt fill, with `#0C0C0D` text. Other projects use sky, mint, amber, and neutral colors. Volt is for dark backgrounds only; never put the bare mark on white.

## Logo

The established mark remains a lightning bolt drawn as a network route: four volt nodes joined by one flat path, with a sky branch to a fifth node. The route is now drawn with filled ribbons rather than round strokes.

- `logo-mark.svg`: transparent background, for dark surfaces only.
- `favicon.svg`: solid, sharp-cornered bolt on a square Surface tile with a 1px Border outline. Use below about 24px, where the nodes stop reading.
- `logo-wordmark.svg`: the same mark on its own square dark tile plus "VoltYazilim". The text uses `currentColor`, so it follows the CSS `color` when inlined. Through `<img>` or a CSS background it resolves to black, which suits light backgrounds only; inline the SVG on dark ones.
- Clear space: at least a quarter of the mark's height on every side.
- Minimum size: mark 20px, wordmark 24px tall.
- Do not recolor, rotate, stretch, outline, round the badge, or add shadows or glows. Write the name as one word: VoltYazilim.

## Project icons

Project icons have no tile, background, or rounded container. They are intended for small README and detail-page use on dark surfaces.

- 64 × 64 viewBox with transparent background.
- Flat 2px strokes throughout.
- Square caps and miter joins; sharp-cornered rectangles replace rounded UI shapes.
- Flat dots and blocks may be filled. No gradients, glows, shadows, or blur.
- Volt is used only in `icon-hasproxy-mcp.svg`, as the flat HasProxy server indicator. Other icons have no volt.
- No third-party logos; motifs are abstract.

| File | Project | Motif |
| --- | --- | --- |
| `icon-hasproxy-mcp.svg` | hasproxy-mcp | Agent exchanging requests with a HasProxy server |
| `icon-proxy-string-kit.svg` | proxy-string-kit | Bracketed `host:port` with redacted credentials |
| `icon-socks5-udp-checker.svg` | socks5-udp-checker | Square datagrams through a verified relay |
| `icon-serp-geo-rank-tracker.svg` | serp-geo-rank-tracker | Location pin with ranking bars |
| `icon-playwright-starter.svg` | playwright-residential-proxy-starter | Browser window with a residential exit |
| `icon-proxy-switcher.svg` | Globe IP Changer | Globe with a square profile switch |

## Inventory

| File | Size | Use |
| --- | --- | --- |
| `og-cover.svg` | 1200 × 630 | Source for the social share cover |
| `og-cover.jpg` | 1200 × 630 | Optimized social image for `og:image` and `twitter:image`; quality 85 |
| `og-cover.png` | 1200 × 630 | Lossless Chrome export of the same cover; retain as a PNG fallback/source preview |
| `readme-banner.svg` | 1280 × 320 | GitHub README header; compact parsed-string figure at right |
| `logo-mark.svg` | 64 × 64 viewBox | Transparent network-route bolt |
| `logo-wordmark.svg` | 286 × 64 viewBox | Square badge and name lockup |
| `favicon.svg` | 64 × 64 | Small-size solid bolt |
| `apple-touch-icon.png` | 180 × 180 | Full-bleed Surface square; iOS applies its own mask |
| `icon-*.svg` | 64 × 64 viewBox | Six transparent project icons listed above |

`hero-grid.svg` was removed: the wire-format system does not use background grids.

## Inlining

Every `id` carries a per-file prefix (`lm-`, `wm-`, `fv-`, `og-`, `rb-`, `mcp-`, `psk-`, `udp-`, `serp-`, `pws-`, `sw-`), so different files can be inlined on one page. Inlining the same file twice duplicates its title `id`; drop the `<title>` and `aria-labelledby` from the repeats.

Text in the covers and wordmark uses system font stacks, so letter shapes vary by platform. Parsed tokens additionally use explicit `textLength` values so field fills and rules stay aligned.

## Image exports

Clear broken certificate overrides if needed: `SSL_CERT_FILE=` and `SSL_CERT_DIR=`. Render with `C:\Program Files\Google\Chrome\Application\chrome.exe --headless=new --hide-scrollbars --force-device-scale-factor=1 --disable-gpu --disable-background-networking --no-first-run`.

- `og-cover.png`: screenshot `og-cover.svg` in a 1200 × 630 window, then save it as `og-cover.jpg` with JPEG quality 85 and no chroma subsampling (`subsampling=0`).
- `apple-touch-icon.png`: render `favicon.svg` through a temporary, off-repository HTML wrapper whose `html`, `body`, and `img` are all 180 × 180 with zero margin, then screenshot that page in a 180 × 180 window. Directly opening the 64 × 64 SVG does not upscale it to the window.
- On Windows, `Start-Process -Wait` is the reliable export invocation: the PowerShell `&` operator can return before Chrome's child finishes writing.

The raster text is fixed in the rendering machine's fonts (Consolas and Segoe UI on Windows). Regenerate raster files whenever their SVG source changes.
