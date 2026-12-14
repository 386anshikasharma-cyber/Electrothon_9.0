export function startCourtyard(scope,runtime){

const {$,on,raf}=scope;const hero=$('hero'),scene=$('aboutScene'),art=$('aboutArt'),canvas=$('courtyardCanvas'),ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!ctx)return;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let seed=927;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function fogTexture(){const c=make(384,128),g=c.getContext('2d'),im=g.createImageData(c.width,c.height);let grids=[[5,3],[11,6],[24,12]].map(([a,b])=>({a,b,n:Array.from({length:(a+1)*(b+1)},rand)}));function noise(q,u,v){let x=u*q.a,y=v*q.b,i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j;f=f*f*(3-2*f);k=k*k*(3-2*k);let n=j*(q.a+1)+i;return (q.n[n]*(1-f)+q.n[n+1]*f)*(1-k)+(q.n[n+q.a+1]*(1-f)+q.n[n+q.a+2]*f)*k}for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){let u=x/c.width,v=y/c.height,edge=Math.pow(Math.sin(Math.PI*u),1.5)*Math.pow(Math.sin(Math.PI*v),1.35),n=grids.reduce((s,q,i)=>s+noise(q,u,v)*[.55,.30,.15][i],0),k=(y*c.width+x)*4;im.data[k]=176;im.data[k+1]=194;im.data[k+2]=221;im.data[k+3]=Math.round(edge*Math.pow(n,1.35)*255)}g.putImageData(im,0,0);return c}

