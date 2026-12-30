/* Generátor sklepení: velikost, tvar a prostředí místností, nálada výpravy, tajné místnosti.
   R kámen, P hrnec, O díra, S bodáky, F ohniště, W zeď
   prostředí: J skákací houba, B křoví, M bahno, Z pohyblivý písek, I led, L láva, C mizivý obláček */
const TERR=['J','B','M','Z','I','L','C'],WALKF='.MIZB',big_=c=>WALKF.includes(c);
/* nálada celé výpravy; b násobí počet příšer, s velikost, hp zdraví */
const MOOD={
 drobotina:{n:'Drobotina',d:'Příšery jsou malé, ale je jich moc.',b:1.45,s:.76,hp:.55,cap:11},
 obri:{n:'Obři',d:'Málo příšer, zato pořádných.',b:.72,s:1.3,hp:1.5},
 saly:{n:'Velké sály',d:'Místnosti jsou obrovské.',big:1},
 tesno:{n:'Těsno',d:'Malé místnosti, není kam utéct.',big:-1,b:.85,n_:2},
 navsteva:{n:'Návštěva',d:'Přišly příšery z jiných krajů.',mix:1},
 hrncir:{n:'Hrnčířův sen',d:'Všude samé vázy.',pot:1},
 zlato:{n:'Zlatá žíla',d:'V každé místnosti je zlato navíc.',gold:3},
 bludiste:{n:'Bludiště',d:'Místností je mnohem víc.',n_:4,b:.85},
 vyzvy:{n:'Den výzev',d:'Tři místnosti s gongem.',chal:3}};
const mood=()=>S.run&&MOOD[S.run.md]||{};
const novaNalada=z=>z===0&&S.reg===0||Math.random()<.22?'':pick(Object.keys(MOOD));
const SIZES=[[9,7,1],[11,7,1.3],[13,7,1.6],[11,9,1],[13,9,1.3],[15,7,1.1],[17,5,.8],[15,5,.7],[15,9,.9],[17,9,.6],[9,9,.8],[17,7,.7]];
const spick=a=>a[Math.floor(sr()*a.length)];
function velikost(L=SIZES,mo={}){const w=L.map(([a,b,p=1])=>p*(mo.big?Math.pow(a*b/85,mo.big*2.2):1));let q=sr()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((q-=w[i])<=0)return L[i];return L[0]}
/* tvary: dostanou mřížku a kreslítko, které značku zrcadlí */
const TVARY={
 sal(G){for(let k=0;k<1+(sr()*2|0);k++)G.s(1+(sr()*(G.c-2)|0),1+(sr()*(G.d-1)|0),spick('RRF'))},
 sloupy(G){const a=1+(sr()*2|0);for(let i=a;i<G.c;i+=2)for(let j=1;j<G.d;j+=2)if(sr()<.62)G.s(i,j,'R')},
 ostrovy(G){const x=1+(sr()*2|0),y=1,w=1+(sr()*(G.c-x-1)|0),h=1+(sr()*(G.d-y)|0);for(let i=x;i<x+w&&i<G.c;i++)for(let j=y;j<y+h&&j<G.d;j++)G.s(i,j,'O');if(w>2&&sr()<.5)G.s(x+1,y,spick('P.'))},
 rohy(G){const a=1+(sr()*Math.max(1,G.c-3)|0),b=1+(sr()*Math.max(1,G.d-1)|0),st=sr()<.5;for(let i=0;i<a;i++)for(let j=0;j<b;j++)if(!st||i/a+j/b<1)G.s(i,j,'W')},
 kriz(G){const a=Math.max(1,G.c-2-(sr()*2|0)),b=Math.max(1,G.d-1);for(let i=0;i<a;i++)for(let j=0;j<b;j++)G.s(i,j,sr()<.5||i||j?'W':'W')},
 zdi(G){for(let k=0;k<2+(sr()*2|0);k++){const v=sr()<.5,i=1+(sr()*(G.nx-3)|0),j=1+(sr()*(G.nz-2)|0),n=2+(sr()*3|0);for(let q=0;q<n;q++)G.r(i+(v?0:q),j+(v?q:0),'W')}},
 kruh(G){const a=2+(sr()*2|0),b=G.d>3?2:1,t=spick('WROS');for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)if((Math.abs(i)===a||Math.abs(j)===b)&&i&&j)G.p(G.c+i,G.d+j,t);if(sr()<.5)G.p(G.c,G.d,spick('FP'))},
 smes(G){const n=3+(sr()*4|0);for(let k=0;k<n;k++)G.s(sr()*G.c|0,sr()*G.d|0,spick('RRPOSW'))},
 bodaky(G){for(let i=2;i<G.c;i+=2+(sr()*2|0))G.s(i,1+(sr()*(G.d-1)|0),'S');G.s(0,0,'P')},
 propast(G){const v=sr()<.5&&G.nx>11,q=v?2+(sr()*(G.c-3)|0):1+(sr()*(G.d-1)|0),g=sr()*3|0;if(v)for(let j=0;j<G.nz;j++){if(Math.abs(j-G.d)>0&&j%4!==g){G.p(q,j,'O');if(sr()<.9)G.p(G.nx-1-q,j,'O')}}else for(let i=0;i<G.nx;i++)if(Math.abs(i-G.c)>0&&i%5!==g){G.p(i,q,'O');G.p(i,G.nz-1-q,'O')}},
 lom(G){const m=sr()<.5,k=sr()<.5,w=G.c-1,h=G.d;for(let i=0;i<w;i++)for(let j=0;j<h;j++)G.p(m?G.nx-1-i:i,k?G.nz-1-j:j,'W')}};
