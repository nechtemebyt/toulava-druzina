/* Nářadí: štětec střílí kapky, váleček máchá zblízka, pero po každé třetí kapce nakreslí kruh, který bouchne */
const PAINT=['duha',...PAL,'#ffb000'],PAINTCSS=['conic-gradient(#ff5d7a,#ffd23f,#7fd45a,#4a9df0,#a46af0,#ff5d7a)',...PAL,'radial-gradient(circle at 35% 30%,#fff3a0,#ffb000 45%,#c9720a)'],HANDLE=['#8a5236','#2f2742','#f4ead8','#ff5d4d','#ffc93c','#1f9e96','#4a9df0','#a146d6'];
const WEP=[
 {n:'Štětec',o:'štětcem',d:'Rychlé kapky na dálku.',x:'Vyvážený, sedne ke všemu.',reg:0,rate:1,dm:1.15,
  p:'<path d="M14 9l8-7-7 8z" fill="H"/><path d="M4 20c0-6 3-9 8-10l3 3c-1 5-4 8-11 7z" fill="C"/>'},
 {n:'Váleček',o:'válečkem',d:'Široký máchanec zblízka. Velká síla, zasáhne všechny najednou.',x:'Máchnutí smaže nepřátelské střely. K tomu půl srdce navíc.',reg:1,lock:'Dostaneš ho, až bude mít barvu Louka',rate:.8,dm:1.85,
  p:'<path d="M3 3h16v7H3z" fill="C"/><path d="M19 6h3v6H12v3"/><path d="M10 15h4v8h-4z" fill="H"/>'},
 {n:'Pero',o:'perem',d:'Pomalejší, těžší kapky. Každá čtvrtá rána nakreslí na zem kruh a ten bouchne.',x:'Kruh zasáhne všechny uvnitř a neplatí na něj štíty.',reg:3,lock:'Dostaneš ho, až bude mít barvu Bažina',rate:.66,dm:1.22,
  p:'<path d="M21 2C10 3 6 9 5 17l3-2c8 0 12-5 13-13z" fill="H"/><path d="M12 9L3 22" /><circle cx="17" cy="19" r="3.500" fill="C"/>'}];
const wepOpen=k=>S.reg>=WEP[k].reg,wepCol=(k=S.wep)=>{const c=S.look[`w${k}c`]|0;return c?PAINT[c]:0},wepH=(k=S.wep)=>HANDLE[S.look[`w${k}h`]|0]||HANDLE[0];
const wepIc=k=>ic(WEP[k].p.replace('"H"',`"${wepH(k)}"`).replace('"C"',`"${wepCol(k)||'#ff5d7a'}"`));
/* tvar v ruce; v duhové barvě má nářadí červenou, jako odjakživa */
let wepView=-1;const wepNow=()=>wepView>=0?wepView:S.wep;
const wepG=k=>{const h=wepH(k),c=wepCol(k)||'#ff5d4d',d=shadeC(h,-.25);return HG(JSON.stringify(['w',k,h,c]),()=>k===1?[
  [G.c(.05,.06,.5),h,0,0,.12,1.57],[G.c(.065,.05,.1),d,0,0,.38,1.57],[G.c(.022,.022,.34,6),'#cfd3de',0,0,.55,1.57],[G.c(.022,.022,.52,6),'#cfd3de',.24,0,.72,0,0,1.57],[G.c(.022,.022,.3,6),'#cfd3de',.49,0,.86,1.57],[G.c(.17,.17,.86,16),c,0,0,1,0,0,1.57],[G.c(.1,.1,.92,12),d,0,0,1,0,0,1.57],...[-1,0,1].map(i=>[G.t(.172,.014,6.283,14),shadeC(c,.25),i*.26,0,1,0,1.57,0])]
 :k===2?[[G.c(.018,.03,1.0,6),'#fff6e6',0,0,.12,1.57],[G.leaf(.17,.025,.5),h,.1,0,-.28,0,.12,0],[G.leaf(.14,.03,.42),shadeC(h,.22),-.09,.005,-.2,0,-.14,0],...[0,1,2].map(i=>[G.leaf(.09,.022,.16),d,.2-i*.03,0,-.55+i*.24,0,.5,0]),[G.c(.05,.035,.14,8),'#ffc93c',0,0,.62,1.57],[G.k(.055,.26,8),'#cfd3de',0,0,.8,1.57],[G.s(.065),c,0,0,.95]]
 :[[G.c(.035,.05,.95),h,0,0,.2,1.57],[G.c(.07,.055,.18),'#cfd3de',0,0,.72,1.57],[G.l([[0,0],[.075,.02],[.1,.14],[.05,.3],[0,.4]],10),c,0,0,.8,1.57]])};