const fogs=Array.from({length:4},fogTexture);
let w=1,h=1,ratio=1,t=0,last=0,lastDraw=0,dirty=true,wasActive=false,px=0,py=0,mx=0,my=0,cx=.5,cy=.65,inside=false,windX=0,windY=0,targetX=0,targetY=0,lastPointer=null,impulse=0,gustX=1,gustY=0,scrollX=0;
const banks=Array.from({length:10},(_,i)=>({x:i/10,y:.48+rand()*.34,width:.52+rand()*.52,height:.10+rand()*.15,speed:24+rand()*30,phase:rand()*6.28,depth:.5+rand()*.8,alpha:.67+rand()*.25,dx:0,dy:0}));
const motes=Array.from({length:34},()=>({x:rand(),y:.28+rand()*.63,s:.6+rand()*1.05,phase:rand()*6.28,vx:7+rand()*13,vy:-4+rand()*6,dx:0,dy:0}));
// Upper and middle drifting banks reuse the existing textures and pointer response.
// Keep the original ten ground banks and their motion unchanged.
for (const [i,y,width,height,alpha] of [[0,-.24,1.35,.58,.35],[1,-.07,1.12,.52,.32],[2,.12,1.28,.50,.35],[3,.29,1.15,.46,.38],[4,.40,1.3,.45,.28]]) {
  banks.push({x:i*.237,y,width,height,speed:12+i*3,phase:i*1.7,depth:.45+i*.08,alpha,dx:0,dy:0});
}
function resize(){w=Math.max(1,hero.clientWidth);h=Math.max(1,hero.clientHeight);ratio=Math.min(1,1100/w,700/h);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);dirty=true;}
function frame(ms){raf(frame);const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;const active=scene.classList.contains('visible')&&art.complete&&art.naturalWidth&&!document.hidden;
canvas.classList.toggle('active',!!active);if(!active){if(wasActive){art.style.transform='';ctx.clearRect(0,0,canvas.width,canvas.height)}wasActive=false;return;}
const paused=$('pause').checked||reduce.matches,motion=+$('strength').value/100,den=+$('density').value/100,p=runtime.progress||0;
if(!wasActive){dirty=true;wasActive=true;}if(paused&&!dirty&&frame.p===p)return;frame.p=p;
const k=1-Math.exp(-dt*5.5),windK=1-Math.exp(-dt*3.4),par=$('parallax').checked,drift=$('drift').checked;
if(!paused){t+=dt;px=lerp(px,par&&inside?mx:0,k);py=lerp(py,par&&inside?my:0,k);targetX*=Math.exp(-dt*3);targetY*=Math.exp(-dt*3);windX=lerp(windX,targetX,windK);windY=lerp(windY,targetY,windK);impulse*=Math.exp(-dt*1.35);scrollX+=dt*(windX+gustX*impulse)*42;}else{px=py=0;}
// Only one rigid transform affects the photograph. No mesh or region warps.
const entry=1.055-.025*clamp((p-.64)/.36,0,1),zoom=paused?entry:Math.max(entry,1.025+.042*motion+(drift?.009*motion*(.5+.5*Math.sin(t*.6)):0));
const ax=paused?0:(-px*Math.min(31,w*.022)+(drift?Math.sin(t*.55)*9:0))*motion,ay=paused?0:(-py*Math.min(21,h*.022)+(drift?Math.cos(t*.43)*6:0))*motion;
const dx=clamp(ax,-w*(zoom-1)/2+.01,w*(zoom-1)/2-.01),dy=clamp(ay,-h*(zoom-1)/2+.01,h*(zoom-1)/2-.01);
art.style.transform=`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
if(!dirty&&ms-lastDraw<1000/45)return;lastDraw=ms;dirty=false;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);if(paused)return;
const respond=$('courtResponse').checked&&$('wind').checked&&motion>0, breeze=$('courtBreeze').checked,wx=respond?windX+gustX*impulse:0,wy=respond?windY+gustY*impulse:0;
const radius=Math.max(100,Math.min(w,h)*.32),mouseX=cx*w,mouseY=cy*h;
if($('fog').checked&&den>0){for(let i=0;i<banks.length;i++){const b=banks[i],ww=w*b.width,hh=h*b.height,period=w+ww;let base=((b.x*period+t*b.speed*motion*(breeze?1:0)+(respond?scrollX*b.depth:0))%period+period)%period-ww;let y=h*b.y+Math.sin(t*.44+b.phase)*h*.023*motion*(breeze?1:0);let centerX=base+ww*.5,centerY=y+hh*.5;let ux=centerX-mouseX,uy=centerY-mouseY,dist=Math.hypot(ux,uy),f=respond&&inside?Math.exp(-dist*dist/(radius*radius*2)):0;
let tx=(wx*65+(dist>1?ux/dist:0)*48*f)*f*motion,ty=(wy*42+(dist>1?uy/dist:0)*27*f)*f*motion;b.dx=lerp(b.dx,tx,.13);b.dy=lerp(b.dy,ty,.13);ctx.globalAlpha=clamp(b.alpha*den*(1+Math.min(impulse,1.5)*.23),0,1);let x=base+b.dx-px*20*b.depth*motion,y2=y+b.dy-py*13*b.depth*motion;ctx.drawImage(fogs[i%4],x,y2,ww,hh);ctx.drawImage(fogs[i%4],x+period,y2,ww,hh);}}
if($('dust').checked){for(const z of motes){let x=((z.x*w+t*z.vx*motion*(breeze?1:0)+(respond?scrollX*.7:0))%w+w)%w,y=z.y*h+Math.sin(t*.6+z.phase)*13*motion;let dx0=x-mouseX,dy0=y-mouseY,d=Math.hypot(dx0,dy0),f=respond&&inside?Math.exp(-d*d/(radius*radius*.6)):0;z.dx=lerp(z.dx,(wx*55+dx0/(d||1)*38)*f*motion,.16);z.dy=lerp(z.dy,(wy*35+dy0/(d||1)*38)*f*motion,.16);ctx.globalAlpha=(.12+.30*(.5+.5*Math.sin(t*.9+z.phase)))*Math.min(1,motion+.2);ctx.fillStyle='#d9e4f4';ctx.beginPath();ctx.arc(x+z.dx-px*12*motion,y+z.dy-py*9*motion,z.s,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;
}
on(hero,'pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();cx=clamp((e.clientX-r.left)/r.width,0,1);cy=clamp((e.clientY-r.top)/r.height,0,1);mx=cx*2-1;my=cy*2-1;inside=true;if(lastPointer&&$('wind').checked&&$('courtResponse').checked){targetX=clamp(targetX+(e.clientX-lastPointer.x)*.025,-3,3);targetY=clamp(targetY+(e.clientY-lastPointer.y)*.025,-2,2);}lastPointer={x:e.clientX,y:e.clientY};});
on(hero,'pointerleave',()=>{inside=false;mx=my=0;lastPointer=null;});
on(hero,'pointerdown',e=>{if((runtime.progress||0)<.65||e.target.closest('button,a,input,select,.panel,.nav')||!$('wind').checked||!$('courtResponse').checked||$('pause').checked||reduce.matches)return;gustX=mx<0?-1:1;gustY=-.25;impulse=clamp(impulse+2.1,0,3);});
on(window,'resize',resize);on($('panel'),'input',()=>{dirty=true;if(!$('wind').checked||!$('courtResponse').checked){targetX=targetY=windX=windY=impulse=0;}});on($('reset'),'click',()=>{$('courtResponse').checked=$('courtBreeze').checked=true;dirty=true;});on(reduce,'change',()=>{dirty=true;});resize();raf(frame);

}
