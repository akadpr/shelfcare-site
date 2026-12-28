/* ShelfCare site v7: talking intro, fridge door open, smooth scroll. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Sample shelf for the ask box (made up) ---------- */
  const shelf = {
    cheese: { say: 'None left.', more: 'Added to your list.', tone: 'warn' },
    eggs: { say: 'Yes, 4 eggs.', more: 'Use them in 2 days.', tone: 'warn' },
    egg: 'eggs', anda: 'eggs',
    paneer: { say: 'Yes, 200 g.', more: 'Use today.', tone: 'warn' },
    panir: 'paneer',
    'ice cream': { say: 'Yes, but 10 days past.', more: 'Best to throw it out.', tone: 'bad' },
    icecream: 'ice cream', ice: 'ice cream',
    curd: { say: 'Yes, 400 g.', more: 'Good for 3 days.', tone: 'ok' },
    dahi: 'curd', thayir: 'curd',
    milk: { say: 'Yes, 2 packets.', more: 'One goes off tomorrow.', tone: 'warn' },
    coriander: { say: 'Yes, one bunch.', more: 'Good for 2 days.', tone: 'ok' },
    tomato: { say: 'Yes, 500 g.', more: 'Good for 5 days.', tone: 'ok' },
    tomatoes: 'tomato',
    batter: { say: 'Yes, 1 kg dosa batter.', more: 'Good for 2 days.', tone: 'ok' },
  };
  const lookup = (raw) => {
    let k = raw.toLowerCase().replace(/[?.!]/g, '').replace(/^(do we have|any|is there)\s+/, '').trim();
    let hit = shelf[k];
    if (typeof hit === 'string') hit = shelf[hit];
    return hit || null;
  };

  const answer = $('#answer');
  const input = $('#askInput');
  const show = (q) => {
    const hit = lookup(q);
    answer.className = 'answer';
    void answer.offsetWidth;
    const dot = '<span class="dot" aria-hidden="true"></span>';
    if (!q.trim()) { answer.innerHTML = ''; return; }
    if (hit) {
      answer.classList.add(hit.tone === 'bad' ? 'is-bad' : hit.tone === 'warn' ? 'is-warn' : 'is-ok');
      answer.innerHTML = `${dot}<span>${hit.say} <small>${hit.more}</small></span>`;
    } else {
      answer.classList.add('is-warn');
      answer.innerHTML = `${dot}<span>Not on the shelf. <small>Added to your list.</small></span>`;
    }
    answer.classList.add('is-new');
  };
  $('#ask').addEventListener('submit', (e) => { e.preventDefault(); show(input.value); });
  $$('.chips button').forEach((b) => b.addEventListener('click', () => {
    $$('.chips button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', 'true');
    input.value = b.dataset.q + '?';
    show(b.dataset.q);
  }));

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id.length > 1 ? $(id) : document.body;
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(id === '#top' ? 0 : el, { offset: -70 });
    }));
  } else if (hasGsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Page motion ---------- */
  function heroIn() {
    if (!hasGsap || reduce) {
      $$('.hero-title .mask > span, .hero-lead, .ask, .hero-actions, .phone, .float, .tag').forEach((el) => {
        el.style.opacity = 1; el.style.transform = 'none'; el.style.visibility = 'visible';
      });
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero-title .mask > span', { yPercent: 105, visibility: 'visible' }, { yPercent: 0, duration: 1.1, stagger: 0.1 })
      .to('.phone', { opacity: 1, y: 0, scale: 1, duration: 1.2 }, 0.1)
      .to('.hero-lead', { opacity: 1, y: 0, duration: 0.8 }, 0.35)
      .to('.ask', { opacity: 1, y: 0, duration: 0.8 }, 0.45)
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.8 }, 0.55)
      .fromTo('.float', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.9, stagger: 0.08, ease: 'back.out(1.6)' }, 0.5)
      .fromTo('.tag', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15 }, 0.9);
    $$('.float').forEach((el, i) => {
      gsap.to(el, { y: i % 2 ? 10 : -10, rotation: i % 2 ? 4 : -4, duration: 3 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.4 });
    });
  }

  function pageMotion() {
    if (!hasGsap || reduce || !window.ScrollTrigger) return;
    // Pointer parallax on the hero stage
    const stage = $('.hero-stage');
    if (matchMedia('(pointer: fine)').matches) {
      const qx = $$('.float, .tag').map((el, i) => ({ el, d: (i % 3 + 1) * 8 }));
      addEventListener('pointermove', (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        qx.forEach(({ el, d }) => gsap.to(el, { x: x * d * 2, duration: 1, ease: 'power3.out', overwrite: 'auto' }));
        gsap.to('.phone', { rotateY: x * 8, rotateX: -y * 6, duration: 1, ease: 'power3.out', transformPerspective: 900 });
      });
    }
    // Why: words light up as you read
    $$('[data-say]').forEach((p) => {
      p.innerHTML = p.textContent.split(' ').map((w) => `<span class="wd">${w}</span>`).join(' ');
      gsap.fromTo(p.querySelectorAll('.wd'), { opacity: 0.12 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 85%', end: 'top 50%', scrub: true },
      });
    });
    // Steps and notifications arrive
    gsap.from('.step', { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
    gsap.from('.notif', { x: 60, opacity: 0, duration: 0.9, stagger: 0.2, ease: 'expo.out', scrollTrigger: { trigger: '.lock', start: 'top 70%' } });
    gsap.from('.lock-time', { opacity: 0, y: 20, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.lock', start: 'top 75%' } });
  }

  /* ---------- Intro ---------- */
  const intro = $('#intro');
  const seen = root.classList.contains('seen');
  const line = $('#introLine');
  const ans = $('#introA');
  const ansText = $('#introAText');
  let skipped = false;
  let opened = false;

  const wait = (ms) => new Promise((res, rej) => {
    const t = setTimeout(() => (skipped ? rej('skip') : res()), ms);
    if (skipped) { clearTimeout(t); rej('skip'); }
  });
  const render = (parts, n) => {
    let out = '', left = n;
    parts.forEach(([txt, hl]) => {
      const take = txt.slice(0, Math.max(0, left));
      left -= txt.length;
      if (!take) return;
      out += hl ? `<span class="w">${take}</span>` : take;
    });
    line.innerHTML = out;
  };
  const type = async (parts, speed = 42) => {
    const total = parts.reduce((s, [t]) => s + t.length, 0);
    for (let i = 1; i <= total; i++) { render(parts, i); await wait(speed); }
  };
  const erase = async (parts, speed = 18) => {
    const total = parts.reduce((s, [t]) => s + t.length, 0);
    for (let i = total; i >= 0; i--) { render(parts, i); await wait(speed); }
  };
  const say = async (text, tone) => {
    ans.className = 'intro-a' + (tone ? ' is-' + tone : '');
    ansText.textContent = text;
    gsap.fromTo(ans, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' });
  };
  const unsay = () => gsap.to(ans, { opacity: 0, y: -6, duration: 0.2 });

  function openDoors(fast) {
    if (opened) return;
    opened = true;
    try { sessionStorage.setItem('sc-intro', '1'); } catch (e) {}
    const done = () => {
      intro.style.display = 'none';
      if (lenis) lenis.start();
      document.body.style.overflow = '';
    };
    if (!hasGsap || reduce) {
      intro.style.transition = 'opacity .4s';
      intro.style.opacity = 0;
      heroIn();
      setTimeout(done, 400);
      return;
    }
    gsap.killTweensOf([ans, '.intro-line .w']);
    const k = fast ? 0.55 : 1;
    const tl = gsap.timeline({ onComplete: done });
    tl.to('.caret', { opacity: 0, duration: 0.1 })
      .to('.intro-talk', { scale: 0.94, opacity: 0, filter: 'blur(6px)', duration: 0.45 * k, ease: 'power2.in' })
      .to('.seam', { opacity: 1, scaleY: 1, duration: 0.35 * k, ease: 'expo.out' }, '-=0.1')
      .to('.door--l', { xPercent: -100, duration: 0.95 * k, ease: 'power3.inOut' }, '+=0.05')
      .to('.door--r', { xPercent: 100, duration: 0.95 * k, ease: 'power3.inOut' }, '<')
      .to('.seam', { scaleX: 60, opacity: 0, duration: 0.6 * k, ease: 'power2.out' }, '<')
      .to('.intro-glow', { opacity: 0, duration: 0.4 * k }, '<')
      .add(heroIn, '<0.35')
      .set(intro, { background: 'transparent' }, '<');
  }

  async function runIntro() {
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    if (reduce || !hasGsap) {
      line.innerHTML = 'Are the <span class="w">eggs</span> expired?';
      ans.className = 'intro-a is-warn'; ansText.textContent = 'Not yet. Use them in 2 days.'; ans.style.opacity = 1; ans.style.transform = 'none';
      setTimeout(() => openDoors(true), 1800);
      return;
    }
    try {
      gsap.to('.intro-glow', { opacity: 1, duration: 1.2, ease: 'power2.out' });
      await wait(450);
      await type([['Do we have '], ['cheese', 1], ['?']]);
      await wait(250);
      say('None left. Added to your list.', 'warn');
      await wait(1100);
      // cheese → eggs, like changing your mind mid sentence
      unsay();
      const w = $('.intro-line .w');
      await new Promise((r) => gsap.to(w, { yPercent: -60, opacity: 0, filter: 'blur(8px)', duration: 0.28, ease: 'power2.in', onComplete: r }));
      w.textContent = 'eggs';
      gsap.fromTo(w, { yPercent: 60, opacity: 0, filter: 'blur(8px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' });
      await wait(300);
      say('Yes, 4 eggs. Middle shelf.', 'ok');
      await wait(1200);
      unsay();
      await erase([['Do we have '], ['eggs', 1], ['?']]);
      await type([['Are the eggs '], ['expired', 1], ['?']]);
      await wait(250);
      say('Not yet. Use them in 2 days.', 'warn');
      await wait(1300);
      openDoors(false);
    } catch (e) {
      openDoors(true);
    }
  }

  const skip = () => {
    if (opened) return;
    skipped = true;
    openDoors(true);
  };

  if (seen || !intro) {
    heroIn();
  } else {
    $('#introSkip').addEventListener('click', skip);
    addEventListener('wheel', skip, { passive: true, once: true });
    addEventListener('touchmove', skip, { passive: true, once: true });
    addEventListener('keydown', (e) => { if (['Escape', 'Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) skip(); });
    if (document.fonts && document.fonts.ready) {
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(runIntro);
    } else runIntro();
  }

  pageMotion();
})();