function mrizka(nx,nz){const g=Array.from({length:nz},()=>Array(nx).fill('.')),c=(nx-1)/2,d=(nz-1)/2,p=(i,j,v)=>{if(i>=0&&j>=0&&i<nx&&j<nz)g[j][i]=v};
 const mod=sr()*3|0;return{g,nx,nz,c,d,p,r:(i,j,v)=>{p(i,j,v);p(nx-1-i,nz-1-j,v)},s:(i,j,v)=>{p(i,j,v);p(nx-1-i,nz-1-j,v);if(mod<2){p(nx-1-i,j,v);p(i,nz-1-j,v)}}}}
/* u dveří a před nimi musí být volno */
const uDveri=(G,i,j,k=1)=>Math.abs(i-G.c)<=k&&(j<=1||j>=G.nz-2)||Math.abs(j-G.d)<=k&&(i<=1||i>=G.nx-2);
function dosah(g,nx,nz,ok){const c=(nx-1)/2,d=(nz-1)/2,V=new Uint8Array(nx*nz),q=[d*nx];V[q[0]]=1;for(let h=0;h<q.length;h++){const i=q[h]%nx,j=q[h]/nx|0;for(const [u,v] of D4){const x=i+u,y=j+v,k=y*nx+x;if(x<0||y<0||x>=nx||y>=nz||V[k]||!ok(g[y][x]))continue;V[k]=1;q.push(k)}}V.n=q.length;V.d=[d*nx,d*nx+nx-1,c,(nz-1)*nx+c].every(k=>V[k]);return V}
/* prostředí kraje: skvrna, potok nebo okraj */
function prostredi(G,z,sila=1){const t=TERR[z],{g,nx,nz}=G,put=(i,j)=>{if(i<0||j<0||i>=nx||j>=nz||g[j][i]!=='.'||uDveri(G,i,j,t==='L'||t==='C'||t==='J'?1:0))return 0;g[j][i]=t;return 1};
 if(t==='J'){for(let k=0;k<2+(sr()*2|0);k++)put(1+(sr()*(nx-2)|0),1+(sr()*(nz-2)|0));return}
 if(t==='C'){/* část děr zaroste obláčky a k tomu pár nových */for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(g[j][i]==='O'&&sr()<.45)g[j][i]='C'}
 const n=Math.round((t==='L'?7:t==='B'?6:11)*sila*nx*nz/91*(.7+sr()*.7)),how=sr();
 if(how<.3&&t!=='B'){const v=sr()<.5;let p=v?2+(sr()*(nx-4)|0):1+(sr()*(nz-2)|0);for(let q=0;q<(v?nz:nx);q++){v?put(p,q):put(q,p);if(t!=='L'&&t!=='C')v?put(p+1,q):put(q,p+1);if(sr()<.35)p=clamp(p+(sr()<.5?-1:1),1,(v?nx:nz)-2)}}
 else for(let b=0,m=n;b<3&&m>0;b++){let i=sr()*nx|0,j=sr()*nz|0;for(let k=0;k<26&&m>0;k++){if(put(i,j)){m--;if(sr()<.5)m-=put(nx-1-i,nz-1-j)}if(sr()<.5)i=clamp(i+(sr()<.5?-1:1),0,nx-1);else j=clamp(j+(sr()<.5?-1:1),0,nz-1);if(k%9===8)break}}}
