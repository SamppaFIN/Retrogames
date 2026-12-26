/* Yhteinen pelimoottorin runko: ruudut, tallennus, ääni, kosketusohjaus, hiukkaset ja silmukka.
   Peli kutsuu peli({...}) ja saa takaisin olion K. Pelin omat säännöt ja kaikki grafiikka ovat pelin omassa tiedostossa. */
const TAU=Math.PI*2, cl=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0], sgn=v=>v<0?-1:1, mod=(a,n)=>((a%n)+n)%n, hyp=Math.hypot, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296, hash=(a,b=0)=>rng(a*7919+b*104729+13)(), hz=n=>440*2**(n/12);
const angd=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)}, box=(g,c,x,y,w,h,r=0)=>{g.fillStyle=c;rr(g,x,y,w,h,r);g.fill()};
const disc=(g,c,x,y,r,q=r,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,q,a,0,TAU);g.fill()}, pol=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
/* hahmo: ensin kaikkien osien ääriviiva, sitten värit. Osa on [väri, polku, 0 jos ei ääriviivaa] */
const figure=(g,ink,list,w=3.4)=>{for(const pass of[0,1])for(const[c,f,o]of list){if(!pass&&o===0)continue;g.beginPath();f(g);if(pass){g.fillStyle=c;g.fill()}else{g.strokeStyle=ink;g.lineWidth=w;g.lineJoin='round';g.stroke()}}};
const EL=(x,y,a,b=a,r=0)=>g=>g.ellipse(x,y,a,b,r,0,TAU), BX=(x,y,w,h,r=0)=>g=>g.roundRect(x,y,w,h,r), PG=(...p)=>g=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return[c,c.getContext('2d')]};

