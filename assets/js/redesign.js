(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover)').matches;

  /* torch buttons recolour the whole site */
  const closing = document.querySelector('.closing');
  document.querySelectorAll('.torch-btns button').forEach(b => b.addEventListener('click', () => {
    const c = b.style.getPropertyValue('--c');
    root.style.setProperty('--accent', c);
    closing.style.setProperty('--torch', c);
  }));

  /* hero: cutout photo and one main button */
  const hero = document.querySelector('.hero');
  const me = new Image();
  me.src = 'assets/img/ali-cut.png';
  me.alt = 'Ali Fathy';
  me.className = 'hero-me';
  const cta = document.createElement('a');
  cta.className = 'hero-cta';
  cta.href = '#work';
  cta.textContent = 'See my work';
  hero.append(me, cta);

  /* each project gets its own colour */
  const colors = ['#d9a58b', '#d4f53c', '#f0702a', '#ffc247', '#c58b5a', '#35c6a8', '#7d8cff'];
  const boxes = Array.from(document.querySelectorAll('.pfloat'));
  boxes.forEach((b, i) => {
    b.style.setProperty('--pc', colors[i % colors.length]);
    b.style.zIndex = i + 1;
  });

  /* covered cards shrink and tilt away */
  const stack = () => {
    if (still || innerWidth <= 760) { boxes.forEach(b => { b.style.transform = ''; }); return; }
    boxes.forEach((b, i) => {
      const next = boxes[i + 1];
      if (!next) return;
      const p = Math.max(0, Math.min(1, 1 - (next.getBoundingClientRect().top - 84) / b.offsetHeight));
      b.style.transform = `perspective(1200px) translateY(${-p * 24}px) rotateX(${p * 14}deg) scale(${1 - p * 0.1})`;
    });
  };
  addEventListener('scroll', stack, { passive: true });
  addEventListener('resize', stack);
  stack();

  if (!hover) return;
  const spot = document.createElement('div');
  spot.className = 'spot';
  const tip = document.createElement('div');
  tip.className = 'open-tip';
  tip.textContent = 'Open';
  document.body.append(spot, tip);
  addEventListener('pointermove', e => {
    spot.style.setProperty('--x', e.clientX + 'px');
    spot.style.setProperty('--y', e.clientY + 'px');
    tip.style.translate = `${e.clientX + 16}px ${e.clientY + 16}px`;
    tip.classList.toggle('on', !!e.target.closest('.pcard'));
    if (still || scrollY > innerHeight) return;
    const dx = e.clientX / innerWidth - 0.5;
    me.style.translate = `${dx * -28}px 0`;
    const name = document.querySelector('.hero-name .ln');
    if (name) name.style.translate = `${dx * 16}px 0`;
  });
})();
