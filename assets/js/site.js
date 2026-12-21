/* ==========================================================================
   VoltYazilim Open Source — site.js
   Progressive enhancement only: every page works with JavaScript disabled.
   No external requests. Each feature initialises independently so a missing
   element on a sub page does not stop the rest.
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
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
     Proxy string playground (pure client-side; nothing is sent anywhere)
     ------------------------------------------------------------------ */
  var SCHEMES = { http: true, https: true, socks5: true, socks5h: true };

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

    // In bare host:port:user:pass strings, @ belongs to the password.
    var hostFirst = !schemeMatch && /^[^:@]+:\d+:[^:@]*:/.test(rest);
    var at = hostFirst ? -1 : rest.lastIndexOf('@');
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

    function render() {
      var selected = radios.filter(function (r) { return r.checked; })[0] || radios[0];
      var key = selected ? selected.value : 'ae';
      var token = GEO_MARKETS[key] || GEO_MARKETS.ae;
      var base = cleanUser() || 'USER';
      var full = base + '-type-residential' + token;

      paramOut.textContent = token;
      fullOut.textContent = full;
      curlOut.textContent = 'curl -x http://' + full + ':PASS@p1.hasproxy.com:9000 https://api.ipify.org';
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

  function initProjectView() {
    var prints = document.querySelector('.prints');
    if (!prints) return;
    var layouts = document.querySelectorAll('[data-view]');
    layouts.forEach(function (button) {
      button.addEventListener('click', function () {
        prints.classList.toggle('list', button.dataset.view === 'list');
        layouts.forEach(function (option) {
          option.setAttribute('aria-pressed', String(option === button));
        });
      });
    });
  }

  onReady(function () {
    initProjectView();
    initTheme();
    initHeader();
    initCopy();
    document.querySelectorAll('[data-tabs]').forEach(initTabs);
    initPlayground();
    initGeo();
  });
})();
