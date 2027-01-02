/* Hra ve dvou: každý má svůj ostrov, svůj postup a svoje zařízení, vidí se ale navzájem.
   Všechno, co přijde po síti, se bere jako nedůvěryhodné: čísla se ořežou, texty zkrátí a vypisují přes esc/textContent. */
const SP={on:0,host:0,kod:'',peer:null,c:null,ok:0,seen:0,gid:Math.random().toString(36).slice(2,10),n:'',reg:0,wep:0,look:null,lk:'',r:null,x:0,z:0,y:0,rot:0,tx:0,tz:0,ty:0,tr:0,run:0,sh:0,arm:1,ride:0,roll:0,f:0,zn:0,bt:0,bub:'',mt:0,skore:[0,0],D:null,vy:null,tS:0,tM:0,cas:0,zk:0,cil:'',hi:0,ja:0};
const SPH=['Ahoj!','Pojď sem!','Hurá!','Pomoc!','Počkej!','Mám hlad'],SPK='ABCDEFGHJKLMNPRSTUVWXYZ23456789',spKod=()=>Array.from({length:5},()=>SPK[Math.random()*SPK.length|0]).join(''),spOK=k=>/^[A-Z0-9]{5}$/.test(k),
 spN=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,spId=k=>'toulava-druzina-1-'+k,spUrl=()=>`${HRAURL}#spolu=${SP.kod}`,spJm=()=>esc(SP.n||'Parťák'),spMuj=()=>{let k='';try{k=localStorage.getItem('toulava-kod')||''}catch(e){}if(!spOK(k)){k=spKod();try{localStorage.setItem('toulava-kod',k)}catch(e){}}return k};
try{const m=/spolu=([A-Za-z0-9]{5})\b/.exec(location.hash);if(m){SP.cil=m[1].toUpperCase();history.replaceState(null,'',location.pathname+location.search)}}catch(e){}

/* ---------- spojení ----------
   Oba hráči se potkají na veřejném přeposílacím serveru (MQTT přes zabezpečený WebSocket) podle společného kódu.
   Nikdo nezakládá ani se nepřipojuje k druhému, stačí stejný kód. Funguje to přes libovolné sítě i mobilní data.
   Zprávy jsou zašifrované klíčem z kódu. Když to síť dovolí, přejde se na přímé spojení, které je plynulejší. */
const SRV=()=>window.__relay||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://demo@demo.tbmq.io/mqtt'];
const mqS=s=>{const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]},mqP=(t,body)=>{const L=[];let n=body.length;do{let b=n%128;n=n>>7;if(n)b|=128;L.push(b)}while(n);const u=new Uint8Array(1+L.length+body.length);u[0]=t;u.set(L,1);u.set(body,1+L.length);return u};
/* nejmenší možný klient: připojit, odebírat jedno téma, posílat */
function mqtt(adr,tema,zprava,stav){let ws=null,buf=new Uint8Array(0),ok=0,konec=0,pokus=0,hl=null,cek=null;const um=/^(wss?:\/\/)(\w+)@/.exec(adr),url=um?adr.replace(um[2]+'@',''):adr;
 const posli=u=>{if(ws&&ws.readyState===1)ws.send(u)},znovu=()=>{clearInterval(hl);clearTimeout(cek);if(ok){ok=0;stav()}if(!konec)setTimeout(jdi,Math.min(15000,1500*++pokus))};
 function jdi(){if(konec)return;buf=new Uint8Array(0);let w;try{w=ws=new WebSocket(url,'mqtt')}catch(e){return znovu()}let hot=0;const pryc=()=>{if(hot++)return;try{w.close()}catch(e){}if(ws===w)znovu()};w.binaryType='arraybuffer';cek=setTimeout(()=>{if(!ok)pryc()},9000);
  w.onopen=()=>posli(mqP(0x10,[...mqS('MQTT'),4,um?0x82:2,0,40,...mqS('td'+Math.random().toString(36).slice(2,14)),...(um?mqS(um[2]):[])]));
  w.onclose=w.onerror=pryc;w.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;for(;;){if(buf.length<2)return;let n=0,m=1,k=1,c;do{if(k>=buf.length)return;c=buf[k++];n+=(c&127)*m;m*=128}while(c&128&&k<5);if(n>60000)return pryc();if(buf.length<k+n)return;const t=buf[0]>>4,d=buf.slice(k,k+n);buf=buf.slice(k+n);
   if(t===2){if(d[1])return pryc();posli(mqP(0x82,[0,1,...mqS(tema),0]))}else if(t===9){ok=1;pokus=0;clearTimeout(cek);clearInterval(hl);hl=setInterval(()=>posli(new Uint8Array([0xC0,0])),20000);stav()}else if(t===3){const q=(d[0]<<8)+d[1];zprava(d.slice(2+q))}}}}
 jdi();const T_=mqS(tema);return{get ok(){return ok},pis(u){if(!ok)return;const b=new Uint8Array(T_.length+u.length);b.set(T_);b.set(u,T_.length);posli(mqP(0x30,b))},konec(){konec=1;ok=0;clearInterval(hl);clearTimeout(cek);try{ws&&ws.close()}catch(e){}}}}

