/* Pokerin säännöt ja vastustajien äly. Ei selainta eikä grafiikkaa, joten saman tiedoston voi ajaa Nodessa (testi.js).
   Kortti on 0–51: arvo c>>2 (0 = kakkonen, 12 = ässä), maa c&3. Käsi on yksi 1326 korttiparista.
   Vastustaja ei näe toisten kortteja. Se pitää kirjaa siitä, mitä kukin voisi toimintansa perusteella kantaa,
   arpoo niistä jatkoja ja valitsee teon, joka tuottaa keskimäärin eniten. */
const Aly=(()=>{
const NC=1326,CA=new Uint8Array(NC),CB=new Uint8Array(NC),ID=new Int16Array(2704).fill(-1);
{let k=0;for(let a=0;a<52;a++)for(let b=a+1;b<52;b++){CA[k]=a;CB[k]=b;ID[a*52+b]=ID[b*52+a]=k++}}
/* ---------- käden arvo: neljä 13-bittistä maskia, yksi per maa ---------- */
const PC=new Uint8Array(8192),ST=new Uint8Array(8192),T5=new Uint32Array(8192),hi=m=>31-Math.clz32(m);
for(let m=1;m<8192;m++){PC[m]=PC[m>>1]+(m&1);for(let t=12;t>=4&&!ST[m];t--)if((m>>(t-4)&31)===31)ST[m]=t+1;if(!ST[m]&&(m&4111)===4111)ST[m]=4;let r=m,v=0;for(let i=0;i<5;i++){v<<=4;if(r){const h=hi(r);v|=h;r&=~(1<<h)}}T5[m]=v}
function ev(a,b,c,d){
  const f=PC[a]>4?a:PC[b]>4?b:PC[c]>4?c:PC[d]>4?d:0;if(f&&ST[f])return 8<<20|ST[f];
  const all=a|b|c|d,q=a&b&c&d;if(q){const h=hi(q);return 7<<20|h<<4|hi(all&~(1<<h))}
  const t=(a&b&(c|d))|(c&d&(a|b)),p=(a&b)|(c&d)|((a|b)&(c|d));
  if(t){const h=hi(t),r=p&~(1<<h);if(r)return 6<<20|h<<4|hi(r)}
  if(f)return 5<<20|T5[f];if(ST[all])return 4<<20|ST[all];
  if(t){const h=hi(t);return 3<<20|h<<8|T5[all&~(1<<h)]>>12}
  if(p){const h=hi(p),r=p&~(1<<h);if(r){const l=hi(r);return 2<<20|h<<8|l<<4|hi(all&~(1<<h)&~(1<<l))}return 1<<20|h<<12|T5[all&~(1<<h)]>>8}
  return T5[all]}
const M=[0,0,0,0],score=cs=>{M[0]=M[1]=M[2]=M[3]=0;for(const c of cs)M[c&3]|=1<<(c>>2);return ev(M[0],M[1],M[2],M[3])};
/* ---------- käsien vahvuus pöytään nähden: kuinka suuren osan kaikista käsistä tämä voittaa jokeen mennessä ---------- */
const PRE=[321,197,201,208,199,200,217,226,244,261,286,303,343,238,352,222,234,227,228,228,238,254,270,297,315,361,240,260,383,252,246,247,245,243,261,279,303,325,366,248,274,288,417,263,262,260,264,266,284,313,330,377,241,266,283,300,445,279,278,286,292,294,324,342,374,243,269,284,299,316,480,305,305,312,317,333,356,389,255,267,282,297,313,339,517,327,338,340,359,367,404,267,280,282,303,324,342,361,549,360,362,377,389,414,282,292,298,303,327,346,370,391,589,388,405,417,444,300,308,314,321,330,353,372,394,418,624,413,424,454,323,336,338,348,359,368,390,409,433,441,663,447,469,342,353,360,368,377,391,400,422,447,453,476,698,481,378,396,399,410,406,422,435,447,472,481,496,508,743];
const cls=k=>{const a=CA[k],b=CB[k],h=Math.max(a>>2,b>>2),l=Math.min(a>>2,b>>2);return(a&3)===(b&3)?h*13+l:l*13+h};
const rank=(val,ok)=>{const n=[];for(let k=0;k<NC;k++)if(ok(k))n.push(k);n.sort((x,y)=>val[x]-val[y]);const q=new Float32Array(NC).fill(-1);let i=0;while(i<n.length){let j=i;while(j<n.length&&val[n[j]]===val[n[i]])j++;for(let z=i;z<j;z++)q[n[z]]=(i+j)/2/n.length;i=j}return q};
const SRT=new Float64Array(NC);
/* aloituskäsien järjestys on aina sama, joten se lasketaan kerran */
const Q0=rank(Float32Array.from({length:NC},(_,k)=>PRE[cls(k)]),()=>true);
function table(board,runs,rnd){
  const used=new Uint8Array(52);for(const c of board)used[c]=1;const need=5-board.length,S=new Float64Array(NC),N=new Uint16Array(NC);if(!need)runs=1;
  for(let r=0;r<runs;r++){const u=used.slice(),m=[0,0,0,0];for(const c of board)m[c&3]|=1<<(c>>2);for(let i=0;i<need;i++){let c;do c=rnd()*52|0;while(u[c]);u[c]=1;m[c&3]|=1<<(c>>2)}
    let n=0;for(let k=0;k<NC;k++){const a=CA[k],b=CB[k];if(u[a]||u[b])continue;M[0]=m[0];M[1]=m[1];M[2]=m[2];M[3]=m[3];M[a&3]|=1<<(a>>2);M[b&3]|=1<<(b>>2);SRT[n++]=ev(M[0],M[1],M[2],M[3])*2048+k}
    const s=SRT.subarray(0,n).sort();let i=0;while(i<n){const e=Math.floor(s[i]/2048);let j=i;while(j<n&&Math.floor(s[j]/2048)===e)j++;const p=(i+j)/2/n;for(let z=i;z<j;z++){const k=s[z]%2048;S[k]+=p*p;N[k]++}i=j}}
  for(let k=0;k<NC;k++)S[k]=N[k]?S[k]/N[k]:0;return rank(S,k=>N[k]>0)}
/* ---------- pöydän säännöt ---------- */
const BLINDS=[[2,4],[3,6],[5,10],[10,20],[15,30],[25,50],[50,100]];
const live=G=>G.st.map((_,i)=>i).filter(i=>G.in[i]&&!G.fold[i]), pot=G=>G.put.reduce((a,b)=>a+b,0), top=G=>Math.max(...G.bet), toCall=(G,i)=>Math.min(top(G)-G.bet[i],G.st[i]);
const step=(G,i,f)=>{for(let z=1;z<=G.n;z++){const j=(i+z)%G.n;if(f(j))return j}return-1};
const newTable=(n,st)=>({n,st:Array(n).fill(st),btn:n-1,no:0,sty:Array.from({length:n},()=>({n:0,v:0,r:0,fn:0,ff:0,fr:0,bn:0,bb:0,sn:0,sb:0}))});
function pay(G,i,x){x=Math.min(x,G.st[i]);G.st[i]-=x;G.bet[i]+=x;G.put[i]+=x;return x}
function deal(G,blinds,rnd,deck){
  G.in=G.st.map(s=>s>0);G.btn=step(G,G.btn,j=>G.in[j]);G.no++;G.fold=G.st.map(()=>false);G.bet=G.st.map(()=>0);G.put=G.st.map(()=>0);G.board=[];G.street=0;G.raises=0;G.over=false;G.act=G.st.map(()=>false);G.vol=G.st.map(()=>false);G.agg=G.st.map(()=>0);G.last=G.st.map(()=>-1);
  if(!deck){deck=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=rnd()*(i+1)|0;[deck[i],deck[j]]=[deck[j],deck[i]]}}else deck=deck.slice();
  G.hole=G.st.map((_,i)=>G.in[i]?[deck.pop(),deck.pop()]:null);G.deck=deck;[G.sb,G.bb]=blinds;
  const two=G.in.filter(Boolean).length===2;G.s=two?G.btn:step(G,G.btn,j=>G.in[j]);G.b=step(G,G.s,j=>G.in[j]);pay(G,G.s,G.sb);pay(G,G.b,G.bb);G.min=G.bb;
  G.need=G.in.map((x,i)=>x&&G.st[i]>0);G.can=G.in.slice();G.turn=step(G,G.b,j=>G.need[j]);G.w=G.in.map(x=>x?new Float32Array(NC).fill(1):null);G.q=Q0;G.done=null;
  if(alone(G)&&(G.turn<0||toCall(G,G.turn)===0))G.turn=-1;return G}
/* kaikki paitsi enintään yksi ovat pelissä koko kassallaan: ei enää panostettavaa */
const alone=G=>live(G).filter(i=>G.st[i]>0).length<2;
const legal=(G,i)=>{const c=toCall(G,i),t=top(G),max=G.bet[i]+G.st[i],lo=Math.min(max,t+G.min);return{call:c,raise:G.can[i]&&G.st[i]>c&&live(G).some(j=>j!==i&&G.st[j]>0),lo,max}};
/* teko: 'f' luovuta, 'c' passaa tai maksa, 'r' korota summaan amt (oma panos tällä kierroksella) */
function act(G,i,a,amt){
  const L=legal(G,i),s=sit(G,i),t0=top(G);if(a==='r'&&!L.raise)a='c';if(a==='f'&&!L.call)a='c';
  if(a==='r')amt=Math.max(L.lo,Math.min(L.max,Math.round(amt)));learn(G,i,a,s,amt);
  if(a==='f')G.fold[i]=true;else if(a==='c')pay(G,i,L.call);else{pay(G,i,amt-G.bet[i]);const inc=amt-t0,full=inc>=G.min;if(full)G.min=inc;G.raises++;G.agg[i]++;if(G.street)G.last[i]=G.q[ID[G.hole[i][0]*52+G.hole[i][1]]];for(let j=0;j<G.n;j++)if(j!==i&&G.in[j]&&!G.fold[j]&&G.st[j]>0){G.need[j]=true;if(full)G.can[j]=true}}
  if(a!=='f'&&!(G.street===0&&i===G.b&&!L.call&&a==='c'))G.vol[i]=true;G.need[i]=false;G.can[i]=false;G.act[i]=true;
  if(live(G).length===1){G.turn=-1;G.over=true}else G.turn=step(G,i,j=>G.need[j]&&!G.fold[j]&&G.st[j]>0);
  if(G.turn>=0&&alone(G)&&toCall(G,G.turn)===0)G.turn=-1;return{a,amt:a==='r'?amt:L.call}}
/* seuraava kierros: palauttaa uudet yhteiset kortit tai null, jos käsi on pelattu */
function street(G,rnd,runs=60){
  if(G.over||G.street===3){G.over=true;return null}G.street++;const c=G.street===1?[G.deck.pop(),G.deck.pop(),G.deck.pop()]:[G.deck.pop()];G.board.push(...c);G.bet.fill(0);G.raises=0;G.min=G.bb;G.act.fill(false);G.agg.fill(0);
  G.need=G.in.map((x,i)=>x&&!G.fold[i]&&G.st[i]>0);G.can=G.need.slice();G.turn=alone(G)?-1:step(G,G.btn,j=>G.need[j]);if(G.turn>=0)G.q=table(G.board,runs,rnd);return c}
/* sivupotit: kukin voittaa vain siitä osasta, johon on itse maksanut */
function settle(G){
  const L=live(G),win=G.st.map(()=>0),sc=G.st.map((_,i)=>L.includes(i)&&G.board.length===5?score([...G.hole[i],...G.board]):0),lv=[...new Set(G.put.filter(x=>x>0))].sort((a,b)=>a-b);let prev=0;
  for(const l of lv){let p=0;for(const x of G.put)p+=Math.max(0,Math.min(x,l)-prev);const c=L.filter(i=>G.put[i]>=l);prev=l;if(!p)continue;const from=c.length?c:L,m=Math.max(...from.map(i=>sc[i])),w=from.filter(i=>sc[i]===m);const each=Math.floor(p/w.length);let odd=p-each*w.length;for(let z=1;z<=G.n;z++){const i=(G.btn+z)%G.n;if(w.includes(i)){win[i]+=each;if(odd>0){win[i]++;odd--}}}}
  /* näytetyistä käsistä opitaan, kuinka usein kunkin panos oli bluffi */
  if(L.length>1)for(const i of L)if(G.last[i]>=0){const S=G.sty[i];S.sn++;if(G.last[i]<.5)S.sb++}
  win.forEach((x,i)=>G.st[i]+=x);G.done={win,sc,show:L.length>1};return G.done}
/* ---------- malli toisen pelaajan tavoista: näistä päätellään, mitä hän tekee milläkin kädellä ---------- */
const sg=x=>1/(1+Math.exp(-x)),clp=(x,a,b)=>x<a?a:x>b?b:x;
const style=s=>({v:(s.v+.28*9)/(s.n+9),r:(s.r+.2*9)/(s.n+9),c:clp((1-(s.ff+.45*12)/(s.fn+12))/.55,.45,1.65),b:(s.bb+.38*12)/(s.bn+12),x:(s.fr+.09*14)/(s.fn+14),k:clp((s.sb+.2*7)/(s.sn+7)/.2,.2,2.5)});
/* tilanne paikalla i; T on mahdollisen korotuksen loppusumma, johon hän joutuisi vastaamaan.
   nb = montako pelaajaa on vielä vuorossa hänen jälkeensä ennen floppia, lim = montako on jo mukana ilman korotusta */
function sit(G,i,T,add){const t=T??top(G),c=Math.min(t-G.bet[i],G.st[i]),p=pot(G)+(add||0),n=live(G).length-1;let nb=0,lim=0;
  if(G.street===0){if(i!==G.b)for(let z=1;z<G.n;z++){const j=(i+z)%G.n;if(G.in[j]&&!G.fold[j])nb++;if(j===G.b)break}for(let j=0;j<G.n;j++)if(j!==i&&G.vol[j]&&!G.fold[j])lim++}
  return{s:G.street,c,p,n,t,bb:G.bb,nb,lim,hu:G.in.filter(Boolean).length===2,raises:G.raises+(T!==undefined?1:0),vol:G.vol[i],agg:G.agg[i],isB:i===G.b,isS:i===G.s,all:c>=G.st[i],short:c>=G.st[i]||live(G).some(j=>j!==i&&G.st[j]===0)}}
/* osuus käsistä, jolla jatketaan ja jolla korotetaan. Ennen floppia paikan mukaan: mitä myöhemmin vuoro tulee, sitä useampi käsi kelpaa.
   Jo mukana olevalla osuus lasketaan niistä käsistä, joilla hän olisi tullut mukaan. */
const OPEN=[.46,.46,.42,.27,.2,.16];
function freq(s,y){let co,ra;
  if(s.s===0){const mv=clp(y.v/.28,.4,2.8),mr=clp(y.r/.2,.3,2.8),T=s.t/s.bb,sz=Math.min(1,Math.pow(3.2/T,.75))*(s.short&&T<16?1.5:1),odds=clp((.5-s.c/(s.p+s.c))/.2,.3,1.15);
    if(s.raises===0){const o=s.hu?.8:OPEN[Math.min(5,s.nb)];if(!s.c){co=1;ra=(s.hu?.35:s.lim?.13:.3)*mr}else{ra=o*mr*(s.lim?.5:1);co=Math.max(ra,o*mv)}}
    else if(s.raises===1){co=s.vol?.5*sz*Math.sqrt(mv):(s.hu?.62:s.isB?.4:s.isS?.17:.19)*sz*mv;ra=(s.hu?.14:.075)*mr*Math.min(1,sz*1.2)}
    else if(s.raises===2){co=s.vol?.52*odds*clp(mv,.5,1.6):.055*mv;ra=(s.vol?.13:.03)*clp(mr,.4,2)}
    else{co=(s.vol?.5*odds:.03)*clp(mv,.6,1.5);ra=(s.vol?.22:.02)*clp(mr,.5,1.6)}co=clp(co,.01,.98);ra=clp(ra,.005,.95)}
  else if(s.c>0){const b=s.c/Math.max(1,s.p-s.c);co=clp(y.c*.92/(1+b)/(1+.14*(s.n-1)),.05,.97);ra=clp(y.x,.015,.5);/* jo korottanut luopuu harvemmin */if(s.agg){co=1-(1-co)*(s.agg>1?.35:.6);ra*=1.4}}
  else{co=1;ra=clp(y.b*.72,.04,.8)}return[co,ra]}
const pol=[0,0,0];
/* todennäköisyydet: luovuta, maksa tai passaa, korota. u on käden sija omassa valikoimassa 0–1 */
function policy(u,s,y,co,ra){const free=!s.c,c=free?1:sg((u-(1-co))/clp(co*.16,.006,.05));let r=.9*sg((u-(1-ra))/clp(ra*.2,.005,.045))+(free&&s.s?y.b*.3*y.k*(u<.45?1:.25):s.s?.015*y.k:.004);r=Math.min(r,c);pol[0]=1-c;pol[1]=c-r;pol[2]=r;return pol}
const BN=64,cdf=(w,q)=>{const h=new Float64Array(BN+1);for(let k=0;k<NC;k++)if(q[k]>=0&&w[k]>0)h[Math.min(BN-1,q[k]*BN|0)+1]+=w[k];for(let i=1;i<=BN;i++)h[i]+=h[i-1];const t=h[BN]||1;for(let i=0;i<=BN;i++)h[i]/=t;return h},uOf=(h,q)=>{const x=q*BN,b=Math.min(BN-1,x|0);return h[b]+(h[b+1]-h[b])*(x-b)};
/* teko nähtiin: muutetaan käsitystä hänen korteistaan ja tavoistaan */
function learn(G,i,a,s,amt){
  const S=G.sty[i],y=style(S),w=G.w[i],q=G.q,h=cdf(w,q);let[co,ra]=freq(s,y);const z=a==='f'?0:a==='c'?1:2;
  if(z===2&&s.s){const f=(amt-G.bet[i])/Math.max(1,s.p);ra*=clp(1.2-.35*f,.45,1.1)}
  let m=0,a1=0,b1=0;const pr=new Float32Array(NC);for(let k=0;k<NC;k++){if(q[k]<0){w[k]=0;continue}if(!w[k])continue;pr[k]=policy(uOf(h,q[k]),s,y,co,ra)[z];a1+=w[k]*pr[k];b1+=w[k]}
  /* pieni osa jää aina yllätyksille, mutta sitä vähemmän, mitä harvinaisempi teko on: harvan korottajan korotusta uskotaan */
  const eps=.13*a1/(b1||1);for(let k=0;k<NC;k++)if(w[k]){w[k]*=eps+pr[k];if(w[k]>m)m=w[k]}if(m)for(let k=0;k<NC;k++)w[k]/=m;
  if(s.s===0){if(!G.act[i]&&!(s.isB&&!s.c)){S.n++;if(a!=='f')S.v++;if(a==='r')S.r++}}else if(s.c>0){S.fn++;if(a==='f')S.ff++;if(a==='r')S.fr++}else{S.bn++;if(a==='r')S.bb++}
  /* vanha tieto haalistuu, jotta tyylin vaihto huomataan */
  if(S.n>140)for(const k of['n','v','r'])S[k]*=.9;if(S.fn>40)for(const k of['fn','ff','fr'])S[k]*=.9;if(S.bn>40)for(const k of['bn','bb'])S[k]*=.9}
/* ---------- päätös ---------- */
const BASE={sims:900,tau:.035,fut:.3,pos:.03,call:0,raise:0,fear:.82,v:1,r:1,ex:1};
/* mitä paikan i pelaaja tietää: oma käsi ja kaikki, mitä pöydässä on näkynyt. Muiden kortit eivät ole mukana. */
const view=(G,i)=>({...G,hole:null,deck:null,last:null,me:i,cards:G.hole[i]});
function think(V,P,rnd){P={...BASE,...P};
  const i=V.me,G=V,L=legal(G,i),O=live(G).filter(j=>j!==i),p0=pot(G),sl=3-G.street,me=ID[V.cards[0]*52+V.cards[1]],myq=G.q[me],b0=[0,0,0,0],dead=new Uint8Array(52);for(const c of G.board){b0[c&3]|=1<<(c>>2);dead[c]=1}for(const c of V.cards)dead[c]=1;
  /* korotusvaihtoehdot */
  const sizes=[];if(L.raise){const t=top(G),add=x=>{x=Math.round(clp(x,L.lo,L.max));if(x>L.max*.72)x=L.max;if(!sizes.includes(x))sizes.push(x)};if(G.street===0){add(G.raises?t*3:G.bb*2.5+(G.vol.filter(Boolean).length)*G.bb);add(G.raises?t*2.3:G.bb*3.5+(G.vol.filter(Boolean).length)*G.bb);if(L.max<G.bb*16||G.raises>1)add(L.max)}else{const pp=p0+L.call;for(const f of[.4,.7,1.1])add(t+pp*f);if(L.max-t<pp*1.8)add(L.max)}}
  /* vastustajien mahdolliset kädet ja heidän vastauksensa kuhunkin korotukseen */
  const D=O.map(j=>{const w=G.w[j],cum=new Float64Array(NC);let s=0;for(let k=0;k<NC;k++){if(!dead[CA[k]]&&!dead[CB[k]])s+=w[k];cum[k]=s}const h=cdf(w,G.q),y=style(G.sty[j]),R=sizes.map(T=>{const x=sit(G,j,T,T-G.bet[i]),[co,ra]=freq(x,y),f=new Float32Array(BN+1),r=new Float32Array(BN+1);for(let b=0;b<=BN;b++){policy(b/BN,x,y,co,ra);f[b]=pol[0];r[b]=x.all?0:pol[2]}return{f,r,c:x.c}});return{j,cum,s,h,R,all:G.st[j]===0}});
  const evs=new Float64Array(sizes.length),hits=new Float64Array(sizes.length),folds=new Float64Array(sizes.length),cw=new Float64Array(sizes.length),us=new Uint8Array(52),hs=O.map(()=>0),sc=O.map(()=>0);let win=0,n=0;
  for(let t=0;t<P.sims;t++){us.set(dead);let bad=false;
    for(let z=0;z<D.length;z++){const d=D[(z+t)%D.length],zi=(z+t)%D.length;let k=-1;for(let tr=0;tr<12;tr++){const x=rnd()*d.s;let lo=0,up=NC-1;while(lo<up){const m=lo+up>>1;d.cum[m]>x?up=m:lo=m+1}if(!us[CA[lo]]&&!us[CB[lo]]){k=lo;break}}if(k<0){bad=true;break}us[CA[k]]=us[CB[k]]=1;hs[zi]=k}
    if(bad)continue;const m0=b0.slice();for(let z=G.board.length;z<5;z++){let c;do c=rnd()*52|0;while(us[c]);us[c]=1;m0[c&3]|=1<<(c>>2)}
    const e=(a,b)=>{const m=m0.slice();m[a&3]|=1<<(a>>2);m[b&3]|=1<<(b>>2);return ev(m[0],m[1],m[2],m[3])},mine=e(V.cards[0],V.cards[1]);let best=0,tie=1;for(let z=0;z<D.length;z++){sc[z]=e(CA[hs[z]],CB[hs[z]]);if(sc[z]>best){best=sc[z];tie=1}else if(sc[z]===best)tie++}
    win+=mine>best?1:mine===best?1/(tie+1):0;n++;
    for(let a=0;a<sizes.length;a++){const T=sizes[a],add=T-G.bet[i];let extra=0,cnt=0,bs=0,ti=0,eff=0,re=false;
      for(let z=0;z<D.length;z++){const d=D[z];if(d.all){cnt++;eff=Math.max(eff,L.call);if(sc[z]>bs){bs=sc[z];ti=1}else if(sc[z]===bs)ti++;continue}const u=uOf(d.h,Math.max(0,G.q[hs[z]]))*BN|0,x=rnd();if(x<d.R[a].f[u])continue;if(x>1-d.R[a].r[u])re=true;extra+=d.R[a].c;cnt++;eff=Math.max(eff,Math.min(add,d.R[a].c+G.bet[d.j]-G.bet[i]));if(sc[z]>bs){bs=sc[z];ti=1}else if(sc[z]===bs)ti++}
      if(!cnt){evs[a]+=p0;folds[a]++;continue}
      /* vastakorotus: heikolla kädellä joudutaan luopumaan */
      if(re&&T<L.max&&myq<P.fear){evs[a]-=add;continue}
      const w=mine>bs?1:mine===bs?1/(ti+1):0,P1=p0+extra+eff;hits[a]++;cw[a]+=w;evs[a]+=w*P1-eff;if(sl&&T<L.max)evs[a]+=P.fut*sl*Math.min(P1,L.max-T)*(w-1/(cnt+1))*.6}}
  const E=n?win/n:0,last=G.street&&step(G,G.btn,j=>j===i)>=0&&(()=>{let z=G.btn,l=-1;for(let q=1;q<=G.n;q++){const j=(z+q)%G.n;if(G.in[j]&&!G.fold[j])l=j}return l===i})(),P1=p0+L.call,back=Math.min(P1,G.st[i]-L.call,Math.max(0,...O.map(j=>G.st[j]))),unit=Math.max(G.bb,p0);
  const opt=[];if(L.call)opt.push({a:'f',v:0});opt.push({a:'c',v:E*P1-L.call+(P.fut*(E-1/(O.length+1))+(last?P.pos:-P.pos))*sl*back+(L.call?P.call*unit:0)});
  sizes.forEach((T,a)=>opt.push({a:'r',amt:T,v:evs[a]/(n||1)+P.raise*unit,fold:folds[a]/(n||1),eq:hits[a]?cw[a]/hits[a]:0}));
  const s0=sit(G,i),bbs=Math.min(G.st[i]+G.bet[i],Math.max(...O.map(j=>G.st[j]+G.bet[j])))/G.bb,u=uOf(cdf(G.w[i],G.q),myq);
  /* ennen floppia: paikan mukainen käsivalikoima. Kun panos on iso tai pino lyhyt, ratkaisee laskettu tuotto. */
  if(!G.street&&bbs>13&&(L.call<=8*G.bb||L.call<.18*(G.st[i]+G.bet[i]))){
    /* opittu tieto käyttöön: varovaisilta varastetaan sokkoja useammin, harvoin korottavaa uskotaan ja usein korottavaa ei */
    const t0=top(G),rz=s0.raises?O.filter(j=>G.bet[j]===t0):O.filter(j=>!G.act[j]),g=rz.length?rz.reduce((a,j)=>a+Math.log(s0.raises?style(G.sty[j]).r/.2:.28/style(G.sty[j]).v),0)/rz.length:0,m=Math.exp(clp(g*.7*P.ex,-.6,.6));
    const y={v:.28*P.v*m,r:.2*P.r*m,c:1,b:.38,x:.09,k:1},[co,ra]=freq(s0,y),pr=policy(u,s0,y,co,ra),t=top(G),x=rnd();let a=x<pr[0]?'f':x<pr[0]+pr[1]?'c':'r',amt;
    /* korotus joskus myös kädellä, joka on juuri maksurajan alla: muuten korotus kertoisi aina hyvän käden */
    if(a==='f'&&s0.raises===1&&L.raise&&g>-.25&&u>1-co-.06&&rnd()<.22*P.r)a='r';if(a==='c'&&L.call&&!s0.raises&&!s0.lim&&!s0.isS&&rnd()<P.r/P.v)a=u>1-ra?'r':'f';if(a==='r'&&!L.raise)a='c';if(a==='f'&&!L.call)a='c';
    if(a==='r'){amt=s0.raises===0?G.bb*(s0.hu?2.3:s0.isS||s0.isB?3:2.5)+s0.lim*G.bb:t*(s0.raises===1?(s0.isB||s0.isS?3.7:3):2.3);amt=Math.round(clp(amt,L.lo,L.max));if(amt>L.max*.38)amt=L.max}
    return{a,amt,E,need:L.call/(P1||1),opt,ch:{a,amt,v:0,fold:pr[2]},n:O.length,q:myq,u,pre:true,pr:pr.slice()}}
  /* paras teko, mutta lähes yhtä hyvien välillä arvotaan, jottei pelistä tule ennustettavaa */
  const mx=Math.max(...opt.map(o=>o.v)),tau=P.tau*unit;let tot=0;for(const o of opt){o.p=Math.exp((o.v-mx)/tau);tot+=o.p}let x=rnd()*tot,ch=opt[0];for(const o of opt){x-=o.p;ch=o;if(x<=0)break}
  return{a:ch.a,amt:ch.amt,E,need:L.call/(P1||1),opt,ch,n:O.length,q:myq,u,best:opt.find(o=>o.v===mx)}}
/* vastustajien luonteet: v = kuinka moneen käteen lähtee, r = kuinka usein korottaa, call ja raise = mieltymys maksaa tai korottaa (osuutena potista).
   Alkuilloista he erehtyvät useammin (tau) eivätkä osaa käyttää pelaajan tapoja hyväkseen (ex). */
const VAKI={kalle:{v:2.4,r:.45,call:.12,raise:-.08},leski:{v:.6,r:.7,call:-.05},tohtori:{v:1.45,r:1.8,raise:.1},sheriffi:{v:.9,r:.65,raise:-.06},elli:{},hiski:{v:1.05,r:1.3,raise:.05}};
const luonne=(id,ilta)=>{const z=Math.min(1,ilta/4),k=1-.6*z,o=VAKI[id];return{v:1+((o.v??1)-1)*k,r:1+((o.r??1)-1)*k,call:(o.call||0)*k,raise:(o.raise||0)*k,tau:.035*(id==='elli'?1:4-3*z),ex:id==='elli'?1:z,sims:id==='elli'?900:Math.round(350+450*z)}};
return{CA,CB,ID,NC,ev,score,table,newTable,deal,act,street,settle,legal,live,alone,pot,top,toCall,view,think,style,BLINDS,BASE,VAKI,luonne,cls,PRE}
})();
if(typeof module!=='undefined')module.exports=Aly;
