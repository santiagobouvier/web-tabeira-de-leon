/* =========================================================
   Tabeira de León & Asoc. — Interacciones y scroll
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const isHome = !!$('#hero');

  // Estado compartido con el logo 3D (logo3d.js)
  const L = { assemble: 0, explode: 0, rotX: 0.2, rotY: -0.5, rotZ: 0.04, x: 0.2, y: -0.05, size: 0.5, land: 0, opacity: 1 };
  window.TDL = { logo: L };

  if (!window.gsap) { document.body.classList.remove('is-loading'); const p = $('#preloader'); if (p) p.remove(); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // en celular, no recalcular todo cuando aparece/desaparece la barra del navegador
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    // scroll suave y controlado también al tocar (celular): sin saltos ni inercia exagerada
    lenis = new Lenis({
      lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.85,
      syncTouch: true, syncTouchLerp: 0.085, touchInertiaMultiplier: 18, touchMultiplier: 1,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else { const el = typeof target === 'string' ? $(target) : target; if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  };

  /* ---------- Menú ---------- */
  const burger = $('#burger');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  if (burger) burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 || !$(id)) return;
      e.preventDefault();
      setMenu(false);
      scrollTo(id);
    });
  });

  /* ---------- Cabecera ---------- */
  const header = $('#header');
  let lastY = 0;
  const onScrollHeader = (y) => {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 40);
    const down = y > lastY && y > 300;
    if (!document.body.classList.contains('menu-open')) header.classList.toggle('is-hidden', down);
    lastY = y;
  };
  const toTop = $('#toTop');
  if (toTop) {
    const tt = (y) => toTop.classList.toggle('is-on', y > window.innerHeight * 0.8);
    if (lenis) lenis.on('scroll', ({ scroll }) => tt(scroll));
    else window.addEventListener('scroll', () => tt(window.scrollY), { passive: true });
    toTop.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.8 });
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  if (lenis) lenis.on('scroll', ({ scroll }) => onScrollHeader(scroll));
  else window.addEventListener('scroll', () => onScrollHeader(window.scrollY), { passive: true });

  /* ---------- Cursor ---------- */
  const cursor = $('#cursor');
  if (cursor && finePointer && !reduce) {
    const dot = $('.cursor__dot', cursor), ring = $('.cursor__ring', cursor), label = $('.cursor__ring span', cursor);
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { cursor.classList.add('is-on'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => {
      const v = e.target.closest('.masonry figure, [data-fly], .svc, .member');
      const l = e.target.closest('a, button, input, textarea, label');
      cursor.classList.toggle('is-view', !!v);
      cursor.classList.toggle('is-link', !v && !!l);
      label.textContent = v ? 'Ver' : '';
    });
  } else if (cursor) cursor.remove();

  /* ---------- Magnético ---------- */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.4);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .35)' }); });
    });

    /* Tilt 3D en tarjetas de equipo */
    $$('.member[data-tilt]').forEach((el) => {
      const rX = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' }), rY = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        rY(((e.clientX - r.left) / r.width - 0.5) * 12);
        rX(-((e.clientY - r.top) / r.height - 0.5) * 12);
      });
      el.addEventListener('pointerleave', () => { rX(0); rY(0); });
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  if (lb) {
    const img = $('img', lb);
    let list = [], idx = 0;
    const show = (i) => { idx = (i + list.length) % list.length; img.src = list[idx].querySelector('img').src; img.alt = list[idx].querySelector('img').alt; };
    const open = (fig) => {
      list = $$('.masonry figure, [data-fly]').filter((f) => !f.classList.contains('is-hidden'));
      show(list.indexOf(fig));
      lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
    };
    const close = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
    $$('.masonry figure, [data-fly]').forEach((f) => {
      f.addEventListener('click', () => open(f));
      f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(f); } });
    });
    $('.lightbox__close', lb).addEventListener('click', close);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }

  /* ---------- Filtros galería ---------- */
  const filters = $('#filters');
  if (filters) {
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', filters).forEach((x) => x.classList.toggle('is-active', x === b));
      const f = b.dataset.filter;
      const figs = $$('.masonry figure');
      figs.forEach((fig) => fig.classList.toggle('is-hidden', !(f === '*' || fig.dataset.cat === f)));
      gsap.fromTo(figs.filter((x) => !x.classList.contains('is-hidden')), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' });
      ScrollTrigger.refresh();
    });
  }

  /* =========================================================
     Animaciones (después de cargar fuentes)
     ========================================================= */
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })));
  const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

  // Contador del preloader
  const pre = $('#preloader');
  const count = { v: 0 };
  let countTween = null;
  if (pre) {
    const out = $('#loadCount'), bar = $('.preloader__bar i', pre);
    gsap.from($$('.preloader__logo path', pre), { opacity: 0, x: (i) => [40, 0, -40][i], y: (i) => [-40, 0, 40][i], duration: 1.2, stagger: 0.12, ease: 'expo.out' });
    countTween = gsap.to(count, { v: 86, duration: 2.2, ease: 'power2.out', onUpdate: () => { out.textContent = Math.round(count.v); gsap.set(bar, { scaleX: count.v / 100 }); } });
  }

  Promise.all([fontsReady, Promise.race([loaded, timeout(4000)])]).then(() => {
    if (isHome) buildHome();
    buildSplits();
    buildCommon();
    ScrollTrigger.refresh();
    finishPreloader();
    // recalcular posiciones si cambia la altura de la página (imágenes diferidas, etc.)
    let rt; const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250); });
    ro.observe(document.querySelector('main') || document.body);
  });

  function finishPreloader() {
    const go = () => {
      document.body.classList.remove('is-loading');
      if (lenis) lenis.start();
      if (isHome) heroIntro(); else pageIntro();
    };
    if (!pre) return go();
    if (countTween) countTween.kill();
    const out = $('#loadCount'), bar = $('.preloader__bar i', pre);
    gsap.timeline()
      .to(count, { v: 100, duration: 0.5, ease: 'power2.inOut', onUpdate: () => { out.textContent = Math.round(count.v); gsap.set(bar, { scaleX: count.v / 100 }); } })
      .to($('.preloader__inner', pre), { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' }, '+=0.1')
      .add(go, '-=0.1')
      .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', onComplete: () => pre.remove() }, '<');
  }

  /* ---------- SplitText ---------- */
  function buildSplits() {
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, { yPercent: 115, duration: 1.3, stagger: 0.1, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
        } });
    });
    $$('[data-words]').forEach((el) => {
      SplitText.create(el, { type: 'words', wordsClass: 'w', autoSplit: true,
        onSplit(self) {
          return gsap.to(self.words, { opacity: 1, stagger: 0.1, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
        } });
    });
  }

  /* ---------- Home ---------- */
  function heroPose() {
    const w = window.innerWidth, h = window.innerHeight;
    if (w < 900 && h > w) {
      // celular vertical: el logo ocupa solo el espacio libre entre la cabecera y el texto
      const top = (header ? header.offsetHeight : 72) + 10;
      const kick = $('.hero__kicker');
      const bottom = kick ? kick.getBoundingClientRect().top + window.scrollY - 18 : h * 0.42;
      const avail = Math.max(90, bottom - top);
      const sizePx = Math.min(avail * 0.8, w * 0.58);
      return { x: 0, y: ((top + bottom) / 2 - h / 2) / h, size: sizePx / Math.min(w, h) };
    }
    if (w < 900) return { x: 0.3, y: -0.1, size: 0.34 };
    return { x: 0.25, y: -0.17, size: 0.42 };
  }

  function buildHome() {
    Object.assign(L, heroPose());
    window.addEventListener('resize', () => { if (window.scrollY < 10) Object.assign(L, heroPose()); });

    // Hero: preparar intro
    $$('[data-hero-line]').forEach((l) => { l.innerHTML = '<span class="line__in" style="display:inline-block">' + l.innerHTML + '</span>'; });
    gsap.set('.line__in', { yPercent: 115 });
    gsap.set('[data-hero-fade]', { opacity: 0, y: 24 });

    // Hero: scroll con pin — el logo se despieza en capas
    if (!reduce) {
      const mm = gsap.matchMedia();
      mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, (ctx) => {
        const { desk } = ctx.conditions;
        const tl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=130%', scrub: 0.4, pin: true, anticipatePin: 1 } });
        if (desk) tl.to(L, { explode: 1, rotY: 0.75, rotX: 0.42, rotZ: -0.06, x: 0.04, y: 0, size: 0.48, ease: 'none', duration: 1 }, 0);
        else {
          // en celular el logo baja recién cuando el texto ya desapareció
          tl.to(L, { explode: 1, rotY: 0.6, rotX: 0.42, rotZ: -0.06, ease: 'none', duration: 1 }, 0)
            .to(L, { x: 0, y: -0.02, size: 0.62, ease: 'none', duration: 0.68 }, 0.32);
        }
        tl
          .to('[data-hero-content]', { yPercent: desk ? -18 : -10, opacity: 0, ease: 'none', duration: desk ? 1 : 0.3 }, 0)
          .to('[data-hero-bg]', { scale: 1.45, opacity: 0.05, ease: 'none', duration: 1 }, 0)
          .to('.hero__grid', { opacity: 0, ease: 'none', duration: 1 }, 0);
      });
    }

    // Aterrizaje del logo en "Nosotros"
    gsap.to(L, { land: 1, ease: 'none', scrollTrigger: { trigger: '#logoSlot', start: 'top bottom', end: 'center 58%', scrub: true } });

    // Servicios en horizontal (escritorio)
    const track = $('#svcTrack');
    if (track && !reduce) {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        const pin = $('.services__pin');
        const dist = () => track.scrollWidth - window.innerWidth;
        const h = gsap.to(track, { x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '#services', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
        $$('.svc', track).forEach((card) => {
          gsap.fromTo(card, { yPercent: 9, scale: 0.92 }, { yPercent: 0, scale: 1, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 105%', end: 'left 45%', scrub: true } });
          const img = $('[data-svc-img]', card);
          gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: h, start: 'left right', end: 'right left', scrub: true } });
        });
      });
    }

    // CTA: la foto se expande a pantalla completa
    if ($('#ctaMedia') && !reduce) {
      gsap.timeline({ scrollTrigger: { trigger: '#call-to-action', start: 'top top', end: '+=110%', pin: true, scrub: 1, anticipatePin: 1 } })
        .to('#ctaMedia', { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
        .to('#ctaMedia img', { scale: 1, ease: 'none' }, 0)
        .from('.cta__btn', { scale: 0.4, opacity: 0, ease: 'none', duration: 0.5 }, 0.5);
    }

    // Galería: vuelo 3D entre las fotos de Aiguá
    buildFly();

    // Marquesina de clientes
    buildMarquee();

    // Contadores
    $$('[data-count]').forEach((el) => {
      const end = +el.dataset.count; const o = { v: 0 };
      el.textContent = '0';
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true,
        onEnter: () => gsap.to(o, { v: end, duration: 2.2, ease: 'expo.out', onUpdate: () => { el.textContent = Math.round(o.v); } }) });
    });

    // Equipo: entrada en 3D
    ScrollTrigger.batch('[data-team]', {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 90, rotationX: -28, transformOrigin: '50% 100%' },
        { opacity: 1, y: 0, rotationX: 0, duration: 1.4, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' }),
    });
    gsap.set('[data-team]', { opacity: 0 });
  }

  function buildFly() {
    const fly = $('#fly'), stage = $('#flyStage');
    if (!fly || !stage) return;
    const items = $$('[data-fly]', stage);
    const GAP = 640;
    let data = [];
    const layout = () => {
      const w = window.innerWidth, h = window.innerHeight, mob = w < 900;
      data = items.map((el, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const portrait = [5, 6, 9].includes(i);
        const bw = (mob ? 0.62 : 0.32) * w * (portrait ? 0.74 : 1);
        const bh = portrait ? bw * 1.33 : bw * 0.72;
        const x = side * (mob ? 0.22 : 0.2 + ((i * 37) % 12) / 100) * w;
        const y = (((i * 53) % 7) - 3) / 3 * (mob ? 0.18 : 0.22) * h;
        const z = -i * GAP - 300;
        gsap.set(el, { width: bw, height: bh, xPercent: -50, yPercent: -50, x, y, z });
        return { el, z };
      });
    };
    layout();
    window.addEventListener('resize', layout);
    const total = (items.length - 1) * GAP + 1100;
    const state = { z: 0 };
    const paint = () => {
      gsap.set(stage, { z: state.z });
      data.forEach(({ el, z }) => {
        const d = z + state.z; // profundidad relativa a la cámara
        const far = gsap.utils.clamp(0, 1, (d + 4200) / 1600);
        const near = gsap.utils.clamp(0, 1, (720 - d) / 420);
        el.style.opacity = (far * near).toFixed(3);
        el.style.visibility = far * near < 0.01 ? 'hidden' : 'visible';
      });
    };
    paint();
    if (reduce) return;
    // igual que el original, pero "Aiguá" se va junto con la última foto (sin espera al final)
    gsap.timeline({ scrollTrigger: { trigger: fly, start: 'top top', end: '+=190%', pin: true, scrub: 0.6, anticipatePin: 1 } })
      .to(state, { z: total, ease: 'none', duration: 1, onUpdate: paint }, 0)
      .fromTo('.fly__title', { scale: 0.85, opacity: 0.2 }, { scale: 1.2, opacity: 1, ease: 'none', duration: 0.9 }, 0)
      .to('.fly__title', { opacity: 0, ease: 'none', duration: 0.1 }, 0.9);
  }

  function buildMarquee() {
    const rows = $$('[data-marquee]');
    if (!rows.length) return;
    const st = rows.map((row) => ({ row, dir: +row.dataset.marquee, x: 0, w: row.firstElementChild.offsetWidth }));
    window.addEventListener('resize', () => st.forEach((s) => { s.w = s.row.firstElementChild.offsetWidth; }));
    let boost = 0;
    if (lenis) lenis.on('scroll', ({ velocity }) => { boost = gsap.utils.clamp(-14, 14, velocity * 0.6); });
    gsap.ticker.add((time, delta) => {
      boost *= 0.92;
      const base = reduce ? 0 : 0.045 * delta;
      st.forEach((s) => {
        s.x -= (base + Math.abs(boost)) * s.dir;
        if (s.x <= -s.w) s.x += s.w;
        if (s.x > 0) s.x -= s.w;
        s.row.style.transform = 'translate3d(' + s.x + 'px,0,0)';
      });
    });
  }

  function heroIntro() {
    const tl = gsap.timeline();
    tl.to(L, { assemble: 1, duration: reduce ? 0 : 2.6, ease: 'expo.out' }, 0)
      .to('.line__in', { yPercent: 0, duration: 1.5, stagger: 0.12, ease: 'expo.out' }, 0.25)
      .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, 0.7);
  }

  function pageIntro() {
    const lines = $$('[data-page-line]');
    if (lines.length) gsap.from(lines, { yPercent: 115, duration: 1.4, stagger: 0.1, ease: 'expo.out' });
    gsap.from('[data-page-fade]', { opacity: 0, y: 24, duration: 1.2, stagger: 0.1, ease: 'expo.out', delay: 0.3 });
  }

  /* ---------- Comunes ---------- */
  function buildCommon() {
    // Barra de progreso
    if ($('#progress')) gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // Tema de la cabecera según sección
    // (se mira qué sección está realmente debajo de la cabecera)
    if (header) {
      let ticking = false;
      const probe = () => {
        ticking = false;
        const els = document.elementsFromPoint(window.innerWidth / 2, 42);
        const sec = els.map((e) => !header.contains(e) && e.closest('[data-theme]')).find(Boolean);
        if (sec) header.classList.toggle('on-light', sec.dataset.theme === 'light');
      };
      const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(probe); } };
      ScrollTrigger.addEventListener('refresh', req);
      window.addEventListener('scroll', req, { passive: true });
      if (lenis) lenis.on('scroll', req);
      req();
    }

    // Enlace activo
    $$('.nav a[href^="#"]').forEach((a) => {
      const sec = $(a.getAttribute('href')); if (!sec) return;
      ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (self) => a.classList.toggle('is-active', self.isActive) });
    });

    if (reduce) return;

    $$('[data-fade]').forEach((el) => {
      gsap.from(el, { opacity: 0, y: 40, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-stagger]').forEach((el) => {
      gsap.from(el.children, { opacity: 0, y: 50, duration: 1.3, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
    $$('[data-clip]').forEach((el) => {
      const img = $('img, iframe', el);
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' });
      if (img && img.tagName === 'IMG' && !img.hasAttribute('data-parallax')) tl.from(img, { scale: 1.3, duration: 2, ease: 'expo.out' }, 0.2);
    });
    $$('[data-parallax]').forEach((img) => {
      const p = +img.dataset.parallax || 10;
      gsap.fromTo(img, { yPercent: -p / 2 }, { yPercent: p / 2, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    const giant = $('[data-footer-giant]');
    if (giant) gsap.from(giant.children, { yPercent: 60, opacity: 0, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: giant, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }
})();