async function spKlic(kod){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(kod),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode('toulava-druzina-2'),iterations:80000},k,384));return{t:'td2/'+[...b.slice(32)].map(v=>v.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt'])}}
function spStart(kod){spKonec(1);SP.on=1;SP.host=0;SP.kod=kod;SP.skore=[0,0];SP.sr=[];SP.dr='';SP.n_=0;SP.od=performance.now();SP.plno=0;const id=SP.sez=(SP.sez||0)+1;try{localStorage.setItem('toulava-kod',kod)}catch(e){}spCip();
 if(!window.WebSocket||!window.crypto||!crypto.subtle){toast('Tenhle prohlížeč hru ve dvou neumí');return spKonec(1)}
 spKlic(kod).then(K=>{if(SP.sez!==id||!SP.on)return;SP.K=K;SP.rad=Promise.resolve();SP.sr=SRV().map((a,x)=>mqtt(a,K.t,u=>{SP.rad=SP.rad.then(()=>spRozb(u,x,id)).catch(()=>{})},()=>{if(SP.sez===id){spTu();spCip()}}))}).catch(()=>{toast('Spojení se nepodařilo připravit');spKonec(1)})}
/* odeslání: přímo, když to jde, jinak přes server, na kterém je parťák slyšet */
const spBal=o=>JSON.stringify({g:SP.gid,n:++SP.n_,d:o});
function spServ(tx,vse){const K=SP.K,s=SP.sr;if(!K)return;SP.ven=(SP.ven||Promise.resolve()).then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K.k,new TextEncoder().encode(tx))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);const b=s[SP.br];if(!vse&&b&&b.ok&&performance.now()-SP.brT<5000)b.pis(u);else for(const q of s)q.pis(u)}).catch(()=>{})}
const spPrimo=()=>SP.dc&&SP.dc.readyState==='open';
function spPis(o){if(!SP.on)return;const tx=spBal(o),m=o.t;if(spPrimo()){try{SP.dc.send(tx)}catch(e){}if(m==='s'||m==='sk')return;/* důležité zprávy jdou oběma cestami, opakování se pozná podle čísla */}spServ(tx,m!=='s')}
const spTu=()=>{if(SP.on&&!SP.ok)spPis({t:'tu'})};
async function spRozb(u,x,id){if(SP.sez!==id||u.length<29||u.length>40000)return;let tx;try{tx=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},SP.K.k,u.slice(12)))}catch(e){return}if(SP.sez===id)spPrij(tx,x)}
function spPrij(tx,x){let m;try{m=JSON.parse(tx)}catch(e){return}const g=m&&m.g,d=m&&m.d,n=m&&m.n;if(!SP.on||typeof g!=='string'||!/^\w{4,14}$/.test(g)||g===SP.gid||typeof n!=='number'||!d||typeof d!=='object')return;const T=performance.now();
 if(SP.ok&&g!==SP.dr){if(T-SP.seen<7000){if(d.t==='tu')spPis({t:'plno',k:g});return}spPad()}
 if(!SP.ok){if(d.t==='plno'){if(d.k===SP.gid&&!SP.plno++)toast('S tímhle kódem už dva hrají. Čekám, až se uvolní místo');return}if(d.t==='ahoj'||SP.odes===g&&d.t!=='tu')return;SP.odes='';/* našli jsme se */SP.dr=g;SP.ok=1;SP.hi=0;SP.ja=0;SP.host=SP.gid<g?1:0;SP.cis=new Set();SP.ps=0;SP.seen=T;SP.lk='';SP.tM=0;SP.rt=0;spKdo();spCip();if(SP.host)setTimeout(spRtc,1200)}
 if(SP.cis.has(n))return;SP.cis.add(n);if(SP.cis.size>600)SP.cis=new Set([...SP.cis].slice(-300));if(x>=0){SP.br=x;SP.brT=T}else SP.dcT=T;if(d.t==='s'){if(n<SP.ps)return;SP.ps=n}SP.seen=T;if(d.t==='rtc')return spRtcZ(d);if(d.t==='tu'){spKdo();return}try{spCti(d)}catch(e){console.warn('spolu',e)}}