function vyrob(o,z,mo){const t=o.t,plain=t!=='norm';let L=SIZES;if(t==='start')L=[[11,7],[13,7],[9,7]];else if(t==='boss')L=[[13,7],[13,9],[15,9],[15,7]];else if(t==='treas')L=[[9,7],[11,7],[9,9]];else if(t==='shop')L=[[13,7],[15,7]];else if(t==='altar')L=[[11,7],[13,7],[11,9]];else if(t==='chal')L=[[13,9],[15,9],[15,7],[13,7]];else if(t==='sec')L=[[7,5],[9,5],[7,7]];
 for(let tr=0;tr<60;tr++){const [nx,nz]=velikost(L,plain?{}:mo),G=mrizka(nx,nz),{g,c,d}=G;
  if(!plain){let names=Object.keys(TVARY).filter(k=>nz>5||!['ostrovy','kriz','kruh','lom','propast'].includes(k));if(z===6&&sr()<.5)names=names.filter(k=>['ostrovy','propast','kruh','smes'].includes(k)).concat('smes');TVARY[o.tv=spick(names)](G);if(sr()<.28)TVARY.smes({...G,s:(i,j,v)=>sr()<.5&&G.g[j][i]==='.'&&G.s(i,j,v)});
   const pn=(mo.pot?6:0)+(sr()*3|0);for(let k=0;k<pn;k++){const i=sr()*nx|0,j=sr()*nz|0;if(g[j][i]==='.')g[j][i]='P'}}
  else if(t==='boss'){const v=sr()*4|0;for(const [i,j] of [[0,0],[1,0],[0,1]])if(!v?!i&&!j:v===1||(v===2&&!i&&!j))G.s(i,j,v===1?'W':'P');if(v===3)G.s(0,0,'R')}
  else if(t==='start'||t==='treas'||t==='altar'||t==='chal'){const v=sr()*4|0;if(v===0)G.s(0,0,'W');if(v===1)G.s(1,1,'P');if(v===2)G.s(0,0,'P');if(v===3&&nx>9)G.s(1,1,'R')}
  else if(t==='sec')G.s(0,0,'P');
  if(!plain?sr()<.72:(t==='boss'||t==='chal'||t==='start')&&sr()<.6&&z!==5&&z!==6)prostredi(G,z,plain?.6:1);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(uDveri(G,i,j)||plain&&Math.abs(i-c)<=(t==='boss'?3:t==='sec'?1:2)&&Math.abs(j-d)<=2)if(!(g[j][i]==='M'||g[j][i]==='I')||t==='treas')g[j][i]='.';
  const A=dosah(g,nx,nz,q=>!solid(q)&&!'LCS'.includes(q)),B=dosah(g,nx,nz,q=>!solid(q)||q==='P');if(!A.d||A.n<Math.max(14,nx*nz*.42))continue;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(!B[j*nx+i]&&!solid(g[j][i]))g[j][i]='W';
  o.nx=nx;o.nz=nz;o.g=g;o.zd=sr()*4|0;return}
 o.nx=13;o.nz=7;o.g=mrizka(13,7).g;o.zd=0;o.tv='prazdna'}