/* co předmět dělá s válečkem a s perem, když to není totéž co u štětce */
const ALT={dvojce:['Máchneš dvakrát po sobě','Dvě kapky naráz a druhý kruh'],jehla:['Máchnutí projde štítem i zdí a víc bolí','Kapky prolétnou nepřítelem, kruh je větší'],micek:['Smazané střely vrátíš nepřátelům','Kapky se odrážejí a kruh bouchne dvakrát'],magnet:['Máchnutí si nepřátele přitáhne','Kapky zatáčejí a kruh vtahuje nepřátele'],strep:['Z každého zásahu odletí dvě kapky','Kapky i kruh se roztříští'],zadnidvirka:['Máchneš celým kolem dokola','Střílíš i dozadu a druhý kruh je pod tebou'],bublina:['Větší a silnější máchnutí','Pomalé kapky, které prolétnou, a větší kruh'],svicka:['Zásah zapálí a nechává oheň','Kapky i kruh nechávají oheň'],paleta:['Máchneš třikrát po sobě','Tři kapky naráz a tři kruhy'],slunce:['Zásah zapálí a odletí z něj dvě kapky','Kapky i kruh hoří a roztříští se'],zrcatko:['Máchnutí projde štítem i zdí a střely vrátíš','Kapky se odrážejí, prolétnou a kruh bouchne dvakrát']};
const prejm=t=>{for(const k in STAT)t=t.replace(`</svg>${STAT[k].n} <b>`,`</svg>${sN(k)} <b>`);return t};
for(const i of ITEMS){const a=ALT[i.id],base=i.d,mk_=t=>base.replace(`<span class="ef">${i.e}</span>`,`<span class="ef">${t}</span>`),L=a?[base,mk_(a[0]),mk_(a[1])]:[base,base,base];Object.defineProperty(i,'d',{get:()=>prejm(L[S.wep]||base)})}
SL=1;

/* ---------- útok ---------- */
const swings=[],runes=[];let runeN=0;const fanM=[];
const swReach=()=>Math.max(1.6,2.2*clamp(st.range/BASE.range,.6,2)**.55+(st.size-BASE.size)*1.6),swArc=()=>clamp(2.35+(st.size-BASE.size)*3,1.7,4.4),
 /* jak dlouho trvá jedno máchnutí; zkracuje ho rychlost */swT=()=>.13/clamp(st.rate/(BASE.rate*WEP[1].rate),.7,3);
const efekt=(m)=>{if(st.slow)m.slow=1.8;if(st.poison)m.poi=2.6;if(st.burn)m.bur=2};
const kapka=(x,z,a,d,o={})=>shots.push({mine:1,x,z,y:me.y+1,vx:Math.sin(a)*st.ss,vz:Math.cos(a)*st.ss,t:0,life:st.range/st.ss,r:st.size,c:shotCol(),d,pierce:st.pierce,bounce:st.bounce,home:st.home,split:st.split,slow:st.slow,poison:st.poison,burn:st.burn,hit:null,...o});
function fireRoller(a){me.cd=1/st.rate;me.aim=a;me.sh=.001;me.arm*=-1;const T_=swT(),R=swReach(),arc=st.back?6.283:swArc(),d=dmgNow()*WEP[1].dm*(1+.15*st.pierce),c=shotCol();
 for(let i=0;i<st.multi;i++)swings.push({a,arc,R,d:i?d*.6:d,dir:i%2?-me.arm:me.arm,w:i*T_*1.1,t:0,T:T_,c,hit:new Set,n:0});
 if(mons.some(m=>dst(m,me)<R+2.4)){me.vx+=Math.sin(a)*4;me.vz+=Math.cos(a)*4}snd('heavy_')}
