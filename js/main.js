/* NYX AI Studio / final, direction C "PLENKA". Classic script (works from file://). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null, introDone = false, playerOpen = false, hs = false, heroP = 0;

  NYX.lang = NYX.detect();

  /* ---------------------------------------------------------- works markup */
  function buildWorks() {
    const track = $('#track'), end = $('#endcard');
    function gapEl(txt) {
      const g = document.createElement('div');
      g.className = 'gap'; g.setAttribute('aria-hidden', 'true'); g.textContent = txt;
      track.insertBefore(g, end);
    }
    WORKS.forEach(function (w, i) {
      const n = String(i + 1).padStart(2, '0');
      const vert = w.ratio === '9:16';
      gapEl('NYX 0042 / ' + n);
      const fr = document.createElement('article');
      fr.className = 'fr ' + (vert ? 'fr-v' : 'fr-h');
      fr.dataset.id = w.id;
      fr.style.setProperty('--arn', vert ? '0.5625' : '1.7778');
      fr.innerHTML =
        '<div class="fr-num" aria-hidden="true">' + n + '</div>' +
        '<div class="fr-media" role="button" tabindex="0" data-cur="PLAY">' +
          '<video src="videos/' + w.id + '.mp4" poster="img/' + w.id + '.jpg" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>' +
          '<div class="fr-tags"><span data-i18n="tag.ai"></span>' + (w.fictional ? '<span data-i18n="tag.fictional"></span>' : '') + (w.full ? '<span data-i18n="tag.full"></span>' : '') + '</div>' +
          '<span class="fr-play"><i></i><span data-i18n="fr.open"></span></span>' +
        '</div>' +
        '<div class="fr-cap">' +
          '<h3><button type="button" class="fr-open" data-cur="PLAY" data-i18n="work.' + w.id + '.title"></button></h3>' +
          '<p class="fr-meta mono"><span data-i18n="work.' + w.id + '.kind"></span><span>' + w.ratio + '</span><span>' + w.dur + '</span></p>' +
          '<p class="fr-desc" data-i18n="work.' + w.id + '.desc"></p>' +
          '<a class="fr-ig" href="' + w.reel + '" target="_blank" rel="noopener" data-cur="IG" data-i18n="' + (w.shortIg ? 'link.ig.short' : 'link.ig') + '"></a>' +
        '</div>';
      track.insertBefore(fr, end);
    });
    gapEl('NYX 0042 / END');
  }
  function labelFrames() {
    $$('.fr').forEach(function (fr) {
      const t = NYX.t('work.' + fr.dataset.id + '.title');
      $('.fr-media', fr).setAttribute('aria-label', NYX.t('fr.open') + ': ' + t);
    });
  }

  /* ---------------------------------------------------------- split letters + fit */
  function splitAll() {
    $$('.split').forEach(function (el) {
      const txt = el.textContent;
      el.textContent = '';
      Array.prototype.forEach.call(txt, function (c) {
        const s = document.createElement('span');
        s.className = c === ' ' ? 'ch sp' : 'ch';
        s.textContent = c === ' ' ? ' ' : c;
        el.appendChild(s);
      });
      el.setAttribute('aria-hidden', 'true');
      if (hasGsap && !reduce && !introDone) gsap.set(el.children, { yPercent: 118 });
    });
  }
  function widthAt100(ln) { ln.style.fontSize = '100px'; return ln.firstElementChild.getBoundingClientRect().width || 1; }
  function fitTo(ln, w) { return 100 * w / widthAt100(ln); }
  function vis(el) { return el && el.offsetParent !== null; }

  function layout() {
    const hin = $('#heroIn'), cs = getComputedStyle(hin);
    const W = hin.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const mobile = innerWidth <= 760;
    const a = $('[data-fit=a]'), b = $('[data-fit=b]'), b1 = $('[data-fit=b1]'), b2 = $('[data-fit=b2]');
    if (!mobile) {
      let fs = fitTo(b, W);
      const avail = hin.clientHeight - $('#hStrip').offsetHeight - $('#recRow').offsetHeight - 56 - 28;
      fs = Math.min(fs, avail / (2 * 0.72 + 0.05));
      a.style.fontSize = fs + 'px'; b.style.fontSize = fs + 'px';
    } else {
      a.style.fontSize = Math.min(fitTo(a, W), 220) + 'px';
      const fs = Math.min(fitTo(b1, W), fitTo(b2, W), 140);
      b1.style.fontSize = fs + 'px'; b2.style.fontSize = fs + 'px';
    }
    ['c1', 'c2'].forEach(function (k) {
      const el = $('[data-fit=' + k + ']');
      el.style.fontSize = Math.min(fitTo(el, el.parentElement.clientWidth), 420, innerWidth > 760 ? innerHeight * 0.275 : 420) + 'px';
    });
    /* at the very bottom of the page the contact headline must stay clear of the fixed header */
    const ct = $('#contact'), cw = $('.c-words'), need = ($('.top').offsetHeight || 56) + 24;
    for (let i = 0; i < 3; i++) {
      const over = ct.offsetHeight - (innerHeight + parseFloat(getComputedStyle(ct).paddingTop) - need);
      if (over <= 1) break;
      const H = cw.offsetHeight, k = Math.max(0.45, (H - over) / H);
      ['c1', 'c2'].forEach(function (key) { const e = $('[data-fit=' + key + ']'); e.style.fontSize = (parseFloat(e.style.fontSize) * k) + 'px'; });
    }
    heroWindow();
  }
  function heroWindow() {
    const hero = $('#hero'), st = $('#hStrip'), vid = $('#heroVid');
    vid.style.setProperty('--t', st.offsetTop + 'px');
    vid.style.setProperty('--b', (hero.clientHeight - st.offsetTop - st.offsetHeight) + 'px');
  }

  /* ---------------------------------------------------------- language, links */
  function afterLang() {
    splitAll();
    const tg = NYX.tgUrl();
    const tgl = $('#tgLink'); tgl.hidden = !tg;
    if (tg) { tgl.href = tg; $('#tgName').textContent = '@' + TELEGRAM_HANDLE.trim().replace(/^@/, ''); }
    $$('[data-order]').forEach(function (a) {
      if (tg) { a.href = tg; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = '#contact'; a.removeAttribute('target'); }
    });
    const ob = $('#orderBtn'), ot = $('#orderTxt');
    ob.href = tg || INSTAGRAM_URL;
    ot.dataset.i18n = tg ? 'contact.cta' : 'contact.cta.ig';
    ot.textContent = NYX.t(ot.dataset.i18n);
    $$('[data-lang-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.langBtn === NYX.lang)); });
    updateSoundLabel();
    Bed.label();
    labelFrames();
    if (playerOpen) fillPlayer();
    layout();
    if (hasGsap) ScrollTrigger.refresh();
    refitWhenFonts();
  }
  /* the cyrillic/latin font files load lazily after a language switch: measure again once they are in */
  function refit() { layout(); if (hasGsap) ScrollTrigger.refresh(); }
  function refitWhenFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const sample = ['hero.a', 'hero.b1', 'hero.b2', 'contact.l1', 'contact.l2', 'works.title', 'svc.title'].map(function (k) { return NYX.t(k); }).join(' ');
    Promise.all([document.fonts.load('900 100px "Sofia XC"', sample), document.fonts.load('500 12px "Martian"', sample)])
      .then(function () { return document.fonts.ready; }).then(refit).catch(function () {});
  }
  let fontTimer;
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { clearTimeout(fontTimer); fontTimer = setTimeout(refit, 80); });
  function setLang(l, remember) { NYX.set(l, remember); afterLang(); }

  /* ---------------------------------------------------------- clock, timecode, hero sound */
  function tickClock() {
    try { $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Almaty' }).format(new Date()); }
    catch (e) { $('#clock').textContent = ''; }
  }
  const pad = function (n, l) { return String(n).padStart(l || 2, '0'); };
  function tcStr(sec) {
    const f = Math.floor((sec % 1) * 25), s = Math.floor(sec) % 60, m = Math.floor(sec / 60) % 60, h = Math.floor(sec / 3600);
    return pad(h) + ':' + pad(m) + ':' + pad(s) + ':' + pad(f);
  }
  const reel = $('#reel');
  function updateSoundLabel() {
    const s = $('#snd span');
    s.dataset.i18n = reel.muted ? 'hero.sound.on' : 'hero.sound.off';
    s.textContent = NYX.t(s.dataset.i18n);
    $('#snd').setAttribute('aria-pressed', String(!reel.muted));
  }

  /* ---------------------------------------------------------- lane videos */
  const frames = [];
  const play = function (v) { if (v.paused) { v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(function () {}); } };
  const pause = function (v) { if (!v.paused) v.pause(); };

  let filmIn = false;
  function updateActive() {
    if (!hs || playerOpen || !filmIn) return;
    const cx = innerWidth / 2;
    let best = null, bd = 1e9;
    frames.forEach(function (f) {
      const r = f.el.getBoundingClientRect();
      f.d = Math.abs(r.left + r.width / 2 - cx); f.r = r;
      if (f.d < bd) { bd = f.d; best = f; }
    });
    frames.forEach(function (f) {
      const on = f === best && f.r.right > 0 && f.r.left < innerWidth && bd < innerWidth * 0.5 + f.r.width * 0.2;
      if (on !== f.on) {
        f.on = on; f.el.classList.toggle('on', on);
        if (on) play(f.v); else pause(f.v);
      }
      if (!on && f.v.preload === 'none' && f.d < innerWidth * 1.4) f.v.preload = 'metadata';
    });
    if (best) $('#hudN').textContent = pad(frames.indexOf(best) + 1);
  }
  let io = null;
  function setupIO() {
    if (io) io.disconnect();
    if (reduce || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (es) {
      if (hs) return;
      es.forEach(function (e) {
        const f = frames.find(function (x) { return x.el === e.target; });
        if (!f) return;
        f.on = e.isIntersecting;
        f.el.classList.toggle('on', e.isIntersecting);
        if (playerOpen) return;
        if (e.isIntersecting) play(f.v); else pause(f.v);
      });
    }, { threshold: 0.5 });
    frames.forEach(function (f) { io.observe(f.el); });
  }

  /* ---------------------------------------------------------- player with sound */
  const pl = $('#pl'), pv = $('#plVideo');
  let plWork = null, plOpener = null;
  const fmt = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + pad(t % 60); };
  function fillPlayer() {
    const w = plWork; if (!w) return;
    const h = $('#plTitle'); h.dataset.i18n = 'work.' + w.id + '.title'; h.textContent = NYX.t(h.dataset.i18n);
    $('#plFict').hidden = !w.fictional;
    $('#plFull').hidden = !w.full;
    $('#plIg').href = w.reel;
    const pis = $('#plIg span'); pis.dataset.i18n = w.shortIg ? 'link.ig.short' : 'link.ig'; pis.textContent = NYX.t(pis.dataset.i18n);
    setPlayLabels();
  }
  function setPlayLabels() {
    const a = $('#plPlay span'), b = $('#plMute span');
    a.dataset.i18n = pv.paused ? 'pl.play' : 'pl.pause'; a.textContent = NYX.t(a.dataset.i18n);
    b.dataset.i18n = pv.muted ? 'pl.unmute' : 'pl.mute'; b.textContent = NYX.t(b.dataset.i18n);
  }
  function focusables() {
    return $$('button, a[href], input', pl).filter(function (el) { return !el.hidden && el.offsetParent !== null && !el.disabled; });
  }
  function openPlayer(id, opener) {
    const w = WORKS.find(function (x) { return x.id === id; }); if (!w) return;
    plWork = w; plOpener = opener || document.activeElement;
    playerOpen = true;
    frames.forEach(function (f) { pause(f.v); });
    pause(reel);
    fillPlayer();
    pl.classList.toggle('pl-v', w.ratio === '9:16');
    pv.poster = 'img/' + w.id + '.jpg';
    pv.src = 'videos/' + w.id + '.mp4';
    pv.muted = false; pv.volume = 1;
    pl.hidden = false;
    pl.classList.remove('in'); void pl.offsetWidth; pl.classList.add('in');
    root.classList.add('pl-open');
    $('main').inert = true; $('#top').inert = true;
    if (lenis) lenis.stop();
    const p = pv.play();
    if (p && p.catch) p.catch(function () { pv.muted = true; pv.play().catch(function () {}); setPlayLabels(); });
    setPlayLabels();
    $('#plClose').focus();
    Bed.update();
  }
  function closePlayer() {
    if (!playerOpen) return;
    pv.pause(); pv.removeAttribute('src'); pv.load();
    pl.hidden = true; pl.classList.remove('in');
    root.classList.remove('pl-open');
    $('main').inert = false; $('#top').inert = false;
    playerOpen = false;
    if (lenis) lenis.start();
    if (plOpener && plOpener.focus) plOpener.focus({ preventScroll: true });
    if (hs) updateActive();
    else frames.forEach(function (f) { if (f.on) play(f.v); });
    if (!reduce && $('#hero').getBoundingClientRect().bottom > 0) play(reel);
    Bed.update();
  }
  function initPlayer() {
    $('#plClose').addEventListener('click', closePlayer);
    $('#plStage').addEventListener('click', function (e) { if (e.target === this) closePlayer(); });
    pv.addEventListener('click', function () { pv.paused ? pv.play() : pv.pause(); });
    $('#plPlay').addEventListener('click', function () { pv.paused ? pv.play() : pv.pause(); });
    $('#plMute').addEventListener('click', function () { pv.muted = !pv.muted; setPlayLabels(); });
    pv.addEventListener('play', setPlayLabels); pv.addEventListener('pause', setPlayLabels);
    pv.addEventListener('timeupdate', function () {
      const d = pv.duration || 0, t = pv.currentTime || 0;
      const v = d ? Math.round(t / d * 1000) : 0;
      const r = $('#plRange'); r.value = v; r.style.setProperty('--p', (v / 10) + '%');
      $('#plTime').textContent = fmt(t) + ' / ' + fmt(d);
    });
    $('#plRange').addEventListener('input', function () {
      if (pv.duration) pv.currentTime = this.value / 1000 * pv.duration;
      this.style.setProperty('--p', (this.value / 10) + '%');
    });
    document.addEventListener('keydown', function (e) {
      if (!playerOpen) return;
      if (e.key === 'Escape') { e.preventDefault(); closePlayer(); return; }
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (!pl.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (e.key === ' ' && !/^(BUTTON|INPUT|A)$/.test(document.activeElement.tagName)) { e.preventDefault(); pv.paused ? pv.play() : pv.pause(); }
      if (e.key === 'ArrowRight' && document.activeElement.id !== 'plRange') pv.currentTime = Math.min(pv.duration || 0, pv.currentTime + 5);
      if (e.key === 'ArrowLeft' && document.activeElement.id !== 'plRange') pv.currentTime = Math.max(0, pv.currentTime - 5);
    });
    $('#track').addEventListener('click', function (e) {
      const t = e.target.closest('.fr-media, .fr-open'); if (!t) return;
      openPlayer(t.closest('.fr').dataset.id, t);
    });
    $('#track').addEventListener('keydown', function (e) {
      const t = e.target.closest('.fr-media'); if (!t || e.target !== t) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPlayer(t.closest('.fr').dataset.id, t); }
    });
  }

  /* ---------------------------------------------------------- motion */
  function setTheme(t) {
    const h = $('#top');
    h.classList.toggle('t-paper', t === 'paper' || t === 'indigo');
    h.classList.toggle('t-indigo', t === 'indigo');
    h.classList.toggle('t-ink', t === 'ink');
    h.classList.toggle('t-bar', t === 'bar');
  }
  function pickTheme() {
    const top = function (id) { return $(id).getBoundingClientRect().top; };
    let t;
    if (top('#contact') <= 40) t = 'indigo';
    else if (top('#services') <= 40) t = 'bar';
    else if (top('#cd') <= 40) t = 'ink';
    else if (top('#works') <= 40) t = 'paper';
    else t = heroP > 0.55 ? 'paper' : 'ink';
    if (t !== pickTheme.cur) { pickTheme.cur = t; setTheme(t); }
  }

  /* leader countdown: 3, 2, 1 = the three services */
  let cdStep = -1;
  function cdSet(p) {
    const items = $$('.cd-i'), num = $('#cdNum');
    const step = Math.min(2, Math.floor(p * 3));
    const frac = Math.min(1, p * 3 - step);
    $('#cdWipe').style.setProperty('--a', (frac * 360).toFixed(1) + 'deg');
    if (step !== cdStep) {
      cdStep = step;
      num.textContent = String(3 - step);
      items.forEach(function (it, i) { it.classList.toggle('on', i === step); });
      gsap.fromTo(num, { scale: 1.25 }, { scale: 1, duration: 0.4, ease: 'back.out(2.2)', overwrite: true });
    }
    $('#cdFlash').style.opacity = (0.5 * Math.max(0, 1 - Math.abs(p - 0.94) / 0.06)).toFixed(3);
  }

  function initMotion() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    if (!reduce && window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    ScrollTrigger.addEventListener('refreshInit', function () { layout(); });
    addEventListener('scroll', pickTheme, { passive: true });
    ScrollTrigger.addEventListener('refresh', pickTheme);
    pickTheme();

    if (!reduce) {
      gsap.set('#stick', { rotation: -9 });
      ScrollTrigger.create({
        trigger: '#slate', start: 'top 78%', once: true,
        onEnter: function () { gsap.to('#stick', { rotation: 0, duration: 0.8, ease: 'bounce.out' }); },
      });
    }

    const mm = gsap.matchMedia();
    mm.add({
      desk: '(min-width: 901px) and (prefers-reduced-motion: no-preference)',
      mob: '(max-width: 900px) and (prefers-reduced-motion: no-preference)',
    }, function (ctx) {
      const desk = ctx.conditions.desk;
      const cdSetup = function () {
      root.classList.add('cd-anim'); cdStep = -1; cdSet(0);
      ScrollTrigger.create({
        id: 'cd', trigger: '#cd', start: 'top top',
        end: function () { return '+=' + Math.round(innerHeight * (desk ? 1.5 : 1.3)); },
        pin: true, scrub: true, anticipatePin: 1,
        onUpdate: function (self) { cdSet(self.progress); },
      });

      };

      /* hero: the strip window opens to a full-screen frame */
      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'hero', trigger: '#hero', start: 'top top',
          end: function () { return '+=' + Math.round(innerHeight * 0.9); },
          scrub: true, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (self) { heroP = self.progress; pickTheme(); },
        },
      });
      const st = function () { return $('#hStrip'); };
      tl.fromTo('#heroVid',
        { '--t': function () { return st().offsetTop + 'px'; }, '--b': function () { return ($('#hero').clientHeight - st().offsetTop - st().offsetHeight) + 'px'; } },
        { '--t': '0px', '--b': '0px', ease: 'power2.inOut', duration: 1 }, 0)
        .to(innerWidth <= 760 ? '#rowA > *' : '#rowA', { yPercent: -70, opacity: 0, ease: 'none', duration: 1 }, 0)
        .to('#rowB', { yPercent: 70, opacity: 0, ease: 'none', duration: 1 }, 0)
        .to('.hside', { opacity: 0, duration: 0.2 }, 0)
        .to('#recRow', { opacity: 0, duration: 0.18 }, 0)
        .to('.vscrim', { opacity: 1, duration: 0.4 }, 0.55);

      if (desk) {
        /* works: pinned horizontal film, short and fast */
        root.classList.add('hs'); hs = true;
        const track = $('#track');
        const dist = function () {
          const last = frames[frames.length - 1].el;
          return Math.max(0, Math.min(track.scrollWidth - innerWidth, last.offsetLeft - 36));
        };
        const h = gsap.to(track, {
          x: function () { return -dist(); }, ease: function (p) { return Math.min(1, p / 0.92); },
          scrollTrigger: {
            id: 'film', trigger: '#film', start: 'top top',
            end: function () { return '+=' + Math.round(dist() * 0.66); },
            pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: function (self) { $('#hudBar').style.transform = 'scaleX(' + self.progress.toFixed(4) + ')'; updateActive(); },
            onRefresh: updateActive,
            onToggle: function (self) {
              filmIn = self.isActive;
              if (filmIn) updateActive();
              else frames.forEach(function (f) { f.on = false; f.el.classList.remove('on'); pause(f.v); });
            },
          },
        });
        /* the counter plate fades out as the film leaves, before it reaches the header */
        const hud = $('.hud');
        const hudFade = function () {
          const st = ScrollTrigger.getById('film'); if (!st) return;
          const d = scrollY - st.end;
          hud.style.opacity = d <= 0 ? '' : Math.max(0, 1 - d / 55).toFixed(3);
        };
        addEventListener('scroll', hudFade, { passive: true });
        ScrollTrigger.addEventListener('refresh', hudFade);
        $$('.fr-num').forEach(function (n) {
          gsap.fromTo(n, { x: 60 }, {
            x: -90, ease: 'none',
            scrollTrigger: { trigger: n.parentElement, containerAnimation: h, start: 'left right', end: 'right left', scrub: true },
          });
        });
        updateActive();
        cdSetup();
        return function () {
          removeEventListener('scroll', hudFade); hud.style.opacity = '';
          root.classList.remove('hs'); hs = false; root.classList.remove('cd-anim');
          frames.forEach(function (f) { f.on = false; f.el.classList.remove('on'); pause(f.v); });
        };
      }

      /* phone: the vertical film roll comes alive */
      const track = $('#track');
      $$('.fr').forEach(function (fr) {
        const media = $('.fr-media', fr), vid = $('video', fr), num = $('.fr-num', fr), cap = $('.fr-cap', fr);
        const sc = { trigger: fr, start: 'top 92%', end: 'top 45%', scrub: true };
        gsap.fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: sc });
        gsap.fromTo(vid, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: sc });
        gsap.fromTo(num, { xPercent: -45, opacity: 0.1 }, { xPercent: 0, opacity: 1, ease: 'none', scrollTrigger: sc });
        gsap.fromTo(cap, { y: 30, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: fr, start: 'top 60%', end: 'top 30%', scrub: true } });
      });
      gsap.fromTo(track, { '--py': '0px' }, {
        '--py': function () { return (-0.5 * track.offsetHeight) + 'px'; }, ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: track, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
      cdSetup();
      return function () { root.classList.remove('cd-anim'); };
    });
  }

  /* ---------------------------------------------------------- intro */
  function intro() {
    introDone = true;
    const clear = function () { $$('.hero-vid video').forEach(function (v) { v.style.clipPath = 'none'; }); };
    if (!hasGsap || reduce) { clear(); return; }
    const chars = $$('.hword .ln').filter(vis).reduce(function (a, ln) { return a.concat($$('.ch', ln)); }, []);
    gsap.timeline()
      .fromTo('.hero-vid video', { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0)
      .to(chars, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.04 }, 0.35)
      .from('.hside > *, #recRow, .top', { opacity: 0, y: 12, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.9)
      .add(clear);
  }

  /* ---------------------------------------------------------- cursor + magnet */
  function initCursor() {
    if (!fine) return;
    root.classList.add('has-cur');
    const cur = $('#cur'), lab = $('b', cur);
    let tx = -100, ty = -100, x = -100, y = -100;
    addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; root.classList.add('cur-on'); }, { passive: true });
    document.addEventListener('mouseleave', function () { root.classList.remove('cur-on'); });
    document.addEventListener('mouseover', function (e) {
      const t = e.target.closest && e.target.closest('a,button,[data-cur],input');
      cur.classList.toggle('hot', !!t);
      lab.textContent = (t && t.dataset.cur) || '';
    });
    (function loop() {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      cur.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    if (hasGsap && !reduce) {
      $$('[data-mag]').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
          const r = el.getBoundingClientRect();
          gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.32, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.4, ease: 'power3.out' });
        });
        el.addEventListener('mouseleave', function () { gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.4)' }); });
      });
    }
  }


  /* ---------------------------------------------------------- background music: our own synthesized loop (audio/bed.*)
     Browsers block sound before a gesture: the first click / tap / key starts it (1.5 s fade-in), the header button turns it on and off.
     The loop is one Web Audio buffer, repeated sample-accurately between PAD and PAD + LEN (the file has a margin of the same
     periodic signal on both sides, so encoder padding can not open a gap or a dip). Over http the m4a is fetched; from file://
     the same file comes as a script (bed.js). Ducking: the player, the showreel with sound, and a hidden tab take the music down. */
  const Bed = (function () {
    const KEY = 'nyx.music', PAD = 0.5, LEN = 96;       /* keep in sync with showreel/bed_pack.py */
    const btn = $('#musicBtn');
    const AC = window.AudioContext || window.webkitAudioContext;
    let on = false, ctx = null, gain = null, buf = null, src = null, loading = false;
    let goal = 0, silent = true, sleepT = 0, moved = false;
    let auto = !reduce;                                   /* may the first gesture start it? */
    try { if (localStorage.getItem(KEY) === '0') auto = false; } catch (e) {}
    const noop = function () {};

    function label() {
      const s = $('span', btn);
      s.dataset.i18n = on ? 'music.on' : 'music.off';
      s.textContent = NYX.t(s.dataset.i18n);
      btn.classList.toggle('is-on', on);
    }
    function resume() { const p = ctx.resume(); if (p && p.catch) p.catch(noop); }
    function suspend() { const p = ctx.suspend(); if (p && p.catch) p.catch(noop); }
    function create() {
      if (ctx) return true;
      if (!AC) return false;
      try { ctx = new AC(); } catch (e) { return false; }
      gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      return true;
    }
    function fail() { loading = false; on = false; label(); if (ctx) suspend(); }
    function decode(data, onError) {
      ctx.decodeAudioData(data, function (b) { buf = b; loading = false; retarget(); }, onError);
    }
    function fetchFile(url) {
      return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.arrayBuffer(); });
    }
    function load() {
      if (buf || loading) return;
      loading = true;
      if (/^https?:$/.test(location.protocol)) {
        const ogg = function () { fetchFile('audio/bed.ogg').then(function (d) { decode(d, fail); }).catch(fail); };
        fetchFile('audio/bed.m4a').then(function (d) { decode(d, ogg); }).catch(ogg);
        return;
      }
      const sc = document.createElement('script');        /* file:// cannot fetch, but it can run a script */
      sc.src = 'audio/bed.js';
      sc.onerror = fail;
      sc.onload = function () {
        let bytes;
        try {
          const bin = atob(window.NYX_BED);
          bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        } catch (e) { fail(); return; }
        delete window.NYX_BED;
        sc.remove();
        decode(bytes.buffer, fail);
      };
      document.head.appendChild(sc);
    }
    function ramp(to, dur) {
      const g = gain.gain, now = ctx.currentTime, from = silent ? 0 : g.value;
      g.cancelScheduledValues(now);
      g.setValueAtTime(from, now);
      g.linearRampToValueAtTime(to, now + dur);
      goal = to; silent = false;
    }
    function wanted() { return on && !document.hidden && !playerOpen && (reel.muted || reel.paused) ? 1 : 0; }
    function retarget() {
      if (!ctx) return;
      clearTimeout(sleepT);
      if (wanted()) {
        if (!buf) return;
        if (ctx.state !== 'running') resume();
        if (!src) {
          src = ctx.createBufferSource();
          src.buffer = buf; src.loop = true; src.loopStart = PAD; src.loopEnd = PAD + LEN;
          src.connect(gain);
          src.start(0, PAD);
        }
        if (goal !== 1) ramp(1, silent ? 1.5 : 1.2);
      } else {
        if (goal !== 0) ramp(0, 0.4);
        sleepT = setTimeout(function () { if (!wanted()) { silent = true; suspend(); } }, 450);
      }
    }
    function setOn(v, store) {
      if (v === on) return;
      on = v;
      if (store) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
      label();
      if (on) {
        if (!create()) { on = false; label(); return; }
        resume();                                 /* inside the user gesture; the gain is still 0 */
        load();
        setTimeout(retarget, 0);                  /* the level is decided after the other click handlers have run */
      } else retarget();
    }
    function onGesture(e) {
      if (e.type === 'touchend' && moved) return;     /* a swipe that scrolls is not a tap */
      if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape|CapsLock)$/.test(e.key)) return;
      if (e.target && e.target.closest && e.target.closest('#musicBtn')) return;
      if (auto) { auto = false; setOn(true, false); return; }
      if (ctx && ctx.state !== 'running' && wanted()) resume();      /* the system paused the audio: a tap brings it back */
    }
    ['click', 'keydown', 'touchend'].forEach(function (n) { document.addEventListener(n, onGesture, true); });
    document.addEventListener('touchstart', function () { moved = false; }, { capture: true, passive: true });
    document.addEventListener('touchmove', function () { moved = true; }, { capture: true, passive: true });
    btn.addEventListener('click', function () { auto = false; setOn(!on, true); });
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) {
        clearTimeout(sleepT);
        gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(0, ctx.currentTime);
        goal = 0; silent = true; suspend();
      } else if (on) retarget();
    });
    ['play', 'pause', 'volumechange'].forEach(function (n) { reel.addEventListener(n, retarget); });
    return { label: label, update: retarget };
  })();

  /* ---------------------------------------------------------- boot */
  buildWorks();
  $$('.fr').forEach(function (el) { frames.push({ el: el, v: $('video', el), on: false }); });
  initPlayer();

  $$('[data-lang-btn]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.langBtn, true); }); });
  $('#snd').addEventListener('click', function () {
    reel.muted = !reel.muted;
    if (!reel.muted) play(reel);
    updateSoundLabel();
  });
  if (reduce) {
    reel.removeAttribute('autoplay'); reel.pause();
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const el = id === '#hero' ? null : $(id);
      if (id !== '#hero' && !el) return;
      if (!lenis) return;
      e.preventDefault();
      lenis.scrollTo(id === '#hero' ? 0 : el, { duration: 1.8 });
    });
  });

  NYX.set(NYX.lang, false);
  afterLang();
  tickClock(); setInterval(tickClock, 20000);
  setupIO();
  initCursor();
  if (hasGsap) {
    initMotion();
    gsap.ticker.add(function () {
      if (!reel.duration || !isFinite(reel.duration)) return;
      $('#tc').textContent = tcStr(reel.currentTime);
    });
  }
  reel.addEventListener('loadedmetadata', function () { $('#tcEnd').textContent = tcStr(reel.duration); });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (playerOpen) return; if (e.isIntersecting) play(reel); else pause(reel); });
    }, { threshold: 0 }).observe($('#hero'));
  }

  const go = function () { layout(); if (hasGsap) ScrollTrigger.refresh(); intro(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else addEventListener('load', go);
  let rz;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { layout(); setupIO(); }, 150); });
})();
