(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const motionToggle = document.getElementById('motion-toggle');
  const year = document.getElementById('year');
  const progress = document.getElementById('scroll-progress');
  const visual = document.querySelector('.hero-visual');
  if (year) year.textContent = new Date().getFullYear();
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  function applyTheme(light) {
    root.dataset.theme = light ? 'light' : 'dark';
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(light));
      toggle.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      toggle.firstElementChild.textContent = light ? '☾' : '☼';
    }
  }
  let light = read('rabizul-theme') === 'light';
  applyTheme(light);
  toggle?.addEventListener('click', () => {
    light = !light; applyTheme(light);
    write('rabizul-theme', light ? 'light' : 'dark');
  });

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = read('rabizul-motion') === 'off';
  let observer;
  const revealTargets = Array.from(document.querySelectorAll('.section-heading, .about > div, .card, .process article, .timeline-row, .project-grid article, .photo-heading, .photo-grid figure, .contact-inner'));
  function motionEnabled() { return !paused && !media.matches; }
  function applyMotion() {
    const enabled = motionEnabled();
    root.dataset.motion = enabled ? 'on' : 'off';
    motionToggle.disabled = media.matches;
    motionToggle.setAttribute('aria-pressed', String(!enabled));
    motionToggle.setAttribute('aria-label', media.matches ? 'Motion disabled by your device preference' : enabled ? 'Pause decorative motion' : 'Resume decorative motion');
    motionToggle.firstElementChild.textContent = enabled ? 'Ⅱ' : '▷';
    if (!enabled) {
      observer?.disconnect();
      revealTargets.forEach(el => el.classList.add('is-visible'));
      visual?.style.removeProperty('--tilt-x');
      visual?.style.removeProperty('--tilt-y');
    }
  }
  if (motionEnabled() && 'IntersectionObserver' in window) {
    root.classList.add('motion-ready');
    observer = new IntersectionObserver(entries => {
      entries.forEach(({isIntersecting,target}) => {
        if (isIntersecting) { target.classList.add('is-visible'); observer.unobserve(target); }
      });
    }, {threshold:.08});
    revealTargets.forEach((el,index) => {
      el.style.setProperty('--delay', ((index % 4) * 55) + 'ms');
      el.classList.add('reveal');
      observer.observe(el);
    });
  }
  applyMotion();
  motionToggle?.addEventListener('click', () => {
    paused = !paused;
    write('rabizul-motion', paused ? 'off' : 'on');
    applyMotion();
  });
  media.addEventListener?.('change', applyMotion);

  let scrollTick = false;
  function updateProgress() {
    const total = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progress?.style.setProperty('transform', 'scaleX(' + Math.min(1, Math.max(0,window.scrollY/total)) + ')');
    scrollTick = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollTick) { scrollTick = true; requestAnimationFrame(updateProgress); }
  }, {passive:true});
  updateProgress();
  window.addEventListener('resize', updateProgress, {passive:true});

  if (visual && window.matchMedia('(pointer: fine)').matches) {
    visual.addEventListener('pointermove', event => {
      if (!motionEnabled()) return;
      const rect = visual.getBoundingClientRect();
      visual.style.setProperty('--tilt-x', ((.5-(event.clientY-rect.top)/rect.height)*5).toFixed(2)+'deg');
      visual.style.setProperty('--tilt-y', (((event.clientX-rect.left)/rect.width-.5)*5).toFixed(2)+'deg');
    }, {passive:true});
    visual.addEventListener('pointerleave', () => {
      visual.style.removeProperty('--tilt-x'); visual.style.removeProperty('--tilt-y');
    });
  }
})();