function firePen(a,b){me.cd=1/st.rate;me.aim=a;me.sh=.001;me.arm*=-1;const d=dmgNow()*WEP[2].dm,big=st.size*1.2+Math.min(.16,(d-3.5)*.01),of=.45,n=st.multi;
 if(++runeN%4===0){let x,z;const far=Math.min(st.range,9);if(b){x=b.x;z=b.z}else if(I.src==='mouse'&&I.aim){const q=Math.min(far,Math.hypot(I.aim.x-me.x,I.aim.z-me.z));x=me.x+Math.sin(a)*q;z=me.z+Math.cos(a)*q}else{x=me.x+Math.sin(a)*4.5;z=me.z+Math.cos(a)*4.5}
  const r=(2.05+Math.max(0,st.size-.2)*2.2)*(1+.12*st.pierce);for(let i=0;i<n;i++){const s=(i%2?1:-1)*Math.ceil(i/2)*r*1.15;rune(x+Math.cos(a)*s,z-Math.sin(a)*s,r,dmgNow()*2.9)}if(st.back)rune(me.x,me.z,r,dmgNow()*2.4);me.cast=1;snd('nadech_');return}
 me.cast=0;for(let i=0;i<n;i++)kapka(me.x+Math.sin(a)*of,me.z+Math.cos(a)*of,a+(i-(n-1)/2)*.17,d,{r:big});if(st.back)kapka(me.x,me.z,a+Math.PI,d,{r:big});snd('swing');part(me.x+Math.sin(a)*.6,me.y+1,me.z+Math.cos(a)*.6,{c:shotCol(),s:.14,vx:Math.sin(a)*3,vz:Math.cos(a)*3,vy:2,d:.3})}
Object.assign(SFX,{heavy_:t=>{hiss(t,.2,650,.42,AU.sg,2100,.7);tone(150,t,.12,'triangle',.18,AU.sg,90)},nadech_:t=>{tone(520,t,.5,'sine',.12,AU.sg,1180,.05);hiss(t,.35,2400,.08,AU.sg,5000)},kruh:t=>{tone(150,t,.4,'sine',.6,AU.sg,42);hiss(t,.35,900,.45,AU.sg,160,.5);tone(880,t,.3,'triangle',.1,AU.ech,1320)}});

/* vějíř barvy za válečkem */
function fan(){let f=fanM.find(f=>!f.on);if(!f){const n=40,g=new T.BufferGeometry(),P=[],Ix=[];for(let i=0;i<=n;i++)for(let j=0;j<2;j++)P.push(i/n,j,0);for(let i=0;i<n;i++){const k=i*2;Ix.push(k,k+1,k+2,k+1,k+3,k+2)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(Ix);
  const m=new T.Mesh(g,fxMat('float s=vU.x;if(s>uK)discard;float tl=smoothstep(uK-.75,uK,s);float st=vn(vec2(vU.y*13.,s*3.+uP*7.));float lo=vU.y+.28*(st-.5)-(.12+.5*(1.-tl)),hi=.99-.1*st-vU.y,e=step(0.,lo)*step(0.,hi);if(e*step(uP,.35+tl*st+.25)<.5)discard;c=vec4(mix(uCol,vec3(1.),step(.74,vU.y)*step(.42,st)*.6),.96);if(min(lo,hi)<.06||uK-s<.03&&uK<.99)c=vec4(.11,.08,.16,1.);',
   {vert:'varying vec2 vU;varying vec3 vW;uniform vec4 uA;uniform vec3 uO;void main(){vU=position.xy;float a=uA.x+(position.x-.5)*uA.y*uA.z,r=mix(.55,uA.w,position.y);vec3 p=uO+vec3(sin(a)*r,0.,cos(a)*r);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',uniforms:{uA:{value:new T.Vector4()},uO:{value:V3()}},p:{depthTest:false}}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);f={m,on:0};fanM.push(f)}f.on=1;f.m.visible=true;return f}
const inFan=(s,x,z,ex,p)=>{const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz);if(d>s.R+ex)return false;if(d<.85||s.arc>6)return true;const q=ang(Math.atan2(dx,dz),s.a)*s.dir,w=s.arc/2,sl=Math.atan2(ex,d);return q>-w-sl&&q<w+sl&&q<-w+s.arc*p+sl};
function tickSwings(dt){/* zásah může skončit místnost a všechno smazat, proto se jde přes kopii */for(const s of swings.slice()){if(!swings.includes(s))continue;if(s.w>0){s.w-=dt;continue}if(!s.f){s.f=fan();s.f.m.material.uniforms.uCol.value.set(s.c)}s.t+=dt;const p=Math.min(1,s.t/s.T),u=s.f.m.material.uniforms;u.uA.value.set(s.a,s.arc,s.dir,s.R);u.uO.value.set(me.x,me.y+.75,me.z);u.uK.value=p;u.uP.value=clamp((s.t-s.T)/(s.T*.9),0,1);
  if(s.t<s.T*1.25){const fk={vx:Math.sin(s.a),vz:Math.cos(s.a)};
   for(const m of mons.slice()){if(!mons.includes(m)||s.hit.has(m)||m.hop>1.2||m.hid||m.born<.5||!inFan(s,m.x,m.z,m.s*.62,p))continue;const dx=m.x-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz)||1;if(inC()&&!st.pierce&&d>1.2&&!clearLine(me,m))continue;s.hit.add(m);if(!st.pierce&&kryje(m,{mine:1,x:m.x-dx/d*.5,z:m.z-dz/d*.5,vx:dx/d*9,vz:dz/d*9,r:.2,d:s.d}))continue;
    efekt(m);const k=st.home?-6:8;hurtMon(m,s.d,{kb:k,dx:dx/d,dz:dz/d});stopT=Math.max(stopT,.035);star(m.x,m.s,m.z,1);if(!s.n++)shake=Math.max(shake,.16);if(Math.random()<.5)stain(m.x+rnd(-.5,.5),m.z+rnd(-.5,.5),rnd(.5,.9),s.c);if(st.burn&&Math.random()<.4)addFire(m.x,m.z,1.6,0);if(st.split)for(const e of [-.9,.9])kapka(m.x,m.z,Math.atan2(dx,dz)+e,s.d*.25,{life:.4,r:st.size*.8,split:0,sp:1,pierce:0,hit:new Set([m])})}
   for(const q of shots.slice()){const j=shots.indexOf(q);if(j<0||q.mine||q.lob||!inFan(s,q.x,q.z,q.r+.15,p))continue;if(st.bounce){const v=Math.hypot(q.vx,q.vz)||1;Object.assign(q,{mine:1,vx:-q.vx/v*13,vz:-q.vz/v*13,t:0,life:.9,d:dmgNow()*1.1,c:s.c,up:0,home:0,split:0,bounce:0,pierce:0,hit:null,cold:0});snd('dodge')}else{splash({...q,y:1});shots.splice(j,1)}}
   if(!s.w1&&p>.5&&inC()&&room){s.w1=1;zed(s)}}
  if(s.t>s.T*1.9){s.f.on=0;s.f.m.visible=false;const i=swings.indexOf(s);if(i>=0)swings.splice(i,1)}}}
