/* ==========================================================================
   VoltYazilim Open Source — site.js
   Progressive enhancement only: every page works with JavaScript disabled.
   No external requests. Each feature initialises independently so a missing
   element on a sub page does not stop the rest.

   Sections: theme, header/nav, copy buttons, toast, tabs, wire notation,
   scroll-linked route, UTF-8 margin notation, playground and geo builder.
   Legacy terminal/reveal/tilt/canvas effects are intentionally absent.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var themeQuery = window.matchMedia('(prefers-color-scheme: light)');

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ------------------------------------------------------------------
     Toast (single live region shared by all copy buttons)
     ------------------------------------------------------------------ */
  var toastEl = null;
  var toastTimer = 0;

  function toast(message) {
    if (!toastEl) toastEl = document.querySelector('[data-toast]');
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 1800);
  }

  /* ------------------------------------------------------------------
     Theme toggle. No stored preference = follow the OS (no data-theme).
     ------------------------------------------------------------------ */
  function initTheme() {
    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) return;

    function effectiveTheme() {
      var set = html.getAttribute('data-theme');
      if (set === 'light' || set === 'dark') return set;
      return themeQuery.matches ? 'light' : 'dark';
    }

    function syncLabel() {
      var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      toggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    }

    toggle.addEventListener('click', function () {
      var next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncLabel();
    });

    if (themeQuery.addEventListener) themeQuery.addEventListener('change', syncLabel);
    syncLabel();
  }

  /* ------------------------------------------------------------------
     Header: scrolled border + mobile nav toggle
     ------------------------------------------------------------------ */
  function initHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return;

    function onScroll() {
      if (onScroll.frame) return;
      onScroll.frame = window.requestAnimationFrame(function () {
        onScroll.frame = 0;
        var scrolled = window.scrollY > 8;
        if (header.classList.contains('is-scrolled') !== scrolled) header.classList.toggle('is-scrolled', scrolled);
      });
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var toggle = header.querySelector('[data-nav-toggle]');
    var nav = header.querySelector('#site-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    // Links in the header actions (GitHub, pricing) also close the menu.
    header.querySelectorAll('[data-nav-close]').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!header.contains(event.target)) setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------
     Copy buttons: data-copy-target="id" copies that element's text.
     ------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for file:// previews and older browsers.
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(area);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  function initCopy() {
    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-copy-target]');
      if (!button) return;
      var source = document.getElementById(button.getAttribute('data-copy-target'));
      if (!source) return;
      var text = source.textContent;
      copyText(text).then(function () {
        var label = button.querySelector('.copy-btn__label');
        var original = label ? label.textContent : '';
        button.classList.add('is-copied');
        if (label) label.textContent = 'Copied';
        window.setTimeout(function () {
          button.classList.remove('is-copied');
          if (label) label.textContent = original;
        }, 1600);
        toast('Copied to clipboard');
      }).catch(function () {
        toast('Copy failed. Select the text and copy manually.');
      });
    });
  }

  /* ------------------------------------------------------------------
     Tabs: [data-tabs] contains [data-tab] buttons and [data-panel] panels.
     ARIA roles are added here, so the no-JS markup stays plain HTML.
     ------------------------------------------------------------------ */
  function initTabs(root) {
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-panel]'));
    if (!buttons.length || !panels.length) return;

    var list = buttons[0].parentElement;
    if (list) list.setAttribute('role', 'tablist');
    var prefix = 'tabs-' + (initTabs._n = (initTabs._n || 0) + 1);

    buttons.forEach(function (button, index) {
      var id = button.getAttribute('data-tab');
      var panel = root.querySelector('[data-panel="' + id + '"]');
      if (!panel) return;
      button.id = prefix + '-tab-' + id;
      panel.id = prefix + '-panel-' + id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('tabindex', '-1');
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      panel.setAttribute('tabindex', '0');
      button.addEventListener('click', function () { select(button); });
    });

    function select(button) {
      buttons.forEach(function (other) {
        var on = other === button;
        var id = other.getAttribute('data-tab');
        var panel = root.querySelector('[data-panel="' + id + '"]');
        other.setAttribute('aria-selected', String(on));
        other.setAttribute('tabindex', on ? '0' : '-1');
        if (panel) panel.hidden = !on;
      });
    }

    list && list.addEventListener('keydown', function (event) {
      var current = buttons.indexOf(document.activeElement);
      if (current === -1) return;
      var next = -1;
      if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      if (next === -1) return;
      event.preventDefault();
      select(buttons[next]);
      buttons[next].focus();
    });

    var first = root.querySelector('[data-tab-first]') || buttons[0];
    select(first);
  }

  /* ------------------------------------------------------------------
     Terminal demo: type the first command of the selected tab, once, when
     it scrolls into view. The full command is already in the HTML; the
     animation only replays it character by character.
     ------------------------------------------------------------------ */
  function initTerminal(root) {
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-tab]'));
    if (!buttons.length) return;
    var played = {};
    var timers = [];

    function panelFor(button) {
      return root.querySelector('[data-panel="' + button.getAttribute('data-tab') + '"]');
    }

    var originals = [];
    root.querySelectorAll('.terminal__line code').forEach(function (code) {
      originals.push({ code: code, text: code.textContent });
    });

    function stop() {
      timers.forEach(window.clearTimeout);
      timers = [];
      root.querySelectorAll('.terminal__cursor').forEach(function (c) { c.remove(); });
      originals.forEach(function (o) { o.code.textContent = o.text; });
    }

    function typeIn(button) {
      var id = button.getAttribute('data-tab');
      if (played[id]) return;
      played[id] = true;
      var panel = panelFor(button);
      if (!panel) return;
      var code = panel.querySelector('.terminal__line code');
      if (!code) return;
      stop();

      if (reduceMotion.matches) return; // full text is already visible

      var full = code.textContent;
      var cursor = document.createElement('span');
      cursor.className = 'terminal__cursor';
      cursor.setAttribute('aria-hidden', 'true');
      code.textContent = '';
      code.parentElement.appendChild(cursor);

      var i = 0;
      function step() {
        i += 1;
        code.textContent = full.slice(0, i);
        if (i < full.length) {
          timers.push(window.setTimeout(step, 26 + Math.random() * 34));
        } else {
          timers.push(window.setTimeout(function () {
            cursor.remove();
            code.textContent = full;
          }, 400));
        }
      }
      timers.push(window.setTimeout(step, 300));
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        played[button.getAttribute('data-tab')] = false;
        typeIn(button);
      });
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          var active = root.querySelector('[data-tab][aria-selected="true"]') || buttons[0];
          typeIn(active);
        });
      }, { threshold: 0.35 });
      observer.observe(root);
    }
  }

  /* ------------------------------------------------------------------
     Scroll reveal: only elements that start below the fold are hidden,
     so content above the fold (and everything without JS) is always shown.
     ------------------------------------------------------------------ */
  function initReveal() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) return;
    var targets = Array.prototype.slice.call(
      document.querySelectorAll('.section .card, .section .section__head, .section .table-wrap, .section .faq__item')
    );
    var viewport = window.innerHeight;
    var pending = targets.filter(function (el) {
      return el.getBoundingClientRect().top > viewport * 0.95;
    });
    if (!pending.length) return;

    pending.forEach(function (el) { el.classList.add('reveal--pending'); });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);
        el.classList.remove('reveal--pending');
        el.classList.add('reveal--in');
        window.setTimeout(function () { el.classList.remove('reveal--in'); }, 900);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    pending.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------
     Card tilt + pointer spotlight (fine pointers only)
     ------------------------------------------------------------------ */
  function initTilt() {
    if (reduceMotion.matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var cards = document.querySelectorAll('[data-tilt]');
    cards.forEach(function (card) {
      var frame = 0;
      card.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'mouse') return;
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          var rect = card.getBoundingClientRect();
          var x = (event.clientX - rect.left) / rect.width;
          var y = (event.clientY - rect.top) / rect.height;
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          card.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
          card.classList.add('is-tilting');
        });
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  /* ------------------------------------------------------------------
     Proxy string playground (pure client-side; nothing is sent anywhere)
     ------------------------------------------------------------------ */
  var SCHEMES = { http: true, https: true, socks5: true, socks5h: true };

  function lastColon(value) {
    return value.lastIndexOf(':');
  }

  // Returns { ok: true, proxy } or { ok: false, error }.
  function parseProxyString(raw, defaultScheme) {
    var input = String(raw || '').trim();
    if (!input) return { ok: false, error: 'idle' };
    if (/\s/.test(input)) return { ok: false, error: 'The string contains whitespace. Paste a single proxy line.' };

    var scheme = '';
    var rest = input;
    var schemeMatch = /^([a-z][a-z0-9+.-]*):\/\/(.*)$/i.exec(input);
    if (schemeMatch) {
      scheme = schemeMatch[1].toLowerCase();
      rest = schemeMatch[2];
      if (!SCHEMES[scheme]) {
        return { ok: false, error: 'Unsupported scheme “' + scheme + '”. Use http, https, socks5 or socks5h.' };
      }
    }

    var username = '';
    var password = '';
    var host = '';
    var port = '';

    var at = schemeMatch ? rest.lastIndexOf('@') : -1;
    var hostPart = rest;
    if (at !== -1) {
      var userinfo = rest.slice(0, at);
      hostPart = rest.slice(at + 1);
      var sep = userinfo.indexOf(':');
      if (sep === -1) {
        username = safeDecode(userinfo);
      } else {
        username = safeDecode(userinfo.slice(0, sep));
        password = safeDecode(userinfo.slice(sep + 1));
      }
    }

    var hostMatch = /^(\[[^\]]+\]|[^:\[\]]+)(?::(\d+))?$/.exec(hostPart);
    if (hostMatch) {
      host = hostMatch[1];
      port = hostMatch[2] || '';
    } else {
      // host:port:user:pass — split off host, port, then keep the rest as credentials.
      var first = hostPart.indexOf(':');
      if (first === -1) return { ok: false, error: 'Could not find a host and port in this string.' };
      host = hostPart.slice(0, first);
      var tail = hostPart.slice(first + 1);
      var second = tail.indexOf(':');
      if (second === -1) {
        port = tail;
      } else {
        port = tail.slice(0, second);
        var creds = tail.slice(second + 1);
        var csep = creds.indexOf(':');
        if (csep === -1) {
          username = creds;
        } else {
          username = creds.slice(0, csep);
          password = creds.slice(csep + 1);
        }
      }
    }

    if (!host) return { ok: false, error: 'Could not find a host in this string.' };
    if (/[\s@]/.test(host)) return { ok: false, error: 'The host looks malformed.' };
    if (!/^\d+$/.test(port)) return { ok: false, error: 'A numeric port is required, e.g. host:port:user:pass.' };
    var portNumber = Number(port);
    if (portNumber < 1 || portNumber > 65535) return { ok: false, error: 'The port must be between 1 and 65535.' };

    var finalScheme = scheme || defaultScheme || 'http';
    if (!SCHEMES[finalScheme]) finalScheme = 'http';

    return {
      ok: true,
      proxy: {
        scheme: finalScheme,
        host: host,
        port: portNumber,
        username: username,
        password: password,
        auth: Boolean(username || password)
      }
    };
  }

  function safeDecode(value) {
    try { return decodeURIComponent(value); } catch (e) { return value; }
  }

  function encodeAuth(proxy, mask) {
    var user = mask ? proxy.username : encodeURIComponent(proxy.username);
    var pass = mask ? '****' : encodeURIComponent(proxy.password);
    return user + ':' + pass;
  }

  function proxyUrl(proxy, mask) {
    var auth = proxy.auth ? encodeAuth(proxy, mask) + '@' : '';
    return proxy.scheme + '://' + auth + proxy.host + ':' + proxy.port;
  }

  function buildOutputs(proxy, mask) {
    var user = proxy.username;
    var pass = proxy.auth ? (mask ? '****' : proxy.password) : '';
    var url = proxyUrl(proxy, mask);
    var q = function (s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; };

    var curl = 'curl -x ' + proxy.scheme + '://' + proxy.host + ':' + proxy.port;
    if (proxy.auth) curl += ' -U ' + q(user + ':' + pass);
    curl += ' https://api.ipify.org?format=json';

    var server = '  "server": "' + proxy.scheme + '://' + proxy.host + ':' + proxy.port + '"';
    var pwLines = ['// await chromium.launch({ proxy }) — any Playwright browser', '{'];
    if (proxy.auth) {
      pwLines.push(
        server + ',',
        '  "username": "' + escapeJson(user) + '",',
        '  "password": "' + escapeJson(pass) + '"'
      );
    } else {
      pwLines.push(server);
    }
    pwLines.push('}');
    var pw = pwLines.join('\n');

    var httpx = [
      'import httpx',
      ''
    ];
    if (proxy.scheme === 'socks5' || proxy.scheme === 'socks5h') {
      httpx.push('# pip install "httpx[socks]"');
    }
    httpx.push(
      'client = httpx.Client(proxy="' + url + '")',
      'response = client.get("https://api.ipify.org?format=json")',
      'print(response.json())',
      'client.close()'
    );

    var axios;
    if (proxy.scheme === 'socks5' || proxy.scheme === 'socks5h') {
      axios = [
        "import axios from 'axios';",
        "import { SocksProxyAgent } from 'socks-proxy-agent';",
        '',
        "const agent = new SocksProxyAgent(" + JSON.stringify(url) + ");",
        'const client = axios.create({ proxy: false, httpsAgent: agent, httpAgent: agent });',
        '',
        "const { data } = await client.get('https://api.ipify.org?format=json');",
        'console.log(data);'
      ].join('\n');
    } else {
      axios = [
        "import axios from 'axios';",
        '',
        'const client = axios.create({',
        '  proxy: {',
        '    protocol: \'' + proxy.scheme + '\',',
        '    host: \'' + escapeJs(proxy.host) + '\',',
        '    port: ' + proxy.port + (proxy.auth ? ',' : ''),
        proxy.auth ? '    auth: { username: \'' + escapeJs(user) + '\', password: \'' + escapeJs(pass) + '\' }' : '',
        '  }',
        '});',
        '',
        "const { data } = await client.get('https://api.ipify.org?format=json');",
        'console.log(data);'
      ].filter(Boolean).join('\n');
    }

    return { curl: curl, playwright: pw, httpx: httpx.join('\n'), axios: axios };
  }

  function escapeJson(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  }

  function escapeJs(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  function initPlayground() {
    var root = document.querySelector('[data-playground]');
    if (!root) return;

    var input = root.querySelector('[data-pg-input]');
    var schemeSelect = root.querySelector('[data-pg-scheme]');
    var maskToggle = root.querySelector('[data-pg-mask]');
    var status = root.querySelector('[data-pg-status]');
    var parsed = root.querySelector('[data-pg-parsed]');
    var outputs = {
      curl: root.querySelector('[data-pg-out="curl"]'),
      playwright: root.querySelector('[data-pg-out="playwright"]'),
      httpx: root.querySelector('[data-pg-out="httpx"]'),
      axios: root.querySelector('[data-pg-out="axios"]')
    };
    var fields = {};
    var wireRoot = document.querySelector('.playground__decode[data-wire]');
    var wireNote = document.querySelector('[data-pg-wire-note]');
    root.querySelectorAll('[data-pg-field]').forEach(function (el) {
      fields[el.getAttribute('data-pg-field')] = el;
    });

    function setStatus(text, kind) {
      status.textContent = text;
      status.classList.remove('is-error', 'is-idle');
      if (kind === 'error') status.classList.add('is-error');
      if (kind === 'idle') status.classList.add('is-idle');
    }

    function format(value) {
      return value === '' || value === undefined || value === null ? '—' : String(value);
    }

    function render() {
      var result = parseProxyString(input.value, schemeSelect.value);
      if (!result.ok) {
        if (result.error === 'idle') {
          setStatus('Paste a proxy string or pick a sample.', 'idle');
        } else {
          setStatus(result.error, 'error');
        }
        input.setAttribute('aria-invalid', result.error === 'idle' ? 'false' : 'true');
        parsed.hidden = true;
        Object.keys(fields).forEach(function (key) { fields[key].textContent = '—'; });
        if (wireRoot) {
          wireRoot.hidden = true;
          if (wireNote) wireNote.textContent = result.error === 'idle' ? 'Waiting for a proxy string. Paste one line or choose a sample to expose its fields.' : result.error;
        }
        Object.keys(outputs).forEach(function (key) {
          if (outputs[key]) outputs[key].textContent = '// ' + (result.error === 'idle' ? 'Waiting for a proxy string…' : result.error);
        });
        return;
      }

      var proxy = result.proxy;
      var mask = maskToggle.checked;
      input.setAttribute('aria-invalid', 'false');
      setStatus('Parsed: ' + proxy.scheme + ' proxy on ' + proxy.host + ':' + proxy.port + (proxy.auth ? ' with credentials' : ', no credentials') + '.', 'ok');

      parsed.hidden = false;
      if (wireRoot) {
        wireRoot.hidden = false;
        if (wireRoot.updateWire) wireRoot.updateWire({ scheme: proxy.scheme, host: proxy.host, port: String(proxy.port), user: proxy.username, pass: proxy.password });
        if (wireNote) wireNote.textContent = 'Fields parsed locally from the string above. Password: ' + (proxy.password ? (mask ? 'redacted' : 'present') : 'none') + '.';
      }
      fields.scheme.textContent = proxy.scheme;
      fields.host.textContent = format(proxy.host);
      fields.port.textContent = format(proxy.port);
      fields.username.textContent = format(proxy.username);
      fields.password.textContent = proxy.password ? (mask ? '****' : proxy.password) : '—';
      fields.url.textContent = proxyUrl(proxy, mask);

      var built = buildOutputs(proxy, mask);
      Object.keys(outputs).forEach(function (key) {
        if (outputs[key]) outputs[key].textContent = built[key];
      });
    }

    input.addEventListener('input', render);
    schemeSelect.addEventListener('change', render);
    maskToggle.addEventListener('change', render);

    root.querySelectorAll('[data-pg-sample]').forEach(function (button) {
      button.addEventListener('click', function () {
        input.value = button.getAttribute('data-pg-sample');
        render();
        input.focus();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------
     Geo-targeting username builder (the five documented markets only)
     ------------------------------------------------------------------ */
  var GEO_MARKETS = {
    'ae': '-country-ae-state-dubai-city-dubai',
    'us-la': '-country-us-state-ca-city-losangeles',
    'us-ny': '-country-us-state-ny-city-newyorkcity',
    'tr': '-country-tr-state-istanbul-city-istanbul',
    'ca': '-country-ca-state-ontario-city-toronto'
  };

  function initGeo() {
    var root = document.querySelector('[data-geo]');
    if (!root) return;

    var radios = Array.prototype.slice.call(root.querySelectorAll('input[name="geo-market"]'));
    var userInput = root.querySelector('[data-geo-user]');
    var paramOut = root.querySelector('[data-geo-param]');
    var fullOut = root.querySelector('[data-geo-full]');
    var curlOut = root.querySelector('[data-geo-curl]');
    var panels = root.querySelectorAll('[data-geo-panel]');
    var rows = document.querySelectorAll('[data-geo-row]');

    function cleanUser() {
      // Keep the username safe as a single URL/proxy token.
      return (userInput.value || '').trim().replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 64);
    }

    function syncUserHint() {
      var hint = document.querySelector('[data-geo-user-hint]');
      if (!hint) return;
      var cleaned = cleanUser();
      hint.textContent = cleaned !== (userInput.value || '').trim()
        ? 'Only letters, numbers, dot, underscore and hyphen are kept. Other characters are removed in the output.'
        : 'Letters, numbers, dot, underscore and hyphen are allowed.';
    }

    var lastKey = '';
    function flipToken() {
      if (reduceMotion.matches) return;
      [paramOut, fullOut, curlOut].forEach(function (output) {
        var result = output.closest('.geo__result');
        if (!result) return;
        result.classList.remove('is-flipping');
        result.getBoundingClientRect();
        result.classList.add('is-flipping');
        window.setTimeout(function () { result.classList.remove('is-flipping'); }, 120);
      });
    }

    function render() {
      var selected = radios.filter(function (r) { return r.checked; })[0] || radios[0];
      var key = selected ? selected.value : 'ae';
      var token = GEO_MARKETS[key] || GEO_MARKETS.ae;
      var base = cleanUser() || 'USER';
      var full = base + '-type-residential' + token;
      var changed = lastKey && lastKey !== key;
      lastKey = key;

      paramOut.textContent = token;
      fullOut.textContent = full;
      curlOut.textContent = 'curl -x http://' + full + ':PASS@p1.hasproxy.com:9000 https://api.ipify.org';
      if (changed) flipToken();
      syncUserHint();

      panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-geo-panel') !== key;
      });
      rows.forEach(function (row) {
        var on = row.getAttribute('data-geo-row') === key;
        row.classList.toggle('is-selected', on);
      });
    }

    radios.forEach(function (radio) { radio.addEventListener('change', render); });
    userInput.addEventListener('input', render);
    render();
  }

  /* ------------------------------------------------------------------
     Hero canvas: a dotted globe with packets travelling along its edges.
     - static frame when prefers-reduced-motion is set
     - pauses when the tab is hidden or the hero is off screen
     - lighter on small screens (fewer nodes, lower pixel ratio)
     ------------------------------------------------------------------ */
  function initHeroCanvas() {
    var canvas = document.querySelector('[data-hero-canvas]');
    if (!canvas) return;
    var hero = canvas.closest('.hero');
    var ctx = canvas.getContext('2d');
    if (!ctx || !hero) return;

    var width = 0, height = 0, dpr = 1;
    var cx = 0, cy = 0, radius = 0;
    var colors = { dot: '#94A3B8', line: '#38BDF8', arc: '#38BDF8', packet: '#C8FF2E' };

    var nodes = [];
    var edges = [];
    var arcs = [];
    var packets = [];
    var rotation = 0.6;
    var lastTime = 0;
    var rafId = 0;
    var visible = true;
    var inView = true;

    function readColors() {
      var style = getComputedStyle(hero);
      colors.dot = style.getPropertyValue('--hero-dot').trim() || colors.dot;
      colors.line = style.getPropertyValue('--hero-line').trim() || colors.line;
      colors.arc = style.getPropertyValue('--hero-arc').trim() || colors.arc;
      colors.packet = style.getPropertyValue('--hero-packet').trim() || colors.packet;
    }

    function buildScene() {
      var w = width;
      var isWide = w >= 1200 && height > 520 && window.innerWidth >= 1200;
      var targetNodes = w < 640 ? 34 : (w < 1100 ? 60 : 110);
      var targetArcs = w < 640 ? 3 : 6;

      if (isWide) {
        radius = Math.min(height * 0.4, w * 0.2, 420);
        cx = w * 0.74;
        cy = height * 0.5;
      } else {
        radius = Math.min(w * 0.46, 430);
        cx = w * 0.5;
        cy = height - radius * 0.32;
      }
      radius = Math.max(radius, 80);

      // Keep the CSS glow behind the globe.
      hero.style.setProperty('--orb-x', (cx / w * 100).toFixed(1) + '%');
      hero.style.setProperty('--orb-y', (cy / height * 100).toFixed(1) + '%');
      hero.style.setProperty('--orb-glow', (radius * 1.7).toFixed(0) + 'px');

      // Fibonacci sphere for even dot distribution.
      nodes = [];
      var golden = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < targetNodes; i++) {
        var y = 1 - (i / (targetNodes - 1)) * 2;
        var r = Math.sqrt(Math.max(0, 1 - y * y));
        var theta = golden * i;
        nodes.push({ x: Math.cos(theta) * r, y: y, z: Math.sin(theta) * r, sx: 0, sy: 0, sz: 0, scale: 1 });
      }

      // Connect each node to its nearest neighbours, de-duplicated.
      edges = [];
      var seen = {};
      nodes.forEach(function (a, ai) {
        var nearest = nodes
          .map(function (b, bi) {
            var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
            return { index: bi, dist: dx * dx + dy * dy + dz * dz };
          })
          .filter(function (n) { return n.index !== ai; })
          .sort(function (p, q) { return p.dist - q.dist; })
          .slice(0, targetNodes > 60 ? 3 : 2);
        nearest.forEach(function (n) {
          var lo = Math.min(ai, n.index), hi = Math.max(ai, n.index);
          var key = lo + '-' + hi;
          if (seen[key]) return;
          seen[key] = true;
          edges.push({ a: lo, b: hi, packet: null });
        });
      });

      // A few long arcs for movement and colour contrast.
      arcs = [];
      for (var k = 0; k < targetArcs; k++) {
        var from = Math.floor(Math.random() * nodes.length);
        var to = (from + Math.floor(nodes.length / 2) + Math.floor(Math.random() * 4)) % nodes.length;
        if (from === to) continue;
        arcs.push({ a: from, b: to, packet: null, phase: Math.random() });
      }
      packets = [];
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.25 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScene();
      draw();
    }

    function project(tilt) {
      var cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      var cosR = Math.cos(rotation), sinR = Math.sin(rotation);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        // rotate around Y
        var x1 = n.x * cosR + n.z * sinR;
        var z1 = -n.x * sinR + n.z * cosR;
        // tilt around X
        var y2 = n.y * cosT - z1 * sinT;
        var z2 = n.y * sinT + z1 * cosT;
        n.sx = cx + x1 * radius;
        n.sy = cy - y2 * radius;
        n.sz = z2;
        n.scale = 0.75 + (z2 + 1) * 0.25;
      }
    }

    function spawnPackets(dt) {
      // Packets on short edges.
      if (Math.random() < dt * 9) {
        var candidates = edges.filter(function (e) {
          return !e.packet && nodes[e.a].sz > -0.15 && nodes[e.b].sz > -0.15;
        });
        if (candidates.length) {
          var edge = candidates[Math.floor(Math.random() * candidates.length)];
          edge.packet = { t: 0, speed: 0.45 + Math.random() * 0.5, reverse: Math.random() < 0.5 };
        }
      }
      // Packets on arcs.
      if (Math.random() < dt * 3) {
        var openArcs = arcs.filter(function (a) { return !a.packet && nodes[a.a].sz > -0.1 && nodes[a.b].sz > -0.1; });
        if (openArcs.length) {
          var arc = openArcs[Math.floor(Math.random() * openArcs.length)];
          arc.packet = { t: 0, speed: 0.3 + Math.random() * 0.25, reverse: Math.random() < 0.5 };
        }
      }
    }

    function advancePackets(dt) {
      edges.forEach(function (e) {
        if (!e.packet) return;
        e.packet.t += e.packet.speed * dt;
        if (e.packet.t >= 1) e.packet = null;
      });
      arcs.forEach(function (a) {
        if (!a.packet) return;
        a.packet.t += a.packet.speed * dt;
        if (a.packet.t >= 1) a.packet = null;
      });
    }

    function drawEdge(e) {
      var a = nodes[e.a], b = nodes[e.b];
      var depth = (a.sz + b.sz) / 2;
      if (depth < -0.55) return;
      var alpha = 0.08 + Math.max(0, depth + 0.55) * 0.16;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.stroke();
    }

    function drawEdgePacket(e) {
      if (!e.packet) return;
      var a = nodes[e.a], b = nodes[e.b];
      var t = e.packet.reverse ? 1 - e.packet.t : e.packet.t;
      var x = a.sx + (b.sx - a.sx) * t;
      var y = a.sy + (b.sy - a.sy) * t;
      var fade = Math.sin(Math.PI * e.packet.t);
      ctx.globalAlpha = Math.max(0, fade) * 0.9;
      ctx.fillStyle = colors.packet;
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = Math.max(0, fade) * 0.25;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawArc(a) {
      var from = nodes[a.a], to = nodes[a.b];
      if (from.sz < -0.2 || to.sz < -0.2) return;
      var mx = (from.sx + to.sx) / 2;
      var my = (from.sy + to.sy) / 2;
      var dx = to.sx - from.sx, dy = to.sy - from.sy;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      // lift the control point outward from the globe centre
      var lift = Math.min(dist * 0.42, radius * 0.7);
      var nx = (mx - cx) / (Math.sqrt((mx - cx) * (mx - cx) + (my - cy) * (my - cy)) || 1);
      var ny = (my - cy) / (Math.sqrt((mx - cx) * (mx - cx) + (my - cy) * (my - cy)) || 1);
      var cxp = mx + nx * lift;
      var cyp = my + ny * lift;

      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = colors.arc;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(from.sx, from.sy);
      ctx.quadraticCurveTo(cxp, cyp, to.sx, to.sy);
      ctx.stroke();

      if (a.packet) {
        var t = a.packet.reverse ? 1 - a.packet.t : a.packet.t;
        var inv = 1 - t;
        var px = inv * inv * from.sx + 2 * inv * t * cxp + t * t * to.sx;
        var py = inv * inv * from.sy + 2 * inv * t * cyp + t * t * to.sy;
        var fade = Math.sin(Math.PI * a.packet.t);
        ctx.globalAlpha = Math.max(0, fade);
        ctx.fillStyle = colors.packet;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = Math.max(0, fade) * 0.22;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Soft rim glow behind the globe.
      var glow = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius * 1.45);
      glow.addColorStop(0, hexToRgba(colors.arc, 0.1));
      glow.addColorStop(1, hexToRgba(colors.arc, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      var tilt = -0.36;
      project(tilt);

      // Edges first, then arcs, then nodes, then packets on top.
      edges.forEach(drawEdge);
      arcs.forEach(drawArc);

      nodes.forEach(function (n) {
        if (n.sz < -0.75) return;
        var front = Math.max(0, (n.sz + 0.75) / 1.75);
        ctx.globalAlpha = 0.14 + front * 0.55;
        ctx.fillStyle = colors.dot;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, 1.15 + front * 1.5 * n.scale, 0, Math.PI * 2);
        ctx.fill();
      });

      // A handful of highlighted nodes in the accent colour.
      ctx.fillStyle = colors.packet;
      for (var i = 0; i < nodes.length; i += 11) {
        var n = nodes[i];
        if (n.sz < 0) continue;
        ctx.globalAlpha = 0.25 * n.sz + 0.35;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      edges.forEach(drawEdgePacket);

      ctx.globalAlpha = 1;
    }

    function hexToRgba(hex, alpha) {
      var value = String(hex).replace('#', '').trim();
      if (value.length === 3) value = value.replace(/(.)/g, '$1$1');
      var n = parseInt(value, 16);
      if (isNaN(n) || value.length !== 6) return 'rgba(56, 189, 248, ' + alpha + ')';
      var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
    }

    function frame(time) {
      rafId = 0;
      if (!visible || !inView) return;
      var dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      lastTime = time;
      rotation += dt * 0.085;
      spawnPackets(dt);
      advancePackets(dt);
      draw();
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (rafId || !visible || !inView || reduceMotion.matches) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function renderStatic() {
      stop();
      // Static frame: no packet movement, one clean draw.
      draw();
    }

    function onVisibility() {
      visible = !document.hidden;
      if (visible) start(); else stop();
    }

    document.addEventListener('visibilitychange', onVisibility);

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          inView = entry.isIntersecting;
          if (inView) start(); else stop();
        });
      }, { threshold: 0 });
      observer.observe(hero);
    }

    var resizeFrame = 0;
    function onResize() {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(function () {
        resizeFrame = 0;
        resize();
      });
    }
    window.addEventListener('resize', onResize);

    if (themeQuery.addEventListener) themeQuery.addEventListener('change', function () { readColors(); draw(); });
    var themeObserver = new MutationObserver(function () {
      readColors();
      if (reduceMotion.matches) renderStatic();
      else draw();
    });
    themeObserver.observe(html, { attributes: true, attributeFilter: ['data-theme'] });

    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function () {
        if (reduceMotion.matches) renderStatic();
        else start();
      });
    }

    readColors();
    resize();
    if (!reduceMotion.matches) start();
  }

  /* ------------------------------------------------------------------
     Wire notation: the same five tokens are physically reordered with FLIP.
     The bracket geometry is measured from the actual inline token rects.
     ------------------------------------------------------------------ */
  function initWireFigure(root) {
    if (!root) return;
    var string = root.querySelector('[data-wire-string]');
    if (!string) return;
    var buttons = Array.prototype.slice.call(root.querySelectorAll('[data-wire-format]'));
    var scheme = root.querySelector('[data-wire-scheme-name]');
    var user = root.querySelector('.wire-token--user');
    var pass = root.querySelector('.wire-token--pass');
    var originalUser = user ? user.innerHTML : '';
    var bracketHost = root.querySelector('.wire-figure__brackets');
    if (!bracketHost) {
      bracketHost = document.createElement('div');
      bracketHost.className = 'wire-brackets wire-figure__brackets js-only';
      bracketHost.setAttribute('aria-hidden', 'true');
      var names = [['scheme', 'scheme', 'optional'], ['host', 'host', 'gateway'], ['port', 'port', '11000'], ['user', 'username', 'targeting'], ['pass', 'password', 'redacted']];
      names.forEach(function (item) {
        var bracket = document.createElement('span');
        bracket.className = 'wire-bracket' + (item[0] === 'scheme' ? ' wire-bracket--optional' : '');
        bracket.setAttribute('data-wire-bracket', item[0]);
        bracket.innerHTML = '<i></i><b>' + item[1] + '</b><span class="wire-bracket__byte">' + item[2] + '</span>';
        bracketHost.appendChild(bracket);
      });
      string.insertAdjacentElement('afterend', bracketHost);
    }

    function valueToken(token) {
      if (!token) return '';
      if (token.classList.contains('wire-token--pass')) return 'PASS';
      if (token.classList.contains('wire-token--scheme')) return root.getAttribute('data-format') === 'url-h' ? 'socks5h://' : 'socks5://';
      return token.textContent;
    }

    function syncAccessibleString() {
      var ordered = Array.prototype.slice.call(string.querySelectorAll('.wire-token')).sort(function (a, b) {
        return Number(getComputedStyle(a).order) - Number(getComputedStyle(b).order);
      }).filter(function (token) { return getComputedStyle(token).display !== 'none'; });
      var values = {};
      ordered.forEach(function (token) {
        if (token.classList.contains('wire-token--scheme')) values.scheme = valueToken(token);
        if (token.classList.contains('wire-token--host')) values.host = valueToken(token);
        if (token.classList.contains('wire-token--port')) values.port = valueToken(token);
        if (token.classList.contains('wire-token--user')) values.user = valueToken(token);
        if (token.classList.contains('wire-token--pass')) values.pass = valueToken(token);
      });
      var text;
      var format = root.getAttribute('data-format') || 'host-first';
      if (format === 'host-first') text = values.host + ':' + values.port + ':' + values.user + ':' + values.pass;
      else text = (values.scheme || '') + (values.user || '') + (values.pass ? ':' + values.pass : '') + (values.user || values.pass ? '@' : '') + values.host + ':' + values.port;
      string.setAttribute('aria-label', text);
    }

    function positionBrackets() {
      if (!bracketHost || getComputedStyle(bracketHost).display === 'none') return;
      var stringBox = string.getBoundingClientRect();
      var hostBox = bracketHost.getBoundingClientRect();
      var items = [];
      bracketHost.querySelectorAll('[data-wire-bracket]').forEach(function (bracket) {
        var key = bracket.getAttribute('data-wire-bracket');
        var token = string.querySelector('.wire-token--' + key);
        if (!token || getComputedStyle(token).display === 'none') {
          bracket.style.visibility = 'hidden';
          return;
        }
        var tokenBox = token.getBoundingClientRect();
        items.push({ bracket: bracket, box: tokenBox, row: Math.round(tokenBox.top) });
      });
      items.sort(function (a, b) { return a.row - b.row || a.box.left - b.box.left; });
      var currentRow = null;
      var rowIndex = -1;
      var rowBottom = 0;
      items.forEach(function (item) {
        if (item.row !== currentRow) {
          currentRow = item.row;
          rowIndex += 1;
          rowBottom = item.box.bottom;
        }
        rowBottom = Math.max(rowBottom, item.box.bottom);
        item.rowIndex = rowIndex;
        item.rowBottom = rowBottom;
      });
      items.forEach(function (item) {
        item.bracket.style.visibility = 'visible';
        item.bracket.style.left = (item.box.left - hostBox.left) + 'px';
        item.bracket.style.top = (item.rowBottom - stringBox.bottom + 12 + item.rowIndex * 56) + 'px';
        item.bracket.style.width = item.box.width + 'px';
      });
      bracketHost.style.height = Math.max(64, (rowIndex + 1) * 56 + 8) + 'px';
    }

    function reorder(format, animate) {
      var tokens = Array.prototype.slice.call(string.querySelectorAll('.wire-token'));
      var first = new Map();
      if (animate && !reduceMotion.matches) tokens.forEach(function (token) { first.set(token, token.getBoundingClientRect()); });
      root.setAttribute('data-format', format);
      if (scheme) scheme.textContent = format === 'url-h' ? 'socks5h' : 'socks5';
      var separators = Array.prototype.slice.call(string.querySelectorAll('[data-wire-separator]'));
      separators.forEach(function (separator) { separator.remove(); });
      // Rebuild separators from the selected grammar, then physically move
      // each token. A separator can never be orphaned by a format change.
      var visibility = root._wireVisibility || {};
      var schemeToken = string.querySelector('.wire-token--scheme');
      if (schemeToken) schemeToken.style.display = format === 'host-first' ? 'none' : '';
      tokens.forEach(function (token) {
        var name = ['scheme', 'host', 'port', 'user', 'pass'].filter(function (key) { return token.classList.contains('wire-token--' + key); })[0];
        if (name && Object.prototype.hasOwnProperty.call(visibility, name)) token.style.display = visibility[name] ? '' : 'none';
      });
      var order = format === 'host-first' ? ['host', 'port', 'user', 'pass'] : ['scheme', 'user', 'pass', 'host', 'port'];
      var visibleOrder = order.filter(function (name) {
        var token = string.querySelector('.wire-token--' + name);
        return token && getComputedStyle(token).display !== 'none';
      });
      visibleOrder.forEach(function (name, index) {
        var token = string.querySelector('.wire-token--' + name);
        string.appendChild(token);
        var separator = '';
        if (format === 'host-first') separator = index < visibleOrder.length - 1 ? ':' : '';
        else if (name === 'user') separator = visibleOrder.indexOf('pass') !== -1 ? ':' : '@';
        else if (name === 'pass') separator = '@';
        else if (name === 'host' && visibleOrder.indexOf('port') !== -1) separator = ':';
        if (separator && visibleOrder.indexOf('host') !== -1) {
          var punctuation = document.createElement('span');
          punctuation.className = 'wire-punctuation';
          punctuation.setAttribute('data-wire-separator', '');
          punctuation.setAttribute('aria-hidden', 'true');
          punctuation.textContent = separator;
          string.appendChild(punctuation);
        }
      });
      if (!reduceMotion.matches && animate) {
        tokens.forEach(function (token) {
          var before = first.get(token);
          var after = token.getBoundingClientRect();
          if (!before || getComputedStyle(token).display === 'none') return;
          var dx = before.left - after.left;
          var dy = before.top - after.top;
          if (!dx && !dy) return;
          token.style.transition = 'none';
          token.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          token.getBoundingClientRect();
          token.style.transition = '';
          token.style.transform = '';
        });
      }
      syncAccessibleString();
      window.requestAnimationFrame(positionBrackets);
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        buttons.forEach(function (other) { other.setAttribute('aria-pressed', String(other === button)); });
        reorder(button.getAttribute('data-wire-format'), true);
      });
    });
    window.addEventListener('resize', positionBrackets);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionBrackets);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', function () { window.requestAnimationFrame(positionBrackets); });
    root.updateWire = function (values) {
      root._wireVisibility = {
        scheme: true,
        host: values.host !== '',
        port: values.port !== '',
        user: values.user !== '' || values.pass !== '',
        pass: values.pass !== ''
      };
      if (scheme) scheme.textContent = values.scheme;
      var hostToken = string.querySelector('.wire-token--host .wire-host');
      var portToken = string.querySelector('.wire-token--port');
      if (hostToken) hostToken.textContent = values.host;
      if (portToken) portToken.textContent = values.port;
      if (scheme) scheme.textContent = values.scheme;
      var hostToken = string.querySelector('.wire-token--host .wire-host');
      var portToken = string.querySelector('.wire-token--port');
      if (hostToken) hostToken.textContent = values.host;
      if (portToken) portToken.textContent = values.port;
      if (user) user.textContent = values.user;
      if (pass) pass.textContent = 'PASS';
      reorder(values.scheme === 'socks5h' ? 'url-h' : 'url', false);
      string.setAttribute('aria-label', values.scheme + '://' + values.user + ':****@' + values.host + ':' + values.port);
    };
    reorder(root.getAttribute('data-format') || 'host-first', false);
  }

  function initPlaygroundWire(root) {
    if (!root) return;
    var string = root.querySelector('[data-wire-string]');
    if (!string) return;
    var pass = root.querySelector('.wire-token--pass');
    if (pass) pass.textContent = 'PASS';
  }

  /* Direct scroll mapping: no observer reveal, easing, parallax or loop. */
  function initRoute() {
    var route = document.querySelector('[data-route]');
    var packet = document.querySelector('[data-route-packet]');
    if (!route || !packet) return;
    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-route-section]'));
    var exit = document.getElementById('hasproxy');
    var frame = 0;
    function render() {
      frame = 0;
      if (window.innerWidth < 1024) return;
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var progress = Math.max(0, Math.min(1, window.scrollY / max));
      if (reduceMotion.matches) {
        var centers = sections.map(function (section) { return section.getBoundingClientRect().top + window.scrollY; });
        var index = 0;
        centers.forEach(function (top, i) { if (window.scrollY + window.innerHeight * .35 >= top) index = i; });
        progress = sections.length > 1 ? index / (sections.length - 1) : 0;
      }
      var top = 96;
      var bottom = Math.max(top, route.clientHeight - 72);
      var nextTransform = 'translateY(' + (progress * (bottom - top)) + 'px)';
      if (packet.style.transform !== nextTransform) packet.style.transform = nextTransform;
      var atExit = Boolean(exit && exit.getBoundingClientRect().top < window.innerHeight * .5);
      if (packet.classList.contains('is-at-exit') !== atExit) packet.classList.toggle('is-at-exit', atExit);
      var current = null;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= window.innerHeight * .45) current = section.id;
      });
      route.querySelectorAll('[data-route-hop]').forEach(function (hop) {
        if (hop.getAttribute('data-route-hop') === current) hop.setAttribute('aria-current', 'location');
        else hop.removeAttribute('aria-current');
      });
    }
    function requestRender() {
      if (!frame) frame = window.requestAnimationFrame(render);
    }
    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', requestRender);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', requestRender);
    render();
  }

  /* Every byte comes from the visible section title, encoded as UTF-8. */
  function initHexMargins() {
    document.querySelectorAll('.section__head, .hero__copy').forEach(function (head) {
      var title = head.querySelector('h1, h2');
      if (!title) return;
      var bytes = new TextEncoder().encode(title.textContent.trim());
      var lines = [];
      for (var offset = 0; offset < bytes.length; offset += 8) {
        var row = Array.prototype.slice.call(bytes.slice(offset, offset + 8));
        var hex = row.map(function (byte) { return byte.toString(16).padStart(2, '0'); }).join(' ');
        var ascii = row.map(function (byte) { return byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.'; }).join('');
        lines.push(offset.toString(16).padStart(4, '0') + '  ' + hex.padEnd(23, ' ') + '  ' + ascii);
      }
      var dump = document.createElement('pre');
      dump.className = 'hex-margin';
      dump.setAttribute('aria-hidden', 'true');
      dump.textContent = lines.join('\n');
      head.appendChild(dump);
    });
  }

  onReady(function () {
    initTheme();
    initHeader();
    initCopy();

    document.querySelectorAll('[data-tabs]').forEach(initTabs);

    var terminal = document.querySelector('[data-terminal]');
    if (terminal) initTerminal(terminal);

    document.querySelectorAll('[data-wire]').forEach(initWireFigure);
    initPlaygroundWire(document.querySelector('[data-playground]'));
    initRoute();
    initHexMargins();
    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function () {
        if (reduceMotion.matches) {
          document.querySelectorAll('.wire-token').forEach(function (token) {
            token.style.transition = 'none';
            token.style.transform = 'none';
          });
          document.querySelectorAll('.geo__result.is-flipping').forEach(function (result) { result.classList.remove('is-flipping'); });
        }
      });
    }

    initPlayground();
    initGeo();
  });
})();
