/* Scény při návratu barvy. Každý kraj má u pramene vlastní místo, které ve světě zůstane.
   Všechno se řídí jediným číslem T: -1 = kraj je šedý, 0 až konec = scéna běží, 999 = už je hotovo. */
let cut=null;
const SETS=[],kk=(T,a,b)=>ease(clamp((T-a)/(b-a),0,1)),hopp=(T,a,d,h)=>T>a&&T<a+d?Math.sin((T-a)/d*Math.PI)*h:0,popp=(T,a)=>{const q=clamp((T-a)/.55,0,1);return q<=0?0:q>=1?1:ease(q)*(1+.4*Math.sin(q*Math.PI))};
const sz_=(o,k)=>{o.visible=k>.004;o.scale.setScalar(Math.max(.001,k))};
Object.assign(SFX,{
 buc:t=>{tone(165,t,.9,'sawtooth',.12,AU.sg,118,.12);tone(82,t,.9,'triangle',.3,AU.sg,60,.12)},
 kva:t=>{tone(210,t,.09,'square',.09,AU.sg,150);tone(170,t+.11,.14,'square',.09,AU.sg,260)},
 plac:t=>{hiss(t,.35,900,.5,AU.sg,250,.6);tone(300,t,.2,'sine',.25,AU.sg,90)},
 nadech:t=>hiss(t,1.3,300,.3,AU.sg,1500,.8),
 kych:t=>{hiss(t,.5,1800,.9,AU.sg,300,.5);tone(330,t,.35,'sawtooth',.2,AU.sg,70)},
 trouba:t=>{tone(140,t,.5,'sawtooth',.25,AU.sg,220,.05);tone(210,t+.5,.4,'sawtooth',.2,AU.sg,120,.03)},
 duneni:t=>{hiss(t,1.8,90,.8,AU.sg,160,.4);tone(48,t,1.8,'sine',.5,AU.sg,60,.3)},
 ohnostroj:t=>{tone(500,t,.35,'sine',.1,AU.sg,1600);hiss(t+.32,.5,1400,.4,AU.sg,300,.5);tone(90,t+.32,.35,'sine',.5,AU.sg,40)},
 cink:t=>{const n=[0,2,4,7,9,12][Math.random()*6|0];tone(mf(79+n),t,.6,'sine',.18,AU.ech);tone(mf(91+n),t,.2,'triangle',.06,AU.sg)},
 vrz:t=>tone(130,t,.4,'sawtooth',.06,AU.sg,210,.05),bouch:t=>{hiss(t,.12,300,.6,AU.sg);tone(95,t,.14,'triangle',.5,AU.sg,50)},
 potlesk:t=>{for(let i=0;i<26;i++)hiss(t+Math.random()*1.6,.05,1300+Math.random()*1200,.16,AU.sg)}});
/* pomocníci pro stavbu */
const setAt=(i)=>{const [x,z]=ZONES[i].set,s=ZONES[i].shrine,ry=i===6?0:Math.atan2(s[0]-x,s[1]-z);return{x,z,y:hAt(x,z),ry,c:Math.cos(ry),s:Math.sin(ry)}};
const L2W=(q,x,y,z)=>[q.x+x*q.c+z*q.s,q.y+y,q.z-x*q.s+z*q.c];
function many(par,g,n,o={}){const{nosh,...tO}=o,m=new T.InstancedMesh(g,toon(tO),n),d=new T.Object3D(),c=col('#fff');m.frustumCulled=false;m.castShadow=!nosh;for(let i=0;i<n;i++)m.setColorAt(i,c);par.add(m);return{m,n,d,c,set(i,x,y,z,s=1,ry=0,rx=0,rz=0){d.position.set(x,s>.004?y:-90,z);d.rotation.set(rx,ry,rz);d.scale.setScalar(Math.max(s,.001));d.updateMatrix();m.setMatrixAt(i,d.matrix)},done(){m.instanceMatrix.needsUpdate=true}}}
const flowerG=()=>merge([[G.c(.025,.03,.36,5),'#5fb56a',0,.18,0],...[0,1,2,3,4].map(i=>[G.s(.12,8,6),'#ffffff',Math.sin(i*1.257)*.15,.38,Math.cos(i*1.257)*.15,0,0,0,1,.4,1]),[G.s(.085,8,6),'#fff3a0',0,.41,0]]);
/* kytky, které po vybarvení vyrostou v kruzích od středu */
function garden(par,n,r0,r1,skip){const f=many(par,flowerG(),n,{nosh:1}),P=[];for(let i=0,t=0;P.length<n&&t<n*30;t++){const a=srr(0,6.283),r=Math.sqrt(srr(r0*r0,r1*r1)),x=Math.cos(a)*r,z=Math.sin(a)*r;if(skip&&skip(x,z))continue;P.push([x,z,srr(.9,1.7),r]);f.m.setColorAt(i,f.c.set(PAL[i++%PAL.length]))}/* po scéně se většina květin zase schová, zůstane jich pár */let tc=-99;return(T,t0,sp=5)=>{if(cut)tc=time;const kk=clamp(1-(time-tc-4)/6,0,1);P.forEach(([x,z,s,r],i)=>f.set(i,x,0,z,popp(T,t0+(r-r0)/sp)*s*(i%4?kk:1),i,Math.sin(time*1.5+i)*.08));f.done()}}
const waterD=(r,c,c2)=>merge([[G.c(r,r,.08,34),c,0,.0,0],[G.c(r*.72,r*.72,.09,30),c2,.2,.01,.1],...[0,1,2].map(i=>[G.t(r*(.25+i*.2),.025,2.2+i*.4,20),'#ffffff',0,.06,0,1.57,0,i*2])]);
const stones=(r,n,c)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283,s=.35+((i*37)%7)*.05;return blob(Math.cos(a)*r,.08,Math.sin(a)*r,s,i%3?c:shadeC(c,.18),.7)});

const SCENY=[
/* ------------------------------------------------ 0 Louka: včely, kráva a trpaslík, který se nehýbe */
{end:13,tc:4.6,at:[0,1.6,-3],tod:.37,me:[2.2,7.2],
 cap:[[0,'Jabloň na Louce dvě léta nekvetla. Včely stávkovaly.'],[4.6,'Pak někdo zaklepal na úl.'],[8.6,'Bára tvrdí, že je to srdce. Včely tvrdí, že je to mapa k jídlu.'],[11.2,'Trpaslík se samozřejmě vůbec nehnul.']],
 shots:[[0,[7,3.4,10],[4.5,2.8,9],[0,2.2,-2],[-.5,1.9,-1]],[2.6,[-1.2,1.5,5],[-1.8,1.4,4.2],[-4.3,1.2,.6],[-4.3,1.2,.4]],[5.4,[3,2.2,11],[0,2.6,14.8],[0,3,-2],[0,5.7,-3]],[11,[2.9,.75,6.1],[2.5,.7,5.4],[.6,.55,2.6],[.6,.55,2.6]]],
 build(g,Q){const s={};
  node(g,0,0,-5,merge([[G.l([[1.05,0],[.62,.4],[.46,1.6],[.42,2.6],[0,2.7]],12),'#7a5a4a'],[G.c(.16,.3,2,8),'#7a5a4a',1,3.1,0,0,0,-.85],[G.c(.14,.28,2.1,8),'#7a5a4a',-1,3.2,.1,0,0,.8],[G.c(.12,.24,1.8,8),'#7a5a4a',.1,3.4,-.3,-.3],[G.c(.06,.12,1.2,6),'#7a5a4a',1.8,4,.2,0,0,-.3],[G.c(.06,.12,1.2,6),'#7a5a4a',-1.8,4.1,.2,0,0,.35],[G.t(.34,.06),'#5a4258',.12,1.5,.42]]),MW);
  s.cr=[[0,4.7,-5,2.1,'#ffb8cf'],[1.9,4.1,-4.7,1.35,'#ffd0de'],[-1.9,4.2,-4.8,1.4,'#ffa6c2'],[.3,6,-5.1,1.4,'#ffe4ea'],[-.6,3.9,-3.7,1.05,'#ffc4d6']].map(([x,y,z,r,c])=>node(g,x,y,z,merge([blob(0,0,0,r,c,.75),...[0,1,2,3].map(i=>[G.s(.13,8,6),'#fff',Math.sin(i*1.7)*r*.7,Math.cos(i*2.1)*r*.35,r*.72])]),MW));
  s.ja=[[1.2,3.5,-3.4],[-1.5,3.7,-3.3],[.2,4.3,-2.9],[2.4,3.7,-3.5],[-2.5,3.9,-3.5]].map(p=>node(g,...p,merge([[G.s(.2),'#ff4a4a'],[G.c(.02,.02,.16,5),INK,0,.22,0],[G.leaf(.1,.03,.05),'#7fd45a',.09,.25,0,0,0,.4]]),MW));
  node(g,-4.4,0,.2,merge([[G.b(3.6,.14,.9,.05),'#8a5236',0,.55,0],[G.b(.14,.55,.7,.04),'#8a5236',-1.5,.27,0],[G.b(.14,.55,.7,.04),'#8a5236',1.5,.27,0]]),MT);
  s.ul=[-1.2,0,1.2].map((x,i)=>node(g,-4.4+x,.62,.2,merge([[G.l([[.46,0],[.52,.12],[.46,.25],[.5,.36],[.42,.5],[.43,.6],[.3,.74],[.28,.82],[0,.95]],16),['#e8c05a','#f0d07a','#dcae48'][i]],[G.s(.11),INK,0,.2,.46,0,0,0,1,1,.4],[G.b(.3,.04,.2,.02),'#8a5236',0,.06,.55]]),MT));
  s.kr=beast({body:[[G.b(1,.85,1.7,.38),'#fff6ea',0,1.15,0],blob(.32,1.3,.25,.4,'#6a4a5a',.9),blob(-.3,1.2,-.5,.42,'#6a4a5a',.9),[G.s(.24),'#ffb0b8',0,.72,-.35,0,0,0,1,.6,1]],hp:[0,1.55,.95],head:[[G.b(.55,.6,.7,.22),'#fff6ea'],[G.b(.5,.34,.3,.13),'#ffb0b8',0,-.16,.36],[G.s(.045),INK,-.1,-.12,.52],[G.s(.045),INK,.1,-.12,.52],...eyesAt(.12,.35,1.1,.17),[G.k(.07,.26),'#ffe8b0',-.24,.38,0,0,0,.4],[G.k(.07,.26),'#ffe8b0',.24,.38,0,0,0,-.4],[G.leaf(.2,.07,.11),'#6a4a5a',-.4,.16,0,0,0,.3],[G.leaf(.2,.07,.11),'#6a4a5a',.4,.16,0,0,0,-.3],[G.s(.12),'#ffc93c',0,-.5,.12]],legs:L4(.33,.75,.6),leg:[[G.cap(.13,.4),'#fff6ea',0,-.3,0],[G.c(.14,.15,.16),INK,0,-.62,0]],tp:[0,1.45,-.85],tail:[[G.c(.035,.035,.8),'#fff6ea',0,-.35,-.1,.2],[G.s(.1),'#6a4a5a',0,-.75,-.18]]});s.kr.g.position.set(5,0,-.6);s.kr.g.rotation.y=-.75;g.add(s.kr.g);
  s.ky=node(s.kr.n.head,.1,.32,.1,flowerG(),toon({}));
  s.tr=node(g,0,0,0,merge([[G.l([[.26,0],[.3,.12],[.22,.5],[0,.55]],14),'#4a78c8'],[G.s(.2),'#f0bd95',0,.64,0],[G.k(.19,.36),'#ffffff',0,.5,.13,2.9],[G.s(.05),'#f08f7e',0,.64,.2],[G.s(.03),INK,-.07,.7,.17],[G.s(.03),INK,.07,.7,.17],[G.k(.22,.5),'#e8474a',0,1,-.02,-.08],[G.b(.12,.1,.2,.04),'#6b3d35',-.12,.04,.1],[G.b(.12,.1,.2,.04),'#6b3d35',.12,.04,.1]]),MT);
  s.pad=node(g,0,0,0,merge([[G.s(.17),'#ff4a4a'],[G.c(.02,.02,.14,5),INK,0,.18,0]]),MT);
  s.v=many(g,merge([[G.s(.13,9,7),'#ffc93c',0,0,0,0,0,0,.9,.85,1.35],[G.t(.105,.03,6.283,10),INK,0,0,.03],[G.t(.09,.03,6.283,10),INK,0,0,-.08],[G.s(.085,8,6),INK,0,.02,.17],[G.leaf(.15,.012,.08),'#ffffff',-.13,.11,0,0,.3,.4],[G.leaf(.15,.012,.08),'#ffffff',.13,.11,0,0,-.3,-.4]]),44,{keep:1,nosh:1});
  s.ga=garden(g,70,1.6,9.5,(x,z)=>Math.hypot(x+4.4,z)<2||Math.hypot(x,z+5)<1.3||Math.hypot(x-5,z+.6)<1.4||Math.hypot(x-.6,z-2.6)<1);
  block(...W2(Q,0,-5),1.1);block(...W2(Q,-4.4,.2),1.5);block(...W2(Q,5,-.6),1);return s},
 pose(s,T,t){
  s.kz=(s.kz??1)+((hra?.42:1)-(s.kz??1))*.12;s.cr.forEach((o,i)=>sz_(o,(.22+.78*popp(T,5.6+i*.22))*s.kz));s.ja.forEach((o,i)=>sz_(o,popp(T,7+i*.2)*(i===2&&T>11.9?0:1)));
  s.ul.forEach((o,i)=>{const k=T>2.8&&T<5?Math.sin(t*38+i)*.07*kk(T,2.8,4.4):0;o.rotation.z=k;o.scale.set(1+k,1-k,1+k)});
  poseBeast(s.kr,{t,run:0});s.kr.n.head.rotation.x+=Math.sin(t*3)*.05+(T>5.2&&T<6.4?-.35*Math.sin((T-5.2)/1.2*3.14):0);sz_(s.ky,popp(T,6.1)*1.1);
  /* trpaslík se přesouvá jen ve chvíli, kdy se kamera dívá jinam */
  const p=T<0?[-7,1.5,.9]:T<2.6?[3.4,3.6,-.4]:T<5.4?[-2.4,-.4,-.7]:T<11?[3.6,1.2,.8]:[.6,2.6,.25];s.tr.position.set(p[0],0,p[1]);s.tr.rotation.set(T>5.4&&T<11?Math.sin(t*10)*.12:0,p[2]+(T>6&&T<10.8?t*3:0),T>12.2&&T<13?-.12:0);
  s.pad.visible=T>11.9;{const k=clamp((T-11.9)/.42,0,1);s.pad.position.set(.6+Math.max(0,Math.min(1,(T-12.32)*2))*.55,T<12.32?4.3-3.05*k*k:Math.max(.17,1.2-Math.max(0,T-12.32)*3),2.6+Math.max(0,Math.min(1,(T-12.32)*2))*.35)}
  for(let i=0;i<44;i++){const h=i%3,q=i/44*6.283,o=4.3+(i%14)*.11,hx=-4.4+[-1.2,0,1.2][h],a=kk(T,o,o+2.2),b=kk(T,10.4,12);
   const H=[Math.pow(Math.sin(q),3)*2.7,6.9+(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q))*.155,1.2];if(i===7){H[0]*=.3;H[1]+=1.4+Math.sin(t*5)*.5}
   const R=[Math.cos(t*.5+i*2.4)*(3+i%5),1.1+Math.sin(t*2+i)*.5+(i%3)*.4,Math.sin(t*.43+i*2.4)*(2.5+i%4)];
   let x=lerp(hx,H[0],a),y=lerp(1,H[1],a)+Math.sin(a*3.14)*1.2,z=lerp(.7,H[2],a)+Math.sin(a*3.14+i)*1.1*(1-a);x=lerp(x,R[0],b);y=lerp(y,R[1],b);z=lerp(z,R[2],b);
   /* po scéně zůstanou u úlů jen tři */if(T>900){if(i>2){s.v.set(i,0,-90,0,0);continue}x=hx+Math.cos(t*.7+i*2.1)*1.1;y=1.3+Math.sin(t*1.3+i)*.3;z=.9+Math.sin(t*.9+i*2)*.7}
   s.v.set(i,x+Math.sin(t*13+i)*.05,y+Math.cos(t*15+i*2)*.06,z,T<o?0:.95,i===7?t*6:b>0?-t*.5-i*2.4:Math.sin(t*3+i)*.6)}s.v.done();s.v.m.visible=!hra;
  s.ga(hra?-1:T,5.2,4.5)},
 ev:[[2.9,()=>snd('talk')],[3.3,()=>snd('talk')],[3.8,()=>snd('hit')],[5.3,()=>snd('buc')],[7.2,()=>snd('cink')],[7.6,()=>snd('cink')],[8,()=>snd('cink')],[12.3,()=>snd('pop')]]},

