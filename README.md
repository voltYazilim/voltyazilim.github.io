<p align="center">
  <a href="https://voltyazilim.github.io/">
    <img src="assets/img/readme-banner.svg" alt="VoltYazilim open-source proxy, SOCKS5 UDP and web scraping developer tools" width="100%">
  </a>
</p>

<p align="center">
  <strong><a href="https://voltyazilim.github.io/">voltyazilim.github.io</a></strong> · open-source proxy, SOCKS5 UDP and web scraping tools
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/hasproxy-mcp"><img src="https://img.shields.io/npm/v/hasproxy-mcp?label=hasproxy-mcp&logo=npm" alt="hasproxy-mcp on npm"></a>
  <a href="https://www.npmjs.com/package/proxy-string-kit"><img src="https://img.shields.io/npm/v/proxy-string-kit?label=proxy-string-kit&logo=npm" alt="proxy-string-kit on npm"></a>
  <a href="https://pypi.org/project/proxy-string-kit/"><img src="https://img.shields.io/pypi/v/proxy-string-kit?label=proxy-string-kit&logo=pypi&logoColor=white" alt="proxy-string-kit on PyPI"></a>
  <a href="https://pypi.org/project/socks5-udp-checker/"><img src="https://img.shields.io/pypi/v/socks5-udp-checker?label=socks5-udp-checker&logo=pypi&logoColor=white" alt="socks5-udp-checker on PyPI"></a>
  <a href="https://pypi.org/project/serp-geo-rank-tracker/"><img src="https://img.shields.io/pypi/v/serp-geo-rank-tracker?label=serp-geo-rank-tracker&logo=pypi&logoColor=white" alt="serp-geo-rank-tracker on PyPI"></a>
  <a href="https://www.npmjs.com/package/antidetect-proxy-manager"><img src="https://img.shields.io/npm/v/antidetect-proxy-manager?label=antidetect-proxy-manager&logo=npm" alt="antidetect-proxy-manager on npm"></a>
</p>

# VoltYazilim Developer Tools

