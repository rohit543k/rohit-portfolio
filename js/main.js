(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const V = window.ROHIT_VIDEOS || { work: [], contact: {} };

  const PLAY_ICON = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#dadada"/><path d="M39 28L74 50L39 72Z" fill="#111"/></svg>';

  function parseMedia(url) {
    if (Array.isArray(url)) return url.length ? { type: 'image', list: url } : null;
    if (!url || typeof url !== 'string') return null;
    let u;
    try { u = new URL(url, location.href); } catch (e) { return null; }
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

  function autoPoster(item) {
    if (item.poster) return item.poster;
    if (typeof item.url === 'string' && item.url.includes('res.cloudinary.com') && item.url.includes('/video/upload/')) {
      return item.url
        .replace('/video/upload/', '/video/upload/so_2,w_900,q_auto,f_jpg/')
        .replace(/\.(mp4|mov|webm|m4v)$/i, '.jpg');
    }
    return '';
  }

  /* ---------- Lightbox Player ---------- */
  const player = $('.player');
  const playerBody = $('.player-body');
  const previews = new Set();

  function syncPreview(v) {
    if (v._in && !reduce.matches && !player.open) v.play().catch(() => {});
    else v.pause();
  }

  const seen = new IntersectionObserver(entries => {
    entries.forEach(e => {
      e.target._in = e.isIntersecting;
      syncPreview(e.target);
    });
  }, { threshold: 0.35 });

  function openPlayer(item, media, shape) {
    $('#player-t').textContent = item.client ? `${item.title} · ${item.client}` : item.title;
    player.style.setProperty('--ar', { wide: 16 / 9, classic: 5 / 4, square: 1, tall: 9 / 16 }[shape] || 16 / 9);
    const poster = autoPoster(item);
    const el = media.type === 'file'
      ? Object.assign(document.createElement('video'), {
          src: media.src,
          poster,
          controls: true,
          autoplay: true,
          playsInline: true
        })
      : media.type === 'image'
        ? Object.assign(new Image(), { src: media.list[0], alt: item.title })
        : Object.assign(document.createElement('iframe'), {
            src: media.src,
            title: item.title,
            allow: 'autoplay; fullscreen; picture-in-picture',
            allowFullscreen: true
          });
    if (media.type === 'file') {
      el.addEventListener('loadedmetadata', () => {
        if (el.videoWidth && el.videoHeight) {
          player.style.setProperty('--ar', el.videoWidth / el.videoHeight);
        }
      });
    }
    playerBody.replaceChildren(el);
    player.showModal();
    previews.forEach(syncPreview);
  }

  player.addEventListener('close', () => {
    playerBody.replaceChildren();
    previews.forEach(syncPreview);
  });
  $('.player-bar button').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });

  /* ---------- Render Selected Work with Client Filter Tabs ---------- */
  const workGrid = $('#work-grid');
  const filterBar = $('#work-filters');
  const workMore = $('#work-more');
  const showAllBtn = $('#show-all-btn');
  const workItems = (V.work || []).filter(item => item && parseMedia(item.url));

  const clientOrder = ['Creet', 'Mala', 'Ground Zero', 'Atlas House', 'More Brands'];
  const counts = { All: workItems.length, Highlights: workItems.filter(v => v.featured).length };
  workItems.forEach(v => {
    const key = v.client || 'More Brands';
    counts[key] = (counts[key] || 0) + 1;
  });

  const tabs = ['Highlights', 'All', ...clientOrder.filter(c => counts[c])];
  let activeTab = counts.Highlights ? 'Highlights' : 'All';

  function buildCard(item) {
    const media = parseMedia(item.url);
    const shape = item.shape || 'wide';
    const poster = autoPoster(item);
    const li = document.createElement('li');
    li.className = 'work-card';

    const slot = document.createElement('div');
    slot.className = 'slot';

    if (item.preview && media.type === 'file') {
      const video = Object.assign(document.createElement('video'), {
        muted: true,
        loop: true,
        playsInline: true,
        preload: poster ? 'metadata' : 'auto',
        src: item.preview
      });
      if (poster) video.poster = poster;
      video.setAttribute('aria-hidden', 'true');
      video.tabIndex = -1;
      slot.append(video);
      previews.add(video);
      seen.observe(video);

      const muteBtn = Object.assign(document.createElement('button'), {
        type: 'button',
        className: 'slot-mute',
        textContent: 'Sound on'
      });
      muteBtn.addEventListener('click', () => {
        const turnOn = video.muted;
        $$('.slot video').forEach(o => { o.muted = true; });
        $$('.slot-mute').forEach(o => { o.textContent = 'Sound on'; });
        video.muted = !turnOn;
        muteBtn.textContent = turnOn ? 'Sound off' : 'Sound on';
        if (turnOn) video.play().catch(() => {});
      });
      slot.append(muteBtn);
    } else if (poster || media.type === 'image') {
      const img = Object.assign(new Image(), {
        src: poster || media.list[0],
        alt: item.title,
        loading: 'lazy'
      });
      slot.append(img);

      // Lightweight hover preview for remote videos (only loads when hovered)
      if (media.type === 'file' && !reduce.matches && matchMedia('(hover: hover)').matches) {
        let hoverVid = null;
        slot.addEventListener('pointerenter', () => {
          if (player.open) return;
          if (!hoverVid) {
            hoverVid = Object.assign(document.createElement('video'), {
              muted: true,
              loop: true,
              playsInline: true,
              src: media.src
            });
            hoverVid.setAttribute('aria-hidden', 'true');
            hoverVid.tabIndex = -1;
            slot.insertBefore(hoverVid, slot.firstChild.nextSibling);
          }
          hoverVid.play().catch(() => {});
        });
        slot.addEventListener('pointerleave', () => {
          if (hoverVid) hoverVid.pause();
        });
      }
    }

    if (item.client && (activeTab === 'Highlights' || activeTab === 'All')) {
      const badge = document.createElement('span');
      badge.className = 'slot-client';
      badge.textContent = item.client;
      slot.append(badge);
    }

    const trigger = media.type === 'link' ? document.createElement('a') : document.createElement('button');
    trigger.className = 'slot-play';
    trigger.innerHTML = media.type === 'image' ? '' : PLAY_ICON;
    if (media.type === 'link') {
      trigger.href = media.src;
      trigger.target = '_blank';
      trigger.rel = 'noopener noreferrer';
      trigger.setAttribute('aria-label', `Watch ${item.title} (opens in a new tab)`);
    } else {
      trigger.type = 'button';
      trigger.setAttribute('aria-label', `Play ${item.title}`);
      trigger.addEventListener('click', () => openPlayer(item, media, shape));
    }
    slot.append(trigger);

    const meta = document.createElement('div');
    meta.className = 'work-meta';
    const title = document.createElement('h3');
    title.textContent = item.title;
    const role = document.createElement('span');
    role.className = 'work-role';
    role.textContent = item.role || 'Shoot · Edit · Color Grade';
    meta.append(title, role);

    li.append(slot, meta);
    return li;
  }

  function renderWork(tab) {
    activeTab = tab;
    previews.forEach(v => seen.unobserve(v));
    previews.clear();

    const filtered = tab === 'All'
      ? workItems
      : tab === 'Highlights'
        ? workItems.filter(v => v.featured)
        : workItems.filter(v => (v.client || 'More Brands') === tab);

    workGrid.classList.toggle('is-dense', filtered.length > 6);
    workGrid.replaceChildren(...filtered.map(buildCard));

    $$('.filter-btn', filterBar).forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.tab === tab ? 'true' : 'false');
    });

    if (tab === 'Highlights' && workItems.length > filtered.length) {
      workMore.hidden = false;
      showAllBtn.textContent = `View all ${workItems.length} films`;
    } else {
      workMore.hidden = true;
    }
  }

  tabs.forEach(tab => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-btn';
    btn.dataset.tab = tab;
    btn.innerHTML = `${tab} <span>${counts[tab]}</span>`;
    btn.addEventListener('click', () => renderWork(tab));
    filterBar.append(btn);
  });

  showAllBtn.addEventListener('click', () => {
    renderWork('All');
    $('#work').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
  });

  renderWork(activeTab);

  /* ---------- Interactive Color Grade Demo ---------- */
  (function () {
    const m = $('#look-m');
    const wheel = $('.cwheel');
    const dot = $('i', wheel);
    const ex = $('#g-exp');
    const co = $('#g-con');
    const sa = $('#g-sat');
    const cmp = $('.compare');
    const split = $('#split');
    const lookBtns = $$('[data-look]');

    let tx = 0, ty = 0;
    const LOOKS = {
      warm: [0.36, 0.24, 104, 118, 118],
      cold: [-0.42, -0.2, 98, 122, 88],
      mono: [0, 0, 104, 136, 0],
      reset: [0, 0, 100, 100, 100]
    };
    const NAMES = ['red', 'orange', 'yellow', 'green', 'green', 'teal', 'cyan', 'blue', 'blue', 'purple', 'pink', 'red'];

    function apply() {
      const r = Math.min(1, Math.hypot(tx, ty));
      const hue = (Math.atan2(ty, tx) * 180 / Math.PI + 360) % 360;
      const ch = o => {
        const k = (o + hue / 30) % 12;
        return 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      };
      const g = [ch(0), ch(8), ch(4)].map(c => 1 + r * 0.75 * (c - 0.5));
      const e = ex.value / 100;
      const c = co.value / 100;
      const s = sa.value / 100;
      const L = [0.2126, 0.7152, 0.0722];
      const matrix = [0, 1, 2].map(row =>
        L.map((l, col) => ((l * (1 - s) + (row === col ? s : 0)) * g[row] * e * c).toFixed(4)).join(' ') +
        ` 0 ${(0.5 * (1 - c)).toFixed(4)}`
      ).join(' ') + ' 0 0 0 1 0';

      m.setAttribute('values', matrix);
      dot.style.left = 50 + tx * 50 + '%';
      dot.style.top = 50 + ty * 50 + '%';
      wheel.setAttribute('aria-valuenow', Math.round(r * 100));
      wheel.setAttribute('aria-valuetext', r < 0.03 ? 'No tint' : `${Math.round(r * 100)} percent toward ${NAMES[Math.floor(hue / 30)]}`);
    }

    const put = (x, y) => {
      const r = Math.hypot(x, y);
      const k = r > 1 ? 1 / r : 1;
      tx = x * k;
      ty = y * k;
      apply();
    };
    const at = e => {
      const b = wheel.getBoundingClientRect();
      put((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1);
      lookBtns.forEach(b => b.classList.remove('on'));
    };

    wheel.addEventListener('pointerdown', e => { wheel.setPointerCapture(e.pointerId); at(e); });
    wheel.addEventListener('pointermove', e => { if (wheel.hasPointerCapture(e.pointerId)) at(e); });
    wheel.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      put(tx + d[0] * 0.08, ty + d[1] * 0.08);
      lookBtns.forEach(b => b.classList.remove('on'));
    });

    [ex, co, sa].forEach(i => i.addEventListener('input', () => {
      lookBtns.forEach(b => b.classList.remove('on'));
      apply();
    }));

    function setLook(name) {
      const l = LOOKS[name];
      ex.value = l[2];
      co.value = l[3];
      sa.value = l[4];
      lookBtns.forEach(b => b.classList.toggle('on', b.dataset.look === name && name !== 'reset'));
      put(l[0], l[1]);
    }
    lookBtns.forEach(b => b.addEventListener('click', () => setLook(b.dataset.look)));

    const updateSplit = () => cmp.style.setProperty('--cut', split.value + '%');
    split.addEventListener('input', updateSplit);
    updateSplit();
    setLook('warm');
  })();

  /* ---------- Contact & Quick Message ---------- */
  (function () {
    const f = $('.brief');
    const out = $('.brief-out');
    const mail = $('#mail');
    const copied = $('#copied');
    const links = $('#contact-links');
    const c = V.contact || {};

    const items = [
      { key: 'email', label: v => v, href: v => 'mailto:' + v },
      { key: 'phone', label: v => v, href: v => 'tel:' + v.replace(/[^+\d]/g, '') },
      { key: 'instagram', label: v => '@' + v.replace(/^@/, ''), href: v => 'https://www.instagram.com/' + encodeURIComponent(v.replace(/^@/, '')) + '/' }
    ];
    items.forEach(({ key, label, href }) => {
      if (!c[key]) return;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = href(c[key]);
      a.textContent = label(c[key]);
      if (key === 'instagram') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      li.append(a);
      links.append(li);
    });

    const getText = () => {
      const d = new FormData(f);
      return `Hi Rohit, I need ${d.get('need')}. Let's talk details.`;
    };
    const renderMsg = () => {
      const msg = getText();
      out.textContent = msg;
      copied.textContent = '';
      if (c.email) {
        mail.href = `mailto:${c.email}?subject=${encodeURIComponent('Video project')}&body=${encodeURIComponent(msg)}`;
      }
    };
    f.addEventListener('change', renderMsg);
    f.addEventListener('submit', e => e.preventDefault());
    mail.hidden = !c.email;
    renderMsg();

    $('#copy').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(getText());
        copied.textContent = 'Copied!';
      } catch (e) {
        const range = document.createRange();
        range.selectNodeContents(out);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copied.textContent = 'Selected — press Copy.';
      }
    });
  })();
})();