/* ------------------------------------------------ 1 Hvozd: obr, který spal pod mechem */
{end:14.5,tc:6.7,at:[-4.4,1.2,2.4],tod:.42,me:[3.4,8.6],
 cap:[[0,'Hvozd si myslel, že je to kopec.'],[3,'Kopec chrápal.'],[6.7,'Hepčík!'],[9.3,'„Pardon. Kolik je let?“'],[11.4,'Jelen přišel sám. Prý po tom kýchnutí už stejně nespí.']],
 shots:[[0,[7,4,10.5],[4,3.4,10.5],[0,1.6,-1],[-1,1.5,-1]],[3,[-3,1.5,8],[-3.7,1.4,6.6],[-4.4,1.5,1],[-4.4,1.5,1]],[6.7,[-1,2.6,11.5],[1.8,3.6,13],[-3,1.8,1],[-1,2.2,0]],[9.2,[-3.4,1.7,8],[-3.8,1.7,7.2],[-4.2,1.7,1],[-4.2,1.7,1]],[11.3,[0,1.7,12.8],[.8,1.9,12.6],[4,1.2,6],[4.3,1.2,7]]],
 build(g,Q){const s={},c='#6fae7a',f='#c9a78a';
  s.te=node(g,.6,0,-1.6,merge([[G.s(1,22,16),c,0,.7,0,0,0,0,4.6,2.5,2.7],blob(-1.6,1.9,.6,1.5,'#8cc98a',.6),blob(1.7,1.8,.4,1.7,'#5a9a72',.6),blob(.2,2.7,-.2,1.3,'#9ad69a',.55),[G.s(1.15,14,10),f,4.6,.6,1.1,0,.3,0,1.3,.65,.75],[G.s(1.05,14,10),f,4.2,.55,2,0,.3,0,1.3,.6,.7],[G.b(1.1,.9,.9,.35),'#8a5a5a',5.6,.6,.75],[G.b(1.1,.9,.9,.35),'#8a5a5a',5.2,.55,1.75]]),MW);
  s.hl=node(g,-4.2,1.25,.4,merge([[G.s(1.55,20,16),f,0,0,0,0,0,0,1.05,.95,.95],[G.s(1.62,18,14),c,0,.3,-.42,0,0,0,1.04,.95,.9],blob(-.9,1.1,.1,.6,'#8cc98a',.7),blob(.6,1.25,.05,.7,'#5a9a72',.7),[G.s(.3),f,-1.6,-.1,.1],[G.s(.3),f,1.6,-.1,.1],[G.s(.9,12,9),'#8cc98a',0,-.95,.75,0,0,0,1.05,.6,.6],[G.s(.17),'#e88f7e',-.85,-.25,1.22,0,0,0,1.4,.8,.4],[G.s(.17),'#e88f7e',.85,-.25,1.22,0,0,0,1.4,.8,.4]]),MW);
  s.no=node(s.hl,0,-.05,1.5,merge([[G.s(.48,14,10),'#d98f78',0,0,.05,0,0,0,1,.85,.9],[G.s(.1),INK,-.17,-.27,.33],[G.s(.1),INK,.17,-.27,.33]]),MW);
  s.oz=[-.55,.55].map(x=>node(s.hl,x,.33,1.3,merge([[G.cap(.05,.36),INK,0,0,.06,0,0,1.57],[G.cap(.04,.12),INK,-.17,.06,.05,0,0,.7],[G.cap(.04,.12),INK,.17,.06,.05,0,0,-.7]]),MW));
  s.oo=[-.55,.55].map(x=>node(s.hl,x,.36,1.24,merge([[G.s(.29),'#ffffff',0,0,0,0,0,0,1,1.05,.6],[G.s(.17),INK,0,0,.13,0,0,0,1,1,.5],[G.s(.055),'#ffffff',.06,.08,.21]]),MW));
  s.ob=[-.55,.55].map(x=>node(s.hl,x,.82,1.2,merge([[G.b(.62,.15,.2,.07),'#5a9a72']]),MW));
  s.us=node(s.hl,0,-.62,1.32,merge([[G.t(.3,.05,3.14,14),INK,0,.2,0,0,0,3.14]]),MW);
  s.ru=node(g,-1.6,.5,2.2,merge([[G.cap(.55,1.9),f,0,0,0,0,0,1.45],[G.s(.75,14,10),f,-1.5,.0,.1,0,0,0,1,.75,.9],[G.cap(.22,.5),f,-2.1,-.1,.35,1.3,0,.3],[G.cap(.22,.5),f,-1.95,-.15,-.15,1.3,0,.3],blob(.8,.35,0,.7,c,.6)]),MW);
  const tr=(a,b,q)=>merge([[G.c(.08,.14,1.1,7),'#7a4a4a',0,.5,0],blob(0,1.35,0,.7,a,.7),blob(.1,2,0,.5,b,.7),[G.s(.08,8,6),q,.35,1.5,.5]]);
  s.st=[[-1.4,2.7,-1.4],[.4,3.5,-1.7],[2.1,2.9,-1.6],[3.4,2.1,-1.5],[-.6,3,-.4],[1.5,3,-.5]].map((p,i)=>node(g,...p,tr(['#62bd9b','#ffc040','#b08aff'][i%3],['#8ad3a4','#ffe07a','#dcb8ff'][i%3],'#fff'),MW));
  s.po=node(s.no,0,.42,.1,flowerG(),toon({}));
  /* perníková chaloupka, někdo už ukousl kus střechy */
  s.pe=node(g,6.8,0,-6.6,merge([[G.b(2.2,1.7,2,.12),'#b0683c',0,.85,0],[G.b(1.75,.22,2.5,.1),'#8a4a2c',-.72,2.15,0,0,0,.72],[G.b(1.75,.22,2.5,.1),'#8a4a2c',.72,2.15,0,0,0,-.72],[G.b(1.6,.5,1.8,.1),'#b0683c',0,1.85,0],...[0,1,2,3,4].map(i=>[G.s(.13),['#ff5d7a','#7fd45a','#ffd23f','#4a9df0','#ff8fd0'][i],-1.2+i*.6,1.62,1.12]),[G.b(.6,1.05,.16,.1),'#ffd98a',0,.52,1],[G.t(.18,.06,6.283,14),'#fff',.72,1,1.04],[G.t(.18,.06,6.283,14),'#fff',-.72,1,1.04],[G.c(.17,.17,.9),'#ff5d7a',.65,2.75,-.4],[G.t(.18,.05,6.283,12),'#fff',.65,2.7,-.4,1.57],[G.t(.18,.05,6.283,12),'#fff',.65,3,-.4,1.57],blob(1.5,1.72,.95,.34,'#8fae7c',1),blob(1.25,1.52,1.05,.24,'#8fae7c',1)]),MW);s.pe.rotation.y=-.5;
  /* meč v pařezu */
  node(g,-8,0,3.6,merge([[G.l([[.85,0],[.6,.2],[.55,.65],[0,.66]],12),'#8a5a4a'],[G.c(.42,.42,.03,14),'#e2b98a',0,.67,0],[G.b(.14,1.1,.05,.02),'#dfe4f0',0,1.15,0],[G.b(.55,.09,.12,.03),'#ffc93c',0,1.68,0],[G.c(.05,.05,.32),'#6b3d35',0,1.88,0],[G.s(.08),'#ff5d7a',0,2.08,0]]),MT);
  s.je=BEASTS.jelen();g.add(s.je.g);
  s.pt=many(g,merge([[G.s(.14,10,8),'#ffffff',0,0,0,0,0,0,.8,.8,1.6],[G.s(.1,9,7),'#ffffff',0,.06,.24],[G.k(.04,.13,6),'#ffd23f',0,.05,.38,1.57],[G.leaf(.4,.025,.15),'#f4f4f4',-.38,.05,0],[G.leaf(.4,.025,.15),'#f4f4f4',.38,.05,0]]),20,{keep:1,nosh:1});for(let i=0;i<20;i++)s.pt.m.setColorAt(i,s.pt.c.set(PAL[i%8]));
  s.ga=garden(g,56,3.6,10,(x,z)=>x>-6&&x<7&&z<3.3&&z>-4.6||Math.hypot(x-6.8,z+6.6)<2.2||Math.hypot(x+8,z-3.6)<1.2);
  for(const [x,z,r] of [[-4.2,.6,2],[-1.5,-1,2.6],[1.6,-1.4,2.8],[4.6,.4,2],[-1.7,2.2,1],[6.8,-6.6,1.6],[-8,3.6,.8]])block(...W2(Q,x,z),r);return s},
 pose(s,T,t){const b=Math.sin(t*1.7),na=kk(T,4.7,6.5)*(T<6.7?1:0),ky=T>6.7&&T<7.2?1-(T-6.7)*2:0,up=T>7.4?1:0;
  s.te.scale.set(1+b*.012+na*.05,1+b*.03+na*.16,1+b*.012);s.hl.position.set(-4.2,1.25+b*.05+na*.35-ky*.2+(up?.18:0),.4+ky*.9);s.hl.rotation.set(-na*.32+ky*.5+(T>10&&T<11?Math.sin((T-10)*6.28)*.12:0),T>9.2&&T<999?Math.sin(t*.8)*.12:0,b*.02);s.no.scale.setScalar(1+na*.25+(T>3.6&&T<6.7?Math.sin(t*22)*.03:0));
  s.oz.forEach(o=>o.visible=!up||Math.sin(t*.9)>.985);s.oo.forEach((o,i)=>{o.visible=!s.oz[i].visible;o.rotation.y=T>11?.35:Math.sin(t*.7)*.25});s.ob.forEach((o,i)=>o.position.y=.82+kk(T,7.4,7.8)*.16*(T<9?1.4:.5));s.us.rotation.z=0;s.us.scale.set(1,T<6.7?.35:1,1);s.us.position.y=-.62;
  s.st.forEach((o,i)=>{sz_(o,popp(T,7.3+i*.22)*(.95+.1*(i%3)));o.rotation.z=b*.03+ky*.5*Math.sin(t*30+i)});sz_(s.po,T<0?0:popp(T,3.6)*(T<6.7?1.4:0));
  const d=kk(T,10.6,13);s.je.g.visible=T>10.4&&T<900;s.je.g.position.set(lerp(9.5,4.7,d),0,lerp(1.5,7,d));s.je.g.rotation.y=lerp(-.6,-.75,d);poseBeast(s.je,{t,run:d>0&&d<1?.8:0});if(T>13&&T<900)s.je.n.head.rotation.x+=Math.sin(clamp((T-13)/1.2,0,1)*3.14)*.7;
  for(let i=0;i<20;i++){const q=T-6.75-i*.03,a=i*2.4;if(q<0||q>5){s.pt.set(i,0,-90,0,0);continue}const v=5+i%5;s.pt.set(i,-4.2+Math.sin(a)*q*v*.75+Math.sin(t*3+i)*.3,1.2+q*(1+(i%4)*.8)+q*q*.25,2.2+q*v*(.35+.5*Math.abs(Math.cos(a))),1.5,Math.atan2(Math.sin(a),.8),-.3,Math.sin(t*24+i)*.45)}s.pt.done();s.ga(T,7.2,5)},
 ev:[[.6,()=>snd('roll')],[3.6,()=>snd('cink')],[4.8,()=>snd('nadech')],[6.7,(P)=>{snd('kych');shake=1;const [x,y,z]=P(-4.2,1.1,2.4);for(let i=0;i<60;i++)part(x,y,z,{vx:rnd(-5,5),vz:rnd(-5,5),vy:rnd(0,7),c:pick(['#62bd9b','#ffc040','#b08aff','#fff']),s:rnd(.08,.24),d:rnd(.8,1.8),g:4})}],[7.6,()=>snd('pop')],[8.1,()=>snd('pop')],[12.8,()=>snd('win')]]},