/* přímé spojení navíc: když se nenajde, nic se neděje, hraje se dál přes server */
function spPc(){spPcX();const p=SP.pc=new RTCPeerConnection({iceServers:window.__relay?[]:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});p.onconnectionstatechange=()=>{if(SP.pc===p&&/failed|closed/.test(p.connectionState))spPcX(1)};return p}
function spPcX(z){const p=SP.pc,c=SP.dc;SP.pc=SP.dc=null;try{c&&c.close()}catch(e){}try{p&&p.close()}catch(e){}if(z&&SP.ok&&SP.host&&SP.rt<4)setTimeout(()=>{if(SP.ok&&!SP.pc)spRtc()},15000)}
const spKan=(p,c)=>{c.onopen=()=>{if(SP.pc!==p)return;SP.dc=c;SP.dcT=performance.now()};c.onmessage=e=>{if(SP.pc===p&&typeof e.data==='string'&&e.data.length<40000)spPrij(e.data,-1)};c.onclose=()=>{if(SP.pc===p)spPcX(1)}};
const spIce=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();p.addEventListener('icegatheringstatechange',()=>p.iceGatheringState==='complete'&&r());setTimeout(r,3000)});
async function spRtc(){if(!SP.ok||!SP.host||!window.RTCPeerConnection)return;SP.rt++;try{const p=spPc();spKan(p,p.createDataChannel('hra'));await p.setLocalDescription(await p.createOffer());await spIce(p);if(SP.pc===p)spPis({t:'rtc',y:'offer',s:p.localDescription.sdp})}catch(e){}}
async function spRtcZ(d){if(typeof d.s!=='string'||d.s.length>20000||!window.RTCPeerConnection)return;try{if(d.y==='offer'&&!SP.host){const p=spPc();p.ondatachannel=e=>spKan(p,e.channel);await p.setRemoteDescription({type:'offer',sdp:d.s});await p.setLocalDescription(await p.createAnswer());await spIce(p);if(SP.pc===p)spPis({t:'rtc',y:'answer',s:p.localDescription.sdp})}else if(d.y==='answer'&&SP.host&&SP.pc&&SP.pc.signalingState==='have-local-offer')await SP.pc.setRemoteDescription({type:'answer',sdp:d.s})}catch(e){spPcX(1)}}

/* parťák zmizel: dál se ohlašujeme a čekáme, až se vrátí */
function spPad(){const byl=SP.ok&&SP.hi;SP.ok=0;SP.hi=0;SP.dr='';spPcX();spPryc();SP.vy=null;spKarta();if(byl)toast(`${SP.n}: spojení vypadlo, zkouším to znovu`);if(SP.D){const D=SP.D;if(D.ja||!hra)spVysl('pad');else{D.pad=1;hra.hk=''}}spCip()}
function spPryc(){if(SP.r){scene.remove(SP.r.g);if(SP.r.kun)scene.remove(SP.r.kun.g);SP.r=null}SP.lk='';$('spj').hidden=true;$('spb').hidden=true}
function spKonec(t){if(SP.ok)spPis({t:'ahoj'});const s=SP.sr||[],v=SP.ven||Promise.resolve();SP.ok=SP.hi=0;SP.dr='';spPcX();spPryc();SP.vy=null;if(SP.D&&hra&&hra.duel)hraKonec();SP.D=null;spKarta();const id=SP.sez;v.then(()=>{setTimeout(()=>s.forEach(q=>q.konec()),200)});SP.on=0;SP.sr=[];if(t!==1||s.length)setTimeout(()=>{if(SP.sez===id)SP.sez++},60);spCip();if(!t)toast('Hraješ zase sólo')}
const spKdo=()=>spPis({t:'kdo',v:2,look:S.look,wep:wepNow(),reg:S.reg,tod:SP.host?S.tod:undefined});
setInterval(()=>{if(!SP.on)return;if(!SP.ok)return spTu();spPis({t:'p'});const T=performance.now();if(spPrimo()&&T-SP.dcT>7000)spPcX(1);if(T-SP.seen>14000)spPad()},1800);
addEventListener('pagehide',()=>{if(SP.ok&&spPrimo())try{SP.dc.send(spBal({t:'ahoj'}))}catch(e){}});
const spServOk=()=>(SP.sr||[]).some(q=>q.ok);

