export function startTransition(scope,runtime){
const {$,on,raf,dispose}=scope;const journey=$('journey'),hero=$('hero'),scene=hero.querySelector('.scene'),site=hero.querySelector('.site'),about=$('aboutScene'),art=$('aboutArt'),mist=$('mistTransition'),content=$('aboutContent'),reduce=matchMedia('(prefers-reduced-motion: reduce)');let queued=false;const clamp=x=>Math.min(1,Math.max(0,x)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};const distance=()=>Math.max(1,journey.offsetHeight-hero.offsetHeight);let navGeneration=0;
// Use the existing scroll-driven timeline, but pace navbar clicks consistently.
function cancelNavigation(){navGeneration++;}
function go(end){
  const generation=++navGeneration;
  const from=window.scrollY;
  const target=journey.getBoundingClientRect().top+from+(end?distance():0);
  const delta=target-from;
  if(reduce.matches||Math.abs(delta)<2){window.scrollTo({top:target,behavior:'instant'});update();return;}
  const duration=Math.max(280,1100*Math.min(1,Math.abs(delta)/distance()));
  let started;
  function tick(now){
    if(generation!==navGeneration)return;
    if(started===undefined)started=now;
    const t=clamp((now-started)/duration);
    // Soft acceleration/deceleration, with enough time for the gate and fog.
    const eased=t*t*(3-2*t);
    window.scrollTo({top:from+delta*eased,behavior:'instant'});
    update();
    if(t<1)raf(tick);
  }
  raf(tick);
}
for(const event of ['wheel','touchstart','pointerdown'])on(window,event,cancelNavigation,{passive:true});
on(window,'keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))cancelNavigation();});
on(window,'resize',cancelNavigation);
on(reduce,'change',cancelNavigation);
dispose(cancelNavigation);runtime.navigate=go;function update(){queued=false;const p=clamp(-journey.getBoundingClientRect().top/distance());runtime.progress=p;let travel=smooth(0,.53,p),exit=smooth(.02,.19,p),cover=smooth(.27,.43,p)*(1-smooth(.54,.72,p)),reveal=smooth(.43,.54,p),text=smooth(.62,.85,p);if(reduce.matches){travel=0;cover=0;reveal=smooth(.20,.48,p);text=smooth(.43,.70,p)}const tx=-(hero.clientWidth<650?12:29)*travel,ty=-10*travel;scene.style.transform=`translate3d(${tx}%,${ty}%,0) scale(${1+1.65*travel})`;scene.style.opacity=String(1-reveal);site.style.opacity=String(1-exit);site.style.transform=`translateY(${-30*exit}px)`;site.inert=exit>.98;site.setAttribute('aria-hidden',String(exit>.98));hero.classList.toggle('journey-active',exit>.95);hero.style.setProperty('--court-reveal',String(reveal));mist.style.opacity=String(cover);mist.style.visibility=cover>.001?'visible':'hidden';about.style.opacity=String(reveal);about.classList.toggle("visible",reveal>.02);art.style.setProperty('--court-entry-scale',String(1.055-.025*smooth(.64,1,p)));content.style.opacity=String(text);content.style.setProperty('--about-copy-first',String(reduce.matches?1:smooth(.66,.88,p)));content.style.setProperty('--about-copy-second',String(reduce.matches?1:smooth(.72,.94,p)));content.style.visibility=text>.005?'visible':'hidden';content.style.transform=`translateY(${-42-8*text}%)`;content.style.pointerEvents=text>.95?'auto':'none';content.inert=text<=.95;content.setAttribute('aria-hidden',String(text<=.95));$('navHome').setAttribute('aria-current',String(p<.8));$('navAbout').setAttribute('aria-current',String(p>=.8));}
function request(){if(!queued){queued=true;raf(update)}}
on(window,'scroll',request,{passive:true});on(window,'resize',request);on(document,'fullscreenchange',request);on(reduce,'change',request);on($('pause'),'change',()=>{hero.classList.toggle('motion-paused',$('pause').checked);request()});on($('reset'),'click',()=>{hero.classList.toggle('motion-paused',$('pause').checked);request()});dispose(()=>{runtime.navigate=null});update();

}
