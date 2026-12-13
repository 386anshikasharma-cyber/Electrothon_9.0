export function startTransition(scope, runtime) {
  const { $, on, raf, dispose } = scope;
  const journey = $('journey'), hero = $('hero');
  const scene = hero.querySelector('.scene'), site = hero.querySelector('.site');
  const about = $('aboutScene'), art = $('aboutArt'), mist = $('mistTransition');
  const content = $('aboutContent'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = (a, b, x) => { const t = clamp((x-a)/(b-a)); return t*t*(3-2*t); };
  const distance = () => Math.max(1, journey.offsetHeight - hero.offsetHeight);
  const readProgress = () => clamp(-journey.getBoundingClientRect().top / distance());
  let progress = readProgress(), target = progress, queued = false, previousTime = null;
  let navigation = null, dirty = true;
  // Measure only on layout changes, not on every animation frame.
  const nav = $('electrothon-nav'), indicator = $('navIndicator');
  const home = $('navHome'), aboutLink = $('navAbout');
  let navMetrics = null;
  function positionIndicator(p) {
    if (!navMetrics) return;
    const [a,b] = navMetrics;
    const mix = (x,y) => x+(y-x)*p;
    indicator.style.transform = `translate3d(${mix(a.x,b.x)}px,${mix(a.y,b.y)}px,0) scaleX(${mix(a.w,b.w)})`;
    indicator.style.opacity = '1';
  }
  function measureIndicator() {
    if (!nav.clientWidth || !home.offsetWidth || !aboutLink.offsetWidth) return;
    navMetrics = [home,aboutLink].map(link=>({x:link.offsetLeft,y:link.offsetTop+link.offsetHeight+5,w:link.offsetWidth}));
    positionIndicator(progress);
  }
  const observer = new ResizeObserver(measureIndicator);
  [nav,home,aboutLink].forEach(el=>observer.observe(el));
  dispose(()=>observer.disconnect());


  function render(p) {
    runtime.progress = p;
    let travel = smooth(0, .67, p), exit = smooth(.02, .25, p);
    let reveal = smooth(.32, .74, p), text = smooth(.57, .90, p);
    let cover = .58 * smooth(.16, .43, p) * (1 - smooth(.55, .82, p));
    if (reduce.matches) {
      travel = 0; cover = 0; reveal = smooth(.20, .48, p); text = smooth(.43, .70, p);
    }
    // Keep the lower scene opaque until the upper scene covers it completely.
    // Fading both layers at once would expose the dark hero background.
    scene.style.opacity = reveal >= 1 ? '0' : '1';
    const tx = -(hero.clientWidth < 650 ? 8 : 17) * travel;
    scene.style.transform = `translate3d(${tx}%,${-5*travel}%,0) scale(${1+.82*travel})`;
    site.style.opacity = String(1-exit);
    site.style.transform = `translateY(${-22*exit}px)`;
    site.inert = exit > .98;
    site.setAttribute('aria-hidden', String(exit > .98));
    hero.classList.toggle('journey-active', exit > .95);
    hero.style.setProperty('--court-reveal', String(reveal));
    mist.style.opacity = String(cover);
    mist.style.visibility = cover > .001 ? 'visible' : 'hidden';
    about.style.opacity = String(reveal);
    about.classList.toggle('visible', reveal > .002);
    art.style.setProperty('--court-entry-scale', String(1.055-.025*smooth(.64,1,p)));
    content.style.opacity = String(text);
    content.style.setProperty('--about-copy-first', String(reduce.matches?1:smooth(.63,.85,p)));
    content.style.setProperty('--about-copy-second', String(reduce.matches?1:smooth(.69,.94,p)));
    content.style.visibility = text > .005 ? 'visible' : 'hidden';
    content.style.transform = `translateY(${-42-8*text}%)`;
    content.style.pointerEvents = text > .95 ? 'auto' : 'none';
    content.inert = text <= .95;
    content.setAttribute('aria-hidden', String(text <= .95));
    home.setAttribute('aria-current', String(p < .5));
    aboutLink.setAttribute('aria-current', String(p >= .5));
    positionIndicator(p);
  }

  // One frame scheduler for manual scroll and navbar navigation. No wheel hijacking.
  function request() {
    if (!queued) { queued = true; raf(frame); }
  }
  function frame(now) {
    queued = false;
    const dt = previousTime === null ? 16.67 : Math.min(64, Math.max(0, now-previousTime));
    previousTime = now;
    if (navigation) {
      const n = navigation;
      if (n.started === null) n.started = now;
      const t = clamp((now-n.started)/n.duration);
      const ease = smooth(0,1,t);
      window.scrollTo({top:n.from+(n.to-n.from)*ease,behavior:'instant'});
      target = readProgress();
      // Also ease the visual progress from its current value if a click interrupts a scroll.
      progress = n.visualFrom+(n.visualTo-n.visualFrom)*ease;
      if (t === 1) { navigation = null; progress = target; }
      render(progress);
    } else {
      target = readProgress();
      const old = progress;
      // Time-based exponential smoothing: same response on 60 Hz and 120 Hz displays.
      progress = reduce.matches ? target : progress+(target-progress)*(1-Math.exp(-dt/105));
      if (Math.abs(target-progress) < .002) progress = target;
      if (dirty || progress !== old) render(progress);
    }
    dirty = false;
    if (navigation || progress !== target) request();
    else previousTime = null;
  }
  function cancelNavigation() { navigation = null; request(); }
  function go(end) {
    const from = window.scrollY;
    const to = journey.getBoundingClientRect().top+from+(end?distance():0);
    if (reduce.matches) {
      navigation = null;
      window.scrollTo({top:to,behavior:'instant'});
      progress = target = readProgress(); render(progress); return;
    }
    const visualTo = end ? 1 : 0;
    const fraction = Math.min(1, Math.max(Math.abs(to-from)/distance(), Math.abs(visualTo-progress)));
    navigation = {from,to,visualFrom:progress,visualTo,duration:Math.max(280,1100*fraction),started:null};
    request();
  }
  for (const event of ['wheel','touchstart','pointerdown']) on(window,event,cancelNavigation,{passive:true});
  on(window,'keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) cancelNavigation();
  });
  function refresh() { navigation = null; dirty = true; request(); }
  on(window,'scroll',request,{passive:true});
  on(window,'resize',refresh);
  on(document,'fullscreenchange',refresh);
  on(reduce,'change',refresh);
  const syncPause = () => { hero.classList.toggle('motion-paused',$('pause').checked); dirty=true; request(); };
  on($('pause'),'change',syncPause);
  on($('reset'),'click',syncPause);
  dispose(() => { navigation = null; runtime.navigate = null; });
  runtime.navigate = go;
  render(progress);
  measureIndicator();
}