/* nádoby, křoví a prasklá zeď se rozbijí i zblízka */
function zed(s){const done=new Set;let sec=0;for(let q=-2;q<3;q++)for(let r=.8;r<=s.R+.2;r+=.45){const a=s.a+q/4*Math.min(s.arc,2.6),x=me.x+Math.sin(a)*r,z=me.z+Math.cos(a)*r,u=x-room.cx,v=z-room.cz;if(Math.abs(u)>HX-.1||Math.abs(v)>HZ-.1){if(!sec){sec=1;praskla(u,v);praskla(u,v)}break}const [i,j]=cellOf(x,z),c=gch(i,j),k=i+','+j;if(done.has(k)){if(solid(c))break;continue}done.add(k);if(c==='P')breakPot(i,j,...cellPos(i,j));else if(c==='B'){krovi({b0:-1},i,j);if(gch(i,j)==='B')krovi({b0:-1},i,j)}else if(solid(c))break}}

/* kruhy na zemi */
function rune(x,z,r,d,o={}){if(inC()&&room){x=clamp(x,room.cx-HX+.6,room.cx+HX-.6);z=clamp(z,room.cz-HZ+.6,room.cz+HZ-.6)}if(runes.length>9)return;const c=shotCol(),m=new T.Mesh(rune.g=rune.g||new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),fxMat(`vec2 p=(vU-.5)*2.;float r=length(p),a=atan(p.x,p.y)/6.283+.5,l=0.,o=0.;o+=step(abs(r-.915),.085)*step(a,uK*1.6);o+=step(abs(r-.72),.055)*step(1.-a,uK*1.6);l+=step(abs(r-.915),.05)*step(a,uK*1.6);l+=step(abs(r-.72),.026)*step(1.-a,uK*1.6);
 float b=a*6.283+uTime*1.3,k=6.283/5.;for(int i=0;i<5;i++){float t=float(i)*k+uTime*.5;vec2 A=vec2(sin(t),cos(t))*.72,B=vec2(sin(t+2.*k),cos(t+2.*k))*.72,d=B-A;float h=clamp(dot(p-A,d)/dot(d,d),0.,1.);float q=length(p-A-d*h),w=step(h,uK*2.-float(i)*.2);l+=step(q,.034)*w;o+=step(q,.065)*w;}
 if(r>1.)discard;float f=.16*uK+.5*smoothstep(.8,1.,uK)*(.5+.5*sin(uTime*40.));c=l>.5?vec4(mix(uCol,vec3(1.),.25+uK*.4),1.):o>.5?vec4(.11,.08,.16,.9):vec4(uCol,f*step(r,.93));`,{color:c}));m.position.set(x,hAt(x,z)+.06,z);m.scale.setScalar(r);m.renderOrder=2;scene.add(m);runes.push({x,z,r,d,c,m,t:0,T:o.T||.5,re:o.re??st.bounce>0})}
