(function () {
  const { $, $$, clamp, reduce, fill, still, onFrame } = window.ROHIT, V = window.ROHIT_VIDEOS;
  const follow = (dt, k) => reduce.matches ? 1 : 1 - Math.exp(-dt * k);

  /* ---------- viewfinder ---------- */
  (function () {
    const vf = $('.vf'), sharp = $('.vf-sharp'), frame = $('.vf-frame'), stills = $('.stills'), status = $('#vf-status'), clear = $('.vf-clear');
    let shape = 'wide', W, H, cur = null, goal = { x: .5, y: innerWidth < 760 ? .5 : .56 }, taken = 0;
    const size = () => {
      const phone = W < 760, k = { wide: [16, 9], tall: [9, 16], square: [1, 1] }[shape];
      const h = { wide: phone ? W * .47 : Math.min(H * .46, W * .4), tall: H * (phone ? .5 : .58), square: phone ? W * .62 : H * .52 }[shape];
      return [h * k[0] / k[1], h];
    };
    const measure = () => { W = vf.clientWidth; H = vf.clientHeight; };
    measure(); new ResizeObserver(measure).observe(vf);
    function target() {
      const [w, h] = size();
      return { x: clamp(goal.x * W, w / 2 + 8, W - w / 2 - 8), y: clamp(goal.y * H, h / 2 + 8, Math.max(h / 2 + 8, H - h / 2 - 122)), w, h };
    }
    function paint() {
      const l = cur.x - cur.w / 2, t = cur.y - cur.h / 2;
      sharp.style.clipPath = `inset(${t}px ${W - l - cur.w}px ${H - t - cur.h}px ${l}px)`;
      frame.style.cssText = `transform:translate(${l}px,${t}px);width:${cur.w}px;height:${cur.h}px`;
    }
    let key = '';
    onFrame(vf, dt => {
      const g = target(); if (!cur) cur = g;
      const f = follow(dt, 9); for (const p in g) cur[p] += (g[p] - cur[p]) * f;
      const k = [cur.x, cur.y, cur.w, cur.h, W, H].map(n => n.toFixed(1)).join(); if (k !== key) { key = k; paint(); }
    });
    const aim = e => { const r = vf.getBoundingClientRect(); goal = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    const onUi = e => e.target.closest('.vf-ui,.stills');
    vf.addEventListener('pointermove', e => { if (!onUi(e)) aim(e); });
    vf.addEventListener('pointerdown', e => { if (!onUi(e)) aim(e); });
    vf.addEventListener('click', e => { if (!onUi(e) && e.pointerType === 'mouse') shoot(); });
    $$('[data-shape]').forEach(b => b.addEventListener('click', () => { shape = b.dataset.shape; $$('[data-shape]').forEach(o => o.setAttribute('aria-pressed', o === b)); }));
    $('.shutter').addEventListener('click', () => shoot());
    $('.shutter').addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault(); goal = { x: clamp(goal.x + d[0] * .05, 0, 1), y: clamp(goal.y + d[1] * .06, 0, 1) };
    });
    function shoot() {
      if (!cur || !sharp.complete || !sharp.naturalWidth) return;
      // Work out which part of the photo sits inside the frame (the photo is shown with object-fit: cover)
      const N = sharp.naturalWidth, M = sharp.naturalHeight, s = Math.max(W / N, H / M), py = parseFloat(getComputedStyle(sharp).objectPosition.split(' ')[1]) / 100;
      const ox = (W - N * s) * .5, oy = (H - M * s) * py;
      const c = document.createElement('canvas'), k = 420 / Math.max(cur.w, cur.h); c.width = Math.round(cur.w * k); c.height = Math.round(cur.h * k);
      c.getContext('2d').drawImage(sharp, (cur.x - cur.w / 2 - ox) / s, (cur.y - cur.h / 2 - oy) / s, cur.w / s, cur.h / s, 0, 0, c.width, c.height);
      const li = document.createElement('li'); taken++; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Still ${taken}`);
      li.style.setProperty('--t', [-7, 5, -3, 8, -5, 3][taken % 6] + 'deg'); li.style.setProperty('--ar', c.width / c.height); li.append(c); stills.append(li);
      while (stills.children.length > 5) stills.firstChild.remove();
      clear.hidden = false; status.textContent = `Still ${taken} taken`;
      if (!reduce.matches && li.animate) {
        const a = li.getBoundingClientRect(), v = vf.getBoundingClientRect(), x = v.left + cur.x - a.left - a.width / 2, y = v.top + cur.y - a.top - a.height / 2;
        li.animate([{ transform: `translate(${x}px,${y}px) scale(${cur.w / li.offsetWidth})` }, { transform: `translate(${x}px,${y}px) scale(${cur.w / li.offsetWidth * .94})`, offset: .25 }, { transform: getComputedStyle(li).transform }], { duration: 850, easing: 'cubic-bezier(.7,0,.15,1)' });
        $('b', frame).animate([{ opacity: .7 }, { opacity: 0 }], { duration: 260 });
      }
    }
    clear.addEventListener('click', () => { stills.replaceChildren(); clear.hidden = true; status.textContent = 'Stills cleared'; $('.shutter').focus(); });
  })();

  /* ---------- shot by Rohit: opening slices ---------- */
  (function () {
    const ul = $('#slices'), all = [];
    const open = li => all.forEach(o => { o.classList.toggle('on', o === li); $('.slice-t', o).setAttribute('aria-expanded', o === li); });
    V.shoots.forEach((v, i) => {
      const li = document.createElement('li'), t = document.createElement('button'), s = document.createElement('div');
      t.type = 'button'; t.className = 'slice-t'; t.append(Object.assign(document.createElement('span'), { textContent: v.title }));
      if (v.note) t.append(Object.assign(document.createElement('small'), { textContent: v.note }));
      s.className = 'slot'; li.append(s, t); fill(s, v, 'wide', [3, 1, 2, 0][i % 4]); ul.append(li); all.push(li);
      t.addEventListener('click', () => open(li));
      li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(li); });
      s.addEventListener('focusin', () => open(li));
    });
    if (all[0]) open(all[0]);
  })();

  /* ---------- start to finish: the playhead ---------- */
  (function () {
    const STAGES = [
      ['Plan', 'We agree what the video is for, where it will run and what has to be in it.'],
      ['Shoot', 'I film it. Already have footage? Then we start at the next clip.'],
      ['Cut', 'Story first, then pace. This happens in Premiere\u00a0Pro.'],
      ['Motion', 'Titles and graphics, only where they help. This is After\u00a0Effects.'],
      ['Grade', 'Shots matched and the look set in DaVinci\u00a0Resolve.'],
      ['Export', 'Wide, tall or square, ready for wherever it runs.']
    ];
    const box = $('.stage-words'), clips = $('.tl-clips'), input = $('#tl'), head = $('.tl-head'), mon = $('.monitor'), note = $('#stage-note');
    STAGES.forEach(([n], i) => {
      box.append(Object.assign(document.createElement('span'), { textContent: n }));
      clips.append(Object.assign(document.createElement('i'), { textContent: n, className: 'k' + i }));
    });
    $('.tl-wave').innerHTML = `<path d="${[...Array(150).keys()].map(i => { const h = 3 + 15 * Math.abs(Math.sin(i * .37) * Math.sin(i * .11 + 1) + .25 * Math.sin(i * 1.7)); return `M${i * 4 + 2} ${20 - h}V${20 + h}`; }).join('')}" stroke="currentColor" stroke-width="1.6" fill="none"/>`;
    const words = [...box.children]; let pos = null, stage = -1;
    onFrame($('.process'), dt => {
      const g = input.value / 100; if (pos === null) pos = g + .001;
      if (Math.abs(g - pos) < .0004 && pos !== g + .001) return;
      pos += (g - pos) * follow(dt, 12);
      head.style.left = pos / 6 * 100 + '%';
      const at = Math.min(5, Math.floor(pos)), fr = pos - at;
      // Same squash as the hero: near the edge of a clip one word flattens while the next one opens
      const mix = at < 5 ? clamp((fr - .82) / .18, 0, 1) : 0;
      words.forEach((w, i) => { const k = i === at ? 1 - mix : i === at + 1 ? mix : 0; w.style.transform = `scaleY(${k.toFixed(3)})`; w.style.transformOrigin = i === at ? '0 0' : '0 100%'; w.style.visibility = k ? 'visible' : 'hidden'; });
      if (at !== stage) { stage = at; mon.dataset.stage = at; note.textContent = STAGES[at][1]; input.setAttribute('aria-valuetext', STAGES[at][0]); [...clips.children].forEach((c, i) => c.classList.toggle('on', i === at)); }
    });
  })();

  /* ---------- try the grade ---------- */
  (function () {
    const m = $('#look-m'), wheel = $('.cwheel'), dot = $('i', wheel), ex = $('#g-exp'), co = $('#g-con'), sa = $('#g-sat'), cmp = $('.compare'), split = $('#split');
    let tx = 0, ty = 0;
    const LOOKS = { warm: [.36, .24, 104, 118, 118], cold: [-.42, -.2, 98, 122, 88], mono: [0, 0, 104, 136, 0], reset: [0, 0, 100, 100, 100] };
    const NAMES = ['red', 'orange', 'yellow', 'green', 'green', 'teal', 'cyan', 'blue', 'blue', 'purple', 'pink', 'red'];
    function apply() {
      const r = Math.min(1, Math.hypot(tx, ty)), hue = (Math.atan2(ty, tx) * 180 / Math.PI + 360) % 360;
      const ch = o => { const k = (o + hue / 30) % 12; return .5 - .5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; // hue to rgb
      const g = [ch(0), ch(8), ch(4)].map(c => 1 + r * .75 * (c - .5)), e = ex.value / 100, c = co.value / 100, s = sa.value / 100, L = [.2126, .7152, .0722];
      m.setAttribute('values', [0, 1, 2].map(row => L.map((l, col) => ((l * (1 - s) + (row === col ? s : 0)) * g[row] * e * c).toFixed(4)).join(' ') + ` 0 ${(.5 * (1 - c)).toFixed(4)}`).join(' ') + ' 0 0 0 1 0');
      dot.style.left = 50 + tx * 50 + '%'; dot.style.top = 50 + ty * 50 + '%';
      wheel.setAttribute('aria-valuenow', Math.round(r * 100)); wheel.setAttribute('aria-valuetext', r < .03 ? 'No tint' : `${Math.round(r * 100)} percent toward ${NAMES[Math.floor(hue / 30)]}`);
    }
    const put = (x, y) => { const r = Math.hypot(x, y), k = r > 1 ? 1 / r : 1; tx = x * k; ty = y * k; apply(); };
    const at = e => { const b = wheel.getBoundingClientRect(); put((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1); };
    wheel.addEventListener('pointerdown', e => { wheel.setPointerCapture(e.pointerId); at(e); });
    wheel.addEventListener('pointermove', e => { if (wheel.hasPointerCapture(e.pointerId)) at(e); });
    wheel.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); put(tx + d[0] * .08, ty + d[1] * .08); });
    [ex, co, sa].forEach(i => i.addEventListener('input', apply));
    $$('[data-look]').forEach(b => b.addEventListener('click', () => { const l = LOOKS[b.dataset.look]; ex.value = l[2]; co.value = l[3]; sa.value = l[4]; put(l[0], l[1]); }));
    const cut = () => cmp.style.setProperty('--cut', split.value + '%'); split.addEventListener('input', cut); cut();
    const l = LOOKS.warm; ex.value = l[2]; co.value = l[3]; sa.value = l[4]; put(l[0], l[1]);
  })();

  /* ---------- personal projects: loose cards on a desk ---------- */
  (function () {
    const desk = $('#desk'), tidy = $('#tidy'), cards = []; let top = 10, neat = false;
    const TURN = [-4, 4, -3, 5, -6, 3, -5, 6];
    V.personal.forEach((v, i) => {
      const li = document.createElement('li'), s = document.createElement('div'), shape = v.shape || 'wide';
      li.className = 'print p-' + shape; s.className = 'slot slot-' + shape; li.append(s, Object.assign(document.createElement('h3'), { textContent: v.title }));
      if (v.note) li.append(Object.assign(document.createElement('p'), { textContent: v.note }));
      fill(s, v, shape, [1, 2, 0, 3, 1][i % 5]); desk.append(li); const c = { li, x: 0, y: 0, r: 0 }; cards.push(c); drag(c);
    });
    const place = c => c.li.style.transform = `translate(${c.x}px,${c.y}px) rotate(${c.r}deg)`;
    function layout() {
      const W = desk.clientWidth, phone = W < 700; desk.classList.toggle('neat', neat);
      if (neat) {
        const gap = phone ? 16 : 28, cols = phone ? 2 : Math.min(5, cards.length), tops = Array(cols).fill(0), w = (W - gap * (cols - 1)) / cols;
        cards.forEach(c => { c.li.style.width = w + 'px'; const k = tops.indexOf(Math.min(...tops)); c.x = k * (w + gap); c.y = tops[k]; c.r = 0; place(c); tops[k] += c.li.offsetHeight + gap; });
        desk.style.height = Math.max(...tops) + 'px';
      } else {
        // Drop each card into the highest free spot, so no card hides another one's title
        const gap = W * (phone ? .045 : .03), done = []; let H = 0;
        cards.forEach((c, i) => {
          c.li.style.width = ''; const w = c.li.offsetWidth, h = c.li.offsetHeight, room = Math.max(0, W - w); let best = null;
          for (let n = 0; n <= 40; n++) {
            const x = room * n / 40, y = done.reduce((m, d) => x < d.x + d.w + gap && x + w + gap > d.x ? Math.max(m, d.y + d.h + gap) : m, gap * .6), score = y + x * .02;
            if (!best || score < best.score) best = { x, y, w, h, score };
          }
          done.push(best); H = Math.max(H, best.y + h + gap * 1.4);
        });
        // Spread the pack across the full width; stretching the gaps can't create an overlap
        const k = Math.min(...done.filter(d => d.x > 0).map(d => (W - d.w) / d.x), 3);
        cards.forEach((c, i) => { c.x = done[i].x * k; c.y = done[i].y; c.r = TURN[i % 8]; place(c); });
        desk.style.height = H + 'px';
      }
    }
    function drag(c) {
      let s = null, moved = false;
      c.li.addEventListener('pointerdown', e => { if (e.button) return; s = { x: e.clientX, y: e.clientY, cx: c.x, cy: c.y, lx: e.clientX, ly: e.clientY, t: e.timeStamp, vx: 0, vy: 0 }; moved = false; });
      window.addEventListener('pointermove', e => {
        if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!moved) { if (Math.hypot(dx, dy) < 6) return; moved = true; c.li.style.zIndex = ++top; c.li.classList.add('held'); }
        const dt = Math.max(1, e.timeStamp - s.t); s.vx = (e.clientX - s.lx) / dt; s.vy = (e.clientY - s.ly) / dt; s.lx = e.clientX; s.ly = e.clientY; s.t = e.timeStamp;
        c.x = s.cx + dx; c.y = s.cy + dy; c.r += (clamp(s.vx * 9, -14, 14) - c.r) * .12; place(c);
      });
      const up = e => {
        if (!s) return; const k = e.timeStamp - s.t > 80 || reduce.matches ? 0 : 170; c.li.classList.remove('held');
        if (moved) { c.x = clamp(c.x + s.vx * k, -c.li.offsetWidth * .2, desk.clientWidth - c.li.offsetWidth * .8); c.y = clamp(c.y + s.vy * k, 0, desk.clientHeight - c.li.offsetHeight * .8); place(c); if (neat) { neat = false; label(); } }
        s = null;
      };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      c.li.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      c.li.addEventListener('focusin', () => c.li.style.zIndex = ++top);
      c.li.addEventListener('dragstart', e => e.preventDefault());
    }
    const label = () => { tidy.textContent = neat ? 'Scatter' : 'Tidy up'; tidy.removeAttribute('aria-pressed'); desk.classList.toggle('neat', neat); };
    tidy.addEventListener('click', () => { neat = !neat; label(); layout(); });
    let w = 0; new ResizeObserver(() => { if (desk.clientWidth !== w) { w = desk.clientWidth; layout(); } }).observe(desk);
    label(); document.fonts.ready.then(layout);
  })();

  /* ---------- About: depth on cursor movement ---------- */
  (function () {
    const a = $('#about'), cut = $('.about-cut'), h = $('#about-h'), s = $('.about-slab'); let g = 0, x = 0;
    a.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') g = still() ? 0 : e.clientX / innerWidth * 2 - 1; }); a.addEventListener('pointerleave', () => g = 0);
    onFrame(a, dt => { if (Math.abs(g - x) < .0005) return; x += (g - x) * follow(dt, 5); cut.style.setProperty('--x', x * 22 + 'px'); h.style.transform = `translateX(${x * -16}px)`; s.style.transform = `translateX(${x * -5}px)`; });
  })();

  /* ---------- brief builder and contact details ---------- */
  (function () {
    const f = $('.brief'), out = $('.brief-out'), c = V.contact || {}, mail = $('#mail'), done = $('#copied');
    const text = () => { const d = new FormData(f); return `Hi Rohit, I need ${d.get('need')}. It should be ${d.get('where')}. I need it ${d.get('when')}.`; };
    function write() { out.textContent = text(); done.textContent = ''; if (c.email) mail.href = `mailto:${c.email}?subject=${encodeURIComponent('Video project')}&body=${encodeURIComponent(text())}`; }
    f.addEventListener('change', write); f.addEventListener('submit', e => e.preventDefault()); mail.hidden = !c.email; write();
    $('#copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text()); done.textContent = 'Copied'; }
      catch (e) { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); done.textContent = 'Message selected. Press Copy on your keyboard or phone.'; }
    });
    const link = { email: v => 'mailto:' + v, phone: v => 'tel:' + v.replace(/[^+\d]/g, ''), instagram: v => 'https://www.instagram.com/' + encodeURIComponent(v.replace(/^@/, '')) + '/' };
    $$('[data-c]').forEach(d => { const k = d.dataset.c, v = c[k]; if (v) { const a = document.createElement('a'); a.href = link[k](v); a.textContent = k === 'instagram' ? '@' + v.replace(/^@/, '') : v; d.replaceChildren(a); } });
  })();
})();