/* ------------------------------------------------ 2 Bažina: chaloupka, rybník, klády a vodník Kebule */
{end:15.5,tc:5.2,at:[0,0,.4],tod:.6,me:[-4.6,7.4],
 cap:[[0,'Kebule tu chytá ryby od rána. Od rána roku nula.'],[3,'Zabralo mu to. Poprvé.'],[5.2,'Nebyla to ryba.'],[7.2,'Hrníčky se otevřely samy. „To jsem je měl uklizené!“'],[9.6,'Úterní zkouška sboru.'],[12.2,'V chaloupce taky někdo bydlí. Návštěvy nemá rád.']],
 shots:[[0,[-7.5,3.6,9.5],[-5,3,9.6],[0,.9,-1],[.6,.8,-1]],[3,[1.2,1.6,5.6],[1.5,1.5,5],[4,1.1,.6],[3.6,1.1,.6]],[5.1,[-2,4.6,10.5],[-1,3.4,11.4],[.5,0,0],[0,.6,-1.4]],[7.1,[3.3,1.5,4.7],[4.2,1.4,4.5],[6.2,.95,.2],[5.9,1.5,.2]],[9.4,[-1.5,1,5.4],[-.4,1,5.8],[-.6,.45,0],[-.2,.45,0],1.3],[12.1,[-2.3,1.9,1.6],[-2.9,1.9,.8],[-4,1.75,-4.4],[-4,1.75,-4.4],0],[14,[-7,2.6,9.8],[-6.2,2.8,10.6],[0,1.1,-1],[0,1.1,-1]]],
 build(g,Q){const s={};
  s.vo=node(g,0,.05,0,waterD(4.5,'#3f9f8f','#59c4a8'),MT);node(g,0,0,0,merge(stones(4.65,24,'#8a8a6a')),MT);
  /* chaloupka na kůlech */
  const h=node(g,-4,0,-6.2,merge([...[[-1.4,-1.1],[1.4,-1.1],[-1.4,1.9],[1.4,1.9]].map(([x,z])=>[G.c(.13,.18,1.4,8),'#6a5048',x,.4,z]),[G.b(3.6,.18,4,.06),'#8a6a50',0,.95,.4],[G.b(2.7,1.7,2.2,.12),'#a88460',0,1.85,-.3],...[0,1,2,3].map(i=>[G.b(2.8,.07,2.3,.03),'#7a5c44',0,1.25+i*.4,-.3]),[G.b(2.1,.26,3,.1),'#7f8a45',-.85,3.05,-.2,0,0,.75],[G.b(2.1,.26,3,.1),'#8f9a50',.85,3.05,-.2,0,0,-.75],blob(-.9,3.25,.6,.45,'#a5ad5c',.5),blob(.8,3.3,-.8,.5,'#a5ad5c',.5),[G.c(.13,.13,3.2,8),'#6a5048',0,3.78,-.2,1.57],...[[2.3,2.75],[1.6,3.02],[.95,3.3],[.4,3.54]].map(([w,y])=>[G.b(w,.3,2,.05),'#9a7856',0,y,-.3]),[G.c(.18,.22,1.3,8),'#8f8aa3',.95,3.6,-.8,0,0,.12],[G.b(1.1,2,.05,.02),'#2a1d40',0,1.95,.81,0,0,0,.75,.72,1],...win(-.95,1.95,.82).map(p=>{const q=p.slice();return q}),...[0,1,2].map(i=>[G.b(1.1,.1,.35,.04),'#8a6a50',0,.75-i*.27,2.65+i*.32]),[G.c(.04,.04,1.3,6),'#6a5048',1.55,1.6,2.1],[G.b(.3,.38,.3,.1),'#ffd98a',1.55,2.35,2.1],[G.k(.27,.22,8),'#7a4a4a',1.55,2.65,2.1]]),MW);
  s.dv=node(h,-.4,1.25,.86,merge([[G.b(.8,1.45,.09,.05),'#7a4a4a',.4,.72,0],[G.b(.62,.08,.13,.03),'#5a3a3a',.4,.35,.02],[G.b(.62,.08,.13,.03),'#5a3a3a',.4,1.1,.02],[G.s(.06),'#ffc93c',.68,.7,.09]]),MW);
  s.oc=node(h,.02,2.1,.86,merge([[G.s(.1,10,8),'#ffe04d',-.13,0,0,0,0,0,1,.8,.5],[G.s(.1,10,8),'#ffe04d',.13,0,0,0,0,0,1,.8,.5],[G.s(.04,8,6),INK,-.12,0,.05],[G.s(.04,8,6),INK,.12,0,.05],[G.b(.26,.07,.06,.02),INK,-.14,.1,.03,0,0,-.35],[G.b(.26,.07,.06,.02),INK,.14,.1,.03,0,0,.35]]),MG);
  /* cedule */
  const c=document.createElement('canvas');c.width=256;c.height=160;{const x=c.getContext('2d');x.fillStyle='#e2c08a';x.fillRect(0,0,256,160);x.strokeStyle='#3a2430';x.lineWidth=10;x.strokeRect(5,5,246,150);x.fillStyle='#3a2430';x.textAlign='center';x.font='800 48px sans-serif';x.fillText('NERUŠIT',128,70);x.font='700 34px sans-serif';x.fillText('ani potichu',128,122)}
  node(g,-7,0,1.8,merge([[G.c(.07,.09,1.7,7),'#6a5048',0,.8,0],[G.b(1.5,.95,.08,.03),'#7a5c44',0,1.55,.03]]),MT).rotation.y=.35;{const m=new T.Mesh(new T.PlaneGeometry(1.36,.82),fxMat('vec4 q=texture(uTx,vU);c=vec4(mix(vec3(dot(q.rgb,vec3(.33))),q.rgb,.5),1.);',{uniforms:{uTx:{value:new T.CanvasTexture(c)}},tx:1}));s.ced=m;const [a,b]=[Math.sin(.35)*.1,Math.cos(.35)*.1];m.position.set(-7+a,1.55,1.8+b);m.rotation.y=.35;m.renderOrder=7;g.add(m)}
  /* klády */
  const kl=(l,r=.36,c='#8a5a44')=>merge([[G.cap(r,l),c,0,0,0,0,0,1.57],[G.c(r*.8,r*.8,.05,14),'#e2b98a',l/2+r*.75,0,0,0,0,1.57],[G.c(r*.8,r*.8,.05,14),'#e2b98a',-l/2-r*.75,0,0,0,0,1.57],[G.c(.09,.12,.4,6),c,l*.2,r,.05,.2,0,-.4],blob(-l*.2,r*.8,.1,r*.7,'#8a9a4a',.5)]);
  node(g,-5.8,.3,3.8,kl(1.8),MT).rotation.y=.7;node(g,-5.1,.3,4.5,kl(1.4,.3,'#7a5040'),MT).rotation.y=.9;node(g,1.4,.35,-5.8,kl(2.2,.4),MT).rotation.y=-.2;
  /* tahle kláda není kláda */
  s.su=new T.Group();g.add(s.su);node(s.su,0,0,0,merge([[G.cap(.55,2.6),'#7a5a50',0,0,0,0,0,1.57],[G.s(.52,14,10),'#8a6a5c',-1.55,0,0,0,0,0,1.15,.95,1.15],[G.leaf(.75,.09,.5),'#6a4a48',2.3,.1,0,0,0,.3],[G.leaf(.4,.5,.07),'#6a4a48',.2,.55,0,0,0,.3],...[-1,1].flatMap(q=>[[G.cap(.03,1),'#5a3a40',-2.2,-.1,q*.45,q*.9,0,1.1],[G.cap(.025,.6),'#5a3a40',-2.1,-.25,q*.25,q*.6,0,.8]]),blob(.7,.42,.2,.35,'#8a9a4a',.4)]),MT);
  s.so=[-1,1].map(q=>node(s.su,-1.75,.32,q*.36,merge([[G.s(.17),'#ffffff'],[G.s(.1),INK,-.1,.02,q*.05]]),MT));
  s.ke=human({...NPCS.h2.look});g.add(s.ke.g);
  s.pr=node(s.ke.n.hand,0,0,0,merge([[G.c(.015,.035,2.6,6),'#a87a4a',0,.55,.95,1.05]]),MT);
  s.vl=node(g,0,0,0,merge([[G.c(.012,.012,1,4),'#fff',0,.5,0]]),MT);s.sp=node(g,0,0,0,merge([[G.s(.13),'#ff5d4d',0,.05,0],[G.s(.125),'#fff',0,-.02,0]]),MT);
  s.ka=node(g,0,0,0,merge([[G.l([[0,-.7],[.45,-.55],[.62,-.1],[.42,.45],[.12,1],[0,1.3]],18),SC[2]],[G.s(.13),'#fff',-.22,.02,.42,0,0,0,1,1.6,.5]]),toon({keep:1,glow:.6}));
  /* hrníčky s dušičkami */
  node(g,6.4,0,.2,merge([[G.b(.8,.12,2.6,.04),'#8a6a50',0,.7,0],[G.b(.6,.7,.14,.04),'#7a5c44',0,.35,-1.05],[G.b(.6,.7,.14,.04),'#7a5c44',0,.35,1.05]]),MT);
  s.po=[0,1,2,3,4].map(i=>{const z=-.8+i*.45;node(g,6.4,.76,z,merge([[G.l([[.1,0],[.15,.05],[.17,.3],[.14,.3],[0,.05]],12),['#4a9df0','#ff8fb0','#ffc93c','#7fd45a','#a46af0'][i]],[G.t(.08,.025,6.283,10),'#fff',-.2,.16,0]]),MT);return node(g,6.4,1.07,z,merge([[G.c(.18,.18,.04,12),'#fff3dc'],[G.s(.045),'#e8474a',0,.05,0]]),MT)});
  s.du=many(g,merge([[G.s(.16,10,8),'#ffffff',0,0,0],[G.k(.13,.34,8),'#ffffff',0,-.2,-.03,3.14],[G.s(.03,6,5),INK,-.055,.02,.14],[G.s(.03,6,5),INK,.055,.02,.14]]),15,{keep:1,glow:.8,nosh:1});for(let i=0;i<15;i++)s.du.m.setColorAt(i,s.du.c.set(['#bfe6ff','#ffd0e4','#fff0a8','#d0f7b8','#dcc4ff'][i%5]));
  /* lekníny a žáby */
  s.li=[[-2,.9,.8],[-.7,1.6,.95],[.7,1.5,.85],[2,1,1],[-2.8,-1,.7],[1,-2.4,.8]].map(([x,z,r],i)=>node(g,x,.1,z,merge([[G.c(r*.62,r*.6,.05,16),'#6fb85a'],[G.b(r*.5,.07,.08,.02),'#59c4a8',0,.01,r*.4],...(i>3?[0,1,2,3,4].map(k=>[G.leaf(.09,.05,.22),'#ff9ad0',Math.sin(k*1.257)*.15,.12,Math.cos(k*1.257)*.15,-.5,k*1.257,0]).concat([[G.s(.08),'#ffd23f',0,.14,0]]):[])]),MT));
  s.za=[0,1,2,3].map(i=>{const r=BEASTS.zabkral(),[x,z]=[[-2,.9],[-.7,1.6],[.7,1.5],[2,1]][i];r.g.position.set(x,.12,z);r.k=[1.15,.95,.8,1.3][i];r.ph=i;g.add(r.g);return r});
  s.kr=[0,1,2].map(i=>node(g,0,.13,0,merge([[G.t(1,.035,6.283,34),'#ffffff',0,0,0,1.57]]),MT));
  const ra=[];for(let i=0;i<26;i++){const a=srr(0,6.28),r=srr(5.2,6.3),x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>1.2||Math.hypot(x-5,z)<2.4||Math.hypot(x+4,z+4)<2.6)continue;for(let k=0;k<4;k++)ra.push([G.c(.025,.035,1.5,5),'#7f8a45',x+srr(-.25,.25),.7,z+srr(-.25,.25),srr(-.15,.15),0,srr(-.15,.15)]);ra.push([G.cap(.07,.26),'#7a4a3a',x,1.45,z])}node(g,0,0,0,merge(ra),MT);
  s.ga=garden(g,46,5.6,10,(x,z)=>Math.hypot(x+4,z+6)<3.4||Math.hypot(x-6,z)<1.6||Math.hypot(x+5.4,z-4)<1.8);
  s.dy=0;block(...W2(Q,0,0),4.7);block(...W2(Q,-4,-6),2.4);block(...W2(Q,6.4,.2),1.1);block(...W2(Q,-5.5,4.1),1);return s},
 pose(s,T,t,Q){const run=T>=0&&T<900;
  /* Kebule sedí na sumci, o kterém si myslí, že je to kláda */
  const pl=kk(T,12.8,15.4)*(run?1:0),ri=kk(T,10.9,11.8),sx=5+0*pl,sy=.2+ri*.35+Math.sin(t*2)*.04*ri;s.su.position.set(4.7,sy-(T>900?.15:0),.6);s.su.rotation.set(0,-1.15,T>10.6&&T<11.8?Math.sin(t*20)*.03:0);s.so.forEach(o=>sz_(o,popp(T,10.8)*(Math.sin(t*1.1)>.97?.15:1)));
  s.ke.g.visible=run;const jp=hopp(T,10.9,.5,.5)+hopp(T,4.95,.35,.25);s.ke.g.position.set(4.6,sy+.18+jp,.7);s.ke.g.rotation.y=T>7.2&&T<9.4?1.4:T>10.8&&T<12?.4:-1.35;poseHuman(s.ke,{t,dt:.03,run:0,ride:true,kind:'sword',atk:0});if(run){const tug=T>3.2&&T<5?Math.sin(t*17)*.16:0;s.ke.n.aR.rotation.x=-1.05-(T>4.6&&T<5.3?.9:0)+tug;s.ke.n.torso.rotation.x=T>3.2&&T<5?-.25+tug*.3:s.ke.n.torso.rotation.x;if(T>7.3&&T<9.2)s.ke.n.aL.rotation.x=s.ke.n.aR.rotation.x=-2.6+Math.sin(t*14)*.3}
  s.pr.visible=run&&T<7.1;const dip=T>3?Math.sin(t*15)*.13-.08:Math.sin(t*2.3)*.04;s.sp.visible=run&&T<4.7;s.sp.position.set(1.7,.16+dip,.5);s.vl.visible=run&&T<4.7;{const a=[2.05,2.35,.55],b=[1.7,.2+dip,.5];s.vl.position.set(b[0],b[1],b[2]);s.vl.scale.y=Math.hypot(a[0]-b[0],a[1]-b[1]);s.vl.rotation.z=-Math.atan2(a[0]-b[0],a[1]-b[1])}
  s.ka.visible=T>4.55&&T<5.2;{const q=clamp((T-4.55)/.65,0,1);s.ka.position.set(lerp(1.7,0,q),.3+Math.sin(q*3.14)*2.4,.4);s.ka.scale.setScalar(.75);s.ka.rotation.z=q*5}
  s.kr.forEach((o,i)=>{const q=(T-5.2-i*.35)/1.5;o.visible=q>0&&q<1;o.scale.setScalar(.2+Math.max(0,q)*4.1)});
  s.po.forEach((o,i)=>{const q=T-7.3-i*.24;o.position.y=1.07+(q>0&&q<.7?Math.sin(q/.7*3.14)*1.1:0);o.rotation.x=q>0&&q<.7?q*18:0;o.position.x=6.4+(q>0?Math.min(1,q/.7)*.32:0);if(q>.7||T>900)o.position.y=.83});
  for(let i=0;i<15;i++){const q=T-7.4-(i%5)*.24-(i/5|0)*.35;if(T>900){s.du.set(i,Math.cos(t*.3+i*1.7)*(3+i%4),1.4+Math.sin(t+i)*.6,Math.sin(t*.27+i*1.7)*(3+i%3),night>.35&&i%3===0?1:0,t+i);continue}s.du.set(i,6.4+Math.sin(q*2+i)*.5*q*.5-q*.35,1.1+q*(.8+(i%3)*.25),-.8+(i%5)*.45+Math.cos(q*1.6+i)*.3*q,q>0?popp(q,0)*1.2:0,Math.sin(q*2+i)*.8)}s.du.done();
  s.li.forEach((o,i)=>{sz_(o,.35+.65*popp(T,5.8+i*.16));o.position.y=.1+Math.sin(t*1.6+i)*.02});
  s.za.forEach((r,i)=>{const p=popp(T,8.9+i*.2);sz_(r.g,p*r.k);poseBeast(r,{t,run:0});const w=run?T*2.6:t*2.6,z=Math.max(0,Math.sin(w*1.2-i*1.57));if(p>=1){r.g.position.y=.12+(run?z*.5:Math.max(0,z-.7));r.g.scale.set(r.k*(1+z*.14),r.k*(1-z*.1),r.k*(1+z*.14));r.n.head.rotation.x=-z*.45}});
  /* dveře se pootevřou, někdo vykoukne a práskne jimi */
  const op=kk(T,12.4,12.9)*(1-kk(T,13.55,13.62));s.dv.rotation.y=-op*1.15;s.oc.visible=run&&op>.35;s.oc.position.x=.02+Math.sin(t*2.2)*.05;s.oc.scale.set(1,Math.sin(t*3.1)>.93?.12:1,1);
  s.ga(T,5.7,5)},
 ev:[[3.1,()=>snd('plac')],[4.55,()=>snd('dodge')],[5.2,(P)=>{snd('plac');shake=.5;const [x,y,z]=P(0,.2,.4);burst(x,y,z,50,[SC[2],'#fff','#bff4e4'],{v:5,vy:10,s:.26})}],...[0,1,2,3,4].map(i=>[7.35+i*.24,()=>snd('cink')]),...[0,1,2,3,4,5].map(i=>[9.7+i*.38,()=>snd('kva')]),[10.9,()=>snd('plac')],[12.4,()=>snd('vrz')],[13.6,()=>{snd('bouch');shake=.35}]]},

