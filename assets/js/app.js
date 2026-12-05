/* ERNESTO.OS — shell: HUD, XP, badges, hero field, sound */
(function () {
  'use strict';

  var KEY = 'ernesto.run.v1';
  var BADGES = {
    1: 'Allergen Hunter',
    2: 'Air Oracle',
    3: 'Contract Keeper',
    4: 'Queue Master',
    5: 'Gesture Surgeon',
    6: 'Shipped It',
    7: 'Smoke Tester'
  };
  var RANKS = ['ROOKIE', 'RUNNER', 'BUILDER', 'SHIPPER', 'VETERAN', 'MASTER', 'LEGEND', 'COMPLETE'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var state = { cleared: [], sound: false };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.cleared)) state.cleared = saved.cleared.filter(function (n) { return n >= 1 && n <= 7; });
    if (saved && typeof saved.sound === 'boolean') state.sound = saved.sound;
  } catch (e) { /* fresh run */ }

  var canStore = true;
  try { localStorage.setItem('ernesto.probe', '1'); localStorage.removeItem('ernesto.probe'); } catch (e) { canStore = false; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- sound ---------- */
  var actx = null;
  function audio() {
    if (!state.sound) return null;
    if (!actx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function blip(freq, dur, type, gain) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, a.currentTime);
    g.gain.setValueAtTime(0, a.currentTime);
    g.gain.linearRampToValueAtTime(gain || 0.05, a.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.12));
    o.connect(g); g.connect(a.destination);
    o.start(); o.stop(a.currentTime + (dur || 0.12));
  }
  function chord() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      setTimeout(function () { blip(f, 0.22, 'triangle', 0.045); }, i * 70);
    });
  }

  /* ---------- HUD ---------- */
  var xpNum = $('#xp-num'), xpFill = $('#xp-fill'), rankEl = $('#rank');
  var hudLinks = $$('.hud-lvl'), railLinks = $$('.rail a');
  var cardBars = $$('#card-bars i');
  var cardCleared = $('#card-cleared'), cardXp = $('#card-xp'), cardRank = $('#card-rank');
  var card = $('#player-card'), badges = $$('#badges li');

  // build the six progress bars
  for (var b = 1; b <= 7; b++) {
    var bar = document.createElement('i');
    bar.setAttribute('data-bar', String(b));
    $('#card-bars').appendChild(bar);
  }
  cardBars = $$('#card-bars i');

  function rankFor(n) { return RANKS[Math.min(n, 7)]; }

  function paintHud(animate) {
    var n = state.cleared.length, xp = n * 100;
    var start = parseInt(xpNum.textContent, 10) || 0;
    if (animate && !reduce && start !== xp) {
      var t0 = performance.now(), span = 500;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / span);
        var eased = 1 - Math.pow(1 - k, 3);
        xpNum.textContent = String(Math.round(start + (xp - start) * eased));
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    } else {
      xpNum.textContent = String(xp);
    }
    xpFill.style.width = (xp / 700 * 100) + '%';
    rankEl.textContent = rankFor(n);
    cardCleared.innerHTML = n + '<span>/7</span>';
    cardXp.innerHTML = xp + '<span>/700</span>';
    cardRank.textContent = rankFor(n);
    hudLinks.forEach(function (a) {
      a.classList.toggle('is-cleared', state.cleared.indexOf(Number(a.dataset.nav)) > -1);
    });
    railLinks.forEach(function (a) {
      a.classList.toggle('is-cleared', state.cleared.indexOf(Number(a.dataset.rail)) > -1);
    });
    cardBars.forEach(function (el, i) { el.classList.toggle('on', state.cleared.indexOf(i + 1) > -1); });
    badges.forEach(function (li) { li.classList.toggle('is-on', state.cleared.indexOf(Number(li.dataset.badge)) > -1); });
    card.classList.toggle('is-complete', n === 7);
    document.documentElement.style.setProperty('--run', String(n));
  }

  function toast(xp, title, sub) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span class="toast-xp">' + (xp > 0 ? '+' + xp : 'GG') + '</span><span class="toast-txt"><b>' + title + '</b><span>' + sub + '</span></span>';
    $('#toasts').appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { t.remove(); }, 380);
    }, 3600);
  }

  function paintLevel(n) {
    var section = document.querySelector('[data-level="' + n + '"]');
    if (!section) return;
    section.classList.add('is-cleared');
    var st = section.querySelector('[data-state]');
    if (st) st.textContent = 'CLEARED';
    var tag = section.querySelector('.cab-tag');
    if (tag) { tag.textContent = 'CLEARED'; tag.style.color = 'var(--acid)'; tag.style.borderColor = 'rgba(216,255,74,.4)'; }
    var hint = section.querySelector('[data-hint]');
    if (hint) hint.textContent = 'Level cleared — +100 XP';
  }

  function clearLevel(n) {
    if (state.cleared.indexOf(n) > -1) return false;
    state.cleared.push(n);
    state.cleared.sort();
    save();
    paintHud(true);
    chord();
    toast(100, 'Level ' + (n < 10 ? '0' + n : n) + ' cleared', BADGES[n] + ' unlocked');
    paintLevel(n);
    if (state.cleared.length === 7) {
      setTimeout(function () {
        toast(0, 'Run complete', 'Player card unlocked');
        blip(880, 0.3, 'triangle', 0.05);
      }, 900);
    }
    return true;
  }

  /* ---------- entrance (no loading theatre) ---------- */
  document.documentElement.classList.add('is-ready');

  /* ---------- keyboard: 1-7 levels, 0 card (instant, never animated) ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var map = { '1': '#l1', '2': '#l2', '3': '#l3', '4': '#l4', '5': '#l5', '6': '#l6', '7': '#l7', '0': '#final' };
    var sel = map[e.key];
    if (!sel) return;
    var el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  });

  /* ---------- section observers ---------- */
  var levels = $$('.level');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target.dataset.level;
        en.target.querySelector('.cabinet').classList.add('is-live');
        hudLinks.forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === n); });
        railLinks.forEach(function (a) { a.classList.toggle('is-active', a.dataset.rail === n); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    levels.forEach(function (s) { spy.observe(s); });

    var live = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-live'); live.unobserve(en.target); } });
    }, { threshold: 0.15 });
    $$('.cabinet').forEach(function (c) { live.observe(c); });
  }

  /* ---------- hero field ---------- */
  var canvas = $('#field');
  if (canvas && !reduce) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, t = 0, raf = 0, onScreen = true;
    var m = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw() {
      if (!onScreen) { raf = 0; return; }
      t += 0.008;
      m.x += (m.tx - m.x) * 0.05;
      m.y += (m.ty - m.y) * 0.05;
      ctx.clearRect(0, 0, W, H);
      var rows = 20;
      for (var i = 0; i < rows; i++) {
        var base = (i + 1) / (rows + 1) * H;
        var edge = Math.abs(i / rows - 0.55);
        ctx.beginPath();
        for (var x = 0; x <= W + 12; x += 12) {
          var nx = x / W;
          var d = Math.hypot(nx - m.x, base / H - m.y);
          var amp = 22 * Math.exp(-d * 3.4);
          var y = base
            + Math.sin(nx * 5.2 + t * 1.6 + i * 0.42) * (3 + amp * 0.9)
            + Math.sin(nx * 11.5 - t * 0.9 + i) * 1.6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(216,255,74,' + (0.028 + (1 - edge) * 0.05) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      // a travelling scan line
      var sy = (t * 46) % (H + 80) - 40;
      var g = ctx.createLinearGradient(0, sy - 24, 0, sy + 24);
      g.addColorStop(0, 'rgba(216,255,74,0)');
      g.addColorStop(0.5, 'rgba(216,255,74,.055)');
      g.addColorStop(1, 'rgba(216,255,74,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, sy - 24, W, 48);
      raf = requestAnimationFrame(draw);
    }
    size();
    draw();
    window.addEventListener('resize', size);
    window.addEventListener('pointermove', function (e) {
      m.tx = e.clientX / window.innerWidth;
      m.ty = Math.max(0, Math.min(1, (e.clientY - window.scrollY) / window.innerHeight));
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        onScreen = es[0].isIntersecting;
        if (onScreen && !raf) { draw(); }
      }).observe(document.querySelector('.hero'));
    }
  }

  /* ---------- sound toggle ---------- */
  var sBtn = $('#sound');
  function paintSound() { sBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false'); }
  paintSound();
  sBtn.addEventListener('click', function () {
    state.sound = !state.sound;
    paintSound(); save();
    if (state.sound) blip(660, 0.12, 'triangle', 0.06);
  });

  /* ---------- reset ---------- */
  $('#reset').addEventListener('click', function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  });

  paintHud(false);
  state.cleared.forEach(paintLevel);
  if (!canStore) {
    var note = document.querySelector('.card-note');
    if (note) note.textContent = 'Progress is per visit · every claim links to source';
  }

  window.Game = {
    clear: clearLevel,
    isCleared: function (n) { return state.cleared.indexOf(n) > -1; },
    toast: toast,
    blip: blip,
    reduce: reduce,
    badge: function (n) { return BADGES[n]; }
  };
})();
