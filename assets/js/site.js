/* Ali Fathy — portfolio interactions */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- loader ---------- */
  const loader = $('#loader');
  const pct = $('#ldPct');
  const bar = $('#ldBar');
  const start = performance.now();
  const DUR = reduce ? 200 : 450;
  (function tick(now) {
    const p = Math.min(1, (now - start) / DUR);
    const eased = 1 - Math.pow(1 - p, 3);
    if (pct) pct.textContent = String(Math.round(eased * 100)).padStart(2, '0');
    if (bar) bar.style.width = (eased * 100) + '%';
    if (p < 1) requestAnimationFrame(tick);
    else {
      document.body.classList.add('loaded');
      setTimeout(() => { if (loader) loader.style.display = 'none'; }, 1400);
    }
  })(start);

  /* ---------- fit-to-width display type ---------- */
  const fitEls = $$('[data-fit]');
  const fitAll = () => {
    fitEls.forEach(el => {
      const ratio = parseFloat(el.dataset.fit) || 1;
      const box = el.parentElement;
      if (!box) return;
      const cs = getComputedStyle(box);
      const w = box.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      if (!w) return;
      const target = w * ratio;
      let size = parseFloat(el.style.fontSize) || 100;
      for (let i = 0; i < 4; i++) {
        el.style.fontSize = size + 'px';
        const actual = el.getBoundingClientRect().width;
        if (!actual) return;
        if (Math.abs(actual - target) < 1) break;
        size = size * (target / actual);
      }
      const cap = parseFloat(el.dataset.fitMax || '0');
      if (cap && size > window.innerHeight * cap) size = window.innerHeight * cap;
      el.style.fontSize = size.toFixed(2) + 'px';
    });
  };
  /* hero name: one line on desktop, stacked on mobile */
  const heroName = $('.hero-name');
  const heroLn = heroName && heroName.querySelector('.ln');
  const fitHero = () => {
    if (!heroLn) return;
    const box = heroName.clientWidth;
    if (!box) return;
    const stacked = window.matchMedia('(max-width:760px)').matches;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-size:100px;display:inline-block;font-family:var(--disp);text-transform:uppercase;letter-spacing:-.028em;line-height:1';
    if (stacked) {
      heroLn.querySelectorAll('.w1,.w2').forEach(el => { el.style.fontSize = ''; });
      probe.textContent = 'Fathy';
      document.body.appendChild(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      if (!w) return;
      heroLn.style.fontSize = (box / w * 100).toFixed(2) + 'px';
    } else {
      probe.innerHTML = '<span style="display:inline-block">Ali</span> <span style="display:inline-block">Fathy</span>';
      document.body.appendChild(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      if (!w) return;
      let size = box / w * 100;
      const cap = window.innerHeight * 0.46;
      if (size > cap) size = cap;
      heroLn.style.fontSize = size.toFixed(2) + 'px';
    }
  };
  fitHero();
  window.addEventListener('resize', fitHero);

  fitAll();
  window.addEventListener('resize', fitAll);
  window.addEventListener('load', () => { fitHero(); fitAll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitHero(); fitAll(); });

  /* ---------- topbar ---------- */
  const topbar = $('#topbar');
  const onScrollTop = () => {
    if (!topbar) return;
    topbar.classList.toggle('stuck', window.scrollY > 40);
  };
  onScrollTop();

  /* ---------- drawer ---------- */
  const drawer = $('#drawer');
  const openBtn = $('#menuOpen');
  const openDrawer = () => {
    if (!drawer) return;
    drawer.classList.add('on');
    document.body.classList.add('locked');
    const first = drawer.querySelector('.drawer-nav a');
    if (first) first.focus({ preventScroll: true });
  };
  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove('on');
    document.body.classList.remove('locked');
  };
  if (openBtn) openBtn.addEventListener('click', openDrawer);
  $$('[data-close]').forEach(el => el.addEventListener('click', closeDrawer));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- reveals ---------- */
  const revealEls = $$('.rv, .rv-l');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- statement word progress ---------- */
  const stLine = $('#stLine');
  const stWords = stLine ? $$('.w, .st-chip', stLine) : [];
  const stTick = () => {
    if (!stLine || !stWords.length) return;
    const r = stLine.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (r.height + vh * 0.30)));
    const n = Math.round(p * stWords.length * 1.12);
    stWords.forEach((w, i) => {
      const on = i < n;
      w.classList.toggle('on', on);
      if (w.classList.contains('w') && w.classList.contains('hot')) w.style.opacity = on ? 1 : 0.14;
    });
  };

  /* ---------- services ---------- */
  const svcList = $('#svcList');
  const svcImgs = $$('#svcPreview img');
  const setSvc = (i) => {
    svcImgs.forEach(img => img.classList.toggle('on', Number(img.dataset.svc) === i));
    if (svcList) $$('.svc-row', svcList).forEach((r, j) => r.classList.toggle('act', j === i));
  };
  if (svcList) {
    $$('.svc-row', svcList).forEach((row, i) => {
      row.addEventListener('mouseenter', () => setSvc(i));
      row.addEventListener('focus', () => setSvc(i));
      row.addEventListener('click', () => setSvc(i));
    });
  }

  /* ---------- values: first row open by default ---------- */
  const valRows = $$('#valList .val-row');
  if (valRows.length) valRows[0].classList.add('act');

  /* ---------- values: tap to open on touch ---------- */
  $$('#valList .val-row').forEach(row => {
    row.addEventListener('click', () => {
      const was = row.classList.contains('act');
      $$('#valList .val-row').forEach(r => r.classList.remove('act'));
      if (!was) row.classList.add('act');
    });
  });

  /* ---------- card tilt ---------- */
  const tiltEls = $$('.pcard, .card');
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    tiltEls.forEach(card => {
      let raf = null, tx = 0, ty = 0;
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          card.style.transform = `perspective(900px) rotateY(${tx * 4.2}deg) rotateX(${-ty * 4.2}deg) translateY(0px)`;
          raf = null;
        });
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- drag rail ---------- */
  const outer = $('#railOuter');
  const rail = $('#rail');
  const railBar = $('#railBar');
  if (outer && rail) {
    let x = 0, target = 0, min = 0, v = 0, dragging = false, startX = 0, startTarget = 0, moved = 0, raf = null;

    const measure = () => {
      min = Math.min(0, outer.clientWidth - rail.scrollWidth);
      x = Math.max(min, Math.min(0, x));
      target = x;
      paint();
    };
    const paint = () => {
      rail.style.transform = `translate3d(${x}px,0,0)`;
      const span = Math.abs(min) || 1;
      const prog = Math.min(1, Math.abs(x) / span);
      if (railBar) {
        railBar.style.width = (22 + prog * 78) + '%';
        railBar.style.marginLeft = (prog * 0) + '%';
      }
    };
    const loop = () => {
      if (!dragging) {
        v *= 0.94;
        if (Math.abs(v) < 0.08) { v = 0; raf = null; return; }
        target = Math.max(min, Math.min(0, target + v));
      }
      x += (target - x) * 0.22;
      if (Math.abs(target - x) < 0.2) x = target;
      paint();
      if (dragging || v) raf = requestAnimationFrame(loop);
      else raf = null;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    outer.addEventListener('scroll', () => {
      const span = (outer.scrollWidth - outer.clientWidth) || 1;
      const prog = Math.min(1, outer.scrollLeft / span);
      if (railBar) railBar.style.width = (22 + prog * 78) + '%';
    }, { passive: true });

    outer.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      dragging = true; moved = 0;
      startX = e.clientX; startTarget = target;
      outer.classList.add('drag');
      outer.setPointerCapture && outer.setPointerCapture(e.pointerId);
      kick();
    });
    outer.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      const prev = target;
      target = Math.max(min - 60, Math.min(60, startTarget + dx));
      v = (target - prev) * 0.55;
      kick();
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      outer.classList.remove('drag');
      target = Math.max(min, Math.min(0, target));
      kick();
    };
    outer.addEventListener('pointerup', end);
    outer.addEventListener('pointercancel', end);
    outer.addEventListener('pointerleave', () => { if (dragging) end(); });
    outer.addEventListener('click', (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);

    /* native wheel / trackpad horizontal */
    outer.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target = Math.max(min, Math.min(0, target - e.deltaX * 1.15));
      kick();
    }, { passive: false });

    window.addEventListener('resize', measure);
    measure();
    setTimeout(measure, 600);
    window.addEventListener('load', measure);
  }

  /* ---------- contact form -> mailto ---------- */
  const form = $('#form');
  const note = $('#formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = ($('#fname') || {}).value || '';
      const email = ($('#femail') || {}).value || '';
      const msg = ($('#fmsg') || {}).value || '';
      if (!name.trim() || !email.trim() || !msg.trim()) {
        if (note) { note.textContent = 'Fill all three and it will open your mail app'; note.style.color = '#ec0613'; }
        return;
      }
      const subject = `Project enquiry — ${name}`;
      const body = `${msg}\n\n— ${name}\n${email}`;
      window.location.href = `mailto:alifathy20071010@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (note) { note.textContent = 'Opening your mail app…'; note.style.color = '#8b8b90'; }
    });
  }

  /* ---------- scroll rAF ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollTop();
      stTick();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- motion upgrade ---------- */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = (s) => Array.from(document.querySelectorAll(s));

  /* light follows the pointer on cards */
  all('.card, .pcard').forEach(c => {
    const move = e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    };
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerdown', move);
  });

  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  const name = document.querySelector('.hero-name');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (name && !still && scrollY < innerHeight) name.style.translate = `0 ${scrollY * 0.18}px`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* staggered entrance; content stays visible if anything is unsupported */
  if (still || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const targets = all('.sec-head, .svc-row, .card, .cta-strip, .val-row');
  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.style.visibility = '';
      e.target.animate(
        [{ opacity: 0, translate: '0 50px', scale: '.94' }, { opacity: 1, translate: '0 0', scale: '1' }],
        { duration: 800, delay: i * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
      );
    });
  }, { threshold: 0.1 });
  targets.forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.style.visibility = 'hidden'; io.observe(el); }
  });
})();

/* ---------- floating project cards ---------- */
(() => {
  const cards = Array.from(document.querySelectorAll('.rail > .pcard'));
  cards.forEach((card, i) => {
    const box = document.createElement('div');
    box.className = 'pfloat';
    box.style.setProperty('--d', (-i * 1.3) + 's');
    card.before(box);
    box.appendChild(card);
  });
  window.dispatchEvent(new Event('resize'));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  /* one full spin the first time each card comes into view */
  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.animate(
        [{ transform: 'perspective(1200px) rotateY(-180deg) scale(.6)' }, { transform: 'perspective(1200px) rotateY(0deg) scale(1)' }],
        { duration: 1400, delay: i * 180, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
      );
    });
  }, { threshold: 0.35 });
  cards.forEach(c => io.observe(c.parentElement));
})();

/* ---------- badge back face ---------- */
(() => {
  const badge = document.querySelector('.badge');
  if (!badge) return;
  const back = document.createElement('div');
  back.className = 'bd-back';
  back.textContent = 'AF';
  badge.appendChild(back);
})();

/* ---------- torch: pick the title colour ---------- */
(() => {
  const sec = document.querySelector('.closing');
  const sub = sec && sec.querySelector('.cl-sub');
  if (!sub) return;
  const torch = document.createElement('div');
  torch.className = 'torch';
  torch.innerHTML = `
    <svg viewBox="0 0 360 180" aria-hidden="true">
      <defs><linearGradient id="bm" x1="1" x2="0"><stop offset="0" stop-color="currentColor" stop-opacity=".75"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <g class="beam"><path d="M180 66 L-80 0 L-80 180 L180 114 Z" fill="url(#bm)"/></g>
      <path d="M178 58 L222 72 L222 108 L178 122 Z" fill="#3a3a40"/>
      <rect x="220" y="70" width="125" height="40" rx="12" fill="#26262b" stroke="#55555c" stroke-width="2"/>
      <rect x="262" y="62" width="30" height="10" rx="4" fill="#ec0613"/>
      <ellipse class="lens" cx="179" cy="90" rx="7" ry="31"/>
    </svg>
    <div class="torch-btns" role="group" aria-label="Title colour"></div>`;
  const btns = torch.querySelector('.torch-btns');
  [['Red', '#ff2430'], ['Blue', '#2f7bff'], ['White', '#f3f1ec']].forEach(([label, color]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--c', color);
    b.setAttribute('aria-label', label);
    b.setAttribute('aria-pressed', String(label === 'White'));
    b.addEventListener('click', () => {
      sec.style.setProperty('--torch', color);
      Array.from(btns.children).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
    btns.appendChild(b);
  });
  sub.before(torch);
})();

/* ---------- back face for project images ---------- */
document.querySelectorAll('.pcard .pc-img img').forEach(img => {
  const back = img.cloneNode();
  back.className = 'pc-back';
  back.alt = '';
  img.after(back);
});