/* ------------------------------------------------ 3 Poušť: studna, která si vzpomněla */
{end:14.5,tc:5.4,at:[0,0,0],tod:.5,me:[-3.6,7.8],
 cap:[[0,'Tady bylo jezírko. Velbloud si to pamatuje. Kostra taky.'],[3.2,'Pod pískem něco zabublalo.'],[7.2,'Palmy to vzaly velmi osobně.'],[9.4,'Kostra se šla převléknout.'],[11.6,'Kočka na koberci nemá v příběhu žádnou roli. Jen letěla kolem.']],
 shots:[[0,[8,3.6,10],[6,3,10],[0,.8,-.5],[-.4,.8,-.5]],[3.1,[-.5,1.7,6.6],[-.7,1.5,5.8],[-3.6,1.2,.8],[-2,.6,.4]],[5.3,[2,4,12.5],[0,3.4,13],[0,2.6,0],[0,2,-1]],[9.3,[-2.2,1.7,9.3],[-1.6,1.8,9],[0,1.5,0],[.4,1.4,0]],[11.5,[-6.5,1.8,8.6],[-5.5,2,9],[2.8,3.2,-3],[1,3.4,-2]]],
 build(g,Q){const s={},sa='#e8b47a';
  node(g,0,0,0,merge(stones(4.3,20,'#e0a070')),MT);
  s.dn=node(g,0,.02,0,merge([[G.c(4.2,4.2,.04,30),'#c98f62'],...Array.from({length:9},(_,i)=>[G.b(srr(.9,2),.05,.06,.02),'#8f5f48',Math.cos(i*.7)*(.7+i*.33),.02,Math.sin(i*.7)*(.7+i*.33),0,i*1.3,0])]),MT);
  s.vo=node(g,0,.0,0,waterD(4.15,'#2fb8c4','#6fe0dc'),MT);
  s.sl=node(g,0,0,0,merge([[G.l([[.75,0],[.5,.5],[.42,2.6],[.6,3.6],[1.25,4.2],[1.5,4],[1.2,4.5],[0,4.8]],18),'#8ae8e4'],[G.l([[.4,0],[.3,3],[.6,4.4],[0,5]],12),'#ffffff',0,.1,.2]]),toon({keep:1,glow:.35}));
  s.ve=beast({body:[[G.s(.6),'#d9a066',0,1.75,0,0,0,0,.95,.85,1.45],[G.s(.4),'#c98a52',0,2.3,.32,0,0,0,.85,1,.8],[G.s(.4),'#c98a52',0,2.3,-.42,0,0,0,.85,1,.8],[G.b(1.2,.1,.62,.04),'#ff5d7a',0,2.02,-.05],[G.b(1.24,.12,.16,.04),'#ffc93c',0,2.02,-.05],[G.cap(.2,.8),'#d9a066',0,2.05,.95,.62,0,0],],hp:[0,2.62,1.32],head:[[G.b(.4,.42,.72,.18),'#d9a066',0,0,.12],[G.b(.36,.26,.24,.1),'#e8bb8a',0,-.08,.46],...eyesAt(.1,.32,1,.17),[G.b(.2,.06,.1,.03),'#7a4a3a',-.17,.22,.32,0,0,.15],[G.b(.2,.06,.1,.03),'#7a4a3a',.17,.22,.32,0,0,-.15],[G.leaf(.09,.12,.05),'#c98a52',-.2,.26,-.1],[G.leaf(.09,.12,.05),'#c98a52',.2,.26,-.1],[G.t(.23,.035),'#ff5d7a',0,0,.2]],legs:L4(.3,1.35,.55),leg:[[G.cap(.11,.95),'#d9a066',0,-.55,0],[G.s(.16),'#b87a48',0,-1.2,.05,0,0,0,1,.6,1.3]],tp:[0,1.95,-.85],tail:[[G.c(.03,.03,.7),'#d9a066',0,-.3,-.08,.2],[G.s(.08),'#7a4a3a',0,-.66,-.15]]});s.ve.g.position.set(-5.9,0,.3);s.ve.g.rotation.y=1.3;g.add(s.ve.g);
  node(g,-4.75,0,1.6,merge([[G.l([[.22,0],[.3,.42],[.27,.42],[.2,.05],[0,.05]],14),'#8f8aa3'],[G.t(.28,.02,3.14,14),INK,0,.42,0,.5]]),MT);
  const ko='#f6efdc';s.ks=node(g,0,0,0,merge([[G.cap(.06,1.7),ko,0,0,0,1.57],...[0,1,2,3,4].map(i=>[G.t(.36-Math.abs(i-1.4)*.07,.045,6.283,14),ko,0,0,.45-i*.3,0,0,0,.6,1,1]),[G.s(.34),ko,0,.02,1,0,0,0,.6,1,1.1],[G.s(.09),INK,-.17,.08,1.12],[G.s(.09),INK,.17,.08,1.12],[G.k(.3,.5,6),ko,0,0,-1.1,1.57,0,0,.3,1,1]]),MT);
  s.ry=node(g,0,0,0,merge([[G.s(.62,16,12),'#ff9a3c',0,0,.1,0,0,0,.6,.85,1.7],[G.s(.5,14,10),'#ffd98a',0,-.12,.25,0,0,0,.58,.7,1.6],[G.k(.55,.9,8),'#ff5d7a',0,0,-1.25,1.57,0,0,.25,1,1],[G.leaf(.05,.45,.5),'#ff5d7a',0,.55,.05],[G.s(.13),'#fff',-.32,.14,.72],[G.s(.13),'#fff',.32,.14,.72],[G.s(.07),INK,-.4,.14,.78],[G.s(.07),INK,.4,.14,.78],...crownS(.62,.55,.85)]),toon({keep:1}));
  s.pa=[[-3.9,-3.4,1.1,.12],[4.6,-2.4,1.25,-.12],[-5.6,-6.2,1.3,.1],[5.2,1.9,.85,-.2],[3.4,-7.4,1.05,.1]].map(([x,z,k,r],i)=>{const o=node(g,x,0,z,merge([...[0,1,2,3,4].map(j=>[G.c(.17-j*.012,.22-j*.012,.75,8),j%2?'#b87a48':'#a56a40',j*j*.035,.35+j*.68,0,0,0,-.05*j]),...Array.from({length:8},(_,j)=>{const a=j*.785;return[G.leaf(.24,.05,1.15),j%2?'#3fae7a':'#62c98a',.6+Math.sin(a)*.95,3.45,Math.cos(a)*.95,.42,a,0]}),[G.s(.17),'#8a5236',.45,3.25,.2],[G.s(.17),'#8a5236',.75,3.25,-.1]]),MT);o.rotation.z=r;o.k=k;return o});
  /* kamenná kočka, která všechno viděla */
  const ss=node(g,-1.2,0,-8,merge([[G.b(3.4,.7,4.8,.15),'#d99a68',0,.35,0],[G.b(2,1.7,3.4,.6),sa,0,1.4,-.4],[G.b(.65,.6,2,.25),sa,-.7,.95,1.7],[G.b(.65,.6,2,.25),sa,.7,.95,1.7]]),MW);
  s.sf=node(ss,0,2.95,1,merge([[G.s(.95,18,14),sa,0,0,0,0,0,0,1.05,.95,.95],[G.b(2.5,1.7,.7,.25),'#4a9df0',0,-.2,-.35],[G.b(2.54,.2,.74,.08),'#ffc93c',0,.15,-.35],[G.b(2.54,.2,.74,.08),'#ffc93c',0,-.45,-.35],[G.k(.32,.6,4),sa,-.55,.95,0],[G.k(.32,.6,4),sa,.55,.95,0],[G.k(.12,.12,3),'#b8503f',0,-.1,.93,3.14],...[-1,1].flatMap(q=>[0,1].map(i=>[G.cap(.018,.6),'#a86a48',q*.75,-.2-i*.14,.72,0,q*.4,1.57+q*(.1+i*.12)]))]),MW);
  s.sz=[-1,1].map(q=>node(s.sf,q*.38,.18,.82,merge([[G.cap(.04,.3),'#7a4a3a',0,0,.05,0,0,1.57]]),MW));s.se=[-1,1].map(q=>node(s.sf,q*.38,.18,.78,merge([[G.s(.2),'#ffe27a',0,0,0,0,0,0,1.1,1,.6],[G.s(.13),INK,0,0,.08,0,0,0,.4,1.2,.5]]),MW));
  /* létající koberec */
  s.kb=new T.Group();g.add(s.kb);s.kl=[0,1,2,3,4].map(i=>node(s.kb,0,0,1-i*.5,merge([[G.b(1.5,.07,.54,.03),i%2?'#ff5d7a':'#a146d6'],[G.b(.14,.08,.55,.03),'#ffc93c',-.6,0,0],[G.b(.14,.08,.55,.03),'#ffc93c',.6,0,0]]),toon({keep:1})));s.kc=BEASTS.kocour();s.kb.add(s.kc.g);s.br=node(s.kc.n.head,0,0,0,merge([[G.b(.2,.12,.05,.03),INK,-.12,.06,.28],[G.b(.2,.12,.05,.03),INK,.12,.06,.28],[G.b(.12,.03,.05,.01),INK,0,.08,.28]]),toon({keep:1}));
  s.ga=garden(g,46,4.9,9.6,(x,z)=>Math.hypot(x+5.9,z)<1.6||Math.hypot(x+1.2,z+8)<3.4||z>6.6);
  block(...W2(Q,0,0),4.4);block(...W2(Q,-5.9,.3),1);block(...W2(Q,-1.2,-8),2.6);return s},
 pose(s,T,t){const run=T>=0&&T<900,w=kk(T,5.8,8);s.vo.visible=w>.01;s.vo.position.y=-.15+w*.26;s.vo.scale.set(.25+.75*w,1,.25+.75*w);
  const e=T>5.4&&T<8.6?Math.min(1,(T-5.4)*4)*(1-kk(T,7.6,8.6)):0;s.sl.visible=e>.01;s.sl.scale.set(.9+Math.sin(t*19)*.06,Math.max(.01,e*(1+Math.sin(t*13)*.07)),.9+Math.cos(t*17)*.06);s.sl.rotation.y=t*2;
  poseBeast(s.ve,{t,run:0});const li=T<3.1;s.ve.n.head.position.y=2.62;s.ve.n.head.rotation.x+=li?.35+Math.sin(t*5)*.12:T<5.4?-.05:-.15+Math.sin(t*6)*.05*(T<9?1:0);s.ve.g.position.y=hopp(T,5.45,.55,.9);s.ve.n.head.rotation.y=run&&T>11.8?Math.sin(clamp((T-11.8)/2.4,0,1)*3.14)*-.5:0;
  /* rybí kostra skočí dovnitř a vyskočí ven oblečená */
  const j1=clamp((T-9.3)/.8,0,1);s.ks.visible=T<10.1;s.ks.position.set(lerp(2.9,.6,j1),T<9.3?(w>.5?.24:.35)+Math.sin(t*9)*.02*w:.3+Math.sin(j1*3.14)*2.2-j1*1,lerp(1.6,.3,j1));s.ks.rotation.set(0,T<9.3?.7:-1.7,T<9.3?1.4:0);if(T>=9.3)s.ks.rotation.x=lerp(-.9,.9,j1);
  const J=T>900?((t*.22)%1)*6:T-10.35,j2=clamp(J/1.15,0,1);s.ry.visible=J>0&&J<1.15;s.ry.position.set(lerp(-1.4,2,j2),-.6+Math.sin(j2*3.14)*3.3,.6);s.ry.rotation.set(lerp(-1,1,j2),1.57,0,'YXZ');
  s.pa.forEach((o,i)=>{const p=popp(T,6.7+i*.3);sz_(o,p*o.k);o.scale.y=Math.max(.001,o.k*p*(1+Math.sin(clamp(T-6.7-i*.3,0,2)*9)*.06*(run?1:0)));o.rotation.x=Math.sin(t*1.1+i)*.03});
  const wk=T>12.4&&T<13.1;s.sz[0].visible=T<8.8||false;s.sz[1].visible=T<8.8||wk;s.se[0].visible=!s.sz[0].visible;s.se[1].visible=!s.sz[1].visible;s.sf.rotation.y=T>8.8?Math.sin(t*.6)*.22:0;
  const q=(T-11.3)/3.4;s.kb.visible=run&&q>0;s.kb.position.set(lerp(9,-6,q),3.4+Math.sin(t*2)*.25,lerp(-5,3.4,q));s.kb.rotation.set(0,-1.25,Math.sin(t*1.7)*.12);s.kl.forEach((o,i)=>{o.position.y=Math.sin(t*6-i*.9)*.11;o.rotation.x=Math.cos(t*6-i*.9)*.2});poseBeast(s.kc,{t,run:0});s.kc.g.position.y=.1;
  s.ga(T,6.6,4)},
 ev:[[3.2,()=>{snd('duneni')}],[5.4,(P)=>{snd('plac');snd('boom');shake=.9;const [x,y,z]=P(0,.5,0);burst(x,y,z,70,['#6fe0dc','#fff',SC[3]],{v:7,vy:14,s:.3})}],[6.7,()=>snd('pop')],[7.3,()=>snd('pop')],[7.9,()=>snd('pop')],[10,(P)=>{snd('plac');burst(...P(.6,.2,.3),16,['#fff','#6fe0dc'],{v:3,vy:6})}],[10.4,(P)=>{snd('plac');burst(...P(-1.4,.2,.6),20,['#fff','#6fe0dc'],{v:3,vy:7})}],[11.45,()=>snd('plac')],[12.4,()=>snd('cink')]]},