/* ---------- zprávy ---------- */
function spCti(d){if(!d||typeof d!=='object')return;SP.seen=performance.now();const t=d.t;
 if(t==='s'){const q=Array.isArray(d.q)?d.q:[];const sk=!SP.ja||Math.hypot(spN(q[0],-9999,9999)-SP.x,spN(q[1],-9999,9999)-SP.z)>9;SP.tx=spN(q[0],-9999,9999);SP.tz=spN(q[1],-9999,9999);SP.ty=spN(q[2],-60,900);SP.tr=spN(q[3],-1e4,1e4);SP.run=spN(q[4],0,1);const sh=spN(q[5],0,1);if(sh>0&&!SP.sh&&SP.r&&SP.r.g.visible&&SP.wep!==1)spStrik();SP.sh=sh;SP.roll=spN(q[6],0,1);const f=spN(q[7],0,63)|0;SP.ride=f&1;SP.f=f;SP.zn=spN(q[8],0,6)|0;SP.arm=f&32?-1:1;if(sk){SP.x=SP.tx;SP.z=SP.tz;SP.y=SP.ty;SP.rot=SP.tr;SP.ja=1}}
 else if(t==='kdo'){const o=clean({v:3,look:d.look});if(!o)return;SP.look=o.look;SP.n=o.look.name.trim()||'Parťák';SP.wep=spN(d.wep,0,2)|0;SP.reg=spN(d.reg,0,7)|0;if(!SP.host&&d.tod!==undefined&&!hra&&!cut){const q=spN(d.tod,0,1,S.tod);if(Math.abs(q-S.tod)>.015)S.tod=q}if(!SP.hi){SP.hi=1;SP.ja=0;snd('win');if(!$('over').hidden&&$('over').classList.contains('spW'))resume();banner(SP.n,'je na ostrově s tebou');spCip();spKdo()}}
 else if(t==='hej'){const i=spN(d.i,0,SPH.length-1)|0;SP.bub=SPH[i];SP.bt=4;SP.mt=1.6;snd('talk');if(SP.f&2||inC())toast(`${SP.n}: ${SPH[i]}`);else spPlac()}
 else if(t==='vyz'){const g=spHra(d.g);if(!g)return;/* vyzvali jste se oba naráz */if(SP.ceka&&SP.ceka.g===g.id){if(SP.host)return;SP.ceka=null;const j=SP.jde={g:g.id,s:spN(d.s,1,4e9)>>>0};setTimeout(()=>{if(SP.jde===j)SP.jde=null},8000);return spPis({t:'jo'})}if(SP.D||!spMuzu(2)){spPis({t:'ne',d:1});toast(`${SP.n} tě vyzývá: ${g.n}. Až budeš moct, vyzvi zpátky`);return}SP.vy={g:g.id,s:spN(d.s,1,4e9)>>>0,t:30};snd('warn');spKarta()}
 else if(t==='ne'){if(SP.ceka){SP.ceka=null;toast(d.d?`${SP.n} teď nemůže`:`${SP.n} teď nechce`);if(SP.zp){const zp=SP.zp;SP.zp=null;spZpet({zp})}}}
 else if(t==='jo'){const C=SP.ceka;if(!C)return;SP.ceka=null;if(!spMuzu()){spPis({t:'zrus'});toast('Souboj se nekoná, máš něco rozdělaného');return}spPis({t:'go'});spDuel(C.g,C.s)}
 else if(t==='go'){const C=SP.jde;SP.jde=null;if(C){if(spMuzu(1))spDuel(C.g,C.s);else spPis({t:'kon',w:0,g:0,c:0})}}
 else if(t==='zrus'){SP.jde=null;toast(`${SP.n} teď nemůže`)}
 else if(t==='sk'){if(SP.D){SP.D.on_=spN(d.g,0,99)|0;spZiv()}}
 else if(t==='kon'){const D=SP.D;if(!D||D.on)return;D.on={w:d.w?1:0,g:spN(d.g,0,99)|0,c:spN(d.c,0,9999)};D.on_=D.on.g;if(D.on.w&&!D.ja&&hra&&hra.duel)duelKon(hra.vyhra);else if(D.ja)spVysl();else if(hra&&hra.duel)toast(`${SP.n} končí s ${D.on.g}. Stačí ${D.on.g+1}!`)}
 else if(t==='ahoj'){toast(`${SP.n}: ahoj, končím`);SP.hi=0;SP.odes=SP.dr;spPad()}}

/* ---------- druhý hráč ve světě ---------- */
function spPostava(){const L=SP.look,k=JSON.stringify([L,SP.wep]);if(k===SP.lk)return;const s=SP.r,o=S.look;let r;
 const post=l=>human({fit:l.fit,face:l.face,hat:HATK[l.hat],legs:LEGC[l.legs],boots:BOOTC[l.boots],keep:1,big:1.32,skin:SKIN[l.skin]||SKIN[1],hair:HCOL[l.hc]||HCOL[0],hs:l.hair,beard:l.beard,coat:COAT[l.coat]||COAT[0],scarf:COAT[l.scarf]||COAT[1]});
 try{r=post(L)}catch(e){r=post(LOOK0)}try{S.look=L;node(r.n.hand,0,0,0,wepG(SP.wep),r.m)}catch(e){}finally{S.look=o}
 r.m.uniforms.uCls.value=4;if(s){scene.remove(s.g);if(s.kun)scene.remove(s.kun.g)}r.g.visible=false;scene.add(r.g);SP.r=r;SP.lk=k}