This repository is the source of **[voltyazilim.github.io](https://voltyazilim.github.io/)**, the landing page for the open-source networking tools published by [VoltYazilim](https://github.com/voltYazilim).

The tools cover the unglamorous parts of working with proxies: parsing whatever string format a dashboard exported, checking whether a SOCKS5 gateway really relays UDP, comparing how a page renders from different countries, and wiring residential proxies into Playwright or an AI agent. They are built by the team behind [HasProxy](https://hasproxy.com/), and they work with any standard HTTP(S) or SOCKS5 gateway.

## Contents

- [Projects](#projects)
- [Quick start](#quick-start)
- [More tools](#more-tools)
- [Geo-targeting reference](#geo-targeting-reference)
- [Free online tools](#free-online-tools)
- [Powered by HasProxy](#powered-by-hasproxy)
- [Site development](#site-development)

## Projects

| Project | What it does | Install | Links |
| :--- | :--- | :--- | :--- |
| **hasproxy-mcp** | Model Context Protocol server that lets AI coding agents parse proxy strings, build geo-targeted and sticky credentials, generate and audit antidetect browser proxy batches, look up IP/ASN data and estimate bandwidth cost. | `npx -y hasproxy-mcp` | [GitHub](https://github.com/voltYazilim/hasproxy-mcp) · [npm](https://www.npmjs.com/package/hasproxy-mcp) · [AI agent MCP guide](https://hasproxy.com/en/blog/ai-agent-web-scraping-mcp-residential-proxies) |
| **proxy-string-kit** (Python) | Library and `proxy-kit` CLI that parses and normalizes proxy strings, masks credentials for logs, and converts to `requests`, `httpx`, `aiohttp`, Playwright and curl formats. | `pip install proxy-string-kit` | [GitHub](https://github.com/voltYazilim/proxy-string-kit) · [PyPI](https://pypi.org/project/proxy-string-kit/) |
| **proxy-string-kit** (Node.js) | The same parser and `proxy-kit` CLI as an ESM JavaScript package with type definitions, with Playwright, Puppeteer, Axios and undici output. | `npm install proxy-string-kit` | [GitHub](https://github.com/voltYazilim/proxy-string-kit-js) · [npm](https://www.npmjs.com/package/proxy-string-kit) |
| **socks5-udp-checker** | Python CLI and library that verifies RFC 1928 `UDP ASSOCIATE` with real WebRTC STUN, QUIC/HTTP3 and UDP DNS probes, alongside TCP exit IP and latency. | `pip install socks5-udp-checker` | [GitHub](https://github.com/voltYazilim/socks5-udp-checker) · [PyPI](https://pypi.org/project/socks5-udp-checker/) · [SOCKS5 UDP guide](https://hasproxy.com/en/blog/socks5-udp-proxies-webrtc-quic-guide) |
| **serp-geo-rank-tracker** | Python library and CLI that compares localized pages across countries (exit IP, status, redirects, title, canonical, `hreflang`, prices), plus a country-specific Bing and DuckDuckGo keyword rank script. | `pip install serp-geo-rank-tracker` | [GitHub](https://github.com/voltYazilim/serp-geo-rank-tracker) · [PyPI](https://pypi.org/project/serp-geo-rank-tracker/) · [SERP tracking use case](https://hasproxy.com/en/use-cases/serp-seo-tracking) |
| **playwright-residential-proxy-starter** | Playwright templates for Node.js and Python with sticky and rotating sessions and a route interceptor that blocks images, fonts and media, plus a Scrapy downloader middleware. | `git clone https://github.com/voltYazilim/playwright-residential-proxy-starter` | [GitHub](https://github.com/voltYazilim/playwright-residential-proxy-starter) · [Playwright integration](https://hasproxy.com/en/integrations/playwright) |
| **globe-ip-changer-extension** | Manifest V3 proxy switcher for Chrome and Firefox with country selection, sticky sessions, a WebRTC leak guard and custom proxy support. | [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hasproxy-globe-ip-changer/) or [release zip](https://github.com/voltYazilim/globe-ip-changer-extension/releases) | [GitHub](https://github.com/voltYazilim/globe-ip-changer-extension) · [My IP & WebRTC test](https://hasproxy.com/en/tools/my-ip) |

Each project is MIT-licensed in its own repository. The published npm and PyPI packages have no required third-party dependencies.

## Quick start

Replace `USER`, `PASS` and the gateway host with your own credentials. Each project's README has the full reference.

### hasproxy-mcp

Add the server to your MCP client configuration (`claude_desktop_config.json`, `.cursor/mcp.json` or `mcp_config.json`):

```json
{
  "mcpServers": {
    "hasproxy": {
      "command": "npx",
      "args": ["-y", "hasproxy-mcp"]
    }
  }
}
```

It exposes six tools: `parse_proxy`, `build_geo_proxy`, `generate_antidetect_profiles`, `audit_proxy_profiles`, `lookup_ip_geo` and `estimate_proxy_bandwidth`. No API key is needed.

### proxy-string-kit (Python)

```bash
pip install proxy-string-kit
```

```python
from proxy_string_kit import parse_proxy, parse_proxy_list

ep = parse_proxy("gw.example.com:8000:USER:PASS", default_scheme="socks5")

ep.to_url()          # socks5://USER:PASS@gw.example.com:8000
ep.to_masked_url()   # socks5://USER:****@gw.example.com:8000
ep.to_playwright()   # {"server": "socks5://gw.example.com:8000", "username": "...", "password": "..."}

# Normalize and deduplicate a mixed list (blank lines and # comments are skipped)
endpoints = parse_proxy_list(open("proxies.txt").read(), default_scheme="http", dedupe=True)
```

```bash
# The same from the shell
proxy-kit parse "gw.example.com:8000:USER:PASS" --format playwright
proxy-kit convert proxies.txt --format url --out normalized.txt
```

### proxy-string-kit (Node.js)

```bash
npm install proxy-string-kit
```

```js
import { parseProxy, parseProxyList } from "proxy-string-kit";

const ep = parseProxy("gw.example.com:8000:USER:PASS", { defaultScheme: "socks5" });

ep.toUrl();         // socks5://USER:PASS@gw.example.com:8000
ep.toMaskedUrl();   // socks5://USER:****@gw.example.com:8000
ep.toPlaywright();  // { server: "socks5://gw.example.com:8000", username: "...", password: "..." }

const endpoints = parseProxyList(rawText, { defaultScheme: "http", dedupe: true });
```

```bash
npx proxy-kit parse "gw.example.com:8000:USER:PASS" --format playwright
```

### socks5-udp-checker

```bash
pip install socks5-udp-checker

# Check one proxy (socks5://, socks5h://, user:pass@host:port and host:port:user:pass are accepted)
socks5-udp-check "socks5://USER:PASS@gw.example.com:1080"

# Check a file with 20 workers and print JSON
socks5-udp-check -f proxies.txt -c 20 --json
```

The report shows, per proxy, the TCP result and exit IP, whether `UDP ASSOCIATE` was accepted, and the STUN (`:19302`), QUIC (`:443`) and DNS (`:53`) round trips. The [protocol matrix](https://hasproxy.com/en/protocols) lists the ports to test against on HasProxy.

### serp-geo-rank-tracker

```bash
pip install serp-geo-rank-tracker

# Compare one URL across countries through any provider
serp-geo-check \
  --url https://example.com/pricing \
  --countries us,gb,de,tr,jp \
  --proxy-template "http://{user}-country-{country}:{pass}@{host}:{port}" \
  --diff

# City-level check with CSV export
serp-geo-check --url https://example.com --countries de --city berlin --csv
```

The keyword rank script lives in the repository rather than the package:

```bash
git clone https://github.com/voltYazilim/serp-geo-rank-tracker
cd serp-geo-rank-tracker
python rank_check.py --domain example.com --countries us,ru,tr,de --keywords "keyword 1,keyword 2"
```

### playwright-residential-proxy-starter

```bash
git clone https://github.com/voltYazilim/playwright-residential-proxy-starter
cd playwright-residential-proxy-starter
cp .env.example .env   # then fill PROXY_USER and PROXY_PASS

# Node.js
npm install playwright
node playwright_sticky.mjs

# Python
pip install playwright
python playwright_async.py
```

Blocking images, fonts and media is what keeps metered traffic down; the [bandwidth calculator](https://hasproxy.com/en/tools/bandwidth-calculator) estimates the monthly GB for a given workload.

### globe-ip-changer-extension

Install from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hasproxy-globe-ip-changer/), load a prebuilt archive from [GitHub Releases](https://github.com/voltYazilim/globe-ip-changer-extension/releases) as an unpacked extension in Chrome, or build it yourself (Python 3.10+ and Node.js 18+):

```bash
git clone https://github.com/voltYazilim/globe-ip-changer-extension.git
cd globe-ip-changer-extension
python scripts/build.py
```

## More tools

Other public repositories from the same team:

- [antidetect-proxy-manager](https://github.com/voltYazilim/antidetect-proxy-manager) — library and CLI that generates sticky proxy profiles with unique session IDs for antidetect browsers and Playwright, and audits exports for duplicate sessions. On [npm](https://www.npmjs.com/package/antidetect-proxy-manager): `npm install antidetect-proxy-manager`.
- [hasproxy-browser-extension](https://github.com/voltYazilim/hasproxy-browser-extension) — Manifest V3 proxy switcher for Chrome, Edge, Brave and Firefox with a paste parser for proxy strings and a WebRTC leak guard.
- [proxy-checker-cli](https://github.com/voltYazilim/proxy-checker-cli) — concurrent Python and Node.js scripts that bulk-test HTTP(S) and SOCKS5 proxies for reachability, exit IP and latency.
- [nodriver-stealth-scraper](https://github.com/voltYazilim/nodriver-stealth-scraper) — Python scraping starter that combines nodriver and Playwright with residential proxies.
- [awesome-web-scraping-and-proxies](https://github.com/voltYazilim/awesome-web-scraping-and-proxies) — curated list of open-source scraping frameworks, stealth browsers and proxy diagnostic tools.

## Geo-targeting reference

All tools above work with any standard HTTP(S) or SOCKS5 gateway. On HasProxy, location flags go directly in the proxy username:

| Target Market | Username Parameter Example | Reference Guide & Coverage |
| :--- | :--- | :--- |
| United Arab Emirates (Dubai / Abu Dhabi) | `-country-ae-state-dubai-city-dubai` | [UAE Proxy & Etisalat/du Residential IPs](https://hasproxy.com/en/locations/united-arab-emirates) |
| United States — Los Angeles (PST) | `-country-us-state-ca-city-losangeles` | [Los Angeles Residential Proxies](https://hasproxy.com/en/locations/united-states/los-angeles) |
| United States — New York (EST) | `-country-us-state-ny-city-newyorkcity` | [New York Residential Proxies](https://hasproxy.com/en/locations/united-states/new-york) |
| Turkey (Istanbul / Ankara) | `-country-tr-state-istanbul-city-istanbul` | [Турция прокси (RU)](https://hasproxy.com/ru/locations/turkiye) · [Turkey Proxies (EN)](https://hasproxy.com/en/locations/turkiye) |
| Canada (Toronto) | `-country-ca-state-ontario-city-toronto` | [Canada Proxies](https://hasproxy.com/en/locations/canada) |

The [full location list](https://hasproxy.com/en/locations) covers the remaining countries and cities.

## Free online tools

Browser-based checks that need no registration:

- [Bulk Proxy Checker](https://hasproxy.com/en/tools/proxy-checker) — test up to 200 lines at once (also [in Spanish](https://hasproxy.com/es/tools/proxy-checker))
- [Proxy Speed & TTFB Test](https://hasproxy.com/en/tools/proxy-speed-test)
- [IP Rotation Verifier](https://hasproxy.com/en/tools/rotation-test)
- [HTTP Anonymity Header Checker](https://hasproxy.com/en/tools/header-checker)
- [IP & ASN Lookup](https://hasproxy.com/en/tools/ip-lookup)
- [Proxy GB Bandwidth Calculator](https://hasproxy.com/en/tools/bandwidth-calculator)

## Powered by HasProxy

The tools are developed and tested against [HasProxy](https://hasproxy.com/), the proxy network run by the same team:

- [Residential proxies at a flat $1/GB](https://hasproxy.com/en/products/residential): the same rate at any volume, and purchased GB never expires
- RFC 1928 SOCKS5 with UDP on the Residential and Unlimited Residential products; Premium Residential is TCP only
- Country, state and city targeting through the proxy username

See [pricing](https://hasproxy.com/en/pricing), the [gateway and targeting docs](https://hasproxy.com/en/docs), and the [ports and protocols reference](https://hasproxy.com/en/protocols).

Nothing here is tied to one provider. Every tool takes an ordinary proxy URL or a username template.

## Site development

The site is plain static HTML, CSS and JavaScript served by GitHub Pages from the repository root. There is no build step, package manager or framework.

```text
.
├── index.html        # the single page
├── assets/
│   ├── css/          # stylesheets
│   ├── js/           # scripts
│   └── img/          # images, including this README's banner
├── robots.txt
├── sitemap.xml
├── llms.txt          # site summary for AI crawlers and agents
├── humans.txt
└── .nojekyll         # serve files as-is, without Jekyll processing
```

Preview locally with any static file server:

```bash
git clone https://github.com/voltYazilim/voltyazilim.github.io.git
cd voltyazilim.github.io
python -m http.server 8000
# open http://localhost:8000
```

Pushing to `main` publishes the site.

### Contributing

Issues and pull requests for the site are welcome here. Bugs and feature requests for a tool belong in that tool's repository.

When you change the page:

- Keep it dependency-free: no build tooling and no third-party scripts.
- Describe only what a project's own README documents, and only show commands that work as written.
- Update `sitemap.xml`, `llms.txt` and this README when projects are added or removed.

---

Maintained by [VoltYazilim](https://github.com/voltYazilim).