/* ------------------------------------------------ 4 Ledová pláň: rodina sněhuláků */
{end:15.5,tc:6.4,at:[0,.5,-1],tod:[[0,.64],[6.4,.72],[9.5,.88]],me:[-4.8,7],
 cap:[[0,'Rodina sněhuláků čekala tři zimy, až si pro ni přijdou děti.'],[3.2,'„Tak my půjdeme,“ řekl táta sněhulák.'],[6.4,'Nerozpustili se. Jen se přestěhovali nahoru.'],[10.6,'Klobouk po nich dostal ten, komu byl velký.'],[13.2,'Yettiho nikdo neviděl. Plakal úplně potichu.']],
 shots:[[0,[6.5,2.8,9.5],[4.6,2.4,9],[0,1.2,-1],[0,1.2,-1]],[3.1,[1.6,1.5,5],[1,1.4,4.4],[.2,1.3,-1],[.2,1.2,-1]],[6.3,[1,1.2,9.4],[0,.8,11.5],[0,1.2,-1],[0,6,-6]],[10.5,[-4.4,1.5,7],[-3.6,1.4,6.6],[1.6,.5,-.6],[0,.5,1.6]],[13.1,[1,1.6,3.4],[1.4,1.6,2.6],[5.6,1.7,-5],[5.6,1.7,-5]]],
 build(g,Q){const s={};
  s.le=node(g,0,.03,1.4,merge([[G.c(5.2,5.2,.06,34),'#bfe0fa'],[G.c(4,4,.065,30),'#d8f0ff',.3,.004,-.2],...[0,1,2,3,4].map(i=>[G.b(1.6,.075,.03,.01),'#ffffff',Math.cos(i*1.9)*2.4,0,Math.sin(i*1.9)*2.4,0,i*1.1,0])]),MT);
  node(g,0,0,1.4,merge(Array.from({length:18},(_,i)=>{const a=i/18*6.283;return blob(Math.cos(a)*5.4,.1,Math.sin(a)*5.4,.5+((i*31)%5)*.06,i%2?'#ffffff':'#e6eefa',.55)})),MT);
  const sn=(k,sc,hat)=>{const o=new T.Group();g.add(o);o.b=node(o,0,0,0,merge([[G.s(.62,18,14),'#ffffff',0,.5,0,0,0,0,1,.9,1],[G.s(.45,16,12),'#ffffff',0,1.25,0],...[0,1,2].map(i=>[G.s(.05,8,6),INK,0,1.42-i*.17,.42-(i===0?.02:0)]),[G.c(.03,.04,.75,6),'#7a5a4a',-.6,1.45,.05,0,0,1.0],[G.c(.03,.04,.75,6),'#7a5a4a',.6,1.45,.05,0,0,-1.0]]),MT);
   o.h=node(o,0,1.86,0,merge([[G.s(.34,16,12),'#ffffff'],[G.k(.07,.42,8),'#ff9a3c',0,-.02,.48,1.57],...eyesAt(.09,.3,1,.12),...[-2,-1,0,1,2].map(i=>[G.s(.025,6,5),INK,i*.065,-.16+Math.abs(i)*.022,.29])]),MT);
   o.s=node(o,0,1.6,0,merge([[G.t(.3,.09),sc,0,0,0,1.57],[G.b(.15,.5,.08,.03),sc,.2,-.25,.28,-.15]]),MT);o.k=node(o,0,2.13,0,hat,MT);o.sc=k;return o};
  s.sn=[sn(1.25,'#e8474a',merge([[G.c(.42,.42,.05,16),'#4a4a7a'],[G.c(.27,.27,.42,16),'#4a4a7a',0,.23,0],[G.c(.28,.28,.09,16),'#ff5d7a',0,.07,0]])),sn(1.08,'#1f9e96',merge([[G.l([[.36,-.05],[.38,.05],[.3,.3],[0,.36]],16),'#a46af0'],[G.t(.36,.06),'#ffd0ee',0,.0,0,1.57],[G.s(.11),'#ffd0ee',0,.4,0]])),sn(.68,'#ffc93c',merge([[G.k(.34,.6,14),'#ff5d4d',0,.25,0,-.1],[G.t(.3,.075),'#fff3dc',0,0,0,1.57],[G.s(.12),'#fff3dc',0,.58,-.03]]))];
  s.sp=[[-1.25,-1,.18],[1.15,-1.1,-.15],[.05,-.3,0]];
  s.kv=s.sp.map(([x,z])=>{const o=node(g,x,0,z,merge([0,1,2,3,4,5].flatMap(i=>{const a=i*1.047,r=.55;return[[G.c(.02,.025,.4,5),'#5fb56a',Math.cos(a)*r,.2,Math.sin(a)*r],[G.s(.12,8,6),i%2?'#ffffff':'#d0c4ff',Math.cos(a)*r,.42,Math.sin(a)*r,0,0,0,.8,1.2,.8]]})),MT);return o});
  s.pe=BEASTS.tucnak();g.add(s.pe.g);
  /* ledový balvan a za ním Yetti */
  node(g,5.7,0,-4.8,merge([[G.k(1.2,2.6,6),'#a9d4f4',-.5,.8,.4,0,.3,0],[G.k(.9,1.9,6),'#c8ecff',.7,.6,.5,.1,.8,-.2],[G.k(.7,1.4,6),'#8fc8f0',-1.4,.4,.7,0,.2,.3]]),MW);
  s.ye=new T.Group();g.add(s.ye);node(s.ye,0,0,0,merge([[G.s(1.05,18,14),'#f4f0ff',0,1.1,0,0,0,0,1,1.15,.85],[G.s(.72,18,14),'#ffffff',0,2.35,.1],...Array.from({length:9},(_,i)=>[G.k(.2,.5,6),'#ffffff',Math.sin(i*.698)*.55,2.75-Math.abs(i-4)*.04,Math.cos(i*.698)*.3-.1,Math.cos(i*.698)*.4,0,-Math.sin(i*.698)*.7]),[G.s(.52,14,10),'#a9c4ee',0,2.28,.56,0,0,0,1,.85,.6],...eyesAt(2.38,.86,1.6,.17),[G.s(.09),INK,0,2.2,.9,0,0,0,1.3,.8,.7],[G.t(.13,.03,3.14,10),INK,0,1.96,.83],[G.t(.62,.13),'#ff5d7a',0,1.78,.05,1.5]]),MW);
  s.yr=node(s.ye,.95,1.6,.25,merge([[G.cap(.24,.75),'#f4f0ff',0,-.35,0],[G.s(.28),'#a9c4ee',0,-.9,.05],[G.b(.55,.45,.06,.02),'#ff5d7a',0,-.95,.25]]),MW);
  /* polární záře */
  s.au=[0,1,2].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(46,11,60,1),fxMat(`float k=vU.y;float w=.55+.45*sin(vU.x*34.+uTime*1.3+${i}.)*sin(vU.x*11.-uTime*.6);c.rgb=mix(uCol,vec3(.75,.45,1.),smoothstep(.25,.95,k));c.a=uK*w*smoothstep(0.,.16,k)*pow(1.-k,1.3)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*.95;`,{color:['#5dffb0','#5ad8ff','#ff8fe0'][i],uniforms:{uK:{value:0}}}));m.position.set(-3+i*4,25+i*3.4,-30-i*4);m.scale.set(1.3,1.5,1);m.frustumCulled=false;const p=m.geometry.attributes.position;for(let q=0;q<p.count;q++)p.setZ(q,Math.sin(p.getX(q)*.24+i*2)*3.2);g.add(m);return m});
  s.sv=many(g,merge([[G.s(.09,8,6),'#ffffff']]),46,{keep:1,glow:1,nosh:1});for(let i=0;i<46;i++)s.sv.m.setColorAt(i,s.sv.c.set(['#9ff5d0','#bfe6ff','#ffd0ee','#fff3a0'][i%4]));
  for(const [x,z,r] of [[-1.25,-1,.6],[1.15,-1.1,.6],[5.6,-4.9,1.8]])block(...W2(Q,x,z),r);return s},
 pose(s,T,t){const run=T>=0&&T<900;
  s.sn.forEach((o,i)=>{const [x,z,ry]=s.sp[i],m=kk(T,6.5+i*.45,8.4+i*.45),bow=Math.sin(clamp((T-4.1-i*.25)/1.7,0,1)*3.14)*(run?1:0),tog=kk(T,3.2,4)*(run?1:0);o.scale.setScalar(o.sc);o.position.set(x*(1-tog*.18),0,z);o.rotation.set(bow*.32,ry+(T<3?Math.sin(t*1.1+i)*.06:0),run&&T<3?Math.sin(t*2+i*2)*.03:0);
   const k=1-m;o.b.scale.set(1+m*.35,Math.max(.02,k),1+m*.35);o.h.position.y=1.86*k+.12;o.h.scale.setScalar(Math.max(.001,1-m*1.02));o.h.visible=m<.97;o.b.visible=m<.985;o.s.position.y=1.6*k+.08;o.s.rotation.x=m*.05;o.k.position.set(bow*0,2.13*k+.1+(bow>.05?bow*.45:0)*(1-m),bow*.35);o.k.rotation.set(m*.12,0,m*.18);if(i===2)o.k.visible=T<11.5});
  s.kv.forEach((o,i)=>{sz_(o,popp(T,8.7+i*.35)*(i===2?.8:1.15));o.rotation.y=Math.sin(t+i)*.05});
  const g1=kk(T,10.3,11.4),g2=kk(T,11.9,13.4);s.pe.g.visible=run?T>10.2:T>900;let px=lerp(5,.5,g1),pz=lerp(3.4,.3,g1),bel=g2>0&&g2<1?1:0;if(g2>0){px=lerp(.5,-2.6,g2);pz=lerp(.3,3.6,g2)}s.pe.g.position.set(px,.08+(bel?.28:0),pz);s.pe.g.rotation.set(bel?1.35:0,T>900||g2>=1?.3+Math.sin(t)*.2:g2>0?-.75+g2*7:-2.2,0,'YXZ');poseBeast(s.pe,{t,run:g1>0&&g1<1?1:0});
  if(!s.ph){s.ph=node(s.pe.n.head,0,.2,0,s.sn[2].k.geometry,toon({}));s.ph.scale.setScalar(1.05)}s.ph.visible=T>=11.5;
  const pk=kk(T,13.2,13.8)*(run?1:0);s.ye.visible=run&&T>13;s.ye.position.set(5.7+pk*.2,-1.2+pk*1.35,-5.7);s.ye.rotation.y=-.45;s.yr.rotation.set(-2.5+Math.sin(t*7)*.12,0,.75);
  s.au.forEach((m,i)=>{m.material.uniforms.uK.value=T>900?night*.8:kk(T,7.4+i*.5,10);m.visible=m.material.uniforms.uK.value>.01});
  for(let i=0;i<46;i++){const [x,z]=s.sp[i%3],q=T-6.8-(i%3)*.45-(i/3|0)*.11;s.sv.set(i,x+Math.sin(q*1.7+i)*(.4+q*.35),.4+q*q*.55+q*.8,z+Math.cos(q*1.5+i*2)*(.4+q*.35)-q*.6,q>0&&q<5&&run?1.2:0)}s.sv.done()},
 ev:[[4.2,()=>snd('talk')],[4.6,()=>snd('talk')],[6.5,()=>snd('heal')],[7.4,()=>snd('heal')],[8.6,()=>snd('cink')],[9.1,()=>snd('cink')],[9.6,()=>snd('cink')],[11.5,()=>snd('pop')],[11.9,()=>snd('roll')],[14.2,()=>snd('talk')]]},

