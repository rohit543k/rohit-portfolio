(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const V = window.ROHIT_VIDEOS;
  let paused = reduce.matches;

  /* ---------- crosses and arrows round the headline ---------- */
  $('.marks').innerHTML = [5.4, 36.2].map(t => [3.8, 37, 63, 96.2].map(l => `<i style="left:${l}%;top:${t}%"></i>`).join('')).join('') + '<b></b><b></b>';

  /* ---------- video slots ---------- */
  const PLAY = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#dadada"/><path d="M39 28L74 50L39 72Z" fill="#111"/></svg>';
  const TONES = ['', 'tone-white', 'tone-red'];

  function placeholder(shape, i) {
    const [w, h] = { wide: [160, 90], tall: [90, 160], square: [120, 120], classic: [150, 120] }[shape], cx = w / 2, cy = h / 2, n = i % 4;
    const line = 'fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"';
    const art = [
      `<circle cx="${cx}" cy="${cy}" r="27" ${line} stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="22" ${line}/><path d="M0 ${cy}H${w}M${cx} 0V${h}" ${line}/>`,
      [0, 1, 2, 3, 4, 5].map(k => `<rect x="${cx - w * (.1 + k * .09)}" y="${cy - h * (.1 + k * .09)}" width="${w * (.2 + k * .18)}" height="${h * (.2 + k * .18)}" ${line}/>`).join(''),
      `<path d="M${w * .12} ${h * .74}C${w * .62} ${h * .74} ${w * .38} ${h * .22} ${w * .88} ${h * .22}" ${line} stroke-width="5"/><path d="M${w * .12} ${h * .74}H${w * .62}M${w * .88} ${h * .22}H${w * .38}" ${line}/>`,
      [.3, .46, .62].map((y, r) => [[.06, .3], [.38, .2], [.6, .34]].map(([x, ww], c) => `<rect x="${w * (x + (r % 2) * .02)}" y="${h * y}" width="${w * ww * (1 - ((r + c) % 3) * .22)}" height="${h * .11}" rx="1.5" fill="currentColor" opacity="${[1, .45, .7][(r + c) % 3]}"/>`).join('')).join('') + `<path d="M${w * .56} ${h * .2}V${h * .82}" ${line} stroke-width="2"/>`
    ][n];
    return `<div class="ph"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art}</svg><span>Placeholder</span></div>`;
  }

  function kind(url) {
    if (Array.isArray(url)) return url.length ? { type: 'image', list: url } : null;
    let u; try { u = new URL(url, location.href); } catch (e) { return null; }
    if (!/^(https?|file):$/.test(u.protocol)) return null;
    const host = u.hostname.replace(/^(www|m)\./, '');
    let id;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    if (host === 'youtube.com') id = u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1];
    if (id && /^[\w-]+$/.test(id)) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` };
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const m = u.pathname.match(/(\d+)(?:\/(\w+))?/);
      if (m) return { type: 'embed', src: `https://player.vimeo.com/video/${m[1]}?autoplay=1&dnt=1${m[2] ? '&h=' + m[2] : ''}` };
    }
    if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return { type: 'file', src: u.href };
    if (/\.(jpe?g|png|webp|avif|gif)$/i.test(u.pathname)) return { type: 'image', list: [url] };
    return { type: 'link', src: u.href };
  }

  const previews = new Set();
  const seen = new IntersectionObserver(es => es.forEach(e => {
    e.target._in = e.isIntersecting; syncPreview(e.target);
  }), { threshold: .5 });
  function syncPreview(v) { if (v._in && !paused && !player.open) v.play().catch(() => {}); else v.pause(); }

  function fill(el, item, shape, i) {
    const k = item.url && kind(item.url);
    if (!k) { if (TONES[i % 3]) el.classList.add(TONES[i % 3]); el.innerHTML = placeholder(shape, i); return; }
    if (k.type === 'file') {
      const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: item.poster ? 'none' : 'metadata', src: item.preview || k.src });
      if (item.poster) v.poster = item.poster;
      v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      el.append(v); previews.add(v); seen.observe(v);
    } else if (item.poster || k.type === 'image') {
      el.append(Object.assign(new Image(), { src: item.poster || k.list[0], alt: '', loading: 'lazy' }));
    }
    let b;
    if (k.type === 'link') { b = document.createElement('a'); b.href = k.src; b.target = '_blank'; b.rel = 'noopener noreferrer'; b.setAttribute('aria-label', `Watch ${item.title} (opens in a new tab)`); }
    else { b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${k.type === 'image' ? 'View' : 'Play'} ${item.title}`); b.addEventListener('click', () => openPlayer(item, k, shape)); }
    b.className = 'slot-play'; b.innerHTML = k.type === 'image' ? '' : PLAY; el.append(b);
    if (k.type === 'file') {
      const m = Object.assign(document.createElement('button'), { type: 'button', className: 'slot-mute', textContent: 'Sound on' });
      const v = $('video', el);
      m.addEventListener('click', () => {
        const on = v.muted; $$('.slot video').forEach(o => o.muted = true); $$('.slot-mute').forEach(o => o.textContent = 'Sound on');
        v.muted = !on; m.textContent = on ? 'Sound off' : 'Sound on';
      });
      el.append(m);
    }
  }

  const player = $('.player'), body = $('.player-body');
  function openPlayer(item, k, shape) {
    $('#player-t').textContent = item.title;
    player.style.setProperty('--ar', { wide: 16 / 9, tall: 9 / 16, square: 1, classic: 5 / 4 }[shape]);
    const m = k.type === 'image' ? gallery(item, k.list) : k.type === 'file'
      ? Object.assign(document.createElement('video'), { src: k.src, poster: item.poster || '', controls: true, autoplay: true, playsInline: true })
      : Object.assign(document.createElement('iframe'), { src: k.src, title: item.title, allow: 'autoplay; fullscreen; picture-in-picture', allowFullscreen: true });
    // Fit the window to the video's real shape once it is known
    if (k.type === 'file') m.addEventListener('loadedmetadata', () => { if (m.videoWidth) player.style.setProperty('--ar', m.videoWidth / m.videoHeight); });
    body.replaceChildren(m); player.showModal(); previews.forEach(syncPreview);
  }
  function gallery(item, list) {
    const g = document.createElement('div'), im = new Image(); let n = 0; g.className = 'gallery';
    const show = d => { n = (n + d + list.length) % list.length; im.src = list[n]; im.alt = `${item.title}, photo ${n + 1} of ${list.length}`; };
    show(0); g.append(im);
    if (list.length > 1) [['Previous photo', -1, 'M17 3V21L5 12Z'], ['Next photo', 1, 'M7 3V21L19 12Z']].forEach(([t, d, p]) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', t);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="currentColor"/></svg>`; b.onclick = () => show(d); g.append(b);
    });
    return g;
  }
  player.addEventListener('close', () => { body.replaceChildren(); previews.forEach(syncPreview); });
  $('.player-bar button').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });

  fill($('#reel-slot'), V.reel, 'wide', 0);
  V.work.forEach((v, i) => {
    const li = document.createElement('li'), s = document.createElement('div'), h = document.createElement('h3');
    const shape = v.shape || 'wide';
    s.className = 'slot slot-' + shape; h.textContent = v.title; li.append(s, h); $('#work-grid').append(li); fill(s, v, shape, i + 1);
  });

  /* ---------- menu ---------- */
  const menu = $('.menu');
  $('.menu-btn').addEventListener('click', () => menu.showModal());
  $('.menu-close').addEventListener('click', () => menu.close());
  $$('.menu nav a').forEach(a => a.addEventListener('click', () => menu.close()));

  /* ---------- hero wheel ---------- */
  const wheel = $('.wheel'), turn = $('.wheel-turn'), STEP = 30, N = 12;
  const cards = [], labels = [];
  WHEEL_CARDS.forEach((c, i) => {
    const a = document.createElement('a');
    a.className = 'wcard'; a.href = c.href; a.draggable = false; a.setAttribute('aria-label', c.name); a.style.setProperty('--a', i * STEP + 'deg'); a.innerHTML = c.html;
    const l = document.createElement('div');
    l.className = 'wlabel'; l.setAttribute('aria-hidden', 'true'); l.style.setProperty('--a', i * STEP + 'deg'); l.innerHTML = `<span>${c.label}</span>`;
    turn.append(a, l); cards.push(a); labels.push(l);
  });
  let rot = 0, tween = null, top = -1;
  const mod = (n, m) => ((n % m) + m) % m;
  const ease = t => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
  function setRot(r) {
    rot = r; turn.style.transform = `rotate(${r}deg)`;
    const now = mod(Math.round(-r / STEP), N);
    if (now === top) return;
    top = now;
    // Each card overlaps the one to its left; the seam stays hidden below the fold.
    cards.forEach((c, i) => {
      const off = mod(i - now + N / 2, N) - N / 2;
      c.style.zIndex = off + N; c.tabIndex = off === 0 ? 0 : -1; c.toggleAttribute('inert', Math.abs(off) > 3);
      labels[i].classList.toggle('on', off === 0);
    });
  }
  function turnTo(target, ms = 1150) {
    if (reduce.matches) { tween = null; setRot(target); return; }
    tween = { from: rot, to: target, t0: performance.now(), ms };
  }
  const step = d => turnTo((Math.round((tween ? tween.to : rot) / STEP) + d) * STEP);
  setRot(0);
  if (!reduce.matches && cards[0].animate) cards.forEach((c, i) => {
    const off = mod(i + N / 2, N) - N / 2;
    c.animate([{ transform: `rotate(0deg) translateY(60%)` }, { transform: `rotate(0deg)`, offset: .4 }, { transform: `rotate(${off * STEP}deg)` }], { duration: 1500, easing: 'cubic-bezier(.7,0,.15,1)' });
  });

  let rest = performance.now() + 2600; // time of the next automatic step
  const hold = ms => rest = Math.max(rest, performance.now() + ms);
  $$('[data-turn]').forEach(b => b.addEventListener('click', () => { step(+b.dataset.turn); hold(6000); }));
  wheel.addEventListener('keydown', e => {
    const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const go = mod(Math.round(-(tween ? tween.to : rot) / STEP) - d, N);
    step(d); hold(8000); cards[go].removeAttribute('inert'); cards[go].focus({ preventScroll: true });
  });
  let held = false; // keyboard focus or a pointer on the wheel stops the automatic turn
  wheel.addEventListener('focusin', e => held = e.target.matches(':focus-visible')); wheel.addEventListener('focusout', () => { held = false; hold(2500); });
  wheel.addEventListener('pointerenter', () => hold(1500));

  function dragger(el, get, set, end, scale) {
    let s = null, moved = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; s = { x: e.clientX, r: get(), lx: e.clientX, lt: e.timeStamp, v: 0 }; moved = false; });
    window.addEventListener('pointermove', e => {
      if (!s) return;
      const dx = e.clientX - s.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true; el.classList.add('drag');
      const dt = e.timeStamp - s.lt; if (dt > 0) s.v = (e.clientX - s.lx) / dt * scale();
      s.lx = e.clientX; s.lt = e.timeStamp; set(s.r + dx * scale());
    });
    const up = () => { if (!s) return; el.classList.remove('drag'); if (moved) end(s.v); s = null; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
  }
  const deg = 180 / Math.PI;
  dragger(wheel, () => rot, r => { tween = null; hold(5000); setRot(r); },
    v => { turnTo(Math.round((rot + v * 160) / STEP) * STEP, 700); hold(5000); },
    () => deg / (parseFloat(getComputedStyle(cards[0]).height) * 1.865));

  /* ---------- rolling words ---------- */
  let heroRoll = null; const toolRolls = [];
  document.fonts.load('800 200px "Archivo Roll"').then(() => {
    try {
      heroRoll = new Roll($('#hero-roll'), { word: 'PORTFOLIO', phase: 0 });
      const small = matchMedia('(max-width:760px)');
      $$('.tool-word canvas').forEach(c => {
        const w = () => small.matches ? c.dataset.short : c.dataset.word;
        const r = new Roll(c, { word: w(), span: .3, phase: .15, ink: [.953, .953, .945], line: 1.6 });
        r.extra = 0; r.goal = 0; toolRolls.push(r);
        small.addEventListener('change', () => { r.o.word = w(); r.w = 0; r.resize(); });
        c.closest('li').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !reduce.matches) r.goal += Roll.CYCLE; });
      });
    } catch (e) { document.documentElement.classList.add('no-gl'); console.warn('Rolling words are off:', e.message); }
  });

  /* ---------- shorts arc ---------- */
  const arc = $('.arc'), arcTurn = $('#arc'), GAP = 11.6, M = V.shorts.length, LIM = (M - 1) / 2 * GAP;
  V.shorts.forEach((v, i) => {
    const d = document.createElement('div'), s = document.createElement('div');
    d.className = 'scard'; d.style.setProperty('--a', (i * GAP - LIM) + 'deg'); s.className = 'slot slot-tall'; d.append(s); arcTurn.append(d); fill(s, v, 'tall', i);
    d.addEventListener('focusin', () => arcGoal = LIM - i * GAP);
  });
  let arcRot = 0, arcGoal = 0;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  $$('[data-arc]').forEach(b => b.addEventListener('click', () => arcGoal = clamp(Math.round((arcGoal + LIM) / GAP - b.dataset.arc) * GAP - LIM, -LIM, LIM)));
  dragger(arc, () => arcRot, r => arcRot = arcGoal = clamp(r, -LIM - 4, LIM + 4),
    v => arcGoal = clamp(Math.round((arcRot + v * 180 + LIM) / GAP) * GAP - LIM, -LIM, LIM),
    () => deg / ($('.scard').offsetWidth * 6.5));

  /* ---------- the headline and red block answer the cursor ---------- */
  let slabGoal = 0, slabX = 0, boost = 0, lastX = null;
  const heroEl = $('.hero'), slab = $('.slab');
  heroEl.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce.matches || paused) return;
    const near = e.clientY < heroEl.offsetHeight * .37;
    slabGoal = near ? clamp(e.clientX / innerWidth - .5, -.29, .29) : 0;
    if (near && lastX !== null) boost = clamp(boost + (e.clientX - lastX) * .012, -5, 5);
    lastX = e.clientX;
  });
  heroEl.addEventListener('pointerleave', () => { slabGoal = 0; lastX = null; });

  /* ---------- pause button ---------- */
  const pause = $('.pause');
  function setPaused(p) {
    paused = p; pause.setAttribute('aria-pressed', p); previews.forEach(syncPreview);
    if (!p) rest = performance.now() + 700;
  }
  pause.addEventListener('click', () => setPaused(!paused));
  setPaused(paused); rest = performance.now() + 2600;
  reduce.addEventListener('change', () => setPaused(reduce.matches));

  /* ---------- one loop for everything, only for what is on screen ---------- */
  const vis = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => vis.set(e.target, e.isIntersecting)));
  const hero = $('.hero'), reel = $('.reel'), pin = $('.reel-pin'), shorts = $('.shorts'), tools = $('.tools');
  [hero, reel, shorts, tools].forEach(s => io.observe(s));
  // sections.js adds its own on-screen animations to this same loop
  const extra = [];
  window.ROHIT = { $, $$, clamp, reduce, fill, still: () => paused || reduce.matches, onFrame(el, tick) { io.observe(el); extra.push({ el, tick }); } };
  let last = performance.now(), lastP = -1, lastArc = null;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (vis.get(hero)) {
      if (tween) {
        const t = Math.min(1, (now - tween.t0) / tween.ms), tw = tween;
        if (t === 1) tween = null;
        setRot(tw.from + (tw.to - tw.from) * ease(Math.max(0, t)));
      } else if (!paused && !held && now > rest && !wheel.classList.contains('drag')) { step(1); rest = now + 2700; }
      boost *= Math.exp(-dt * 2.2); slabX += (slabGoal - slabX) * (1 - Math.exp(-dt * 6));
      if (Math.abs(slabX - (slab._x || 0)) > .0002) { slab.style.transform = `translateX(${slabX * 100}vw)`; slab._x = slabX; }
      if (heroRoll && !paused) { heroRoll.phase = (heroRoll.phase + dt * (1.07 + boost)) % Roll.CYCLE; heroRoll.draw(); }
    }
    if (vis.get(reel)) {
      const r = reel.getBoundingClientRect(), p = reduce.matches ? 1 : clamp(-r.top / (r.height - innerHeight) * 1.35, 0, 1);
      const e = p * p * (3 - 2 * p);
      if (Math.abs(e - lastP) > .0004) { pin.style.setProperty('--p', e.toFixed(4)); lastP = e; }
    }
    if (vis.get(shorts)) {
      arcRot += reduce.matches ? arcGoal - arcRot : (arcGoal - arcRot) * (1 - Math.exp(-dt * 7));
      if (lastArc === null || Math.abs(arcRot - lastArc) > .002) { arcTurn.style.transform = `rotate(${arcRot}deg)`; lastArc = arcRot; }
    }
    if (vis.get(tools)) toolRolls.forEach(r => {
      // Words roll in as you scroll and come to rest, solid and readable, mid-screen.
      const b = r.c.getBoundingClientRect(), t = clamp((innerHeight - b.top) / (innerHeight * .42), 0, 1);
      r.extra += (r.goal - r.extra) * (1 - Math.exp(-dt * 4));
      const ph = .15 + (reduce.matches ? 0 : (1 - t) ** 2 * -Roll.CYCLE) + r.extra;
      if (Math.abs(ph - r.phase) > .0005) { r.phase = ph; r.draw(); }
    });
    extra.forEach(x => { if (vis.get(x.el)) x.tick(dt); });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