/* ---------- prostředí v pohybu ---------- */
let terM=null;const LAVA=4.4;/* takt lávy: ztuhlá, bliká, teče */
const lavaF=()=>{const t=(time+(room?room.sd%7:0))%LAVA;return t<2?0:t<2.9?.5:1};
function initTerr(){terM=DECAL(`vec2 q=(vU-.5)*2.,w=vW.xy+vec2(q.x,-q.y);float kd=vCo.r,ph=vCo.g,nb=floor(vCo.b*16.+.5);float bn=mod(nb,2.),be=mod(floor(nb/2.),2.),bs=mod(floor(nb/4.),2.),bw=mod(floor(nb/8.),2.);
 vec2 a=abs(q);float hx=q.x>0.?be:bw,hy=q.y>0.?bn:bs;float r=.55,dd;if(hx<.5&&hy<.5)dd=length(max(a-(.94-r),0.))-r;else if(hx<.5)dd=a.x-.94;else if(hy<.5)dd=a.y-.94;else dd=-1.;dd+=.05*sin(w.x*5.1+w.y*3.7)*step(-.9,dd);if(dd>0.)discard;float ed=step(-.1,dd);vec3 s;
 if(kd<1.5){float n=fb(w*.6+uTime*.05);s=mix(vec3(.30,.26,.20),vec3(.42,.46,.22),smoothstep(.4,.6,n));vec2 g=fract(w*.9+vec2(0.,0.))-.5;float bt=fract(uTime*.5+h21(floor(w*.9))*7.);s=mix(s,vec3(.62,.70,.32),step(abs(length(g)-.26*bt),.045)*step(.55,h21(floor(w*.9)+3.)));}
 else if(kd<2.5){s=mix(vec3(.62,.82,.98),vec3(.80,.93,1.),smoothstep(.45,.55,fb(w*.35)));float l=abs(fract((w.x+w.y*.7)*.42)-.5);s=mix(s,vec3(1.),step(l,.05)*step(.45,vn(w*.8)));}
 else if(kd<3.5){float an=ph*6.2832;vec2 dr=vec2(sin(an),cos(an)),pr=vec2(dr.y,-dr.x);float u=dot(w,dr),v=dot(w,pr);float vv=abs(fract(v*.5)-.5)*2.;float ch=fract(u*.5+vv*.35-uTime*.75);s=mix(vec3(.86,.66,.34),vec3(.98,.86,.52),step(.62,ch));}
 else{float n=fb(w*.7+vec2(uTime*.12,0.)),cr=step(abs(vn(w*1.5)-.5),.06);vec3 cold=mix(vec3(.24,.17,.25),vec3(.95,.38,.16),cr*(.55+.45*step(.4,ph)*step(0.,sin(uTime*24.)))),hot=mix(vec3(1.,.42,.14),vec3(1.,.84,.28),smoothstep(.48,.58,n));s=ph>.8?hot:cold;}
 s=mix(s,s*.45,ed);c=vec4(s,1.);`,90);terM.renderOrder=-.5}