/* ------------------------------------------------ 5 Sopka: kámen, který potřeboval kapesník */
{end:15.5,tc:6.6,at:[-1.2,1,-1],tod:[[0,.6],[6.5,.64],[6.6,.85],[10.85,.85],[10.9,.62]],me:[4.6,7.6],
 cap:[[0,'Balvan Ota brečel už od středy.'],[3,'Nikoho nenapadlo přinést kapesník. Až teď.'],[6.6,'Sopka se přidala.'],[11,'Z pláče zbyla horká voda. Z horké vody lázně.'],[13.4,'Kačenka je služební.']],
 shots:[[0,[6,3,10],[4.4,2.6,9.2],[-1,1.5,-1],[-1,1.5,-1]],[3,[3.6,1.6,6.4],[3,1.5,5.6],[0,1.4,-.2],[-.4,1.4,-.4]],[6.6,'V',0,0,0],[10.9,[4.6,3.2,10.4],[2.4,2.8,10.4],[-1,1,-.4],[-1,1,-.4]],[13.3,[1.2,2.3,5.4],[.8,2.4,4.6],[-1.2,2.4,-1],[-1.2,2.5,-1]]],
 build(g,Q){const s={},k='#b898ac';
  node(g,-1.2,0,-.6,merge(stones(3.5,18,'#7a5a70')),MT);s.lo=node(g,-1.2,.06,-.6,waterD(3.4,'#4fd0c8','#9ff0e0'),MT);s.la=node(g,-1.2,.07,-.6,merge([[G.c(3.3,3.3,.07,30),'#4d3349'],[G.c(1.8,1.8,.08,24),'#ff7a2e',0,.004,1],[G.c(1.1,1.1,.085,20),'#ffc24a',0,.008,1]]),MG);
  const ro=(big)=>{const o=new T.Group();g.add(o);o.b=node(o,0,0,0,merge([[G.b(1.7,1.7,1.35,.45),k,0,.95,0],[G.b(.9,.6,.5,.2),shadeC(k,.15),-.4,1.6,.45],[G.b(.6,.45,.6,.2),shadeC(k,-.15),.6,.4,.4],[G.b(.6,.45,.9,.2),k,-.5,.2,.7],[G.b(.6,.45,.9,.2),k,.5,.2,.7]]),MW);o.h=node(o,0,2.25,.1,merge([[G.b(1.35,1.1,1.1,.38),k],[G.b(.5,.3,.4,.12),shadeC(k,.18),.35,.55,0],[G.s(.13),shadeC(k,-.12),0,-.05,.58,0,0,0,1.3,1,1]]),MW);
   o.e1=node(o.h,0,.12,.55,merge(eyesAt(0,0,2.1,.17)),MW);o.e2=node(o.h,0,.1,.57,merge([-1,1].map(q=>[G.t(.13,.035,3.14,10),INK,q*.32,-.04,0])),MW);o.u1=node(o.h,0,-.34,.56,merge([[G.t(.17,.035,3.14,12),INK]]),MW);o.u2=node(o.h,0,-.26,.56,merge([[G.t(.2,.04,3.14,12),INK,0,0,0,0,0,3.14]]),MW);
   o.r=[-1,1].map(q=>node(o,q*1.02,1.5,.1,merge([[G.b(.45,.9,.45,.18),k,0,-.35,0],[G.b(.5,.42,.5,.18),shadeC(k,.12),0,-.9,.1]]),MW));return o};
  s.o=ro();s.m=[ro(),ro()];s.m.forEach((o,i)=>o.scale.setScalar(i?.36:.42));
  s.ks=node(s.m[0],0,2,1.3,merge([[G.b(1.6,1.3,.07,.03),'#ffffff'],[G.b(1.3,.09,.09,.02),'#ff8fb0',0,.45,0],[G.b(1.3,.09,.09,.02),'#ff8fb0',0,-.45,0]]),MT);s.k2=node(s.o,0,2.05,1.0,merge([[G.b(1.3,.95,.1,.04),'#ffffff'],[G.b(1,.08,.12,.02),'#ff8fb0',0,-.3,0]]),MT);
  s.sl=many(g,merge([[G.l([[0,-.12],[.1,-.05],[.09,.05],[0,.2]],10),'#ff8a2e']]),14,{keep:1,glow:1,nosh:1});
  s.ka=node(s.o.h,-.05,.72,.05,merge([[G.s(.28),'#ffd23f',0,.1,0,0,0,0,1,.75,1.3],[G.s(.18),'#ffd23f',0,.4,.17],[G.k(.08,.16,8),'#ff7a2e',0,.38,.37,1.57],[G.s(.03),INK,-.1,.45,.31],[G.s(.03),INK,.1,.45,.31],[G.k(.12,.26,8),'#ffd23f',0,.2,-.36,-1.0]]),toon({}));
  s.ru=[0,1].map(i=>node(s.m[i].h,0,.62,0,merge([[G.b(1.1,.3,.9,.13),i?'#ff8fb0':'#69b4e4'],[G.b(.9,.22,.7,.1),'#fff',0,.22,0]]),MT));
  node(g,4.2,0,-3.4,merge([[G.c(.07,.07,1.6,7),'#6b3d55',-.8,.8,0],[G.c(.07,.07,1.6,7),'#6b3d55',.8,.8,0],[G.c(.04,.04,1.9,6),'#6b3d55',0,1.5,0,0,0,1.57],[G.b(.6,.8,.07,.02),'#ff8fb0',-.35,1.13,0],[G.b(.55,.65,.07,.02),'#69b4e4',.35,1.2,0]]),MT);
  /* ohýnek z posledního uhlíku a marshmallow na klacku */
  node(g,3.3,0,2,merge([blob(0,.1,0,.4,'#4d3349',.5),[G.c(.03,.03,1.4,6),'#8a5236',.55,.62,.3,0,0,1.1],[G.c(.12,.12,.2,10),'#fff3f6',-.02,.92,.3,0,0,1.1]]),MT);s.oh=node(g,3.3,.12,2,merge([[G.l([[0,0],[.25,.08],[.28,.25],[.13,.6],[0,.95]],10),'#ff7a2e'],[G.l([[0,0],[.14,.06],[.15,.2],[0,.6]],10),'#ffd23f',0,.02,.1]]),MG);
  s.pa=many(g,merge([[G.s(.3,10,8),'#ffffff',0,0,0,0,0,0,1,.75,1]]),14,{nosh:1});
  block(...W2(Q,-1.2,-.6),3.5);block(...W2(Q,4.2,-3.4),1);block(...W2(Q,3.3,2),.6);return s},
 pose(s,T,t){const run=T>=0&&T<900,sp=T>10.8,cry=T<4.8,bl=T>5.4&&T<6.7;s.lo.visible=sp;s.la.visible=!sp;s.la.position.y=.07+Math.sin(t*2)*.01;
  const O=s.o;O.position.set(-1.2,sp?-.75+Math.sin(t*1.3)*.05:.05,sp?-1.1:-2.6);O.rotation.set(bl?-.12+Math.sin(t*30)*.05:0,.25,cry?Math.sin(t*7)*.025:0);O.h.rotation.set(cry?.22+Math.sin(t*7)*.05:bl?-.2:sp?-.1:0,sp?Math.sin(t*.5)*.1:0,0);O.e1.visible=T>4.8&&!sp&&!bl;O.e2.visible=!O.e1.visible;O.u1.visible=T<6.7;O.u2.visible=!O.u1.visible;O.r.forEach((r,i)=>r.rotation.set(T>4.7&&T<7?-2.2:sp?0:-.25,0,(i?1:-1)*(sp?.9:.12)));
  s.k2.visible=run&&T>4.7&&T<7.2;s.k2.scale.setScalar(bl?1+Math.sin(t*28)*.12:1);s.ka.visible=T>13.35;s.ka.position.y=.72+hopp(T,13.35,.4,.9);s.ka.rotation.y=Math.sin(t*1.2)*.3;
  const w=kk(T,2.6,4.6);s.m.forEach((o,i)=>{o.visible=run?(i?sp:T>2.4):T>900;if(!i&&!sp)o.position.set(lerp(6.5,.35,w),.08+Math.abs(Math.sin(T*9))*.12*(w>0&&w<1?1:0),lerp(4,-.5+1.4,w));else o.position.set(i?-3.2:.7,-.2+Math.sin(t*1.6+i*2)*.04,i?-.3:.4);o.rotation.y=sp?(i?.6:-.3):w<1?-1:-2.5;o.e2.visible=sp;o.e1.visible=!sp;o.u1.visible=false;s.ru[i].visible=sp;o.r.forEach((r,j)=>r.rotation.set(sp?0:-1.4,0,sp?(j?.8:-.8):0))});s.ks.visible=run&&T<4.7;s.ks.rotation.z=Math.sin(t*6)*.1;
  for(let i=0;i<14;i++){const q=((t*.75+i/7)%1),sd=i%2?.32:-.32;s.sl.set(i,-1.2+sd+.18*Math.sin(.25),2.3-q*q*2.2,-1.95+q*.25,cry?1.2:0)}s.sl.done();
  for(let i=0;i<14;i++){const q=(t*.22+i*.137)%1;s.pa.set(i,-1.2+Math.cos(i*2.4)*2.4+Math.sin(t+i)*.2,.3+q*2.6,-.6+Math.sin(i*2.4)*2.2,sp?Math.sin(q*3.14)*.8:0)}s.pa.done();
  s.oh.scale.set(1+Math.sin(t*11)*.1,1+Math.sin(t*8)*.2,1)},
 ev:[[.4,()=>snd('talk')],[1.6,()=>snd('talk')],[4.7,()=>snd('pop')],[5.45,()=>snd('trouba')],[6.6,()=>{snd('duneni');shake=1.2}],
  ...Array.from({length:17},(_,i)=>[6.75+i*.24,()=>{if(i%2===0)snd('ohnostroj');const y=30,a=i*2.4,x=VC[0]+Math.cos(a)*(3+i%5*2.4),z=VC[1]+Math.sin(a)*(3+i%4*2.4),h=y+9+(i%5)*3.2,c=PAL[i%8],c2=PAL[(i+3)%8];for(let q=0;q<34;q++){const u=q/34*6.283,v=(q*7%11)/11*2-1,r=Math.sqrt(1-v*v),V=8+(i%3)*1.6;part(x,h,z,{vx:Math.cos(u)*r*V,vz:Math.sin(u)*r*V,vy:v*V+1.5,c:q%3?c:c2,s:rnd(.7,1.3),d:rnd(1.2,2.1),g:5})}for(let q=0;q<5;q++)part(VC[0]+rnd(-2,2),y-2,VC[1]+rnd(-2,2),{vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(14,20),c:pick(['#ff7a2e','#ffc24a']),s:.6,d:1,g:14})}]),
  [11,()=>snd('plac')],[13.7,()=>snd('dodge')]]},