function spStrik(){const a=SP.rot,c=(()=>{const o=S.look;try{S.look=SP.look;return wepCol(SP.wep)||'#ff5d4d'}catch(e){return'#ff5d4d'}finally{S.look=o}})();for(let i=1;i<5;i++)burst(SP.x+Math.sin(a)*i*1.3,SP.y+1,SP.z+Math.cos(a)*i*1.3,2,[typeof c==='string'?c:'#ff5d4d'],{s:.16,v:1.5,vy:1})}
/* když na sebe zamávají oba u sebe, plácnou si */
function spPlac(){if(time-(SP.mav||-9)<4&&SP.r&&Math.hypot(SP.x-me.x,SP.z-me.z)<3.2){SP.mav=-9;const x=(SP.x+me.x)/2,z=(SP.z+me.z)/2;star(x,me.y+2,z,2.5);burst(x,me.y+1.8,z,26,['#ffc93c','#fff','#ff8fd0'],{v:5,vy:7,s:.2});plov(x,me.y+2.6,z,'Plác!','#ffc93c',1);snd('win')}}
function spHej(i){spPis({t:'hej',i});SP.mav=time;SP.jb=SPH[i];SP.jbt=3.2;resume();snd('talk');spPlac_()}
const spPlac_=()=>{if(SP.bt>0)spPlac()};
const spStav=()=>SP.f&2?`ve sklepení, ${ZONES[SP.zn].n}`:SP.f&8?'hraje minihru':SP.f&4?'něco si čte':'';
function tickSpolu(dt){if(!SP.on)return;
 if(SP.ok){if((SP.tS-=dt)<0){SP.tS=spPrimo()?.075:.13;const hr=hra,R=v=>Math.round(v*100)/100;spPis({t:'s',q:[R(me.x),R(me.z),R(me.y),R(me.rot),R(clamp(Math.hypot(me.vx,me.vz)/6.5,0,1))*(paused?0:1),R(me.sh||0),R(me.roll||0),(me.ride?1:0)|(inC()?2:0)|(paused||mode!=='play'?4:0)|(hr?8:0)|(cut?16:0)|(me.arm<0?32:0),inC()&&S.run?S.run.z:zone]});
   const D=SP.D;if(D&&hr&&hr.duel&&D.ps!==hr.got){D.ps=hr.got;spPis({t:'sk',g:hr.got})}}
  if((SP.tM-=dt)<0){SP.tM=4;const k=JSON.stringify([S.look,wepNow(),S.reg]);if(SP.host||k!==SP.mk){SP.mk=k;spKdo()}}
  if(SP.vy&&(SP.vy.t-=dt)<0){SP.vy=null;spPis({t:'ne'});spKarta()}if(SP.ceka&&(SP.ceka.t-=dt)<0)SP.ceka=null}
 /* v souboji čas běží i v pauze, aby byl stejný pro oba */if(paused&&hra&&hra.duel&&!hra.end){hra.t+=dt;hra.left-=dt}
 if(!SP.ok||!SP.look||!SP.ja){if(SP.r)SP.r.g.visible=false;return}spPostava();const r=SP.r,k=1-Math.exp(-dt*(spPrimo()?13:8.5));SP.x+=(SP.tx-SP.x)*k;SP.z+=(SP.tz-SP.z)*k;SP.y+=(SP.ty-SP.y)*k;SP.rot+=ang(SP.tr,SP.rot)*Math.min(1,dt*14);SP.bt-=dt;SP.mt-=dt;SP.jbt=(SP.jbt||0)-dt;
 const d=Math.hypot(SP.x-me.x,SP.z-me.z),vid=mode==='play'&&!cut&&!inC()&&!(SP.f&2)&&d<75;r.g.visible=vid;
 if(SP.ride&&!r.kun){r.kun=spKun();if(r.kun)scene.add(r.kun.g)}const kun=SP.ride&&r.kun;if(r.kun)r.kun.g.visible=!!(vid&&kun);if(!vid)return;
 const ry=kun?kun.seat-.55+Math.abs(Math.sin(time*9))*.1*SP.run:0;r.g.position.set(SP.x,Math.max(SP.y,-.45)+ry,SP.z);lean(r.g,SP.rot);SP.pt=(SP.pt||0)+dt;poseHuman(r,{t:SP.pt,dt,run:kun?0:SP.run,mv:1,atk:SP.sh>0?.16+SP.sh*.55:SP.mt>0?.3+Math.sin(SP.pt*14)*.14:0,kind:'sword',dir:SP.arm,roll:SP.roll,hurt:0,ride:!!kun});
 if(kun){kun.g.position.set(SP.x,Math.max(SP.y,-.3),SP.z);kun.g.rotation.y=SP.rot;poseBeast(kun,{t:SP.pt,run:SP.run})}if(d<40)shadow(SP.x,SP.z,.62);
 /* neprocházet jeden druhým */if(d<1.05&&!hra&&!paused&&!me.ride&&!tlkN()){const a=d>.02?Math.atan2(me.x-SP.x,me.z-SP.z):SP.host?0:3.14;moveE(me,Math.sin(a)*(1.05-d)*Math.min(1,dt*9),Math.cos(a)*(1.05-d)*Math.min(1,dt*9))}}