const KDN={M:1,I:2,Z:3,L:4},ZDIR=[0,Math.PI/2,Math.PI,-Math.PI/2];
function tickTerr(dt){if(!terM)return;if(!inC()||!room){terM.visible=false;return}terM.visible=true;const r=room,ph=lavaF();
 /* pojistka: prázdná zavřená místnost se do dvou vteřin otevře nebo pošle další vlnu */if(!r.clr&&r.fought&&!mons.length&&!me.dead){if((r.wd=(r.wd||0)+dt)>2){r.wd=0;r.pend=0;vyresit({})}}else r.wd=0;
 if(r.terK!==1||r.hasL){let n=0;r.hasL=0;for(let j=0;j<HZ;j++)for(let i=0;i<HX;i++){const c=r.g[j][i],k=KDN[c];if(!k||n>=90)continue;if(c==='L')r.hasL=1;const e=(a,b)=>gch(a,b)===c?1:0,[x,z]=cellPos(i,j);terM.setMatrixAt(n,sm4.makeTranslation(x,.012,z));terM.setColorAt(n++,bC.setRGB(k,c==='Z'?ZDIR[r.zd]/6.2832+(ZDIR[r.zd]<0?1:0):ph,(e(i,j-1)+e(i+1,j)*2+e(i,j+1)*4+e(i-1,j)*8)/16))}terM.count=n;terM.instanceMatrix.needsUpdate=true;if(terM.instanceColor)terM.instanceColor.needsUpdate=true;for(const o of flr.rooms.values())o.terK=0;r.terK=1}
 if(r.hasL&&ph!==r.lph){if(ph===1&&r.lph!==undefined)snd('burn');r.lph=ph}
 const P=me;if(!P.dead){const [i,j]=cellOf(P.x,P.z),c=gch(i,j),[q,w]=cellPos(i,j);P.jc=Math.max(0,(P.jc||0)-dt);
  if(c==='M'&&P.roll<=0){slowMe(.1);if(Math.hypot(P.vx,P.vz)>2&&Math.random()<.2)part(P.x,.1,P.z,{c:'#6b7038',s:.16,vy:2.5,d:.4})}
  else if(c==='B'){P.vx*=1-Math.min(1,dt*7);P.vz*=1-Math.min(1,dt*7);if(Math.hypot(P.vx,P.vz)>2&&Math.random()<.12)part(P.x,.9,P.z,{c:pick(['#4fae7a','#8fd07a']),s:.16,vy:3,d:.5})}
  else if(c==='I')P.ice=time+.12;
  else if(c==='Z'&&P.roll<=0){P.px=(P.px||0)+Math.sin(ZDIR[r.zd])*2.9;P.pz=(P.pz||0)+Math.cos(ZDIR[r.zd])*2.9}
  else if(c==='J'&&P.jc<=0&&Math.hypot(P.x-q,P.z-w)<.85){/* houba tě vystřelí tam, kam jdeš */const v=Math.hypot(P.vx,P.vz);if(v>1.5){P.jc=.7;P.ra=Math.atan2(P.vx,P.vz);P.roll=.001;P.jl=1;P.pd=0;P.inv=Math.max(P.inv,.55);snd('dodge');star(P.x,.6,P.z,1.6);burst(P.x,.4,P.z,10,PAL,{v:4});const o=r.solid[j*32+i];if(o)o.userData.sq=1}}
  if(c==='L'&&ph===1&&P.roll<=0){P.lt=(P.lt||0)+dt;if(P.lt>.16){P.lt=0;hitMe(1,'Láva',P.vx||1,P.vz)}}else P.lt=0;
  if(c==='C'&&!r.clr&&P.roll<=0){const k=j*32+i;r.ob=r.ob||new Map();if(!r.ob.has(k))r.ob.set(k,{i,j,t:0})}}
 for(const k in r.solid){const o=r.solid[k];if(o&&o.userData.sq>0){o.userData.sq=Math.max(0,o.userData.sq-dt*2.4);const s=o.userData.sq;o.scale.y=1-Math.sin(s*9)*.4*s}}
 /* obláček: zatřese se, zmizí a po chvíli zase naroste */
 if(r.ob)for(const [k,b] of r.ob){b.t+=dt;const o=r.solid[k];if(b.t<.6){if(o)o.position.y=-.02+Math.sin(b.t*70)*.05}else if(!b.off){b.off=1;r.g[b.j][b.i]='O';ffT=0;if(o)o.visible=false;const [x,z]=cellPos(b.i,b.j);puff(x,.1,z,9,'#fff',.5);snd('pop')}else if(b.t>3.6||r.clr){r.g[b.j][b.i]='C';ffT=0;if(o){o.visible=true;o.position.y=0}r.ob.delete(k)}}
 for(const m of mons)if(!m.def.fly&&!m.hid&&m.cf.mo!=='still'&&gch(...cellOf(m.x,m.z))==='Z')moveE(m,Math.sin(ZDIR[r.zd])*1.7*dt,Math.cos(ZDIR[r.zd])*1.7*dt,.3);
 if(r.sec&&!r.d[r.sec.n]&&r.clr&&(r.sq=(r.sq||0)-dt)<0){r.sq=1.6;const [x,z]=secXZ(r);puff(x,.6,z,2,'#fff3dc',.25)}}
