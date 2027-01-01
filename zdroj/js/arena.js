/* Oblast vedlejší hry: pokaždé jiný nepravidelný tvar. Poloměr je funkce úhlu, ořezaná podle kraje a pobřeží.
   Není to ohrada: jen namalovaná čárkovaná stopa, pár lucerniček a ztmavená zem za ní */
const arY=(x,z)=>x>1500?hAt(x,z):Math.max(hAt(x,z),-.05),AR_N=216;
const arR=(A,a)=>{const q=((a/6.28319)%1+1)%1*AR_N,i=q|0,f=q-i;return lerp(A.r[i%AR_N],A.r[(i+1)%AR_N],f)};
/* je bod uvnitř, aspoň o m od okraje? */
const vAr=(h,x,z,m=0)=>{const A=h.ar;if(!A)return true;const dx=x-A.x,dz=z-A.z;return Math.hypot(dx,dz)<arR(A,Math.atan2(dx,dz))-m};
function arTvar(cx,cz,R,min,kraj,div){const H=[2,3,4,5,7].map((k,i)=>[k,rnd(6.283),div*[.2,.17,.12,.08,.05][i]*rnd(.5,1.2)]);let r=Array.from({length:AR_N},(_,i)=>{const a=i/AR_N*6.28319;let q=R*(1+H.reduce((s,[k,p,v])=>s+Math.sin(a*k+p)*v,0));
  /* nepustí do jiného kraje, do vody ani přes hranu ostrova */for(let d=min;d<q+1.5;d+=.8){const x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d;if(!walk(x,z)||x<1500&&(zg(x,z)!==kraj||hAt(x,z)<.1)){q=d-1.5;break}}return Math.max(min,q)});
 for(let k=0;k<5;k++)r=r.map((v,i)=>Math.min(v,(r[(i+AR_N-2)%AR_N]+r[(i+AR_N-1)%AR_N]+v+r[(i+1)%AR_N]+r[(i+2)%AR_N])/5+.02));return r}
function arenaNew(h,cx,cz,R,min,kraj,div=1){const A={x:cx,z:cz,r:arTvar(cx,cz,R,min,kraj,div),t:0,cd:0,b:0},Gr=new T.Group(),bod=(a,o)=>{const r=arR(A,a)+o,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;return[x,z]};let ob=0;for(let i=0;i<AR_N;i++){const p=bod(i/AR_N*6.28319,0),q=bod((i+1)/AR_N*6.28319,0);ob+=Math.hypot(p[0]-q[0],p[1]-q[1])}A.ob=ob;
 const pas=(o0,o1,K,y0,y1)=>{const p=[],u=[],ix=[];for(let j=0;j<=K;j++)for(let i=0;i<=AR_N;i++){const q=j/K,[x,z]=bod(i/AR_N*6.28319,lerp(o0,o1,q));p.push(x,arY(x,z)+lerp(y0,y1,q),z);u.push(i/AR_N,q)}for(let j=0;j<K;j++)for(let i=0;i<AR_N;i++){const a=j*(AR_N+1)+i,b=a+AR_N+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g},
 add=(g,m,o)=>{const q=new T.Mesh(g,m);q.renderOrder=o;q.castShadow=q.receiveShadow=false;Gr.add(q);return q},nebe=cx>1500;
 A.ven=add(pas(0,nebe?2.5:15,nebe?4:28,.24,.24),fxMat('c=vec4(vec3(.1,.07,.2),.42*(1.-smoothstep(.45,1.,vU.y))*smoothstep(0.,.06,vU.y)*uK);',{color:'#000'}),1);
 const car=Math.round(ob/2.1);A.cara=add(pas(-.16,.16,1,.26,.26),fxMat(`float s=fract(vU.x*${car}.);if(s>.62)discard;float w=abs(vU.y-.5)*2.;if(w>1.-.55*pow(abs(s/.62-.5)*2.,3.))discard;c=vec4(uCol,.92*uK);`,{color:'#fff0b8'}),3);
 A.clona=add(pas(0,0,1,.1,1.7),fxMat(`float d=abs(fract(vU.x-uK+.5)-.5)*${ob.toFixed(1)};float b=smoothstep(7.,0.,d);c=vec4(mix(uCol,vec3(1.),.35),(1.-vU.y)*b*uP*.7);`,{color:'#fff0b8'}),5);
 const L=[],n=Math.max(7,Math.round(ob/9));for(let i=0;i<n;i++){const a=(i+rnd(-.25,.25))/n*6.28319,[x,z]=bod(a,.25),y=arY(x,z),s=rnd(-.12,.12);L.push([G.c(.06,.09,1,7),'#8a5a3a',x-cx,y+.45,z-cz,s,0,s],[G.s(.19,10,8),'#ffd76a',x-cx,y+1.08,z-cz],[G.k(.24,.2,8),'#ff7a5a',x-cx,y+1.32,z-cz])}
 A.plot=new T.Mesh(merge(L),arenaNew.m=arenaNew.m||toon({keep:1,glow:.3}));A.plot.position.set(cx,0,cz);Gr.add(A.plot);A.G=Gr;scene.add(Gr);h.ar=A}
/* na okraji se postava zastaví a klouže podél něj; kdo začíná venku, toho to vtáhne dovnitř */
function arDrz(A,x,z,m){const dx=x-A.x,dz=z-A.z,d=Math.hypot(dx,dz)||.001,a=Math.atan2(dx,dz),R=arR(A,a)-m,e=d-R;if(e<=0)return null;const k=(arR(A,a+.02)-arR(A,a-.02))/.04/Math.max(1,arR(A,a)),l=Math.hypot(1,k),sx=dx/d,sz=dz/d;/* kolmice k okraji */return{e,nx:(sx-k*sz)/l,nz:(sz+k*sx)/l,p:e/l,sx,sz}}
function tickAr(h,dt){const A=h.ar;if(!A)return;A.t+=dt;A.ven.material.uniforms.uK.value=A.cara.material.uniforms.uK.value=Math.min(1,A.t*2.5);
 for(let i=0;i<3;i++){const q=arDrz(A,me.x,me.z,.5);if(!q)break;if(q.e>1.2){const p=Math.min(q.e,dt*18);me.x-=q.sx*p;me.z-=q.sz*p;break}me.x-=q.nx*q.p;me.z-=q.nz*q.p;const v=me.vx*q.nx+me.vz*q.nz;if(v>0){me.vx-=q.nx*v;me.vz-=q.nz*v}if(v>1.5){A.b=1;if(A.cd<time){A.cd=time+2.5;plov(me.x+q.nx*.4,me.y+2.3,me.z+q.nz*.4,'Sem už ne','#fff')}}}
 const dx=me.x-A.x,dz=me.z-A.z,a=Math.atan2(dx,dz),bl=clamp(1-(arR(A,a)-Math.hypot(dx,dz))/4,0,1);A.b=Math.max(bl*.7,A.b-dt*2);const U_=A.clona.material.uniforms;U_.uK.value=((a/6.28319)%1+1)%1;U_.uP.value=A.b}
function arenaPryc(h){const A=h.ar;if(!A)return;scene.remove(A.G);A.plot.geometry.dispose();for(const q of [A.ven,A.cara,A.clona]){q.geometry.dispose();q.material.dispose()}h.ar=null}