/* ------------------------------------------------ 6 Nebe: poslední kousek obrázku */
{end:17.5,tc:4.8,at:[0,2,-8],tod:.74,me:[6.6,9.4],fin:1,
 cap:[[0,'Malířka palác nikdy nedodělala. Došla jí odvaha, ne barva.'],[2.4,'Bezbarvý nakreslil první věc v životě.'],[4.8,'Slunce. Trochu šišaté.'],[8,'Zbytek už šel sám.'],[12.4,'Přišli úplně všichni. I ti, co tvrdili, že nepřijdou.']],
 shots:[[0,[9,4,17],[6,3.6,16],[0,4,-12],[0,4,-12]],[2.4,[-1.6,1.4,10.8],[-2,1.4,10],[-4.4,.9,6],[-4.4,1,6]],[4.8,[-6.5,1.6,13.5],[-6,2,14.6],[-3,2,0],[0,9.5,-16]],[7.9,[3,3,14],[-3,4.4,15],[0,5,-17],[0,6,-17]],[12.3,[0,3,-1],[0,3.4,-2],[0,.9,9],[0,.9,9],1.2],[14.8,[0,5.5,20],[0,6.4,23],[0,4.5,-12],[0,5,-14]]],
 build(g,Q){const s={};/* střed je před palácem, palác stojí na z = -18 */
  s.be=HEROMK[9]();g.add(s.be.g);s.be.n.hand.children.forEach(o=>o.visible=false);s.pas=node(s.be.n.hand,0,-.05,.1,merge([[G.c(.05,.05,.34,8),'#ffd23f',0,0,.1,1.57],[G.k(.05,.12,8),'#ffd23f',0,0,.33,1.57]]),toon({keep:1}));
  s.sl=node(g,0,0,0,merge([[G.s(2.3,26,20),'#ffd23f',0,0,0,0,0,.2,1.06,.97,.35],...Array.from({length:12},(_,i)=>{const a=i*.5236;return[G.cap(.17,i%2?.9:.5),'#ffb03c',Math.sin(a)*3.3,Math.cos(a)*3.3,0,0,0,-a]}),[G.s(.2),INK,-.7,.35,.78,0,0,0,1,1.4,.5],[G.s(.2),INK,.7,.35,.78,0,0,0,1,1.4,.5],[G.t(.75,.09,2.6,18),INK,0,-.2,.8,0,0,3.4],[G.s(.32),'#ff9a7a',-1.35,-.2,.6,0,0,0,1,.6,.4],[G.s(.32),'#ff9a7a',1.35,-.2,.6,0,0,0,1,.6,.4]]),toon({keep:1,glow:.7}));
  s.kc=node(g,0,0,0,merge([[G.t(.5,.045,6.283,26),'#ffd23f']]),toon({keep:1,glow:.8}));
  const Z=-17.4,okn=(x,y)=>[[G.b(1.3,2.1,.2,.4),'#ffe9a8',x,y,0],[G.b(.1,2.1,.3,.03),'#a146d6',x,y,.02],[G.b(1.3,.1,.3,.03),'#a146d6',x,y,.02],[G.b(1.7,.2,.4,.08),'#ff8fd0',x,y-1.12,.05]];
  s.dil=[[-6,8,merge([[G.l([[1.6,0],[1.75,.3],[1.6,4.2],[1.8,4.5],[0,4.6]],16),'#ffe3f0'],[G.k(2.2,3.8,18),'#ff5d7a',0,6.3,0],[G.s(.3),'#ffc93c',0,8.3,0]]),-.2,6.9],[6,8,merge([[G.l([[1.6,0],[1.75,.3],[1.6,4.2],[1.8,4.5],[0,4.6]],16),'#e3ecff'],[G.k(2.2,3.8,18),'#4a9df0',0,6.3,0],[G.s(.3),'#ffc93c',0,8.3,0]]),-.2,7.2],[0,0,merge([[G.b(6,1.6,.5,.2),'#ffc93c',0,11.4,0],[G.s(2.6,22,16),'#a46af0',0,12.2,-.6,0,0,0,1.15,1,1],[G.c(.09,.09,2.4,7),INK,0,15.2,-.6],[G.b(1.6,.9,.08,.03),'#ff5d7a',.85,16,-.6]]),0,7.6],[0,0,merge([...okn(-5.8,5.6),...okn(5.8,5.6)]),.35,8.1],[0,0,merge([...okn(-3.6,8.6),...okn(3.6,8.6),...okn(0,9)]),.35,8.5],[0,0,merge([[G.t(3.05,.34,3.14,26),'#ffc93c',0,5,.1],[G.c(.34,.34,5,12),'#ffc93c',-3.05,2.5,.1],[G.c(.34,.34,5,12),'#ffc93c',3.05,2.5,.1],...Array.from({length:7},(_,i)=>{const a=.25+i*.44;return[G.s(.26),PAL[i],Math.cos(a)*3.05,5+Math.sin(a)*3.05,.45]})]),.3,8.9],[0,0,merge(Array.from({length:14},(_,i)=>[G.b(.72,.55,.1,.05),PAL[i%8],-7.2+i*1.1,.6+(i%2)*.55,0])),.32,9.3]].map(([x,y,geo,z,t0])=>{const o=node(g,x,0,Z+z,geo,MW);o.t0=t0;return o});
  s.dil[0].position.y=s.dil[1].position.y=5.2;s.dil[0].base=s.dil[1].base=5.2;
  /* štětec velký jako věž; kdo ho drží, je vidět jen z ruky */
  s.st=new T.Group();g.add(s.st);node(s.st,0,0,0,merge([[G.l([[0,0],[.25,.3],[.85,1.6],[.75,2.6],[0,2.7]],16),'#ff5d7a'],[G.c(.72,.66,1.1,18),'#cfd3de',0,3.1,0],[G.c(.3,.62,11,14),'#e2b05a',0,9.1,0]]),toon({keep:1}));
  s.di=[['zabkral',-3.4,8.7,1.1],['lev',-1.2,9.6,1],['tucnak',.9,8.8,1],['krokodyl',2.9,9.4,.95],['ovce',-5.2,9.9,.95],['dracekk',4.9,10.2,.9],['konvice',-2.4,11.2,.95],['snek',1.9,11.3,.9],['lvice',0,12.4,.95],['kocour',.0,7.7,1]].map(([id,x,z,k],i)=>{const r=BEASTS[id]();r.g.position.set(x,0,z);r.g.rotation.y=3.14;r.g.scale.setScalar(k);r.x=x;r.z=z;r.ph=i*1.3;g.add(r.g);return r});
  s.ko=many(g,merge([[G.b(.2,.3,.04,.01),'#ffffff']]),90,{keep:1,nosh:1});for(let i=0;i<90;i++)s.ko.m.setColorAt(i,s.ko.c.set(PAL[i%8]));return s},
 pose(s,T,t,Q){const run=T>=0&&T<900;s.be.g.visible=run;s.be.g.position.set(-4.4,.02+hopp(T,5,.6,.5),6);s.be.g.rotation.y=T<2.2?2.6:T<4.8?.65:T<12.2?2.7:.1;poseHuman(s.be,{t,dt:.03,run:0});if(T>2.2&&T<4.8&&run){const a=(T-2.6)/2*6.283;s.be.n.aR.rotation.set(-1.5+Math.cos(a)*.35,Math.sin(a)*.35,0)}else if(T>12.2&&run)s.be.n.aR.rotation.set(-2.7,0,.2+Math.sin(t*9)*.35);s.pas.visible=T<12;
  /* sluníčko: malé kolečko před ním vyroste a vyletí nad palác */
  const u=kk(T,4.8,7.6),q=clamp((T-2.6)/1.9,0,1);s.kc.visible=run&&q>0&&T<4.8;s.kc.position.set(-3.7,1.55,7.1);s.kc.rotation.y=.4;s.kc.scale.setScalar(Math.max(.01,q)*.85);s.sl.visible=T>4.7;s.sl.position.set(lerp(-3.7,0,u),lerp(1.55,20,u)+Math.sin(t*.8)*.25,lerp(7.1,-26,u));s.sl.scale.setScalar(lerp(.2,1.7,u));s.sl.rotation.z=Math.sin(t*.6)*.12;
  s.dil.forEach(o=>{const p=popp(T,o.t0);o.visible=p>.01;o.scale.set(p,Math.max(.001,p),p)});
  const w=kk(T,6.2,7)*(1-kk(T,10.2,11.6));s.st.visible=run&&w>.01;{const a=T*4.2,x=lerp(-7,7,clamp((T-6.8)/3,0,1));s.st.position.set(x+Math.sin(a)*1.2,lerp(26,4+Math.abs(Math.sin(a))*6,w),-14.6);s.st.rotation.set(.35,0,-.3+Math.cos(a)*.18)}
  s.di.forEach((r,i)=>{r.g.visible=run&&T>11.6;poseBeast(r,{t,run:0});r.g.position.y=Math.max(0,Math.sin(t*6+i*1.9))**2*.5*(T>12.6?1:0)});
  for(let i=0;i<90;i++){const q=T-12.7-(i%18)*.12,x=((i*7.3)%18)-9,z=((i*3.7)%13)-1;s.ko.set(i,x+Math.sin(q*2+i)*.5,Math.max(.03,9+i%4-q*2.6),z+1,run&&q>0?1:0,q*3+i,q*4+i)}s.ko.done()},
 ev:[[2.6,()=>snd('talk')],[3.2,()=>snd('talk')],[3.8,()=>snd('talk')],[4.8,()=>snd('heal')],...[6.9,7.2,7.6,8.1,8.5,8.9,9.3].map((a,i)=>[a,(P)=>{snd('pop');snd('cink');const [x,y,z]=P([-6,6,0,-5.8,3.6,0,0][i],[9,9,12,5.6,8.6,8,1][i],-16);burst(x,y,z,16,[PAL[i],'#fff'],{v:5,vy:6,s:.3})}]),[12.5,()=>snd('potlesk')],[13.6,()=>snd('potlesk')],[14.9,()=>snd('win')],[15.6,()=>snd('potlesk')]]}];

