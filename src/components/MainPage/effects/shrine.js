export function startShrine(scope,runtime){

const {$,on,raf,dispose}=scope;const hero=$('hero'), base=$('base'), dc=$('depth'), fc=$('fx'), ctx=fc.getContext('2d',{alpha:true});const ids=['fog','leaves','light','dust','parallax','drift','wind','pause'];const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches; if(reduced)$('pause').checked=true;
if(!ctx)return;
const state={w:1,h:1,dpr:1,iw:1672,ih:941,px:0,py:0,mx:0,my:0,time:0,last:0,s:1,windX:0,windY:0,windTargetX:0,windTargetY:0,windOffsetX:0,gust:0,cursorX:-1000,cursorY:-1000,active:false};let renderer=null;
function glRenderer(){const gl=dc.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)return null;const vert=`attribute vec2 a;varying vec2 uv;void main(){uv=vec2((a.x+1.0)*.5,(1.0-a.y)*.5);gl_Position=vec4(a,0.,1.);}`;
// Rigid camera translation: every texture coordinate moves by the same amount.
// Fog, leaves, dust and lantern glow remain independently animated on the overlay.


const frag = `
precision mediump float;

varying vec2 uv;
uniform sampler2D tex;
uniform vec2 crop;
uniform vec2 shift;

void main() {
  vec2 p = (uv - 0.5) * crop + 0.5;
  vec2 q = p + shift * 0.78;

  vec4 source = texture2D(tex, clamp(q, 0.001, 0.999));
  vec3 color = source.rgb;

  // Restrict enhancement to the left forest.
  float horizontalMask =
    1.0 - smoothstep(0.16, 0.57, q.x);

  // Keep the upper canopy and lower foreground natural.
  float verticalMask =
    smoothstep(0.12, 0.34, q.y) *
    (1.0 - smoothstep(0.84, 0.98, q.y));

  float mask = horizontalMask * verticalMask;

  // Recover detail primarily in darker forest regions.
  float luminance = dot(
    color,
    vec3(0.299, 0.587, 0.114)
  );

  float shadowMask =
    1.0 - smoothstep(0.10, 0.48, luminance);

  // Soft shadow lift with a restrained cool tint.
  float lift = mask * shadowMask * 0.13;

  color += vec3(0.55, 0.67, 0.78) * lift;

  // Slightly improve separation in the forest.
  float contrast = 1.0 + mask * 0.12;
  color = (color - 0.5) * contrast + 0.5;

  gl_FragColor = vec4(
    clamp(color, 0.0, 1.0),
    source.a
  );
}`;

function shader(type,s){const o=gl.createShader(type);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('shader link');gl.useProgram(prog);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let loc=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);let texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,base);let uc=gl.getUniformLocation(prog,'crop'),us=gl.getUniformLocation(prog,'shift');dispose(()=>{gl.deleteTexture(texture);gl.deleteBuffer(b);gl.deleteProgram(prog)});dc.style.opacity=1;return {draw(cx,cy,sx,sy){gl.viewport(0,0,dc.width,dc.height);gl.uniform2f(uc,cx,cy);gl.uniform2f(us,sx,sy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}}
function resize(){let r=hero.getBoundingClientRect();state.w=r.width;state.h=r.height;state.dpr=Math.min(devicePixelRatio||1,1.5);for(const canvas of [dc,fc]){canvas.width=Math.round(r.width*state.dpr);canvas.height=Math.round(r.height*state.dpr)}ctx.setTransform(state.dpr,0,0,state.dpr,0,0);state.s=Math.max(r.width/state.iw,r.height/state.ih)*1.22;}
function rnd(seed){let a=seed>>>0;return ()=>{a=(1664525*a+1013904223)>>>0;return a/4294967296}}const rand=rnd(9721);const palette=['#9e3e25','#b35630','#703123','#c3793d','#a24c2c'];const particles=Array.from({length:64},()=>({x:rand(),y:rand(),size:4+rand()*17,depth:.35+rand()*.85,speed:18+rand()*34,phase:rand()*6.283,spin:(rand()-.5)*2.0,color:palette[Math.floor(rand()*palette.length)]}));const motes=Array.from({length:22},()=>({x:rand(),y:rand(),phase:rand()*6.28,v:rand()*4+2,r:rand()*1.1+.4}));
// Soft multi-octave fog texture with transparent edges, generated locally, not an image request.
function fogTexture(seed){const rr=rnd(seed),c=document.createElement('canvas');c.width=384;c.height=160;const z=c.getContext('2d'),d=z.createImageData(c.width,c.height);let grids=[ [5,3],[10,6],[22,12],[45,25] ].map(([w,h])=>({w,h,a:Array.from({length:(w+1)*(h+1)},rr)}));function value(g,u,v){let x=u*g.w,y=v*g.h,i=Math.floor(x),j=Math.floor(y),f=x-i,k=y-j;f=f*f*(3-2*f);k=k*k*(3-2*k);let n=j*(g.w+1)+i,a=g.a;return (a[n]*(1-f)+a[n+1]*f)*(1-k)+(a[n+g.w+1]*(1-f)+a[n+g.w+2]*f)*k}for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){let u=x/c.width,v=y/c.height,env=Math.pow(Math.max(0,1-((u-.5)/.5)**2),1.6)*Math.pow(Math.max(0,1-((v-.5)/.5)**2),2.2);let n=grids.reduce((s,g,i)=>s+value(g,u,v)*[.51,.27,.15,.07][i],0);let a=env*Math.max(0,(n-.22)/.78);let k=(y*c.width+x)*4;d.data[k]=116;d.data[k+1]=153;d.data[k+2]=175;d.data[k+3]=Math.round(a*210)}z.putImageData(d,0,0);return c}const fogs=[fogTexture(97),fogTexture(162),fogTexture(905)];
function map(u,v,sx,sy){const {w,h,s,iw,ih}=state;return [w/2+(u-.5-sx*.78)*iw*s,h/2+(v-.5-sy*.78)*ih*s]}
const lanterns=[[.944,.606,.058,.6],[.56,.65,.038,.45],[.73,.65,.023,.4],[.878,.64,.023,.4],[.797,.622,.012,.28]];