const spKun=()=>{try{return BEASTS.jelen()}catch(e){return null}};
/* jmenovka, bublina a štítek vlevo dole */
function spHud(){const J=$('spj'),B=$('spb'),C=$('spM');if(!SP.on){return}const vid=SP.r&&SP.r.g.visible&&!tlkN()&&$('over').hidden;
 if(vid){const [x,y,ok]=scr(sv.set(SP.x,Math.max(SP.y,-.45)+(SP.ride?3.7:2.75),SP.z)),on=ok&&x>-40&&x<VW+40&&y>0&&y<VH;J.hidden=!on;J.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`;B.hidden=!on||SP.bt<=0;if(!B.hidden){if(B.textContent!==SP.bub)B.textContent=SP.bub;B.style.transform=`translate(${clamp(x,90,VW-90)|0}px,${Math.max(70,y-26)|0}px) translate(-50%,-100%)`}}else J.hidden=B.hidden=true;
 const m=$('spm_');if(SP.jbt>0&&!inC()&&!tlkN()){const [x,y]=scr(sv.set(me.x,me.y+2.9,me.z));m.hidden=false;if(m.textContent!==SP.jb)m.textContent=SP.jb;m.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`}else m.hidden=true;
 if(SP.ok&&SP.hi){const s=spStav(),d=Math.hypot(SP.x-me.x,SP.z-me.z),ar=!inC()&&!(SP.f&2)&&(SP.x>1500)===(me.x>1500)&&d>6,t=s||(inC()?'na ostrově':`${Math.round(d)} m`);if(C.t!==t){C.t=t;$('spt').textContent=t}const u=$('spu');u.hidden=!ar;if(ar){const a=Math.atan2(SP.x-me.x,SP.z-me.z)+ -spKam();u.style.transform=`rotate(${Math.PI-a}rad)`}}}
const spKam=()=>{const v=new T.Vector3();cam.getWorldDirection(v);return Math.atan2(v.x,v.z)+Math.PI};
function spCip(){const C=$('spM');C.hidden=!SP.on;if(!SP.on){$('spm_').hidden=$('spj').hidden=$('spb').hidden=true;return}const h=SP.ok&&SP.hi;C.className=h?'':'cek';$('spn').textContent=h?SP.n:'Čekám na parťáka';$('spt').textContent=h?'':`${spServOk()?'kód':'spojuji,'} ${SP.kod}`;C.t='';$('spu').hidden=true;$('spj').textContent=SP.n}
function spKarta(){const K=$('spv'),v=SP.vy;K.hidden=!v;if(!v)return;K.innerHTML=`<p><b>${spJm()}</b> tě vyzývá na souboj</p><strong>${spHra(v.g).n}</strong><div><button class="hot" id="spA">Jdu do toho</button><button id="spN">Teď ne</button></div>`;$('spA').onclick=()=>{SP.vy=null;spKarta();if(!spMuzu())return spPis({t:'ne',d:1});const j=SP.jde={g:v.g,s:v.s};setTimeout(()=>{if(SP.jde===j)SP.jde=null},8000);spPis({t:'jo'})};$('spN').onclick=()=>{SP.vy=null;spKarta();spPis({t:'ne'})}}

/* ---------- souboje v minihrách ---------- */
const SPG=()=>[{id:'trp',n:'Chytání trpaslíka',z:0,i:trpIc},...[1,2,3,4,5,6].map(z=>({id:'k'+z,n:KR[z].btn,z,i:ic(KR[z].ic)}))],spHra=id=>SPG().find(g=>g.id===id),spJde=g=>Math.min(S.reg,SP.reg)>g.z,
 spMuzu=v=>mode==='play'&&!cut&&!hra&&!inC()&&!talkQ&&!me.dead&&(!inkDir||v===2)&&!wave&&(v||!SP.jde)&&($('over').hidden||!$('over').classList.contains('must')||$('over').classList.contains('vysl'));
const spSeed=(a,f)=>{const o=Math.random;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{f()}finally{Math.random=o}};
function spVyzvi(g){if(SP.vy&&SP.vy.g===g&&spMuzu()){resume();return $('spA').click()}if(!spMuzu()||SP.ceka)return toast('Teď to nejde');const s=1+Math.floor(Math.random()*4e9);SP.ceka={g,s,t:33};spPis({t:'vyz',g,s});resume();toast(`Výzva odeslána: ${spHra(g).n}`)}
function spDuel(id,seed){const g=spHra(id),z=g.z;if(!$('over').hidden)resume();SP.ceka=null;SP.D={g:id,ja:null,on:null,on_:0,ps:-1,zp:SP.zp||[me.x,me.z]};SP.zp=null;SP.vy=null;spKarta();
 ink(()=>{if(!SP.D)return;me.ride=0;me.vx=me.vz=0;const D=KR[z],[cx,cz]=z?(D.C?D.C():[NPCS[D.w].x,NPCS[D.w].z]):[MQ().x,MQ().z];if(z&&D.nav)D.nav();else{let b=null;for(const r of [3.5,5,7,2.5,9])for(let i=0;i<14&&!b;i++){const a=(SP.host?0:3.14)+i*.45,x=cx+Math.sin(a)*r,q=cz+Math.cos(a)*r;if(walk(x,q)&&volneV(x,q))b=[x,q]}if(b)[me.x,me.z]=b;placeAll()}
  me.y=hAt(me.x,me.z);camSnap=1;spSeed(seed,()=>{if(z)krStart(z,1);else trpStart()});if(!hra){SP.D=null;spPis({t:'kon',w:0,g:0,c:0});return}hra.duel=1;hra.hl=false;$('toast').style.opacity=0;spZiv()})}