const W2=(Q,x,z)=>{const p=L2W(Q,x,0,z);return[p[0],p[2]]};
function buildCut(i){const D=SCENY[i],Q=setAt(i),g=new T.Group();g.position.set(Q.x,Q.y,Q.z);g.rotation.y=Q.ry;worldG.add(g);SETS[i]={D,Q,g,s:D.build(g,Q)}}
function tickSets(){if(inC())return;SETS.forEach((q,i)=>{const on=cut&&cut.i===i&&cut.T>=0,d=Math.hypot(q.Q.x-me.x,q.Q.z-me.z);q.g.visible=on||d<78;if(!q.g.visible)return;q.D.pose(q.s,on?cut.T:cut&&cut.i===i?-1:lit(i)?999:-1,time,q.Q)})}

/* ---------- přehrávač ---------- */
const IN=2.3,v3h=V3();
function playCut(i,cb,old){const D=SCENY[i],Q=SETS[i].Q,sh=ZONES[i].shrine;clearMons();for(const s of shots.splice(0))s.m&&scene.remove(s.m);cut={pg:pMesh.material.uniforms.uGlow.value,i,D,Q,cb,old,t:0,T:-1,lit:0,ev:0,cap:-1,tod:S.tod,wx:wxOn,yaw,fx:me.x,fz:me.z};near_=null;me.ride=0;me.vx=me.vz=0;me.roll=0;I.fire=false;I.keys={};if(I.joy){I.joy=null;$('joy').classList.remove('on')}wxOn=0;$('hud').hidden=true;$('cut').hidden=false;$('cut').className='on';$('cc').textContent='';$('cc').className='';
 $('banner').className='';$('toast').style.opacity=0;const a=Math.atan2(me.x-sh[0],me.z-sh[1]);me.rot=a+Math.PI;cut.a=a;wave=null;paintPig(i);U.uWave.value.set(sh[0],sh[1],-30);snd('door')}
const cutP=(x,y,z)=>L2W(cut.Q,x,y,z);
function cutGo(){/* barva se pustí ze středu děje */const D=cut.D,p=cutP(...D.at);cut.lit=1;wave={x:p[0],z:p[2],r:0,i:cut.i,sl:1};U.uWave.value.set(p[0],p[2],0);snd('color');shake=Math.max(shake,.4)}
function endCut(){const c=cut;if(!c)return;if(c.mini)return endMini();if(!c.lit)cutGo();wave=null;U.uWave.value.z=-30;const p=L2W(c.Q,c.D.me[0],0,c.D.me[1]);me.x=p[0];me.z=p[2];me.rot=c.Q.ry+Math.PI;me.y=hAt(me.x,me.z);S.tod=c.tod;wxOn=c.wx;zone=zg(me.x,me.z);pMesh.material.uniforms.uGlow.value=c.pg;cut=null;paintPig();placeAll();$('cut').hidden=true;$('cut').className='';$('hud').hidden=false;camSnap=1;I.keys={};if(c.cb)c.cb()}
function tickCut(dt){const c=cut;if(!c||!dt)return;if(c.mini)return tickMini(dt);c.t+=dt;const D=c.D;c.T=c.t-IN;
 if(c.T>=0){if(!c.on){c.on=1;camSnap=1;c.hid=1;const p=cutP(D.me[0],0,D.me[1]);me.x=p[0];me.z=p[2];me.rot=c.Q.ry+Math.PI;zone=zg(me.x,me.z);chT=0;for(const w of wons)for(const r of w.l)r.g.visible=false}
  if(D.tod.length){let v=D.tod[0][1];for(let n=0;n+1<D.tod.length;n++){const [a,p]=D.tod[n],[b,q]=D.tod[n+1];if(c.T>=a)v=lerp(p,q,clamp((c.T-a)/(b-a),0,1))}S.tod=v}else S.tod=D.tod;if(c.sky)S.tod=.42;
  if(!c.lit&&c.T>=D.tc)cutGo();while(c.ev<D.ev.length&&D.ev[c.ev][0]<=c.T)D.ev[c.ev++][1](cutP);
  let k=-1;D.cap.forEach((q,i)=>{if(c.T>=q[0])k=i});if(k!==c.cap&&!c.sky){c.cap=k;$('cc').className='';void $('cc').offsetWidth;$('cc').textContent=g_(D.cap[k][1]);$('cc').className='on'}}
 pMesh.material.uniforms.uGlow.value=c.i===5&&c.T>6.6&&c.T<10.9?1:c.pg;
 if(D.fin&&c.T>D.end-1.5)$('cut').classList.add('opona');
 /* nakonec se kouknem na oblohu, jak v duze přibyl pruh */if(c.T>=D.end&&!D.fin&&!c.old&&!c.sky){c.sky=1;c.k=-1;camSnap=1;S.tod=.42;const n=6-c.i;$('cc').className='';void $('cc').offsetWidth;$('cc').textContent=`V duze přibyl ${['červený','oranžový','žlutý','zelený','tyrkysový','modrý'][c.i]} pruh. ${n===1?'Chybí poslední.':n<5?`Chybí ještě ${['','','dva','tři','čtyři'][n]}.`:`Chybí jich ještě ${n===5?'pět':'šest'}.`}`;$('cc').className='on';snd('win')}
 if(c.T>=D.end+(D.fin?.6:c.sky?3.6:0))return endCut();
 /* hrdina se dívá a při návratu barvy vyskočí */
 me.y=hAt(me.x,me.z);const j=c.lit?hopp(c.T,D.tc+.3,.5,.7)+hopp(c.T,D.tc+.9,.45,.5):0;/* když by stál v záběru přímo před dějem, v tom záběru není */if(c.T>=0&&c.k!==undefined){if(c.hk!==c.k){c.hk=c.k;c.hid=0}const dc=Math.hypot(cam.position.x-me.x,cam.position.z-me.z);v3h.set(me.x,me.y+1,me.z).project(cam);if(dc<5.5||dc<Math.hypot(cam.position.x-lk.x,cam.position.z-lk.z)&&Math.abs(v3h.x)<.6&&v3h.z<1)c.hid=1}pr.g.visible=!c.hid;pr.g.position.set(me.x,me.y+j,me.z);pr.g.rotation.set(0,me.rot,0,'XYZ');poseHuman(pr,{t:time,dt,run:0});if(j)pr.n.aL.rotation.x=pr.n.aR.rotation.x=-2.8;
 for(const o of [compR&&compR.r,mountR,...fams.map(f=>f.r)])if(o)o.g.visible=false;if(ring)ring.visible=false;
 if(c.T<0){/* kapka odletí z ruky do pramene a z něj dál, tam, kde ji čekají */const s=shrines[c.i],q=clamp(c.t/1.1,0,1),x=lerp(c.fx,s.x,q),z=lerp(c.fz,s.z,q),y=lerp(me.y+1.4,me.y+2.2,q)+Math.sin(q*3.14)*2.2;for(let n=0;n<2;n++)part(x+rnd(-.1,.1),y,z+rnd(-.1,.1),{c:pick([SC[c.i],'#fff']),s:rnd(.16,.32),d:.45,g:0});if(q>=1){if(!c.pl){c.pl=1;snd('plac');burst(s.x,me.y+2.3,s.z,26,[SC[c.i],'#fff'],{v:4,vy:8})}const u=(c.t-1.1)/1.2,dx=c.Q.x-s.x,dz=c.Q.z-s.z;for(let n=0;n<3;n++)part(s.x+dx*u*.9,me.y+2.4+Math.sin(u*2.6)*3.5,s.z+dz*u*.9,{vx:rnd(-.6,.6),vz:rnd(-.6,.6),vy:rnd(-.4,.6),c:pick([SC[c.i],SC[c.i],'#fff']),s:rnd(.2,.42),d:.8,g:0})}}}
/* kamera scény: záběry jsou v souřadnicích místa */
function cutCam(){if(cut.mini)return miniCam();if(cut.sky){const s=U.uSun.value,l=Math.hypot(s.x,s.z)||1,q=cut.Q,h=q.y+[9,24,9,9,28,50][cut.i]+(cut.T-cut.D.end)*.5;cp_.set(q.x,h,q.z);lk.set(q.x-s.x/l*20,h+(cam.aspect<1?5.5:6.2),q.z-s.z/l*20);return}const c=cut,tall=clamp(1.3/Math.max(cam.aspect,.4),1,1.7);
 if(c.T<0){const s=shrines[c.i],q=ease(clamp(c.t/IN,0,1)),dx=c.Q.x-s.x,dz=c.Q.z-s.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,D=(8.5-q*.8)*tall;cp_.set(s.x-ux*D+uz*3.4,me.y+3.1+q*.7,s.z-uz*D-ux*3.4);cp_.y=Math.max(cp_.y,hAt(cp_.x,cp_.z)+1.4);lk.set(s.x+ux*q*3,me.y+2+q*.6,s.z+uz*q*3);return}
 const H=c.D.shots;let k=0;while(k<H.length-1&&c.T>=H[k+1][0])k++;if(k!==c.k){c.k=k;camSnap=1}const h=H[k],q=ease(clamp((c.T-h[0])/((H[k+1]?H[k+1][0]:c.D.end)-h[0]),0,1));
 if(h[1]==='V'){/* pohled na sopku */const dx=VC[0]-c.Q.x,dz=VC[1]-c.Q.z,L=Math.hypot(dx,dz);cp_.set(c.Q.x-dx/L*(12+q*3),c.Q.y+8+q*1.5,c.Q.z-dz/L*(12+q*3));lk.set(VC[0],30+q*4,VC[1]);return}
 const A=[0,1,2].map(i=>lerp(h[1][i],h[2][i],q)),B=[0,1,2].map(i=>lerp(h[3][i],h[4][i],q)),f=1+(tall-1)*(h[5]??.8);const P=cutP(B[0]+(A[0]-B[0])*f,Math.max(A[1],B[1]+(A[1]-B[1])*f),B[2]+(A[2]-B[2])*f),W=cutP(...B);cp_.set(...P);if(c.i<6)cp_.y=Math.max(cp_.y,hAt(cp_.x,cp_.z)+.6);lk.set(...W)}
