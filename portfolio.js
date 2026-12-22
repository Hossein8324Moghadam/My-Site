(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => window.gsap && !media.matches;
  const menu = $('.menu');
  const nav = $('#nav');
  const lang = $('.language');
  const altUrl = lang.getAttribute('href');
  const links = all('a:not(.mobile-contact)', nav);
  const sections = links.map(a => $(a.hash));
  const topbar = $('header');
  const cases = all('dialog');
  let openCase, trigger, scheduled, statusTimer;

  function setMenu(show) {
    nav.classList.toggle('open', show);
    menu.setAttribute('aria-expanded', String(show));
    if (show) links[0].focus({preventScroll:true});
    if (show && motion()) {
      gsap.fromTo(nav, {opacity:0, y:-9}, {opacity:1, y:0, duration:.23, clearProps:'opacity,transform', overwrite:true});
    }
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!topbar.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));
  function position() {
    scheduled = false;
    const edge = topbar.offsetHeight + Math.min(innerHeight * .3, 240);
    const active = sections.reduce((cur, sec, i) => sec.getBoundingClientRect().top <= edge ? i : cur, 0);
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    const tail = $('#contact').getBoundingClientRect();
    const id = tail.bottom <= innerHeight+2 ? '#contact' : active ? links[active].hash : '';
    lang.setAttribute('href', altUrl + (openCase ? '#' + openCase.id : id));
  }
  function queuePosition() {
    if (!scheduled) {
      requestAnimationFrame(position);
      scheduled = true;
    }
  }
  addEventListener('scroll', queuePosition, {passive:true});
  addEventListener('resize', queuePosition);
  position();

  // Project URLs stay shareable, and browser Back dismisses an open project.
  function showProject() {
    const next = cases.find(d => '#' + d.id === location.hash);
    if (openCase === next) return;
    if (openCase) {
      openCase.close();
      if (trigger) trigger.focus({preventScroll:true});
      trigger = null;
    }
    openCase = next;
    if (next) {
      trigger = $('.case-link[href="#' + next.id + '"]');
      next.showModal();
      next.scrollTop = 0;
      if (motion()) gsap.fromTo(next, {y:24,opacity:.3}, {y:0,opacity:1, duration:.34, ease:'power3.out', clearProps:'opacity,transform',overwrite:true});
    }
    queuePosition();
  }
  function dismiss() {
    if (history.state?.fromProjectGrid) {
      history.back();
    } else {
      history.replaceState(null, '', '#projects');
      showProject();
      $('#projects').scrollIntoView({behavior:'instant'});
    }
  }
  all('.case-link').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    history.pushState({fromProjectGrid:true},'',link.hash);
    showProject();
  }));
  cases.forEach(dialog => {
    $('.dismiss',dialog).addEventListener('click', dismiss);
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    dialog.addEventListener('click', event => { if (event.target === dialog) dismiss(); });
  });
  addEventListener('hashchange', showProject);
  addEventListener('popstate', showProject);
  showProject();
  if (location.hash === '#education') $('#about').scrollIntoView({behavior:'instant'});

  $('#copy').addEventListener('click', async event => {
    const button = event.currentTarget;
    const address = $('.mail-line a');
    try {
      await navigator.clipboard.writeText(address.textContent);
      button.classList.add('done');
      $('#feedback').textContent = button.dataset.done;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('#feedback').textContent = button.dataset.fail;
    }
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      button.classList.remove('done');
      $('#feedback').textContent = '';
    }, 2600);
  });

  // Everything remains visible if JavaScript, the animation library or motion is disabled.
  if (!window.gsap) return;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (!location.hash || location.hash === '#home') {
      const opening = gsap.timeline({defaults:{ease:'power3.out'}});
      opening.from('.disc', {scale:.78, opacity:.5, duration:.86},0)
        .from('.portrait',{opacity:0, yPercent:4, duration:.7, clearProps:'opacity,transform'},.045)
        .from('.intro > *', {opacity:0, y:18, stagger:.067, duration:.56,clearProps:'opacity,transform'},.025)
        .from('.aster .spark',{rotation:-75, scale:.4, duration:.95, ease:'back.out(1.65)'},.12)
        .from('.dots',{opacity:0,x:18,duration:.55},.22)
        .from('.brush',{scaleX:0,duration:.54},.4)
        .from('.signature',{clipPath:'inset(0 100% -30% -10%)',duration:.86},.44);
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        if (el.getBoundingClientRect().top < 0) continue;
        const index = el.classList.contains('project') && innerWidth > 760 ? all('.project').indexOf(el) : 0;
        gsap.fromTo(el,{opacity:0,y:20},{opacity:1,y:0,duration:.64,delay:index*.08,ease:'power3.out',clearProps:'opacity,transform'});
      }
    },{rootMargin:'0px 0px 20px 0px'});
    all('[data-reveal]').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  });
  mm.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
    const art = $('.art');
    const moveX = gsap.quickTo('.disc','x',{duration:.7,ease:'power3.out'});
    const moveY = gsap.quickTo('.dots','y',{duration:.8,ease:'power3.out'});
    const rotate = gsap.quickTo('.aster','rotation',{duration:.7,ease:'power3.out'});
    const handlers = [];
    function on(el, type, fn) {
      el.addEventListener(type, fn);
      handlers.push(() => el.removeEventListener(type, fn));
    }
    on(art,'pointermove', e => {
      const b = art.getBoundingClientRect();
      const dx = (e.clientX - b.left) / b.width - .5;
      const dy = (e.clientY - b.top) / b.height - .5;
      moveX(dx * 22);
      moveY(-dy * 28);
      rotate(12 + dx*48 - dy*32);
    });
    on(art,'pointerleave', () => {moveX(0);moveY(0);rotate(12);});
    all('.case-link').forEach(link => {
      const zoom = gsap.to($('img',link),{scale:1.055,duration:.6,ease:'power2.inOut',paused:true});
      const spin = gsap.quickTo($('.more svg',link),'rotation',{duration:.48,ease:'power3.out'});
      on(link,'pointerenter', () => {zoom.play();spin(90);});
      on(link,'pointerleave', () => {zoom.reverse();spin(0);});
    });
    return () => handlers.forEach(off => off());
  });
})();