const spZiv=()=>{const E=$('spd'),D=SP.D;if(D&&hra&&hra.duel){E.hidden=false;E.innerHTML=`<span>${spJm()}</span><b>${D.on_}</b>`}else E.hidden=true;if(D&&D.ja&&!D.on&&$('spc'))$('spc').textContent=D.on_};
/* konec mého kola: volá se z krHotovo, trpChyt a trpProhra místo běžného výsledku */
function duelKon(w){const h=hra,D=SP.D;if(!h)return;h.duel=2;const o={w:w?1:0,g:h.got,c:Math.round(h.t*100)/100};hraKonec();$('spd').hidden=true;save(1);if(!D)return;D.ja=o;spPis({t:'kon',...o});if(D.pad)return spVysl('pad');if(D.on)return spVysl();
 over(`<div class="mv"><h2>${w?'Hotovo!':'Konec kola'}</h2><p class="big">${w?`Za ${num(o.c,0)} s`:`Máš ${o.g}`}</p><p>${spJm()} ještě hraje: <b id="spc">${D.on_}</b></p></div><button id="o2">Nečekat</button>`,'must');$('o2').onclick=()=>{SP.D=null;resume();spZpet(D)}}
/* ukončení z pauzy se počítá jako vzdání */
function duelVzdat(h){if(h.duel===1&&SP.D&&!SP.D.ja){const D=SP.D;spPis({t:'kon',w:0,g:h.got,c:Math.round(h.t*100)/100});SP.D=null;$('spd').hidden=true;SP.skore[1]++;setTimeout(()=>{if(mode==='play'&&!paused)spZpet(D)},60)}}
const spZpet=D=>mode==='play'&&ink(()=>{if(hra||inC()||SP.D)return;[me.x,me.z]=D.zp;if(!walk(me.x,me.z)){me.x=0;me.z=9}me.vx=me.vz=0;me.y=hAt(me.x,me.z);placeAll()});
function spVysl(pad){const D=SP.D;if(!D)return;SP.D=null;SP.zp=D.zp;const a=D.ja,b=D.on||{w:0,g:D.on_,c:0};if(pad||!a){SP.zp=null;if(a){over(`<div class="mv"><h2>Spojení vypadlo</h2><p>Tenhle souboj se nepočítá.</p></div><button class="hot" id="o1">Dobře</button>`,'must');$('o1').onclick=()=>{resume();spZpet(D)}}return}
 const v=a.w&&b.w?Math.sign(b.c-a.c):a.w!==b.w?a.w-b.w:Math.sign(a.g-b.g),g=v>0?6:3;if(v>0)SP.skore[0]++;if(v<0)SP.skore[1]++;S.gold+=g;ui.gold();save(1);snd(v>0?'win':'coin');if(v>0)konfety(me.x,me.z,3,40);const t=q=>q.w?`${num(q.c,0)} s`:`${q.g} b.`,z=spHra(D.g).z,el=(n,l,q,w)=>`<div class="${w?'w':''}"><b>${n}</b><strong>${q}</strong></div>`;
 over(`<div class="mv"><h2>${spHra(D.g).n}</h2><p class="raz">${v>0?'Výhra!':v<0?'Těsně vedle':'Remíza!'}</p><div class="vs">${el(esc(S.look.name),0,t(a),v>0)}<i>×</i>${el(spJm(),0,t(b),v<0)}</div><p>Celkem ${SP.skore[0]} : ${SP.skore[1]}</p><p class="big">${ic(COIN)} +${g}</p></div><button class="hot" id="o1">Odveta</button><button id="o2">Stačí</button>`,'must vysl mvk '+(z?mot(KR[z].w):'medu'));
 $('o1').onclick=()=>{if(!SP.ok){resume();return spZpet(D)}$('over').classList.remove('must');spVyzvi(D.g)};$('o2').onclick=()=>{SP.zp=null;resume();spZpet(D)}}

