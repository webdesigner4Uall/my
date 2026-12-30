(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const motionToggle = document.getElementById('motion-toggle');
  const year = document.getElementById('year');
  const video = document.getElementById('hero-motion');
  const videoToggle = document.getElementById('video-toggle');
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
  function updateVideoButton() {
    if (!video || !videoToggle) return;
    const playing = !video.paused;
    videoToggle.textContent = playing ? 'Pause ❚❚' : 'Play ▷';
    videoToggle.setAttribute('aria-pressed', String(playing));
    videoToggle.setAttribute('aria-label', playing ? 'Pause motion portrait' : 'Play motion portrait');
  }
  function syncVideo() {
    if (!video) return;
    if (motionEnabled() && !document.hidden) video.play().catch(updateVideoButton);
    else video.pause();
    updateVideoButton();
  }
  function applyMotion() {
    const enabled = motionEnabled();
    root.dataset.motion = enabled ? 'on' : 'off';
    motionToggle.disabled = media.matches;
    motionToggle.setAttribute('aria-pressed', String(!enabled));
    motionToggle.setAttribute('aria-label', media.matches ? 'Motion disabled by your device preference' : enabled ? 'Pause decorative motion' : 'Resume decorative motion');
    motionToggle.firstElementChild.textContent = enabled ? 'Ⅱ' : '▷';
    syncVideo();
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
  function toggleMotion() {
    paused = !paused;
    write('rabizul-motion', paused ? 'off' : 'on');
    applyMotion();
  }
  if (video && videoToggle) {
    video.addEventListener('play', updateVideoButton);
    video.addEventListener('pause', updateVideoButton);
    video.addEventListener('error', () => video.parentElement.classList.add('video-error'));
    videoToggle.addEventListener('click', () => {
      if (media.matches) {
        if (video.paused) video.play().catch(updateVideoButton);
        else video.pause();
      } else toggleMotion();
    });
    document.addEventListener('visibilitychange', syncVideo);
  }
  applyMotion();
  motionToggle?.addEventListener('click', toggleMotion);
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

(() => {
  const mini = document.getElementById('mini-me');
  const sprite = mini?.querySelector('.mini-sprite');
  if (!mini || !sprite || !sprite.animate) return;
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = -10000, previousSection = null, direction = 1, action = null;
  function flip(force=false) {
    if (reduced.matches || root.dataset.motion !== 'on') return;
    const now = performance.now();
    if (!force && now-last < 2100) return;
    last = now;
    direction *= -1;
    action?.cancel();
    sprite.style.animationPlayState='paused';
    action=sprite.animate([
      {transform:'translateY(0) scale(1)',offset:0},
      {transform:'translateY(5px) scale(1.04,.9)',offset:.15},
      {transform:'translateY(-43px) rotate('+90*direction+'deg) scale(.98)',offset:.36},
      {transform:'translateY(-65px) rotate('+220*direction+'deg) scale(.91)',offset:.56},
      {transform:'translateY(-11px) rotate('+360*direction+'deg) scale(1)',offset:.84},
      {transform:'translateY(0) rotate('+360*direction+'deg) scale(1.06,.94)',offset:.94},
      {transform:'translateY(0) rotate('+360*direction+'deg) scale(1)',offset:1}
    ],{duration:860,easing:'linear',fill:'none'});
    action.onfinish=()=>{sprite.style.animationPlayState='';};
    action.oncancel=()=>{sprite.style.animationPlayState='';};
  }
  mini.addEventListener('click',()=>flip(true));
  let frame=false;
  function checkSection(){
    frame=false;
    const current=Array.from(document.querySelectorAll('main section[id]')).find(section=>{
      const r=section.getBoundingClientRect();return r.top<=window.innerHeight*.42&&r.bottom>window.innerHeight*.42;
    });
    if (current && previousSection && current.id!==previousSection) flip();
    if (current) previousSection=current.id;
  }
  window.addEventListener('scroll',()=>{if(!frame){frame=true;requestAnimationFrame(checkSection)}},{passive:true});
  checkSection();
})();
