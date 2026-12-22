(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  try { if (localStorage.getItem('portfolio-motion') === 'off') document.documentElement.classList.add('still'); } catch {}
  const motion = () => window.gsap && !media.matches && !document.documentElement.classList.contains('still');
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
      if (motion()) {
        gsap.fromTo(next, {clipPath:'inset(5% 0% 40% 0%)',y:26}, {y:0,clipPath:'inset(0% 0% 0% 0%)',duration:.48,ease:'power3.out',clearProps:'clipPath,transform',overwrite:true});
        gsap.fromTo(all('.case-copy > *',next),{opacity:0,y:13},{opacity:1,y:0,stagger:.042,duration:.32,delay:.1,overwrite:true,clearProps:'opacity,transform'});
      }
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

  const clock = $('#clock');
  const localClock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit',hour12:false});
  function tick() {
    const now = new Date();
    clock.textContent = localClock.format(now);
    clock.dateTime = now.toISOString();
  }
  tick();
  setInterval(tick, 15000);

  const items = all('.project');
  const stage = $('.exhibit');
  const scenes = all('canvas',stage);
  let current = 0;
  items[0].classList.add('active');
  function select(index) {
    if (index === current) return;
    items[current].classList.remove('active');
    items[index].classList.add('active');
    const incoming = scenes[index];
    const previous = scenes[current];
    current = index;
    scenes.forEach(s => {
      if (s !== incoming && s !== previous) s.style.visibility = 'hidden';
      s.style.zIndex = s === incoming ? '2' : '1';
    });
    incoming.style.visibility = 'visible';
    if (window.gsap) {
      gsap.killTweensOf(scenes);
      gsap.set(previous,{clearProps:'clipPath,transform'});
    }
    if (motion()) {
      gsap.fromTo(incoming, {clipPath:'inset(100% 0% 0% 0%)'}, {
        clipPath:'inset(0% 0% 0% 0%)', duration:.61, ease:'power3.inOut',
        onComplete:() => { previous.style.visibility = 'hidden'; },
        clearProps:'clipPath'
      });
    } else {
      previous.style.visibility='hidden';
      incoming.style.clipPath='none';
    }
    document.dispatchEvent(new Event('scenechange'));
  }
  items.forEach((card, i) => {
    card.addEventListener('pointerenter', () => select(i));
    card.addEventListener('focusin', () => select(i));
  });
  stage.addEventListener('click', () => $('.case-link',items[current]).click());

  if (!window.gsap) return;
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (!motion()) return;
    if (!location.hash || location.hash === '#home') {
      const timeline = gsap.timeline({id:'arrival',defaults:{ease:'power3.out'}});
      timeline.from('.frame',{duration:.97,yPercent:i=>[14,-9,5,-12,14][i],opacity:0,stagger:{each:.082,from:'center'},clearProps:'transform,opacity'},0)
        .from('.intro > *',{opacity:0,y:18,duration:.65,stagger:.068,clearProps:'opacity,transform'},.04)
        .from('.role',{clipPath:'inset(0 96% -18% 0)',duration:.62,clearProps:'clipPath'},.22)
        .from('#ribbon',{opacity:0,duration:1.04},.21);
    }
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(({target,isIntersecting})=>{
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (!motion() || target.getBoundingClientRect().top < 0) return;
        gsap.fromTo(target,{opacity:0,y:23},{opacity:1,y:0,duration:.72,clearProps:'opacity,transform',ease:'power3.out'});
      });
    },{rootMargin:'0px 0px 25px 0px'});
    all('[data-reveal],.section-head,.index').forEach(item=>observer.observe(item));
    return ()=>observer.disconnect();
  });
})();
