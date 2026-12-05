/* ERNESTO.OS — six playable levels, six real mechanisms */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var G = window.Game;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function done(n, cabinet) {
    if (!G || !G) return;
    G.blip(760, 0.1, 'triangle', 0.04);
    G.clear(n);
    if (cabinet) cabinet.classList.add('is-cleared');
  }

  /* ======================================================================
     LEVEL 01 — RecallRadar
     ====================================================================== */
  (function () {
    var recalls = [
      { name: 'Milk Chocolate Covered Raisins', brand: 'Mana Bakery', date: '2026-08-24', all: ['milk', 'soy'], x: 64, y: 30, real: true },
      { name: 'Peanut Butter Sandwich Crackers', brand: 'Northline Foods', date: '2026-07-11', all: ['peanut', 'wheat'], x: 31, y: 65 },
      { name: 'Caesar Salad Kit', brand: 'Verdant Farms', date: '2026-06-02', all: ['egg', 'milk'], x: 74, y: 68 },
      { name: 'Tahini Sesame Dip', brand: 'Cedar Table', date: '2026-05-19', all: ['sesame'], x: 22, y: 29 },
      { name: 'Fudge Brownie Mix', brand: 'Oven & Oak', date: '2026-04-08', all: ['wheat', 'egg', 'milk'], x: 49, y: 80 },
      { name: 'Cocoa Trail Mix', brand: 'High Ridge', date: '2026-03-27', all: ['peanut', 'tree nut'], x: 82, y: 47 },
      { name: 'Soy Ginger Dressing', brand: 'Kite Kitchen', date: '2026-02-14', all: ['soy'], x: 40, y: 19 }
    ];
    var blips = $('#blips'), list = $('#matches');
    var cab = document.querySelector('[data-level="1"] .cabinet');
    var hint = document.querySelector('[data-level="1"] [data-hint]');
    var selected = [];

    if (!blips || !list) return;

    recalls.forEach(function (r, i) {
      var s = document.createElement('span');
      s.className = 'blip';
      s.dataset.i = String(i);
      s.style.left = r.x + '%';
      s.style.top = r.y + '%';
      blips.appendChild(s);
    });

    function paint() {
      var hits = recalls.filter(function (r) {
        return selected.some(function (a) { return r.all.indexOf(a) > -1; });
      });
      $$('.blip', blips).forEach(function (el) {
        var r = recalls[Number(el.dataset.i)];
        el.classList.toggle('on', selected.some(function (a) { return r.all.indexOf(a) > -1; }));
      });

      list.innerHTML = '';
      if (!selected.length) {
        list.innerHTML = '<p class="matches-empty">Select an allergen to run the scan.</p>';
        hint.textContent = 'Click an allergen';
        return;
      }
      if (!hits.length) {
        list.innerHTML = '<p class="matches-empty">No matching recalls for that profile. Try another allergen.</p>';
        hint.textContent = '0 matches — try another';
        return;
      }
      hits.slice(0, 3).forEach(function (r, i) {
        var el = document.createElement('div');
        el.className = 'match';
        el.style.animationDelay = (i * 60) + 'ms';
        var meta = document.createElement('div');
        meta.className = 'match-meta';
        var left = document.createElement('span');
        left.textContent = r.brand + ' · ' + r.date;
        var right = document.createElement('span');
        right.textContent = r.real ? 'OPENFDA' : 'SAMPLE';
        meta.appendChild(left); meta.appendChild(right);
        var nm = document.createElement('p');
        nm.className = 'match-name';
        nm.textContent = r.name;
        var tags = document.createElement('div');
        tags.className = 'match-all';
        r.all.forEach(function (a) {
          if (selected.indexOf(a) === -1) return;
          var t = document.createElement('span');
          t.textContent = a;
          tags.appendChild(t);
        });
        el.appendChild(nm); el.appendChild(meta); el.appendChild(tags);
        list.appendChild(el);
      });
      if (hits.length > 3) {
        var more = document.createElement('p');
        more.className = 'match-more';
        more.textContent = '+ ' + (hits.length - 3) + ' more recalls match this profile';
        list.appendChild(more);
      }
      hint.textContent = hits.length + ' of ' + recalls.length + ' sample records match';
      if (cab) cab.classList.add('is-live');
      if (!G.isCleared(1)) done(1, cab);
    }

    $$('#allergens .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.allergen;
        var i = selected.indexOf(a);
        if (i > -1) selected.splice(i, 1); else selected.push(a);
        b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
        G.blip(i > -1 ? 420 : 620, 0.06, 'square', 0.025);
        paint();
      });
    });
  })();

  /* ======================================================================
     LEVEL 02 — AirCheck
     ====================================================================== */
  (function () {
    var input = $('#aqi'), valueEl = $('#aqi-value'), catEl = $('#aqi-cat');
    var needle = $('#aqi-needle'), verdictEl = $('#verdict'), adviceEl = $('#advice');
    var groups = $$('#groups button');
    var forecastEl = $('#aqi-forecast');
    var cab = document.querySelector('[data-level="2"] .cabinet');
    if (!input) return;

    var group = 'general', touched = false;

    function category(aqi) {
      if (aqi <= 50) return ['Good', 'good', 'low'];
      if (aqi <= 100) return ['Moderate', 'moderate', 'low'];
      if (aqi <= 150) return ['Unhealthy for sensitive groups', 'sensitive', 'mid'];
      if (aqi <= 200) return ['Unhealthy', 'unhealthy', 'high'];
      if (aqi <= 300) return ['Very unhealthy', 'very-unhealthy', 'high'];
      return ['Hazardous', 'hazardous', 'high'];
    }

    function verdictFor(aqi) {
      if (aqi <= 50) return 'Go outside';
      if (aqi <= 100) return 'Fine for most';
      if (aqi <= 150) return 'Limit time outside';
      if (aqi <= 200) return 'Stay in if sensitive';
      if (aqi <= 300) return 'Stay indoors';
      return 'Do not go out';
    }

    function adviceFor(aqi, g) {
      var level = category(aqi)[1];
      if (level === 'good') return ['Air quality is good. A fine day to be outside.'];
      if (level === 'moderate') {
        var l = ['Air quality is acceptable for most people.'];
        if (g === 'asthma') l.push('Asthma: keep the inhaler with you and limit long, intense exertion.');
        else if (g === 'active') l.push('Long workouts: shorten the session or pick a park away from traffic.');
        else if (g === 'household') l.push('No special precautions for children or older adults; watch for unusual symptoms.');
        return l;
      }
      if (level === 'sensitive') {
        var s = ['Children, older adults and people with heart or lung disease should reduce prolonged outdoor exertion.'];
        if (g === 'asthma') s.push('Keep the rescue inhaler nearby; move activity indoors at the first tightness or cough.');
        if (g === 'active') s.push('Move the workout indoors or shorten it substantially.');
        if (g === 'household') s.push('Keep outdoor play shorter today, especially near busy roads.');
        return s;
      }
      if (level === 'unhealthy') return ['Everyone should reduce time outdoors and avoid strenuous activity.', 'Sensitive groups should stay indoors with windows closed.'];
      if (level === 'very-unhealthy') return ['Avoid outdoor exertion. Keep windows and doors closed.', 'Filter indoor air if you can, and check on vulnerable neighbours.'];
      return ['Stay indoors and avoid all outdoor activity.', 'Keep indoor air filtered, follow your local health authority, and seek medical advice if symptoms appear.'];
    }

    function bandColor(v) {
      if (v <= 50) return '#5fd97a';
      if (v <= 100) return '#c9e85f';
      if (v <= 150) return '#ffc24a';
      if (v <= 200) return '#ff8a45';
      return '#e8452f';
    }

    function forecast(aqi) {
      if (!forecastEl) return;
      forecastEl.innerHTML = '';
      var vals = [];
      for (var i = 0; i < 12; i++) {
        var v = aqi + Math.sin(i * 0.8 + 0.6) * 16 + Math.cos(i * 1.7) * 9;
        v = Math.max(4, Math.min(300, Math.round(v)));
        vals.push(v);
        var bar = document.createElement('i');
        bar.style.height = Math.max(6, Math.min(100, v / 300 * 100)) + '%';
        bar.style.background = bandColor(v);
        forecastEl.appendChild(bar);
      }
    }

    function update() {
      var aqi = Number(input.value);
      var cat = category(aqi);
      valueEl.textContent = String(aqi);
      catEl.textContent = cat[0];
      needle.style.left = 'calc(' + Math.min(100, aqi / 300 * 100) + '% - 1px)';
      if (cab) cab.dataset.severity = cat[2];
      verdictEl.textContent = verdictFor(aqi);
      forecast(aqi);
      adviceEl.innerHTML = '';
      adviceFor(aqi, group).forEach(function (line, i) {
        var li = document.createElement('li');
        li.textContent = line;
        li.style.animationDelay = (i * 50) + 'ms';
        adviceEl.appendChild(li);
      });
      if (touched && !G.isCleared(2)) done(2, cab);
    }

    function touch() {
      if (!touched) {
        touched = true;
        update();
      }
    }

    input.addEventListener('input', function () { touch(); update(); });
    groups.forEach(function (b) {
      b.addEventListener('click', function () {
        group = b.dataset.group;
        groups.forEach(function (x) {
          var on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        G.blip(560, 0.06, 'square', 0.025);
        touch(); update();
      });
      b.addEventListener('keydown', function (e) {
        var i = groups.indexOf(b);
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = groups[(i + 1) % groups.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = groups[(i - 1 + groups.length) % groups.length];
        if (next) { e.preventDefault(); next.focus(); next.click(); }
      });
    });

    // start in the interesting band
    update();
  })();

  /* ======================================================================
     LEVEL 03 — mcp-drift-guard
     ====================================================================== */
  (function () {
    var run = $('#drift-run'), log = $('#drift-log');
    var cab = document.querySelector('[data-level="3"] .cabinet');
    if (!run) return;
    var timers = [], busy = false;

    function row(sev, label, text) {
      var d = document.createElement('div');
      d.className = 'log-row';
      var s = document.createElement('span');
      s.className = 'sev ' + sev;
      s.textContent = sev;
      var c = document.createElement('code');
      c.innerHTML = '<b>' + label + '</b> ' + text;
      d.appendChild(s); d.appendChild(c);
      log.appendChild(d);
    }

    function reset() {
      timers.forEach(clearTimeout); timers = [];
      log.innerHTML = '<p class="drift-idle">$ mcp-drift-guard diff baseline.json candidate.json</p>';
      run.disabled = false;
      run.querySelector('span').textContent = 'Run check';
      busy = false;
    }

    function go() {
      if (busy) return;
      busy = true;
      run.disabled = true;
      run.querySelector('span').textContent = 'Scanning…';
      log.innerHTML = '<p class="drift-idle">$ mcp-drift-guard diff baseline.json candidate.json</p>';
      if (cab) cab.classList.add('is-live');

      timers.push(setTimeout(function () { row('changed', 'search', 'description “Search the index” → “Search documents”'); G.blip(540, 0.04, 'square', 0.02); }, 380));
      timers.push(setTimeout(function () { row('breaking', 'echo', 'required field added: query'); G.blip(220, 0.12, 'sawtooth', 0.03); }, 700));
      timers.push(setTimeout(function () { row('added', 'read_file', 'new tool in candidate contract'); G.blip(680, 0.05, 'square', 0.02); }, 1000));
      timers.push(setTimeout(function () {
        var sum = document.createElement('div');
        sum.className = 'log-sum';
        sum.innerHTML = '<span><span class="fail">● 1 breaking change</span> · contract gate</span><span class="fail">exit 1</span>';
        log.appendChild(sum);
        run.disabled = false;
        run.querySelector('span').textContent = 'Re-run check';
        busy = false;
        if (!G.isCleared(3)) done(3, cab);
      }, 1360));
    }

    run.addEventListener('click', go);
    reset();
  })();

  /* ======================================================================
     LEVEL 04 — agent-dispatch
     ====================================================================== */
  (function () {
    var run = $('#q-run'), logEl = $('#q-log');
    var lanes = { queued: $('#q-queued'), running: $('#q-running'), done: $('#q-done') };
    var counters = { created: $('#q-created'), claimed: $('#q-claimed'), retried: $('#q-retried'), dead: $('#q-dead') };
    var numbers = { queued: $('#q-queued-n'), running: $('#q-running-n'), done: $('#q-done-n') };
    var cab = document.querySelector('[data-level="4"] .cabinet');
    if (!run) return;

    var seeds = [
      { id: 'j_8412', name: 'send-receipt', handler: 'echo' },
      { id: 'j_8413', name: 'scrape-index', handler: 'sleep' },
      { id: 'j_8414', name: 'nightly-digest', handler: 'echo' }
    ];
    var jobs = [], timers = [], busy = false;
    var counts = { created: 0, claimed: 0, retried: 0, dead: 0 };

    function moveTo(job, lane, cls) {
      var prev = job.el.getBoundingClientRect();
      lanes[lane].appendChild(job.el);
      job.el.className = 'job ' + (cls || '');
      job.lane = lane;
      var next = job.el.getBoundingClientRect();
      if (job.el.animate && !reduce) {
        job.el.animate(
          [{ transform: 'translate(' + (prev.left - next.left) + 'px,' + (prev.top - next.top) + 'px)' }, { transform: 'none' }],
          { duration: 430, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
      }
    }

    function paint() {
      counters.created.textContent = counts.created;
      counters.claimed.textContent = counts.claimed;
      counters.retried.textContent = counts.retried;
      counters.dead.textContent = counts.dead;
      numbers.queued.textContent = lanes.queued.children.length;
      numbers.running.textContent = lanes.running.children.length;
      numbers.done.textContent = lanes.done.children.length;
    }

    function say(msg) { logEl.textContent = msg; }

    function build() {
      timers.forEach(clearTimeout); timers = [];
      Object.keys(lanes).forEach(function (k) { lanes[k].innerHTML = ''; });
      counts = { created: 0, claimed: 0, retried: 0, dead: 0 };
      jobs = seeds.map(function (s) {
        var el = document.createElement('div');
        el.className = 'job';
        el.innerHTML = '<div class="job-name">' + s.name + '</div>' +
          '<div class="job-sub"><span>' + s.id + '</span><span class="st">queued</span></div>';
        lanes.queued.appendChild(el);
        return { id: s.id, name: s.name, el: el, lane: 'queued', attempts: 0 };
      });
      counts.created = jobs.length;
      run.querySelector('span').textContent = 'Start workers';
      run.disabled = false;
      busy = false;
      say('workers idle · 2 workers · sqlite busy-timeout 5s');
      paint();
    }

    function job(id) { return jobs.filter(function (j) { return j.id === id; })[0]; }

    function status(j, text, cls) {
      var st = j.el.querySelector('.st');
      if (st) st.textContent = text;
      j.el.className = 'job ' + (cls || '');
    }

    function claim(j, worker, at) {
      timers.push(setTimeout(function () {
        moveTo(j, 'running', 'is-running');
        status(j, 'claimed w' + worker, 'is-running');
        counts.claimed++;
        paint();
        say('w' + worker + ' claimed ' + j.name + ' · lease token ' + j.id.slice(-3) + 'a7');
        G.blip(600, 0.05, 'square', 0.02);
      }, at));
    }

    function complete(j, at) {
      timers.push(setTimeout(function () {
        moveTo(j, 'done', 'is-done');
        status(j, 'done', 'is-done');
        paint();
        say(j.name + ' completed · lease released');
      }, at));
    }

    function fail(j, at, hard) {
      timers.push(setTimeout(function () {
        j.attempts++;
        if (hard || j.attempts >= 3) {
          moveTo(j, 'done', 'is-dead');
          status(j, 'dead · 3/3', 'is-dead');
          counts.dead++;
          paint();
          say(j.name + ' exhausted 3 attempts · dead letter');
          G.blip(180, 0.16, 'sawtooth', 0.03);
          if (!G.isCleared(4)) done(4, cab);
        } else {
          counts.retried++;
          moveTo(j, 'queued', 'is-retry');
          status(j, 'retry ' + j.attempts + '/3 · backoff ' + (j.attempts * 2) + 's', 'is-retry');
          paint();
          say(j.name + ' failed · requeued available_at +' + (j.attempts * 2) + 's (jitter ' + j.id.slice(-2) + ')');
        }
      }, at));
    }

    function start() {
      if (busy) return;
      var finished = jobs.some(function (j) { return j.lane === 'done'; });
      if (finished || !jobs.length) build();
      busy = true;
      run.disabled = true;
      run.querySelector('span').textContent = 'Running…';
      if (cab) cab.classList.add('is-live');
      var a = job('j_8412'), b = job('j_8413'), c = job('j_8414');
      claim(a, 1, 120);
      claim(b, 2, 520);
      complete(a, 1150);
      fail(b, 1500);
      claim(c, 1, 1850);
      complete(c, 2500);
      fail(b, 2950);
      claim(b, 2, 3350);
      fail(b, 3750);
      timers.push(setTimeout(function () {
        run.disabled = false;
        run.querySelector('span').textContent = 'Run again';
        busy = false;
        say('settled · 3 completed or dead · counters in memory');
      }, 4100));
    }

    run.addEventListener('click', start);
    build();
  })();

  /* ======================================================================
     LEVEL 05 — TouchyOS
     ====================================================================== */
  (function () {
    var desk = $('#desk'), win = $('#win');
    var cab = document.querySelector('[data-level="5"] .cabinet');
    var hint = document.querySelector('[data-level="5"] [data-hint]');
    if (!desk || !win) return;

    var dragging = false, sx = 0, sy = 0, dx = 0, dy = 0, target = null;
    var used = {};

    function zones(on) {
      desk.classList.toggle('is-dragging', on);
    }
    function targetFor(clientX) {
      var d = desk.getBoundingClientRect();
      var nx = (clientX - d.left) / d.width;
      if (nx < 0.36) return 'left';
      if (nx > 0.64) return 'right';
      return null;
    }
    function paintZones(t) {
      $$('.zone', desk).forEach(function (z) {
        z.classList.toggle('is-target', z.dataset.zone === t);
      });
      var h = $('#snap-hint');
      if (h) h.textContent = t ? 'snap ' + t : 'drag to an edge';
    }
    function applySnap(side) {
      if (!side) return;
      win.classList.remove('snap-left', 'snap-right');
      win.style.transform = 'none';
      void win.offsetWidth;
      win.classList.add('snap-' + side);
      win.dataset.snap = side;
      G.blip(520, 0.07, 'triangle', 0.03);
      if (!used[side]) {
        used[side] = true;
        var n = Object.keys(used).length;
        if (hint) hint.textContent = n === 1 ? 'Snap the other edge' : 'Both edges snapped';
        if (n >= 2 && !G.isCleared(5)) done(5, cab);
      }
      paintZones(null);
    }

    win.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      dx = dy = 0; target = null;
      sx = e.clientX; sy = e.clientY;
      win.classList.add('is-dragging');
      win.style.transform = 'translate(0px,0px)';
      try { win.setPointerCapture && win.setPointerCapture(e.pointerId); } catch (err) {}
      zones(true);
      e.preventDefault();
    });

    win.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dx = e.clientX - sx;
      dy = e.clientY - sy;
      win.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      target = targetFor(e.clientX);
      paintZones(target);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      win.classList.remove('is-dragging');
      var r = win.getBoundingClientRect(), d = desk.getBoundingClientRect();
      win.style.transition = 'none';
      win.style.left = (r.left - d.left) + 'px';
      win.style.top = (r.top - d.top) + 'px';
      win.style.width = r.width + 'px';
      win.style.height = r.height + 'px';
      win.style.transform = 'none';
      void win.offsetWidth;
      win.style.transition = '';
      requestAnimationFrame(function () {
        win.style.left = win.style.top = win.style.width = win.style.height = '';
        if (target) {
          win.classList.remove('snap-left', 'snap-right');
          void win.offsetWidth;
          win.classList.add('snap-' + target);
          win.dataset.snap = target;
          if (!used[target]) {
            used[target] = true;
            var n = Object.keys(used).length;
            if (hint) hint.textContent = n === 1 ? 'Snap the other edge' : 'Both edges snapped';
            G.blip(520, 0.07, 'triangle', 0.03);
            if (n >= 2 && !G.isCleared(5)) done(5, cab);
          }
        }
        paintZones(null);
      });
      if (e && e.pointerId && win.releasePointerCapture) {
        try { win.releasePointerCapture(e.pointerId); } catch (err) {}
      }
    }
    win.addEventListener('pointerup', endDrag);
    win.addEventListener('pointercancel', endDrag);

    win.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); applySnap('left'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); applySnap('right'); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applySnap(win.dataset.snap === 'left' ? 'right' : 'left'); }
    });
  })();

  /* ======================================================================
     LEVEL 06 — The Toolbelt
     ====================================================================== */
  (function () {
    var out = $('#term-out'), tabs = $$('.term-tabs button');
    var cab = document.querySelector('[data-level="6"] .cabinet');
    if (!out) return;
    var busy = false;

    var tools = {
      lint: {
        cmd: 'npx github:edonado2/agent-lint examples/broken',
        lines: [
          '<span class="t-dim">AGENTS.md:3</span>  <span class="t-bad">missing-script</span>  script not in package.json: deploy',
          '<span class="t-dim">AGENTS.md:5</span>  <span class="t-bad">missing-path</span>    path does not exist: docs/missing-guide.md',
          '<span class="t-dim">AGENTS.md:9</span>  <span class="t-bad">unclosed-fence</span>  code fence has no closing marker',
          '<span class="t-dim">CLAUDE.md:1</span>  <span class="t-bad">duplicate-rule</span>  duplicate instruction, first in AGENTS.md:1',
          '',
          '<span class="t-warn">4 findings</span> <span class="t-dim">· 2 files · exit 1</span>'
        ]
      },
      gate: {
        cmd: 'python -m release_gate.cli --policy examples/release-gate.yaml',
        lines: [
          '<span class="t-good">✓</span> project-name  <span class="t-dim">file_contains</span>  pyproject.toml',
          '<span class="t-good">✓</span> version       <span class="t-dim">json_field</span>     0.1.0',
          '<span class="t-good">✓</span> license       <span class="t-dim">file_exists</span>    LICENSE',
          '<span class="t-good">✓</span> compile       <span class="t-dim">command</span>        compileall',
          '',
          '<span class="t-good">4 passed</span> <span class="t-dim">· 0 failed · exit 0</span>'
        ]
      },
      commit: {
        cmd: 'ai-dev-tools commit --staged',
        lines: [
          '<span class="t-key">feat(api): add idempotent job creation</span>',
          '',
          '<span class="t-dim">-</span> reuse key + payload replays the stored job',
          '<span class="t-dim">-</span> reject a reused key with a different payload (409)',
          '<span class="t-dim">-</span> add claim leases with token invalidation',
          '',
          '<span class="t-dim">3 files staged · 1 commit ready</span>'
        ]
      }
    };

    function append(html, cls) {
      var d = document.createElement('div');
      if (cls) d.className = cls;
      d.innerHTML = html;
      out.appendChild(d);
      out.scrollTop = out.scrollHeight;
      return d;
    }

    function finish(tool) {
      busy = false;
      if (!G.isCleared(6)) done(6, cab);
      append('<span class="t-dim">▌</span>', 't-cmd');
      if (tool === 'lint') G.blip(700, 0.06, 'square', 0.02);
    }

    function run(name) {
      if (busy) return;
      var tool = tools[name];
      if (!tool) return;
      busy = true;
      out.innerHTML = '';
      tabs.forEach(function (t) {
        var on = t.dataset.tool === name;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (cab) cab.classList.add('is-live');
      var line = document.createElement('div');
      line.className = 't-cmd';
      line.innerHTML = '<span class="sigil">$</span> <span class="typed"></span><span class="caret"></span>';
      out.appendChild(line);
      var typed = line.querySelector('.typed'), caret = line.querySelector('.caret');
      var text = tool.cmd, i = 0;

      function type() {
        if (i <= text.length) {
          typed.textContent = text.slice(0, i);
          i++;
          out.scrollTop = out.scrollHeight;
          setTimeout(type, reduce ? 0 : 12);
        } else {
          caret.remove();
          var j = 0;
          (function reveal() {
            if (j >= tool.lines.length) { finish(name); return; }
            append(tool.lines[j] || '&nbsp;');
            j++;
            setTimeout(reveal, reduce ? 0 : 65);
          })();
        }
      }
      type();
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { run(t.dataset.tool); });
    });
  })();

  /* ======================================================================
     LEVEL 07 — mcp-smoke
     ====================================================================== */
  (function () {
    var list = $('#probe-list'), run = $('#probe-run'), note = $('#probe-note');
    var tokenEl = $('#probe-tokens');
    var cab = document.querySelector('[data-level="7"] .cabinet');
    if (!list) return;

    var tools = [
      { name: 'search_docs', kind: 'read', status: 'ok', note: 'json · 2 keys', tokens: 125 },
      { name: 'get_status', kind: 'read', status: 'ok', note: 'json · 3 keys', tokens: 49 },
      { name: 'ping', kind: 'read', status: 'warn', note: 'no description', tokens: 19 },
      { name: 'save_note', kind: 'write', status: 'skip', note: 'write tool; not called', tokens: 83 },
      { name: 'broken_search', kind: 'read', status: 'fail', note: 'required `limit` undeclared', tokens: 71 }
    ];
    var rows = [], timers = [], running = false;
    var marks = { ok: '✓', warn: '!', skip: '–', fail: '✗' };

    function row(t) {
      var el = document.createElement('div');
      el.className = 'probe-row';
      el.innerHTML = '<span class="p-name"></span><span class="p-kind"></span>' +
        '<span class="p-stat">·</span><span class="p-note">waiting</span>';
      el.querySelector('.p-name').textContent = t.name;
      var kind = el.querySelector('.p-kind');
      kind.textContent = t.kind === 'write' ? 'write' : 'read';
      if (t.kind === 'write') kind.classList.add('is-write');
      list.appendChild(el);
      requestAnimationFrame(function () { el.classList.add('in'); });
      return el;
    }

    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      list.innerHTML = '';
      rows = tools.map(row);
      tokenEl.textContent = '0';
      note.textContent = 'read-only tools only · nothing runs until you ask';
      run.disabled = false;
      run.querySelector('span').textContent = 'Run probe';
      running = false;
    }

    function finish() {
      var failed = tools.filter(function (t) { return t.status === 'fail'; }).length;
      var called = tools.filter(function (t) { return t.status !== 'skip'; }).length;
      note.textContent = failed + ' failure · ' + called + ' of ' + tools.length + ' tools called';
      run.disabled = false;
      run.querySelector('span').textContent = 'Re-run probe';
      running = false;
      if (!G.isCleared(7)) done(7, cab);
    }

    function start() {
      if (running) return;
      reset();
      running = true;
      run.disabled = true;
      run.querySelector('span').textContent = 'Probing…';
      if (cab) cab.classList.add('is-live');
      var total = 0, i = 0;

      function step() {
        if (i >= tools.length) { finish(); return; }
        var t = tools[i], el = rows[i];
        var stat = el.querySelector('.p-stat');
        stat.textContent = marks[t.status] || '·';
        stat.className = 'p-stat ' + t.status;
        var text = el.querySelector('.p-note');
        text.textContent = t.note;
        text.className = 'p-note ' + (t.status === 'fail' ? 'fail' : t.status === 'warn' ? 'warn' : '');
        total += t.tokens;
        tokenEl.textContent = String(total);
        G.blip(t.status === 'fail' ? 210 : 620, 0.05, 'square', 0.02);
        i++;
        timers.push(setTimeout(step, 240));
      }
      timers.push(setTimeout(step, 300));
    }

    run.addEventListener('click', start);
    reset();
  })();
})();