function glow(x, y, r, a) {
  const gradient = ctx.createRadialGradient(
    x, y, 0,
    x, y, r
  );

  gradient.addColorStop(0, `rgba(255,224,153,${a})`);
  gradient.addColorStop(0.12, `rgba(255,183,85,${a * 0.8})`);
  gradient.addColorStop(0.38, `rgba(255,139,48,${a * 0.32})`);
  gradient.addColorStop(1, 'rgba(255,126,30,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function leaf(p,x,y,t,size){ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+t*p.spin);ctx.scale(size*(.38+.62*Math.abs(Math.cos(t*.85+p.phase))),size);ctx.beginPath();[[0,-1],[.13,-.32],[.54,-.76],[.42,-.16],[.93,-.33],[.62,.15],[.24,.36],[.39,.67],[.08,.52],[0,.86],[-.09,.52],[-.39,.67],[-.24,.36],[-.62,.15],[-.93,-.33],[-.42,-.16],[-.54,-.76],[-.13,-.32]].forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=p.color;ctx.fill();ctx.strokeStyle='#d69a6240';ctx.lineWidth=.075;ctx.beginPath();ctx.moveTo(0,-.83);ctx.lineTo(0,1.06);ctx.stroke();ctx.restore()}
const wrap=(v,n)=>((v%n)+n)%n;
function frame(ms){let dt=state.last?Math.min((ms-state.last)/1000,.05):0;state.last=ms;if(document.hidden||window.scrollY>window.innerHeight||runtime.progress>.79){raf(frame);return;}const paused=$('pause').checked;let motion=+$('strength').value/100;if(!paused)state.time+=dt;let t=state.time;let aimx=!paused&&$('parallax').checked?state.mx:0,aimy=!paused&&$('parallax').checked?state.my:0;state.px+=(aimx-state.px)*Math.min(dt*5.5,1);state.py+=(aimy-state.py)*Math.min(dt*5.5,1);let drift=$('drift').checked&&!paused?1:0;let sx=(state.px*.052+Math.sin(t*.38)*.015*drift)*motion,sy=(state.py*.033+Math.sin(t*.28)*.008*drift)*motion;let {w,h}=state;let zoom=1.22+(drift?.028*(1+Math.sin(t*.33))*motion:0);state.s=Math.max(w/state.iw,h/state.ih)*zoom;let s=state.s,cx=w/(state.iw*s),cy=h/(state.ih*s);let windEnabled=$('wind').checked&&!paused&&motion>0;if(!paused){state.gust*=Math.exp(-dt*1.1);state.windTargetX*=Math.exp(-dt*2.8);state.windTargetY*=Math.exp(-dt*2.8);state.windX+=((windEnabled?state.windTargetX:0)-state.windX)*Math.min(dt*4,1);state.windY+=((windEnabled?state.windTargetY:0)-state.windY)*Math.min(dt*4,1);state.windOffsetX+=dt*(windEnabled?(state.windX+state.gust*110)*motion:0)}let gust=windEnabled?state.gust:0;
if(renderer)renderer.draw(cx,cy,sx,sy);else base.style.transform=`translate(${-sx*state.iw*s*.78}px,${-sy*state.ih*s*.78}px) scale(${zoom})`;
ctx.clearRect(0,0,w,h);

if ($('fog').checked) {
  const den = +$('density').value / 100;

  ctx.save();

  // Three distinct atmospheric depths:
  // distant mist, middle mist and foreground wisps.
  const layers = [
    { speed: 9,  width: 0.78, height: 0.24, alpha: 0.20, y: 0.25, wind: 0.12 },
    { speed: 15, width: 0.72, height: 0.29, alpha: 0.20, y: 0.39, wind: 0.22 },
    { speed: 23, width: 0.66, height: 0.34, alpha: 0.24, y: 0.54, wind: 0.34 }
  ];

  layers.forEach((layer, index) => {
    const texture = fogs[index];
    const width = w * layer.width;
    const height = h * layer.height;
    const period = w + width;

    // Independent movement for each depth.
    const offset =
      t * layer.speed * motion +
      state.windOffsetX * layer.wind;

    const x = wrap(
      index * period * 0.37 + offset,
      period
    ) - width;

    // Gentle vertical movement.
    const breathing =
      Math.sin(t * (0.28 + index * 0.09) + index * 2) *
      h * 0.018;

    const y =
      h * layer.y +
      breathing;

    // Gradual density changes.
    const variation =
      0.82 +
      Math.sin(t * (0.32 + index * 0.08) + index * 1.7) * 0.18;

    ctx.globalAlpha =
      Math.min(0.65, layer.alpha * den * variation * (1 + gust * 0.25));

    // Slightly different movement relative to the camera.
    const parallaxX =
      state.px * (12 + index * 13);

    ctx.drawImage(
      texture,
      x - parallaxX,
      y - state.py * (7 + index * 5),
      width,
      height
    );

    // Wrap the texture seamlessly.
    ctx.drawImage(
      texture,
      x + period - parallaxX,
      y - state.py * (7 + index * 5),
      width,
      height
    );
  });

  // Preserve the existing interactive wind response.
  if (windEnabled && state.active) {
    const g = ctx.createRadialGradient(
      state.cursorX,
      state.cursorY,
      0,
      state.cursorX,
      state.cursorY,
      Math.min(w, h) * 0.27
    );

    g.addColorStop(0, 'rgba(8,19,29,.045)');
    g.addColorStop(1, 'rgba(8,19,29,0)');

    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}




if ($('light').checked) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (let i = 0; i < lanterns.length; i++) {
    const [u, v, r, a] = lanterns[i];
    const [x, y] = map(u, v, sx, sy);

    const phase = i * 2.17 + u * 31;

    // Multiple independent rhythms create less predictable flickering.
    const rhythm =
    0.58 * Math.sin(t * (1.7 + i * 0.13) + phase) +
    0.27 * Math.sin(t * (3.9 + i * 0.21) + phase * 1.73) +
    0.15 * Math.sin(t * (6.3 + i * 0.17) + phase * 2.41);

    // Keep the lantern illuminated while allowing noticeable variation.
    const baseBrightness = 0.55 + 0.45 * (0.5 + 0.5 * rhythm);

    // Short, occasional warm flickers.
    const sparkle = Math.pow(
        Math.max(0, Math.sin(t * (0.83 + i * 0.11) + phase * 1.37)),
        16
    );

    const brightness = Math.min(
        1,
        baseBrightness + sparkle * 0.12
    );

    const radius = r * state.iw * s *
        (1 + sparkle * 0.14);

    // Broad surrounding illumination.
    glow(
      x,
      y,
      radius * (1.15 + sparkle * 0.12),
      brightness * a
    );

    // Smaller, concentrated warm light source.
    glow(
      x,
      y,
      radius * 0.30,
      brightness * a * 0.85
    );

    // Bright amber centre.
    const core = ctx.createRadialGradient(
      x, y, 0,
      x, y, Math.max(2, radius * 0.075)
    );

    core.addColorStop(
        0,
        `rgba(255,239,190,${brightness * 0.72})`
    );
    core.addColorStop(
        0.5,
        `rgba(255,190,103,${brightness * 0.42})`
    );
    core.addColorStop(1, 'rgba(255,150,65,0)');

    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2, radius * 0.075), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}



if($('dust').checked){ctx.save();for(const p of motes){let x=wrap(p.x*w+t*p.v*motion*2+state.windOffsetX*.4,w),y=h*(.33+p.y*.63)+Math.sin(t*.55+p.phase)*19;ctx.globalAlpha=.12+.25*(.5+.5*Math.sin(t*.9+p.phase));ctx.fillStyle='#e2c596';ctx.beginPath();ctx.arc(x-state.px*18,y,p.r,0,Math.PI*2);ctx.fill()}ctx.restore()}
if($('leaves').checked){ctx.save();let limit=w<600?27:particles.length;for(let i=0;i<limit;i++){let p=particles[i],pad=70,depth=p.depth,y=wrap(p.y*(h+2*pad)+t*p.speed*depth*motion+Math.sin(t*.61+p.phase)*25,h+2*pad)-pad,x=wrap(p.x*(w+2*pad)+t*(17+34*depth)*motion+Math.sin(t*.92+p.phase)*47+state.windOffsetX*depth,w+2*pad)-pad-state.px*depth*45;if(windEnabled&&state.active){let dx=x-state.cursorX,dy=y-state.cursorY,rr=Math.hypot(dx,dy),range=Math.min(w,h)*.31;if(rr<range){let force=(1-rr/range)**2; x+=force*(dx/(rr+1)*38+state.windX*.36+gust*80); y+=force*(dy/(rr+1)*28+state.windY*.25)}}ctx.globalAlpha=Math.min(.94,.46+depth*.29);leaf(p,x,y,t*motion,p.size*Math.min(1.35,w/1100+.35)*depth)}ctx.restore()}
raf(frame)}
function init(){state.iw=base.naturalWidth||state.iw;state.ih=base.naturalHeight||state.ih;try{renderer=glRenderer()}catch(e){console.warn('WebGL fallback',e)}$('renderer').textContent=renderer?'WebGL uniform camera motion + responsive wind':'CSS camera + responsive Canvas wind (WebGL unavailable)';resize();raf(frame)}if(base.complete&&base.naturalWidth)init();else on(base,'load',init,{once:true});on(window,'resize',resize);on(hero,'pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();let x=e.clientX-r.left,y=e.clientY-r.top;if(state.active){state.windTargetX=Math.max(-220,Math.min(220,state.windTargetX+(x-state.cursorX)*2.7));state.windTargetY=Math.max(-140,Math.min(140,state.windTargetY+(y-state.cursorY)*2.2))}state.cursorX=x;state.cursorY=y;state.active=true;state.mx=x/r.width*2-1;state.my=y/r.height*2-1});on(hero,'pointerleave',()=>{state.mx=state.my=0;state.active=false});on(hero,'pointerdown',e=>{if(e.target.closest('button,a,input,select,.panel,.nav'))return;let r=hero.getBoundingClientRect();state.cursorX=e.clientX-r.left;state.cursorY=e.clientY-r.top;state.active=true;if($('wind').checked&&!$('pause').checked)state.gust=Math.min(2.4,state.gust+1.4)});
const panel=$('panel');function togglePanel(){panel.hidden=!panel.hidden;$('controls').setAttribute('aria-expanded',String(!panel.hidden))} $('controls').onclick=togglePanel;function layout(){hero.classList.toggle('left',$('layout').value==='left');hero.classList.toggle('clean',$('layout').value==='clean')}$('layout').onchange=layout;for(let k of ['strength','density'])$(k).oninput=()=>{$(k+'Val').value=$(k).value+'%'};function toast(s){const o=$('toast');o.textContent=s;o.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>o.hidden=true,2600)}async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Fullscreen unavailable in this browser.')}}$('fullscreen').onclick=full;on(document,'fullscreenchange',()=>{hero.classList.toggle('presentation',!!document.fullscreenElement);$('fullscreen').textContent=document.fullscreenElement?'⛶ Exit fullscreen':'⛶ Fullscreen';if(document.fullscreenElement){panel.hidden=true;$('controls').setAttribute('aria-expanded','false')}});$('reset').onclick=()=>{ids.forEach(i=>$(i).checked=i!=='pause'||reduced);$('strength').value='110';$('density').value='140';$('strength').oninput();$('density').oninput();$('layout').value='center';layout()};on(document,'keydown',e=>{if(process.env.NODE_ENV!=='development'||/INPUT|SELECT|BUTTON|TEXTAREA/.test(e.target.tagName))return;if(e.key.toLowerCase()==='m')togglePanel();if(e.key.toLowerCase()==='f')full();if(e.key.toLowerCase()==='h'){$('layout').value=$('layout').value==='clean'?'center':'clean';layout()}});

dispose(()=>{clearTimeout(toast.timer);$('controls').onclick=null;$('fullscreen').onclick=null;$('reset').onclick=null;$('layout').onchange=null;for(const k of ['strength','density'])$(k).oninput=null;dc.style.opacity=0;});

}