function peli(o){
  const $=i=>document.getElementById(i), root=document.documentElement;for(const k in o.css)root.style.setProperty('--'+k,o.css[k]);
  document.body.insertAdjacentHTML('afterbegin',`<canvas id="c" aria-label="Pelialue"></canvas>
<div id="hud" class="${o.side?'side':''}" hidden><div id="score" class="n">0</div><div id="job"><b></b><span></span></div><button id="pause" aria-label="Tauko"><i></i></button>${o.row===false?'':'<div id="row"><span id="chL"></span><div id="bar"><i></i></div><span id="chR"></span></div>'}</div>
<section id="title"><div><h1>${o.name}</h1><p>${o.tag}</p></div><div id="start"><button class="big" id="go">${o.go}</button><button class="big alt" id="fresh" hidden>Uusi peli</button><div class="opts" id="opts"></div></div></section><section id="panel" hidden></section>`);
  const cv=$('c'),X=cv.getContext('2d'),KEY=o.dir+'-1',f1=o.css.f1;
  const K={X,$,mode:'title',t:0,shake:0,parts:[],pops:[],W:0,H:0,k:1,vw:0,vh:0,dpr:1,ox:0,oy:0,run:null,S:{best:0,opt:{snd:true,...o.opt},run:null,...o.store},font:(z,b)=>(o.css.fw||400)+' '+z+'px '+(b||f1),ink:o.css.ink,cream:o.css.cream};
  /* tallennus */
  try{const d=JSON.parse(localStorage.getItem(KEY));if(d)K.S={...K.S,...d,opt:{...K.S.opt,...d.opt}}}catch{}
  K.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(K.S))}catch{}};
  /* ääni */
  let A,mus,step=0,nextN=0;K.quiet=false;K.audioCtx=()=>A;
  const audio=K.audio=()=>{if(!K.S.opt.snd)return;if(A){A.resume();return}try{A=new (window.AudioContext||webkitAudioContext)()}catch{return}mus=A.createGain();mus.gain.value=.55;mus.connect(A.destination);nextN=A.currentTime+.1;o.sound?.(A)};
  const live=()=>A&&K.S.opt.snd&&!K.quiet;
  const tone=K.tone=(f,d,ty='triangle',v=.2,to,at=0,out)=>{if(!live())return;const q=A.createOscillator(),g=A.createGain(),s=Math.max(at||A.currentTime,A.currentTime);q.type=ty;q.frequency.setValueAtTime(f,s);if(to)q.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.007);g.gain.exponentialRampToValueAtTime(.0001,s+d);q.connect(g).connect(out||A.destination);q.start(s);q.stop(s+d+.03)};
  let NB;K.noise=(d=.2,v=.14,f=2000,to,q=.7,at=0,out)=>{if(!live())return;if(!NB){NB=A.createBuffer(1,A.sampleRate,A.sampleRate);const c=NB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain(),t0=Math.max(at||A.currentTime,A.currentTime);s.buffer=NB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t0);if(to)b.frequency.exponentialRampToValueAtTime(to,t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);s.connect(b).connect(g).connect(out||A.destination);s.start(t0,Math.random()*.5);s.stop(t0+d+.03)};
  K.seq=(a,d=80,v=.16,ty='triangle')=>{if(!K.quiet)a.forEach((n,i)=>setTimeout(()=>tone(hz(n),d/400,ty,v),i*d))};
  K.buzz=v=>{if(!K.quiet)try{navigator.vibrate?.(v)}catch{}};
  setInterval(()=>{if(!A||!K.S.opt.snd||K.mode==='pause'||A.state!=='running'||!o.music)return;if(nextN<A.currentTime-.3)nextN=A.currentTime+.05;while(nextN<A.currentTime+.15){nextN+=o.music(step++,nextN,mus)}},50);
  /* hiukkaset ja tekstit */
  K.pop=(s,x,y,c=K.cream,z=20)=>{if(!K.quiet)K.pops.push({s,x,y,c,z,t:1.25})};
  K.puff=(x,y,n,c,v=70,g=0,r=4,up=0)=>{if(K.quiet)return;for(let i=0;i<n;i++){const a=R(TAU),q=R(.2,1)*v;K.parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-up,l:R(.3,.8),m:.8,c:Array.isArray(c)?pick(c):c,g,r:R(.5,1)*r})}};
  K.outline=(s,x,y,c,w=6)=>{X.lineWidth=w;X.lineJoin='round';X.strokeStyle=K.ink;X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y)};
  K.drawParts=()=>{for(const p of K.parts){X.globalAlpha=cl(p.l/p.m,0,1);disc(X,p.c,p.x,p.y,p.r)}X.globalAlpha=1};
  K.drawPops=(l,r,top=-1e9)=>{X.textAlign='center';X.textBaseline='middle';for(const p of K.pops){X.globalAlpha=cl(p.t*2.4,0,1);X.font=K.font(p.z);const w=X.measureText(p.s).width/2;K.outline(p.s,cl(p.x,l+w+8,r-w-8),Math.max(p.y,top),p.c)}X.globalAlpha=1};
  /* otsikkokyltti kentän alussa: x,y keskikohta */
  K.sign=(a,b,x,y,al=1,mw=310)=>{X.globalAlpha=cl(al,0,1);X.textAlign='center';X.textBaseline='middle';X.font=K.font(30);K.outline(a,x,y,K.cream);X.font='700 14.5px Figtree,sans-serif';const ln=[''];for(const w of b.split(' ')){const s=ln[ln.length-1]+(ln[ln.length-1]?' ':'')+w;if(X.measureText(s).width>mw-30)ln.push(w);else ln[ln.length-1]=s}const w=Math.max(...ln.map(s=>X.measureText(s).width))+28;box(X,K.ink,x-w/2,y+24,w,ln.length*20+13,10);X.fillStyle=K.cream;ln.forEach((s,i)=>X.fillText(s,x,y+41+i*20));X.globalAlpha=1};
  /* ohjaus: vasen puoli on liukuva ohjain (x tai xy), oikealla napit */
  const pad=o.pad||{},keys=K.keys={},ptr=new Map();K.in={x:0,y:0,h:{},p:{}};let BT=[];K.ptr=ptr;
  const press=i=>{K.in.p[i]=(K.in.p[i]||0)+1;o.press?.(i)};
  const near=e=>BT.reduce((a,b)=>!a||hyp(b.x-e.clientX,b.y-e.clientY)<hyp(a.x-e.clientX,a.y-e.clientY)?b:a,null);
  cv.addEventListener('pointerdown',e=>{audio();if(K.mode!=='play')return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}
    if(o.down?.(e))return;const mv=pad.move&&(e.clientX<K.W/2||!BT.length),b=mv?null:near(e);if(b)press(b.id);ptr.set(e.pointerId,{z:mv?'move':b?.id,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY})});
  cv.addEventListener('pointermove',e=>{if(o.moveEv?.(e))return;const p=ptr.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(p.z==='move'){const dx=p.x-p.ox,dy=p.y-p.oy,m=pad.r||38;if(pad.move==='xy'){const d=hyp(dx,dy);if(d>m){p.ox=p.x-dx/d*m;p.oy=p.y-dy/d*m}}else if(Math.abs(dx)>m)p.ox=p.x-sgn(dx)*m}else if(BT.length>1){const b=near(e);if(b&&b.id!==p.z){p.z=b.id;press(b.id)}}});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{o.upEv?.(e);ptr.delete(e.pointerId)});
  cv.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#panel'))e.preventDefault()},{passive:false});
  const kn=e=>e.key.length===1?e.key.toLowerCase():e.key;
  addEventListener('keydown',e=>{const k=kn(e);if(k==='Escape'||k==='p'){K.mode==='play'?K.pause():K.mode==='pause'&&K.resume();return}if(K.mode!=='play')return;const b=(pad.btns||[]).find(b=>b.keys?.includes(k));if(b||/^Arrow|^[wasd ]$/.test(k)){e.preventDefault();audio()}if(!e.repeat&&b)press(b.id);if(!e.repeat)o.key?.(k);keys[k]=1});
  addEventListener('keyup',e=>{keys[kn(e)]=0});
  const letGo=K.letGo=()=>{ptr.clear();for(const k in keys)keys[k]=0;K.in={x:0,y:0,h:{},p:{}}};
  /* luetaan kerran ruudussa; painallukset kuluttaa pelin sim-vaihe kutsumalla K.hit(id) */
  K.read=()=>{const I=K.in;let x=0,y=0;const has=i=>(pad.btns||[]).find(b=>b.keys?.includes(i));if(keys.ArrowLeft||(keys.a&&!has('a')))x--;if(keys.ArrowRight||(keys.d&&!has('d')))x++;if((keys.ArrowUp||keys.w)&&!has('ArrowUp'))y--;if((keys.ArrowDown||keys.s)&&!has('ArrowDown'))y++;I.h={};for(const b of pad.btns||[])if(b.keys?.some(k=>keys[k]))I.h[b.id]=true;
    for(const p of ptr.values()){if(p.z==='move'){const m=pad.r||38,dx=(p.x-p.ox)/m,dy=(p.y-p.oy)/m;if(pad.move==='xy'){if(hyp(dx,dy)>.22){x+=dx;y+=dy}}else if(Math.abs(dx)>.2)x+=pad.digital===false?dx:sgn(dx)}else if(p.z)I.h[p.z]=true}const d=hyp(x,y);if(d>1){x/=d;y/=d}I.x=x;I.y=y;return I};
  K.hit=i=>{if(K.in.p[i]>0){K.in.p[i]=0;return true}return false};
  K.drawPad=()=>{X.setTransform(K.dpr,0,0,K.dpr,0,0);const P=[...ptr.values()],mv=P.find(p=>p.z==='move'),c=o.css;if(pad.move){const by=BT[0]?.y??K.H-80,lx=mv?mv.ox:BT.lx,ly=mv?cl(mv.oy,60,K.H-30):by,xy=pad.move==='xy';X.globalAlpha=mv?.92:.62;if(xy)disc(X,pad.bg||c.ink,lx,ly,54);else box(X,pad.bg||c.ink,lx-62,ly-27,124,54,27);X.fillStyle=c.cream;for(const[a,b]of xy?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,0],[1,0]]){X.save();X.translate(lx+a*(xy?38:45),ly+b*38);X.rotate(Math.atan2(b,a));X.beginPath();X.moveTo(7,0);X.lineTo(-7,-9);X.lineTo(-7,9);X.fill();X.restore()}X.globalAlpha=1;if(mv)disc(X,c.cream,cl(mv.x,lx-38,lx+38),xy?cl(mv.y,ly-38,ly+38):ly,16)}
    for(const b of BT){const d=pad.btns.find(q=>q.id===b.id),on=P.some(p=>p.z===b.id),dim=o.dim?.(b.id);X.globalAlpha=dim?.45:1;disc(X,c.ink,b.x,b.y+3,b.r+2);disc(X,d.c,b.x,b.y+(on?3:0),b.r);X.fillStyle=d.ink||c.ink;X.font=K.font(d.z||15);X.textAlign='center';X.textBaseline='middle';X.fillText(o.label?.(b.id)||d.label,b.x,b.y+(on?4:1));X.globalAlpha=1}};
  const place=()=>{const B=pad.btns||[],w=K.wide,H=K.H,W=K.W,r=w?40:Math.min(46,W*.112),by=pad.y?pad.y():w?H-66:H-Math.max(66,Math.min(96,H*.115));BT=B.map((b,i)=>({id:b.id,r:r*(b.s||1),x:i===2?W-r-14-r*.2:W-r-12-i*(r*2+9),y:i===2?by-r*2.3:by-8+i*14}));BT.lx=w?92:Math.max(78,W*.22);K.BT=BT};
  /* koko: peli kertoo mittakaavan */
  const size=K.size=()=>{K.W=innerWidth;K.H=innerHeight;K.dpr=Math.min(devicePixelRatio||1,2);if(!K.W||!K.H)return;K.wide=K.W>K.H*1.05;const m=o.fit(K.W,K.H,K.wide);K.k=m.k;K.vw=K.W/m.k;K.vh=K.H/m.k;K.ox=m.ox??0;K.oy=m.oy??0;cv.width=K.W*K.dpr;cv.height=K.H*K.dpr;place();o.paint?.()};
  addEventListener('resize',size);
  /* ruudut */
  const show=K.show=m=>{const was=K.mode;K.mode=m;$('title').hidden=m!=='title';$('hud').hidden=m!=='play';$('panel').hidden=m==='play'||m==='title';if(m!=='play')letGo();o.show?.(m,was)};
  const snd=()=>`<button data-o="snd">Ääni: ${K.S.opt.snd?'päällä':'pois'}</button>`,extra=()=>o.opts?.()||'';
  document.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const k=b.dataset.o;if(k==='snd'){K.S.opt.snd=!K.S.opt.snd;K.S.opt.snd?audio():A?.suspend()}else o.opt_?.(k);K.save();b.closest('.opts').innerHTML=K.mode==='title'?tOpts():snd()+extra()+(K.mode==='pause'?'<button id="pq">Lopeta peli</button>':'');if($('pq'))$('pq').onclick=title});
  const tOpts=()=>extra()+snd()+(K.S.best?`<button disabled style="cursor:default">Ennätys: ${K.S.best}${o.unit||''}</button>`:'')+'<a href="../">Kaikki pelit</a>';
  K.newRun=()=>({lv:0,score:0,lives:3,...o.fresh?.()});
  const title=K.title=()=>{show('title');size();$('opts').innerHTML=tOpts();$('go').textContent=K.S.run?'Jatka: '+o.place(K.S.run.lv):o.go;$('fresh').hidden=!K.S.run};
  const play=K.play=()=>{audio();show('play');size();o.setup();last=performance.now();acc=0;o.hud()};
  $('go').onclick=()=>{K.run=K.S.run?structuredClone(K.S.run):K.newRun();play()};$('fresh').onclick=()=>{K.S.run=null;K.run=K.newRun();K.save();play()};$('pause').onclick=()=>K.pause();
  K.panel=(h,f={})=>{$('panel').innerHTML=h;$('panel').scrollTop=0;for(const i in f)if($(i))$(i).onclick=f[i]};
  K.icons=f=>{for(const c of $('panel').querySelectorAll('[data-i]')){c.width=c.height=80;const g=c.getContext('2d');g.scale(2,2);f(g,c.dataset.i)}};
  K.pause=()=>{show('pause');K.panel(`<h2>Tauko</h2>${o.help||''}<button class="big" id="pr">Jatka</button><div class="opts">${snd()}${extra()}<button id="pq">Lopeta peli</button></div>`,{pr:K.resume,pq:title});o.paused?.()};
  K.resume=()=>{audio();last=performance.now();acc=0;show('play')};
  const stats=a=>'<div class="sum">'+a.map(([b,s])=>`<div><b>${b}</b>${s}</div>`).join('')+'</div>';K.stats=stats;
  /* kenttä läpi: kasvattaa kenttää, tallentaa ja näyttää yhteenvedon */
  K.cleared=(h,txt,st,html='')=>{K.run.lv++;if(K.run.score>K.S.best)K.S.best=Math.round(K.run.score);K.S.run=structuredClone(K.run);K.save();show('done');K.panel(`<h2>${h}</h2>${txt?`<p>${txt}</p>`:''}${stats(st)}${html}<button class="big" id="nx">Seuraava: ${o.place(K.run.lv)}</button>`,{nx:play})};
  K.over=(h,st,at)=>{const rec=K.run.score>K.S.best;if(rec)K.S.best=Math.round(K.run.score);const keep=o.keep?.(K.run)||{};K.S.run=null;K.save();show('over');K.panel(`<h2>${rec?'Uusi ennätys!':h}</h2>${stats([[Math.round(K.run.score)+(o.unit||''),o.what||'pistettä'],[K.S.best+(o.unit||''),'ennätys'],...(st||[])])}${at?`<button class="big" id="ct">Jatka: ${o.place(at)}</button><p style="margin:8px 0 0">Pisteet alkavat nollasta.</p>`:''}<button class="big ${at?'alt':''}" id="ag">Uusi peli</button><div class="opts"><button id="hm">Alkuun</button></div>`,{ct:()=>{K.run={...K.newRun(),...keep,lv:at};play()},ag:()=>{K.run=K.newRun();play()},hm:title})};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(K.mode==='play')K.pause();A?.suspend()}else if(K.S.opt.snd)A?.resume()});addEventListener('blur',letGo);
  const tx=(e,s)=>{if(e&&e._s!==s){e._s=s;e.textContent=s}},jb=$('job').children;
  K.setHud=h=>{tx($('score'),String(h.score));tx(jb[0],h.a);tx(jb[1],h.b);$('job').className=h.hot?'hot':'';if(o.row!==false){tx($('chL'),h.l||'');tx($('chR'),h.r||'');const v='scaleX('+cl(h.bar??0,0,1).toFixed(3)+')',i=$('bar').firstElementChild;if(i._v!==v)i.style.transform=i._v=v}};
  /* silmukka */
  let last=0,acc=0;const ST=1/(o.hz||120);K.step=dt=>{K.read();o.sim(dt)};
  const frame=n=>{requestAnimationFrame(frame);const dt=Math.min(.1,(n-last)/1000||0);last=n;if(!K.W)return;
    if(K.mode==='play'){acc+=dt;while(acc>=ST&&K.mode==='play'){K.t+=ST;K.step(ST);acc-=ST}if(K.mode==='play'){o.after?.(dt);o.hud()}}else if(K.mode!=='pause')K.t+=dt;
    if(K.mode!=='pause'){for(const p of K.parts){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}K.parts=K.parts.filter(p=>p.l>0).slice(-240);for(const p of K.pops){p.t-=dt;p.y-=20*dt}K.pops=K.pops.filter(p=>p.t>0);K.shake*=Math.exp(-8*dt);if(K.shake<.2)K.shake=0}
    if(calm)K.shake=0;K.mode==='title'?o.poster():o.draw()};
  K.start=()=>{K.run=K.newRun();size();title();requestAnimationFrame(frame);document.fonts?.ready.then(()=>o.paint?.())};
  return K;
}
