/* ==========================================================================
   Dr. Mohamed Medhat — interactions & motion
   Vanilla JS + GSAP/ScrollTrigger + Lenis (all from CDN, loaded with defer).
   Every module degrades gracefully: content is readable with no JS, no GSAP,
   and with prefers-reduced-motion.
   ========================================================================== */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const isRTL = () => html.dir === 'rtl';
  const isFile = location.protocol === 'file:';

  const MAP_QUERY = 'برج الحياة بني سويف أمام معرض شباب مصر';

  /* ------------------------------------------------------------------
     1. i18n — Arabic (Modern Standard) lives in the HTML; English here.
     ------------------------------------------------------------------ */
  const EN = {
    skip: 'Skip to content',
    brand: 'Dr. Mohamed Medhat',
    navLabel: 'Main navigation',
    navAbout: 'About',
    navExpertise: 'Expertise',
    navSymptoms: 'When to visit',
    navReels: 'Ask the doctor',
    navVisit: 'Clinic',
    menu: 'Menu',
    ctaBook: 'Book an appointment',
    ctaWhatsapp: 'Book on WhatsApp',
    ctaExplore: 'Explore my expertise',
    ctaCall: 'Call',
    heroOutline: 'CARDIO',
    heroEyebrow: 'Cardiology & Vascular Medicine · Beni Suef',
    heroName1: 'Dr. Mohamed',
    heroName2: 'Medhat',
    heroRole: 'Lecturer of Cardiovascular Medicine & Intervention — Beni Suef University Hospital',
    heroLead: 'Your heart deserves to be understood. We listen carefully, explain your condition clearly, and build your treatment plan on science.',
    heroAlt: 'Dr. Mohamed Medhat, cardiologist, smiling',
    badgeK: 'Beni Suef University Hospital',
    badgeV: 'Cardiology & Cath',
    scrollCue: 'Scroll down',
    heroPlace: 'Beni Suef, Egypt',
    mq1: 'Heart', mq2: 'Blood vessels', mq3: 'Interventional cardiology', mq4: 'Blood pressure', mq5: 'Prevention', mq6: 'Follow-up',
    aboutEyebrow: 'About',
    aboutTitle: 'A cardiologist… and a teacher first.',
    aboutP1: 'Dr. Mohamed Medhat is a Lecturer of Cardiovascular Medicine & Intervention at Beni Suef University Hospital, and studied medicine at Beni-Suef University. His work spans the university hospital and the clinic, teaching and public health awareness.',
    aboutP2: 'That is why he makes sure every patient leaves understanding their condition: what is happening in their heart, why this particular treatment, and how to follow up. In the same spirit he takes part in short awareness videos answering the most common questions about the heart.',
    aboutAlt: 'Dr. Mohamed Medhat holding a mug with his name on it',
    fact1k: 'University', fact1v: 'Beni-Suef University',
    fact2k: 'Specialty', fact2v: 'Cardiology & Intervention',
    fact3k: 'Clinic', fact3v: 'El Hayah Tower, Beni Suef',
    expEyebrow: 'Expertise',
    expTitle: 'Academic medicine, in clear language.',
    exp1t: 'Cardiovascular disease',
    exp1d: 'Diagnosis and follow-up of adult heart and arterial disease: from chest pain, breathlessness and palpitations to controlling blood pressure and cholesterol.',
    exp2t: 'Interventional cardiology',
    exp2d: 'Cardiac catheterisation is a core part of his university work. In clinic he explains when you need a catheterisation and when you don\'t, and what to expect before and after.',
    exp3t: 'Prevention & awareness',
    exp3d: 'Correcting common heart myths: coffee, cholesterol medicines, headaches and blood pressure, holes in the heart. One correct, simple fact can make a big difference.',
    syEyebrow: 'Signs not to ignore',
    syTitle: 'When should you see a cardiologist?',
    sy1: 'Chest pain or pressure', sy1d: 'Especially with exertion, or spreading to the arm or jaw.',
    sy2: 'Shortness of breath', sy2d: 'When climbing stairs or walking, or when lying down at night.',
    sy3: 'Palpitations or irregular pulse', sy3d: 'A feeling of fast, irregular or skipped beats.',
    sy4: 'High blood pressure', sy4d: 'Repeatedly high readings, even if you feel no symptoms.',
    sy5: 'High cholesterol or blood sugar', sy5d: 'Key risk factors that silently strain the heart and arteries.',
    sy6: 'Dizziness or fainting', sy6d: 'Especially if it recurs or comes with palpitations or chest pain.',
    syAlert: 'If chest pain is severe and sudden, go to the nearest emergency department immediately.',
    jrEyebrow: 'Professional journey',
    jrTitle: 'From the lecture hall… to your consultation.',
    jr1tag: 'Education', jr1t: 'Beni-Suef University', jr1d: 'Studied medicine at Beni-Suef University.',
    jr2tag: 'Now', jr2t: 'Lecturer of Cardiovascular Medicine & Intervention', jr2d: 'Beni Suef University Hospital: patient care, cardiac catheterisation and teaching doctors.',
    rlCount: '4 videos',
    rlEyebrow: 'From the Rouh El Hayah channel',
    rlTitle: 'Dr. Medhat answers',
    rlLead: 'Questions we hear every day about the heart, with short, clear answers. (Videos are in Arabic.)',
    reel1: 'Coffee: a safe pleasure or a silent threat to your heart?',
    reel2: 'The whole truth about cholesterol medicines and the liver',
    reel3: 'Is every headache caused by high blood pressure?',
    reel4: 'Not every hole in the heart is dangerous',
    play1: 'Play: coffee and the heart', play2: 'Play: cholesterol medicines and the liver', play3: 'Play: headaches and blood pressure', play4: 'Play: holes in the heart',
    rlMore: 'Watch all videos on the Rouh El Hayah channel',
    themeDark: 'Dark mode', themeLight: 'Red mode',
    fileNote: 'Videos play inside the site once it is published online, or when opened with the start-local.bat file.',
    inEyebrow: 'Health insights',
    inTitle: 'Read about your heart.',
    soon: 'Coming soon',
    in1: 'Angina warning signs you should know', in1d: 'When does chest pain call for the emergency room right away?',
    in2: 'Cholesterol medicines: fears and facts', in2d: 'The most common questions about the liver and muscles, answered clearly.',
    in3: 'Blood pressure: measure it, don\'t guess it', in3d: 'Why doesn\'t a headache always mean high blood pressure?',
    trEyebrow: 'Your visit',
    trTitle: 'Four clear steps, from booking to follow-up.',
    st1: 'Book', st1d: 'Send a WhatsApp message or call the clinic number.',
    st2: 'Bring with you', st2d: 'Any tests, ECGs or previous reports, and the names of the medicines you take.',
    st3: 'Consultation', st3d: 'Listening to your symptoms and examination, then a clear explanation of your condition.',
    st4: 'Plan & follow-up', st4d: 'A written treatment plan and a follow-up appointment.',
    vsEyebrow: 'Book your appointment',
    vsTitle: 'Your heart won\'t wait… book today.',
    vsAddrK: 'Clinic address',
    vsAddr: 'El Hayah Tower, opposite Shabab Misr showroom, 6th floor, Beni Suef',
    vsMap: 'Open in Google Maps',
    vsMapLoad: 'Show the map here',
    footNav: 'Links',
    whatsapp: 'WhatsApp', facebook: 'Facebook', youtube: 'YouTube: Rouh El Hayah',
    giant: 'MEDHAT',
    disclaimer: 'Content is for awareness only and does not replace a medical consultation.',
    close: 'Close',
    cursorView: 'View', cursorPlay: 'Play',
    _title: 'Dr. Mohamed Medhat | Cardiology & Intervention — Beni Suef',
    _desc: 'Dr. Mohamed Medhat, Lecturer of Cardiovascular Medicine & Intervention at Beni Suef University Hospital. Book at El Hayah Tower clinic, Beni Suef: 01023507999.'
  };
  const AR_EXTRA = {
    cursorView: 'شاهد', cursorPlay: 'شغّل', close: 'إغلاق', themeDark: 'الوضع الداكن', themeLight: 'الوضع الأحمر',
    fileNote: 'تعمل المقاطع داخل الموقع بعد نشره على الإنترنت، أو عند فتحه بملف start-local.bat.'
  };
  const AR = {}; // filled from the DOM on first run

  function captureArabic() {
    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (!(k in AR)) AR[k] = el.innerHTML;
    });
    $$('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(',').forEach(pair => {
        const [attr, k] = pair.split(':');
        if (!(k in AR)) AR[k] = el.getAttribute(attr);
      });
    });
    AR._title = document.title;
    AR._desc = $('meta[name="description"]').content;
    Object.assign(AR, AR_EXTRA);
  }

  const t = key => (html.lang === 'en' ? EN : AR)[key] ?? AR[key] ?? key;
  const toLatin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

  function applyLang(lang) {
    const dict = lang === 'en' ? EN : AR;
    html.lang = lang;
    html.dir = lang === 'en' ? 'ltr' : 'rtl';
    $$('[data-i18n]').forEach(el => {
      const v = dict[el.dataset.i18n];
      if (v == null) return;
      el.innerHTML = v;
      // Word-split elements are re-split and shown in their final state
      if (el.matches('[data-split], [data-split-scroll]')) splitWords(el, true);
      if (el.matches('[data-highlight]')) splitHighlight(el, true);
    });
    $$('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(',').forEach(pair => {
        const [attr, k] = pair.split(':');
        if (dict[k] != null) el.setAttribute(attr, dict[k]);
      });
    });
    document.title = dict._title;
    $('meta[name="description"]').content = dict._desc;
    const toggle = $('[data-lang-toggle]');
    toggle.textContent = lang === 'en' ? 'ع' : 'EN';
    toggle.setAttribute('aria-label', lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English');
    syncThemeLabel();
    $$('.index-item__num, .step__n').forEach(el => {
      if (!el.dataset.ar) el.dataset.ar = el.textContent;
      el.textContent = lang === 'en' ? toLatin(el.dataset.ar) : el.dataset.ar;
    });
    try { localStorage.setItem('mm-lang', lang); } catch (e) {}
    if (hasGSAP) ScrollTrigger.refresh();
  }

  function initLangToggle() {
    $('[data-lang-toggle]').addEventListener('click', () => {
      const next = html.lang === 'en' ? 'ar' : 'en';
      if (!hasGSAP || reduceMotion) return applyLang(next);
      // A crimson-to-navy curtain hides the reflow between directions
      const curtain = document.createElement('div');
      curtain.style.cssText = 'position:fixed;inset:0;z-index:290;background:linear-gradient(180deg,#E0283F,#0A1626 35%);pointer-events:none';
      document.body.appendChild(curtain);
      gsap.timeline()
        .fromTo(curtain, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: .45, ease: 'power3.inOut' })
        .add(() => applyLang(next))
        .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: .55, ease: 'power3.inOut', delay: .05 })
        .add(() => curtain.remove());
    });
  }

  /* ------------------------------------------------------------------
     1b. Theme — "Heart" (wine red, default) and "Night" (dark)
     ------------------------------------------------------------------ */
  const THEME_COLOR = { heart: '#33081A', dark: '#0C0809' };
  const isDark = () => html.dataset.theme === 'dark';
  function syncThemeLabel() {
    const btn = $('[data-theme-toggle]');
    if (!btn) return;
    const label = t(isDark() ? 'themeLight' : 'themeDark');
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.setAttribute('aria-pressed', String(isDark()));
  }
  function setTheme(dark) {
    html.classList.add('theme-anim');
    if (dark) html.dataset.theme = 'dark'; else delete html.dataset.theme;
    $('meta[name="theme-color"]').content = dark ? THEME_COLOR.dark : THEME_COLOR.heart;
    try { localStorage.setItem('mm-theme', dark ? 'dark' : 'heart'); } catch (e) {}
    syncThemeLabel();
    setTimeout(() => html.classList.remove('theme-anim'), 700);
  }
  function initTheme() {
    const btn = $('[data-theme-toggle]');
    if (!btn) return;
    $('meta[name="theme-color"]').content = isDark() ? THEME_COLOR.dark : THEME_COLOR.heart;
    syncThemeLabel();
    btn.addEventListener('click', () => {
      setTheme(!isDark());
      if (hasGSAP && !reduceMotion) gsap.fromTo(btn, { rotate: -180, scale: .6 }, { rotate: 0, scale: 1, duration: .8, ease: 'back.out(1.8)', clearProps: 'transform' });
    });
  }

  /* ------------------------------------------------------------------
     2. Text splitting (word level only — Arabic letters must stay joined)
     ------------------------------------------------------------------ */
  function splitWords(el, revealed = false) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ')
      .map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`)
      .join(' ');
    const words = $$('.w > span', el);
    if (revealed && hasGSAP) gsap.set(words, { yPercent: 0, opacity: 1 });
    return words;
  }

  function splitHighlight(el, revealed = false) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.innerHTML = text.split(' ').map(w => `<span class="hw${revealed ? ' is-on' : ''}">${w}</span>`).join(' ');
    return $$('.hw', el);
  }

  /* ------------------------------------------------------------------
     3. Smooth scroll (Lenis) wired into ScrollTrigger
     ------------------------------------------------------------------ */
  let lenis = null;
  function initLenis() {
    if (reduceMotion || !finePointer || typeof window.Lenis === 'undefined' || !hasGSAP) return;
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToTarget(hash) {
    const target = hash === '#top' ? 0 : $(hash);
    if (target === null) return;
    const offset = -(parseInt(getComputedStyle(html).getPropertyValue('--header-h')) || 80) + 1;
    const behavior = reduceMotion ? 'auto' : 'smooth';
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else if (target === 0) window.scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior });
  }

  function initAnchors() {
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const hash = a.getAttribute('href');
      if (hash.length < 2) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(hash);
      if (hash !== '#top') history.replaceState(null, '', hash);
    }));
  }

  /* ------------------------------------------------------------------
     4. Header: hide on scroll down, glass when scrolled, progress, active link
     ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('[data-header]');
    const bar = $('.progress span');
    const fab = $('.fab');
    const footer = $('.footer');
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      header.classList.toggle('is-hidden', y > lastY && y > 400 && menu().hidden);
      lastY = y;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      fab.classList.toggle('is-hidden', footer.getBoundingClientRect().top < innerHeight - 40);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const links = $$('.nav__list a');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['about', 'expertise', 'symptoms', 'reels', 'visit'].forEach(id => { const s = $('#' + id); if (s) io.observe(s); });
  }

  /* ------------------------------------------------------------------
     5. Mobile menu
     ------------------------------------------------------------------ */
  const menu = () => $('#mobile-menu');
  const menuBtn = () => $('[data-menu-toggle]');
  function closeMenu() {
    if (menu().hidden) return;
    menu().hidden = true;
    menuBtn().setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    lenis?.start();
  }
  function initMenu() {
    menuBtn().addEventListener('click', () => {
      if (!menu().hidden) return closeMenu();
      menu().hidden = false;
      menuBtn().setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      lenis?.stop();
      if (hasGSAP && !reduceMotion) {
        const at = isRTL() ? '10% 4%' : '90% 4%';
        gsap.fromTo(menu(), { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: .8, ease: 'power3.inOut' });
        gsap.from($$('#mobile-menu li, #mobile-menu .btn'), { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'expo.out', delay: .25 });
      }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ------------------------------------------------------------------
     6. Custom cursor — beating heart + lagging ring, contextual states
     ------------------------------------------------------------------ */
  function initCursor() {
    if (!finePointer || reduceMotion) return;
    html.classList.add('has-cursor');
    const cursor = $('.cursor');
    const dot = $('.cursor__dot');
    const ring = $('.cursor__ring');
    const label = $('.cursor__label');
    let mx = -100, my = -100, rx = -100, ry = -100;

    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      cursor.classList.remove('is-hidden');
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    addEventListener('pointerup', () => cursor.classList.remove('is-down'));

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-cursor]');
      cursor.classList.remove('is-link', 'is-label');
      if (!el) return;
      const type = el.dataset.cursor;
      if (type === 'link') cursor.classList.add('is-link');
      if (type === 'view' || type === 'play') {
        cursor.classList.add('is-label');
        label.textContent = t(type === 'play' ? 'cursorPlay' : 'cursorView');
      }
    });
  }

  /* ------------------------------------------------------------------
     7. Magnetic buttons
     ------------------------------------------------------------------ */
  function initMagnetic() {
    if (!finePointer || reduceMotion || !hasGSAP) return;
    $$('.magnetic').forEach(el => {
      const inner = el.querySelector('.btn__text, svg');
      const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'power3' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * 0.3); yTo(dy * 0.35);
        if (inner) gsap.to(inner, { x: dx * 0.12, y: dy * 0.12, duration: .6, ease: 'power3' });
      });
      el.addEventListener('pointerleave', () => {
        xTo(0); yTo(0);
        if (inner) gsap.to(inner, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .4)' });
      });
    });
  }

  /* ------------------------------------------------------------------
     7b. 3D tilt + glare — any [data-tilt="maxDegrees"] element follows the
     pointer in 3D; children positioned with `translate: 0 0 Zpx` in CSS
     float at different depths.
     ------------------------------------------------------------------ */
  function initTilt() {
    if (!finePointer || reduceMotion || !hasGSAP) return;
    $$('[data-tilt]').forEach(el => {
      const max = parseFloat(el.dataset.tilt) || 8;
      const glare = document.createElement('span');
      glare.className = 'tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      (el.querySelector('.hero__mask, .img-reveal') || el).appendChild(glare);
      gsap.set(el, { transformPerspective: 1000 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: .7, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: .7, ease: 'power3' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - .5) * max * 2);
        rx(-(py - .5) * max * 2);
        glare.style.setProperty('--gx', `${px * 100}%`);
        glare.style.setProperty('--gy', `${py * 100}%`);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  /* ------------------------------------------------------------------
     8. Marquee — infinite right→left loop that speeds up with scroll
     ------------------------------------------------------------------ */
  function initMarquee() {
    const track = $('[data-marquee]');
    if (!track) return;
    // Duplicate the set so the loop is seamless (-50% lands on the copy)
    const items = [...track.children];
    for (let i = 0; i < 3; i++) items.forEach(n => track.appendChild(n.cloneNode(true)));
    if (!hasGSAP || reduceMotion) { html.classList.add('is-static'); return; }
    const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    let boost = gsap.to({}, {});
    ScrollTrigger.create({
      onUpdate: self => {
        const v = Math.min(Math.abs(self.getVelocity()) / 220, 6);
        boost.kill();
        loop.timeScale(1 + v);
        boost = gsap.to(loop, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
      }
    });
  }

  /* ------------------------------------------------------------------
     9. Hero entrance — heartbeat preloader, then staggered reveal
     ------------------------------------------------------------------ */
  function initHero() {
    const words = $$('.hero__title [data-split]').map(el => splitWords(el)).flat();
    if (!hasGSAP || reduceMotion) {
      html.classList.remove('is-loading');
      html.classList.add('is-ready');
      return;
    }
    const pre = $('.preloader');
    const prePath = $('.preloader__ecg path');
    const ecg = $('.hero__ecg path');
    const len = p => p.getTotalLength();
    const seen = sessionStorage.getItem('mm-seen');

    gsap.set(prePath, { strokeDasharray: len(prePath), strokeDashoffset: len(prePath) });
    gsap.set(ecg, { strokeDasharray: len(ecg), strokeDashoffset: len(ecg) });
    gsap.set(words, { yPercent: 115 });
    gsap.set('[data-hero="fade"]', { y: 28, opacity: 0 });
    gsap.set('[data-hero="btn"]', { y: 24, opacity: 0, scale: .96 });
    gsap.set('.hero__mask', { clipPath: 'inset(60% 30% 0% 30% round 999px 999px 28px 28px)' });
    gsap.set('.hero__mask img', { scale: 1.25 });
    gsap.set('.hero__heart', { scale: .5, opacity: 0, transformOrigin: '50% 55%' });
    gsap.set('.hero__ring', { opacity: 0 });
    gsap.set('.hero__badge, .monitor', { y: 20, opacity: 0 });
    gsap.set('.header', { yPercent: -100, opacity: 0 });
    gsap.set('.hero__foot', { opacity: 0, y: 16 });
    gsap.set('.hero__grid, .hero__outline, .hero__glow', { opacity: 0 });

    html.classList.remove('is-loading');

    const tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => {
        html.classList.add('is-ready');
        gsap.set('.header', { clearProps: 'transform,opacity' }); // CSS owns hide-on-scroll
        gsap.set('.hero__ring', { clearProps: 'opacity' });
      }
    });
    if (!seen) {
      tl.to(prePath, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' })
        .to(pre, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'power4.inOut' }, '+=.1');
      sessionStorage.setItem('mm-seen', '1');
    }
    tl.add(() => { pre.style.display = 'none'; })
      .to('.hero__grid', { opacity: .55, duration: 1.4, ease: 'power2.out' }, '<-.3')
      .to('.hero__glow', { opacity: 1, duration: 1.6, ease: 'power2.out' }, '<')
      .to('.hero__outline', { opacity: 1, duration: 2, ease: 'power2.out' }, '<')
      .to('.hero__mask', { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.5, ease: 'expo.inOut' }, '<')
      .to('.hero__mask img', { scale: 1, duration: 2 }, '<.2')
      .to('.hero__heart', { scale: 1, opacity: 1, duration: 1.6, ease: 'elastic.out(1, .6)', clearProps: 'transform' }, '<.4')
      .to(words, { yPercent: 0, duration: 1.2, stagger: .09 }, '<')
      .to(ecg, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, '<.2')
      .to('[data-hero="fade"]', { y: 0, opacity: 1, duration: 1, stagger: .1 }, '<.1')
      .to('[data-hero="btn"]', { y: 0, opacity: 1, scale: 1, duration: .9, stagger: .12 }, '<.25')
      .to('.hero__badge, .monitor', { y: 0, opacity: 1, duration: .9, stagger: .15 }, '<')
      .to('.hero__ring', { opacity: 1, duration: .6 }, '<')
      .to('.header', { yPercent: 0, opacity: 1, duration: 1 }, '<')
      .to('.hero__foot', { y: 0, opacity: 1, duration: .9 }, '<.1');

    // Scroll-linked hero depth
    const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero__outline', { yPercent: -30, ease: 'none', scrollTrigger: st });
    gsap.to('.hero__portrait', { yPercent: 12, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('.hero__text', { yPercent: -10, opacity: .2, ease: 'none', scrollTrigger: { ...st, start: 'center center' } });
  }

  /* ------------------------------------------------------------------
     10. Scroll reveals
     ------------------------------------------------------------------ */
  function initReveals() {
    const headings = $$('[data-split-scroll]');
    const highlights = $$('[data-highlight]');
    if (!hasGSAP || reduceMotion) {
      highlights.forEach(el => splitHighlight(el, true));
      return;
    }
    const dir = () => (isRTL() ? -1 : 1);
    // CSS hover transitions on transform fight GSAP: switch them off while a tween runs
    const lockCSS = targets => {
      const els = gsap.utils.toArray(targets);
      return { onStart: () => els.forEach(e => e.classList.add('is-anim')), onComplete: () => els.forEach(e => e.classList.remove('is-anim')) };
    };

    // Headlines: word by word from behind a mask
    headings.forEach(el => {
      const words = splitWords(el);
      gsap.set(words, { yPercent: 110, rotationX: -88, z: -40 });
      ScrollTrigger.create({
        trigger: el, start: 'top 86%', once: true,
        onEnter: () => gsap.to(words, { yPercent: 0, rotationX: 0, z: 0, duration: 1.3, stagger: .06, ease: 'expo.out' })
      });
    });

    // Generic blocks: fade + rise, batched so siblings stagger together
    gsap.set('[data-reveal]', { y: 44, opacity: 0 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, stagger: .1, ease: 'expo.out', overwrite: true, ...lockCSS(batch) })
    });

    // Highlight paragraph: words light up as you read
    highlights.forEach(el => {
      const words = splitHighlight(el);
      ScrollTrigger.create({
        trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true,
        onUpdate: self => {
          const n = Math.round(self.progress * words.length);
          words.forEach((w, i) => w.classList.toggle('is-on', i < n));
        }
      });
    });

    // Image masks + parallax
    $$('.img-reveal').forEach(box => {
      gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 28px 28px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.6, ease: 'expo.inOut',
        scrollTrigger: { trigger: box, start: 'top 80%', once: true }
      });
      gsap.fromTo(box.querySelector('img'), { yPercent: -8, scale: 1.12 }, {
        yPercent: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    gsap.fromTo('.about__sticker', { scale: 0, rotate: -40 }, {
      scale: 1, rotate: 0, duration: 1.2, ease: 'elastic.out(1, .5)', ...lockCSS('.about__sticker'),
      scrollTrigger: { trigger: '.about__media', start: 'top 60%', once: true }
    });

    // ECG lines that draw with scroll
    $$('.journey__line path, .visit__ecg path').forEach(p => {
      const l = p.getTotalLength();
      gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
      gsap.to(p, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: p.closest('section'), start: 'top 75%', end: 'center 40%', scrub: 1 }
      });
    });

    // Big background heart in Expertise slowly rotates/scales with scroll
    gsap.fromTo('.expertise__bg-heart', { rotate: -12, scale: .85 }, {
      rotate: 8, scale: 1.05, ease: 'none',
      scrollTrigger: { trigger: '.expertise', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    // Index rows slide in from the reading side
    $$('.index-item').forEach(row => {
      const title = row.querySelector('.index-item__title');
      gsap.fromTo(title, { x: () => 60 * -dir() }, {
        x: 0, duration: 1.2, ease: 'expo.out', ...lockCSS(title), clearProps: 'transform',
        scrollTrigger: { trigger: row, start: 'top 90%', once: true }
      });
    });

    // Symptom icons pop in after their card
    gsap.fromTo('.symptom__icon', { scale: 0, rotate: -30 }, {
      scale: 1, rotate: 0, duration: 1, stagger: .08, ease: 'back.out(2)', ...lockCSS('.symptom__icon'), clearProps: 'transform',
      scrollTrigger: { trigger: '.symptom-grid', start: 'top 80%', once: true }
    });

    // Reel stickers & strips drop in like they were slapped on
    $$('.reel-card').forEach(card => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 82%', once: true } });
      const parts = card.querySelectorAll('.sticker, .ecg-strip, .reel-card__video');
      tl.add(() => parts.forEach(p => p.classList.add('is-anim')))
        .fromTo(card.querySelectorAll('.sticker'), { scale: 1.8, opacity: 0, rotate: 25 }, { scale: 1, opacity: 1, rotate: 0, duration: .7, stagger: .15, ease: 'back.out(1.6)', clearProps: 'transform' }, .35)
        .fromTo(card.querySelector('.ecg-strip'), { xPercent: 40 * dir(), opacity: 0 }, { xPercent: 0, opacity: 1, duration: .9, ease: 'expo.out', clearProps: 'transform' }, .3)
        .fromTo(card.querySelector('.reel-card__video'), { y: 40, rotate: 4, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 1, ease: 'expo.out', clearProps: 'transform' }, .15)
        .add(() => parts.forEach(p => p.classList.remove('is-anim')));
    });

    // Visit title scales up subtly as it enters
    gsap.fromTo('.visit__title', { scale: .92 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'top 30%', scrub: true }
    });

    // 3D card flips: cards swing up from the floor as their grid enters
    const flips = $$('[data-flip]');
    gsap.set(flips, { rotationX: 62, y: 90, z: -120, opacity: 0, transformPerspective: 1100, transformOrigin: '50% 100%' });
    ScrollTrigger.batch(flips, {
      start: 'top 92%', once: true,
      onEnter: batch => gsap.to(batch, {
        rotationX: 0, y: 0, z: 0, opacity: 1, duration: 1.3, stagger: .12, ease: 'expo.out',
        onComplete() { this.targets().forEach(t => t.classList.add('is-flipped')); }
      })
    });

    // Section icons spin in like coins
    $$('.section-num').forEach(n => gsap.from(n, {
      rotationY: -540, scale: .4, duration: 1.6, ease: 'expo.out', transformPerspective: 400,
      scrollTrigger: { trigger: n, start: 'top 92%', once: true }
    }));

    // Footer giant word rises and stands up in 3D
    gsap.fromTo('.footer__giant span', { yPercent: 60, rotationX: 75, opacity: 0 }, {
      yPercent: 0, rotationX: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.footer', start: 'top 85%', end: 'bottom bottom', scrub: true }
    });

    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ------------------------------------------------------------------
     11. Expertise accordion
     ------------------------------------------------------------------ */
  function initIndex() {
    $$('.index-item__head').forEach(btn => btn.addEventListener('click', () => {
      const item = btn.closest('.index-item');
      const open = !item.classList.contains('is-open');
      $$('.index-item').forEach(i => { i.classList.remove('is-open'); i.querySelector('button').setAttribute('aria-expanded', 'false'); });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (hasGSAP) setTimeout(() => ScrollTrigger.refresh(), 650);
    }));
  }

  /* ------------------------------------------------------------------
     12. Reels — muted preview on hover, full playback in the lightbox
     YouTube's embedded player needs the page's origin as referrer
     (Error 153 otherwise), so iframes carry an explicit referrerPolicy
     and file:// visits fall back to opening YouTube.
     ------------------------------------------------------------------ */
  const ytEmbed = (id, extra = '') =>
    `https://www.youtube.com/embed/${encodeURIComponent(id)}?playsinline=1&rel=0&modestbranding=1&iv_load_policy=3${extra}`;

  function makeIframe(src, title) {
    const f = document.createElement('iframe');
    f.src = src;
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    return f;
  }

  function initReels() {
    const cards = $$('[data-reel]');
    if (!cards.length) return;

    // ---- Muted preview ----
    let current = null, timer = null;
    const stopPreview = card => {
      clearTimeout(timer);
      if (!card) return;
      card.classList.remove('is-previewing');
      const slot = card.querySelector('[data-preview]');
      slot.classList.remove('is-ready');
      setTimeout(() => { if (!card.classList.contains('is-previewing')) slot.innerHTML = ''; }, 500);
      if (current === card) current = null;
    };
    const startPreview = card => {
      if (isFile || reduceMotion || current === card) return;
      stopPreview(current);
      current = card;
      timer = setTimeout(() => {
        const id = card.dataset.reel;
        const slot = card.querySelector('[data-preview]');
        card.classList.add('is-previewing');
        if (!slot.firstChild) {
          const f = makeIframe(ytEmbed(id, `&autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&disablekb=1&fs=0`), '');
          f.tabIndex = -1;
          f.setAttribute('aria-hidden', 'true');
          f.addEventListener('load', () => setTimeout(() => slot.classList.add('is-ready'), 600));
          slot.appendChild(f);
        } else slot.classList.add('is-ready');
      }, 250);
    };

    if (finePointer) {
      cards.forEach(card => {
        card.addEventListener('pointerenter', () => startPreview(card));
        card.addEventListener('pointerleave', () => stopPreview(card));
      });
    } else if ('IntersectionObserver' in window) {
      // Touch: preview the card that sits in the middle of the screen
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting && en.intersectionRatio > .75) startPreview(en.target);
          else if (en.target === current) stopPreview(en.target);
        });
      }, { threshold: [0, .75, 1] });
      cards.forEach(c => io.observe(c));
    }

    // ---- Subtle tilt on the whole card ----
    if (finePointer && !reduceMotion && hasGSAP) {
      cards.forEach(card => {
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - .5;
          const py = (e.clientY - r.top) / r.height - .5;
          gsap.to(card, { rotateY: px * 5, rotateX: -py * 5, duration: .6, ease: 'power3', transformPerspective: 1200 });
        });
        card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1, .5)' }));
      });
    }

    // ---- Lightbox with sound (always inside the site) ----
    const box = $('[data-lightbox]');
    const player = $('[data-lightbox-player]');
    const titleEl = $('[data-lightbox-title]');
    let lastFocus = null;
    const open = card => {
      const id = card.dataset.reel;
      stopPreview(current);
      lastFocus = document.activeElement;
      player.innerHTML = '';
      const title = card.querySelector('.reel-card__title')?.textContent.trim() || '';
      titleEl.textContent = title;
      if (isFile) {
        // Opened straight from disk: YouTube refuses to embed without a web address (Error 153)
        const note = document.createElement('div');
        note.className = 'lightbox__note';
        note.style.setProperty('--poster', 'url("https://i.ytimg.com/vi/' + id + '/oar2.jpg")');
        note.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart-pulse"/></svg><p>' + t('fileNote') + '</p>';
        player.appendChild(note);
      } else {
        player.appendChild(makeIframe(ytEmbed(id, '&autoplay=1'), title || t('cursorPlay')));
      }
      box.hidden = false;
      lenis?.stop();
      document.body.style.overflow = 'hidden';
      if (hasGSAP && !reduceMotion) {
        gsap.fromTo('.lightbox__backdrop', { opacity: 0 }, { opacity: 1, duration: .5 });
        gsap.fromTo('.lightbox__frame', { y: 60, scale: .85, rotationY: isRTL() ? 35 : -35, rotationX: 12, opacity: 0, transformPerspective: 1400 }, { y: 0, scale: 1, rotationY: 0, rotationX: 0, opacity: 1, duration: 1, ease: 'expo.out' });
        gsap.fromTo('.lightbox__close', { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: .7, delay: .25, ease: 'back.out(2)', clearProps: 'transform' });
      }
      $('.lightbox__close').focus();
    };
    const close = () => {
      if (box.hidden) return;
      box.hidden = true;
      player.innerHTML = '';
      lenis?.start();
      document.body.style.overflow = '';
      lastFocus?.focus();
    };
    cards.forEach(card => card.addEventListener('click', () => open(card)));
    $$('[data-lightbox-close]').forEach(b => b.addEventListener('click', close));
    addEventListener('keydown', e => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // keep focus inside the dialog
        e.preventDefault();
        $('.lightbox__close').focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     13. Map — load the Google Maps embed only on request
     ------------------------------------------------------------------ */
  function initMap() {
    const btn = $('[data-map]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const iframe = makeIframe(
        `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=16&output=embed&hl=${html.lang}`,
        html.lang === 'en' ? 'Clinic location map' : 'خريطة موقع العيادة'
      );
      iframe.loading = 'lazy';
      btn.replaceWith(iframe);
    });
  }

  /* ------------------------------------------------------------------
     14. Boot
     ------------------------------------------------------------------ */
  function boot() {
    captureArabic();
    if (html.lang === 'en') applyLang('en');
    if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
    $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

    initLenis();
    initAnchors();
    initHeader();
    initMenu();
    initLangToggle();
    initTheme();
    initCursor();
    initMagnetic();
    initTilt();
    initMarquee();
    initIndex();
    initReels();
    initMap();
    initHero();
    initReveals();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