const killRune=o=>{scene.remove(o.m);o.m.material.dispose();const i=runes.indexOf(o);if(i>=0)runes.splice(i,1)};
function clearZbrane(){for(const o of runes.slice())killRune(o);for(const s of swings.splice(0))if(s.f){s.f.on=0;s.f.m.visible=false}}
function tickRunes(dt){for(const o of runes.slice()){if(!runes.includes(o))continue;o.t+=dt;const k=Math.min(1,o.t/o.T);o.m.material.uniforms.uK.value=k;
  if(st.home){let b=null,bd=5;for(const m of mons){const d=Math.hypot(m.x-o.x,m.z-o.z);if(!m.boss&&!m.hid&&d<o.r+1.8&&d>.3){m.vx+=(o.x-m.x)/d*dt*26;m.vz+=(o.z-m.z)/d*dt*26}if(d<bd){bd=d;b=m}}if(b&&bd>.2){const v=Math.min(bd,dt*3);o.x+=(b.x-o.x)/bd*v;o.z+=(b.z-o.z)/bd*v;o.m.position.set(o.x,hAt(o.x,o.z)+.06,o.z)}}
  if(k<1)continue;for(const m of mons.slice()){if(!mons.includes(m)||m.hid||m.born<.5||m.hop>1.6)continue;const dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz)||1;if(d<o.r+m.s*.5){efekt(m);hurtMon(m,o.d,{kb:st.home?0:5,dx:dx/d,dz:dz/d})}}
  const y=hAt(o.x,o.z);snd('kruh');shake=Math.max(shake,.24);burst(o.x,y+.3,o.z,20,[o.c,'#fff',o.c],{v:o.r*2.6,vy:7,s:.26});for(let i=0;i<10;i++){const a=i*.628;part(o.x+Math.sin(a)*o.r*.8,y+.1,o.z+Math.cos(a)*o.r*.8,{vx:Math.sin(a)*1.5,vz:Math.cos(a)*1.5,vy:rnd(5,8),c:o.c,s:.2,d:.5})}stain(o.x,o.z,o.r*.8,o.c);if(st.burn)addFire(o.x,o.z,1.6,0);
  if(st.split)for(let i=0;i<5;i++)kapka(o.x,o.z,i*1.257+rnd(.5),dmgNow()*.5,{life:.4,r:st.size*.8,split:0,sp:1});
  if(inC()&&room){for(let j=0;j<HZ;j++)for(let i=0;i<HX;i++){const c=room.g[j][i];if(c!=='P'&&c!=='B')continue;const [x,z]=cellPos(i,j);if(Math.hypot(x-o.x,z-o.z)<o.r+.6){if(c==='P')breakPot(i,j,x,z);else for(let q=0;q<3&&gch(i,j)==='B';q++)krovi({b0:-1},i,j)}}if(room.sec&&!room.d[room.sec.n]){const [x,z]=secXZ(room);if(Math.hypot(x-o.x,z-o.z)<o.r+1.4){const n=room.sec.n,A=n==='w'?-HX:n==='e'?HX:0,B=n==='n'?-HZ:n==='s'?HZ:0;for(let q=0;q<3&&!room.d[n];q++)praskla(A,B)}}}
  const re=o.re,{x,z,r,d}=o;killRune(o);if(re)rune(x,z,r,d*.6,{T:.4,re:false})}}
/* jak daleko má smysl mířit; u válečku jen na dosah */
const aimR=()=>S.wep===1?swReach()+1.6:st.range*.92;

/* ---------- výběr ---------- */
const wepRow=k=>{const o=wepOpen(k),w=WEP[k];return `<button class="ch${k===S.wep?' on_':''}" data-k="${k}" ${o?'':'disabled'}><div class="it"><span class="pic">${wepIc(k)}</span><div><b>${w.n}</b><p>${o?w.d:w.lock+'.'}</p>${o?`<p class="dim">${w.x}</p>`:''}</div></div></button>`};
function pickWep(cb,no){over(`<h2>S čím jdeš?</h2><p>Ve sklepení už nářadí nevyměníš. Barvy si nastavíš v úpravě postavy.</p>${WEP.map((w,k)=>wepRow(k)).join('')}${no?'<button id="wx">Ještě nejdu</button>':''}`,no?'':'must');$('over').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{resume();setWep(+b.dataset.k);cb()});if(no)$('wx').onclick=resume}
function setWep(k){if(!wepOpen(k))k=0;const ch=S.wep!==k;S.wep=k;clearZbrane();calc();buildMe();ui.hearts();if(ch)save(1)}