/* křoví zastaví každou střelu, po třech se rozpadne; ze svého křoví ven střílet jde */
function krovi(s,i,j){const k=j*32+i;if(s.b0===undefined){const [u,v]=cellOf(me.x,me.z);s.b0=s.mine?(v*32+u===k?k:-1):s.t<.05?k:-1}if(s.b0===k)return false;const r=room,o=r.solid[k];r.bh=r.bh||{};r.bh[k]=(r.bh[k]||0)+1;if(o)o.userData.sq=.6;const [x,z]=cellPos(i,j);burst(x,.7,z,4,['#4fae7a','#8fd07a'],{s:.14});if(r.bh[k]>2){r.g[j][i]='.';if(o){r.grp.remove(o);delete r.solid[k]}burst(x,.7,z,12,['#4fae7a','#8fd07a','#ff8fc0'],{s:.2});snd('pop')}return true}

/* ---------- tajná místnost ---------- */
const secXZ=r=>{const [a,b]=D4.find(q=>q[2]===r.sec.n);return[r.cx+a*(r.nx-.5),r.cz+b*(r.nz-.5)]};
function praskla(a,b){const r=room;if(!r.sec||r.d[r.sec.n])return;const n=r.sec.n;if(!(n==='n'&&b<0&&Math.abs(b)>HZ-.2&&Math.abs(a)<2||n==='s'&&b>HZ-.2&&Math.abs(a)<2||n==='w'&&a<-HX+.2&&Math.abs(b)<2||n==='e'&&a>HX-.2&&Math.abs(b)<2))return;const [x,z]=secXZ(r);r.sh=(r.sh||0)+1;burst(x,1,z,6,['#fff3dc','#8a7f95'],{s:.18});snd('heavy');shake=Math.max(shake,.12);if(r.sh>=5)odkryj(r)}
function odkryj(r){const o=flr.rooms.get(r.sec.key);r.d[r.sec.n]=o.key;o.d[OPP[r.sec.n]]=r.key;S.run.tk.push('x'+o.key);for(const n in r.sides)for(const q of [r.sides[n].w,r.sides[n].t])if(q)q.geometry.dispose();cellG.remove(r.grp);for(let i=LAMPS.length;i--;)if(LAMPS[i].tag===r.key)LAMPS.splice(i,1);r.fl=r.lan=null;buildRoom(r);const [x,z]=secXZ(r);burst(x,1,z,30,['#fff3dc','#8a7f95','#ffc93c'],{s:.3,v:7});shake=.6;snd('boom');toast('Za zdí je tajná místnost');ui.map();save(1)}
function furnSec(r){const tk=n=>S.run.tk.includes(r.key+n),v=r.sd%4;if(v===0||v===3){if(!tk('t')){seedV=r.sd+9;const l=ITEMS.filter(i=>!S.run.items.includes(i.id)&&!S.keep.includes(i.id)&&(v===3||i.r>0)),q=l.length?l:ITEMS;ped(r,0,0,{it:q[Math.floor(sr()*q.length)].id,tk:'t'})}}
 else if(!tk('g')){S.run.tk.push(r.key+'g');if(v===1)for(let i=0;i<12+S.run.z*2;i++)drop('coin',r.cx+rnd(-2.5,2.5),r.cz+rnd(-1.5,1.5));else{for(let i=0;i<4;i++)drop('kor',r.cx+(i-1.5)*1.8,r.cz,{s:pick(Object.keys(STAT)),v:pick([.4,.5,.6]),vx:0,vz:0});drop('heart',r.cx,r.cz+1.6)}}}