/* ---------- nabídky ---------- */
const spPublic=()=>!!window.claude;
function spUvod(zpet){const k=SP.cil||'';$('menu').hidden=true;
 if(spPublic()){over(`<h2>Hra ve dvou</h2><p>Funguje jen na veřejné adrese hry. Tahle verze se s jiným zařízením spojit nesmí.</p><p class="kod"><small>${HRAURL}</small></p><button class="hot stick" id="o1">Zpět</button>`);$('o1').onclick=zpet;return}
 over(`<h2>Hra ve dvou</h2><p>Oba potřebujete <b>stejný kód</b>. Je jedno, kdo přijde první a jak daleko od sebe jste.</p>${k?`<div class="spv"><b>Pozvánka od parťáka</b><p class="kod">${k}</p><button class="hot" id="o4">Hrát spolu</button></div>`:`<div class="spv"><b>Pozvat parťáka</b><p>Tvůj kód je <b>${spMuj()}</b>. Pošli mu odkaz a hraj.</p><button class="hot" id="o2">Hrát s mým kódem</button></div>`}<div class="spv"><b>Mám jiný kód</b><div class="two"><input id="spi" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KÓD" aria-label="Kód hry"><button id="o3">Hrát</button></div></div><button class="stick" id="o1">Zpět</button>`);
 $('o1').onclick=zpet;const jdi=(c,m)=>{SP.cil='';resume();$('menu').hidden=true;auInit();if(mode!=='play'){SP.po=[c];S.born?play():creator(true)}else{spStart(c);spMenu()}};
 if($('o2'))$('o2').onclick=()=>jdi(spMuj());if($('o4'))$('o4').onclick=()=>jdi(k);const pr_=()=>{const c=$('spi').value.trim().toUpperCase();if(!spOK(c)){$('spi').value='';$('spi').placeholder='5 ZNAKŮ';return}jdi(c)};$('o3').onclick=pr_;$('spi').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')pr_()}}
/* řádek o stavu spojení v čekací nabídce; jakmile se najdete, nabídka se zavře sama */
function spStavS(){const e=$('spS');if(!e||$('over').hidden)return;const o=spServOk(),d=(performance.now()-(SP.od||0))/1000;e.className='spS '+(o?'ano':d>14?'ne':'');e.textContent=o?'Spojení na server funguje':d>14?'Na server se nedostanu. Zkus jinou síť, třeba mobilní data':'Spojuji se se serverem'}
setInterval(()=>{if(SP.on&&!SP.ok)spStavS()},700);
async function spSdil(b){const u=spUrl();try{if(TOUCH()&&navigator.share){await navigator.share({title:'Toulavá družina',text:'Pojď si zahrát se mnou',url:u});return}}catch(e){if(e&&e.name==='AbortError')return}try{await navigator.clipboard.writeText(u);b.textContent='Zkopírováno, pošli ho'}catch(e){$('spl').hidden=false;$('spl').textContent=u}}
function spMenu(){if(!SP.on)return spUvod(()=>resume());
 if(!SP.ok||!SP.hi){over(`<h2>Čekám na parťáka</h2><p class="kod">${SP.kod}</p><p>Parťák musí mít otevřenou hru a zadaný <b>stejný kód</b>. Zatím můžeš normálně hrát, spojí se to samo.</p><p class="spS" id="spS"></p><p id="spl" class="dim" hidden></p><button class="hot" id="o2">${TOUCH()&&navigator.share?'Poslat odkaz':'Zkopírovat odkaz'}</button><button id="o4">Zadat jiný kód</button><button class="stick" id="o1">Hrát</button><button id="o3">Zrušit hru ve dvou</button>`,'spW');$('o4').onclick=()=>spUvod(()=>resume());spStavS();
  $('o1').onclick=resume;if($('o2'))$('o2').onclick=e=>spSdil(e.target);$('o3').onclick=()=>{resume();spKonec()};return}
 const s=spStav(),pr=!inC()&&!hra&&!(SP.f&2);over(`<h2>${spJm()}</h2><p class="dim">${s||'na ostrově'}${SP.skore[0]+SP.skore[1]?`, souboje ${SP.skore[0]} : ${SP.skore[1]}`:''}</p><div class="hej">${SPH.map((t,i)=>`<button data-h="${i}">${t}</button>`).join('')}</div><button class="hot" id="o2"${hra||inC()?' disabled':''}>Vyzvat na souboj</button><button id="o4"${pr?'':' disabled'}>Přenést se k parťákovi</button><button class="stick" id="o1">Zpět</button><button id="o3">Ukončit hru ve dvou</button>`);
 $('over').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>spHej(+b.dataset.h));$('o1').onclick=resume;$('o2').onclick=spVyber;$('o3').onclick=()=>{resume();spKonec()};$('o4').onclick=()=>{resume();spK()}}
/* „přenést se k sobě“ = já k němu */
function spK(){const x=SP.tx,z=SP.tz;if(!open_(zg(x,z))){toast('Tam ještě nesmíš, kraj je zamčený');return}ink(()=>{if(hra||inC())return;let b=null;for(const r of [1.8,2.6,3.6,1.3])for(let i=0;i<12&&!b;i++){const a=SP.tr+i*.52,q=x+Math.sin(a)*r,w=z+Math.cos(a)*r;if(walk(q,w)&&volneV(q,w))b=[q,w]}if(!b){toast('Není tam místo');return}me.ride=0;[me.x,me.z]=b;me.vx=me.vz=0;me.y=hAt(...b);me.rot=Math.atan2(x-b[0],z-b[1]);placeAll()})}
function spVyber(){over(`<h2>Souboj</h2><p>Oba hrajete stejné kolo ve stejnou chvíli. Kdo ho dokončí dřív, vyhrává.</p>${SPG().map(g=>{const ok=spJde(g);return `<div class="row ob${ok?'':' no'}">${g.i}<div><b>${g.n}</b><p>${ok?ZONES[g.z].n:'Kraj musíte mít obnovený oba'}</p></div>${ok?`<button data-g="${g.id}">Vyzvat</button>`:''}</div>`}).join('')}<button class="stick" id="o1">Zpět</button>`);$('o1').onclick=spMenu;$('over').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>spVyzvi(b.dataset.g))}
$('spM').onclick=()=>{if(mode==='play'&&!paused&&!cut&&!talkQ)spMenu()};
