/* Vykreslování: kreslený shader (ploché barvy, šrafování, vypité barvy), inkoustové obrysy, obloha, voda, tráva, počasí */
const T=window.THREE;T.ColorManagement.enabled=false;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),col=c=>new T.Color(c);
const WORLD=560;                       // strana světa, který pokrývají textury
const NL=8;
/* uniformy společné všem materiálům */
const U={uTime:{value:0},uSun:{value:V3(.5,.8,.3)},uSunC:{value:col('#fff3d6')},uShade:{value:col('#7a78b8')},uFog:{value:col('#f3d9c0')},uFogR:{value:new T.Vector2(60,230)},
 uPig:{value:null},uWave:{value:new T.Vector3(0,0,-1)},uAlb:{value:null},uHgt:{value:null},uMe:{value:V3()},uLoc:{value:0},uPigLoc:{value:1},uDark:{value:0},
 uLP:{value:Array.from({length:NL},()=>new T.Vector4(0,-99,0,1))},uLC:{value:Array.from({length:NL},()=>new T.Vector3())},uWind:{value:1},uCloud:{value:1}};
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
const COMMON=NOISE+`
uniform float uTime,uLoc,uPigLoc,uDark,uCloud;uniform vec3 uSun,uSunC,uShade,uFog,uWave,uMe;uniform vec2 uFogR;uniform sampler2D uPig;uniform vec4 uLP[${NL}];uniform vec3 uLC[${NL}];
float pigment(vec2 p){if(uLoc>.5)return uPigLoc;vec4 t=texture(uPig,p/${WORLD}.+.5);float d=length(p-uWave.xy)+ (vn(p*.25)-.5)*9.;return mix(t.r,max(t.r,t.g),smoothstep(3.,-3.,d-uWave.z));}
vec3 sketch(vec3 c,float p){float g=dot(c,vec3(.34,.5,.16));vec3 q=mix(vec3(.30,.28,.38),vec3(.93,.91,.90),smoothstep(.12,.82,g));return mix(mix(q,c,.13),c,p);}
vec3 lamps(vec3 base,vec3 w,vec3 N,float n){vec3 s=vec3(0);for(int i=0;i<${NL};i++){vec3 d=uLP[i].xyz-w;float a=1.-length(d)/uLP[i].w;if(a>0.){float k=dot(N,normalize(d))*.5+.5;a=clamp(a*1.5*mix(k,1.,.35)+(n-.5)*.18,0.,1.);a=smoothstep(.0,.06,a-.12)*.3+smoothstep(.0,.06,a-.42)*.35+smoothstep(.0,.05,a-.74)*.35;s+=uLC[i]*a;}}return base*min(s,mix(vec3(1.,.94,.9),vec3(.66,.63,.62),uDark));}
float fogA(float d){return smoothstep(uFogR.x,uFogR.y,d)*.93;}`;
const BASEV=`varying vec3 vC,vN,vW,vV;varying float vD,vId;uniform float uSway,uWind;`;
const VERT=BASEV+`uniform float uTime;uniform vec3 uMe;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
 #include <beginnormal_vertex>
 #include <defaultnormal_vertex>
 vec3 transformed=position;vC=vec3(1);
 #ifdef USE_COLOR
 vC=color;vId=fract(dot(floor(color*255.+.5),vec3(.1731,.3137,.0719)))*.9+.05;
 #else
 vId=0.;
 #endif
 mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
 #endif
 #ifdef USE_INSTANCING_COLOR
 #ifdef BALL
 {/* červená složka nad 2 = nepřátelská střela, dostane červený okraj */float e=step(2.,instanceColor.r);vC=color*(instanceColor-vec3(2.*e,0.,0.));vId=.5+e*6.;}
 #else
 vC*=instanceColor;
 #endif
 #endif
 vec4 worldPosition=M*vec4(transformed,1.);
 if(uSway>0.){vec3 o=M[3].xyz;float k=max(0.,worldPosition.y-o.y);float s=uSway*uWind*k*k*.012;worldPosition.x+=sin(uTime*1.3+o.x*.3+k*.35)*s;worldPosition.z+=cos(uTime*1.05+o.z*.3+k*.3)*s;}
 #if defined(SOFT) && defined(USE_INSTANCING)
 {/* drobné kytky v dálce plynule vyrostou, nenaskočí */vec3 o=M[3].xyz;worldPosition.xyz=mix(o,worldPosition.xyz,1.-smoothstep(34.,43.,length(o.xz-uMe.xz)));}
 #endif
 vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;
 vW=worldPosition.xyz;vV=normalize(transformedNormal);vN=inverseTransformDirection(vV,viewMatrix);vD=-mvPosition.z;
 #include <shadowmap_vertex>
}`;
const FRAG=`layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;
uniform vec4 uFlash;uniform float uKeep,uGlow,uFade,uCls;uniform sampler2D uAlb;
varying vec3 vC,vN,vW,vV;varying float vD,vId;
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${COMMON}
void main(){
 vec3 N=normalize(vN),VN=normalize(vV);if(!gl_FrontFacing){N=-N;VN=-VN;}
 #ifdef SEE
 if(vD<2.5)discard;
 #endif
 vec3 base=vC;float id=vId;
 float n=fb(vW.xz*.5+vW.y*.37),big=vn(vW.xz*.09+3.);
 #ifdef TERRAIN
 base=texture(uAlb,vW.xz/${WORLD}.+.5).rgb;id=0.;
 float slope=1.-N.y;base=mix(base,base*vec3(.80,.72,.78),smoothstep(.0,.03,slope-.24+(n-.5)*.12));
 base*=1.+.07*(smoothstep(.0,.02,big-.52)-.5)+.05*(smoothstep(.0,.03,n-.55)-.5);
 {vec2 q=vW.xz*.42;vec2 c=floor(q),f=fract(q)-.5;float r=h21(c+5.);float a=.5*sin(c.x*1.7+c.y)+.2;f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;float l=step(r,.30)*smoothstep(.035,.012,abs(f.y+f.x*f.x*.5))*step(abs(f.x),.12+r*.6);base=mix(base,base*.62,l*smoothstep(55.,20.,vD));}
 #else
 base*=1.+.07*(smoothstep(.0,.03,n-.52)-.5);
 #endif
 float ndl=dot(N,uSun),sh=getShadowMask();
 float cl=mix(1.,smoothstep(.0,.05,vn(vW.xz*.016+uTime*.014)+.25*vn(vW.xz*.06+uTime*.02)-.44),uCloud*step(uLoc,.5));
 float lit=smoothstep(-.015,.015,ndl-.10+(n-.5)*.22)*sh*mix(.45,1.,cl)*(1.-uDark);
 float hi=smoothstep(.0,.02,ndl-.80+(n-.5)*.18)*sh*cl*(1.-uDark);
 vec3 shade=base*uShade;vec3 c=mix(shade,base*uSunC,lit);c+=hi*uSunC*.055;
 float hs=vD<16.?9.:vD<34.?5.:2.6;float hl=abs(fract((vW.x*.55+vW.z*.55-vW.y*1.0)*hs*.34+(n-.5)*.35)-.5)*2.;
 float edge=smoothstep(.34,.0,abs(ndl-.02))*(1.-lit)+(1.-sh)*.35*(1.-smoothstep(.0,.3,abs(ndl-.4)));
 c=mix(c,shade*.66,smoothstep(.72,.86,hl)*clamp(edge,0.,1.)*.75*smoothstep(80.,30.,vD)*(1.-uGlow));
 c+=lamps(base,vW,N,n);
 float rim=pow(1.-clamp(VN.z,0.,1.),3.)*smoothstep(-.2,.5,ndl);c+=rim*.10*uSunC*(1.-uDark);
 c=mix(c,vC,uGlow);
 float p=max(uKeep,pigment(vW.xz));c=sketch(c,p);
 c=mix(c,uFlash.rgb,uFlash.a);
 float f=fogA(vD);c=mix(c,uFog,f*(1.-uGlow*.5));
 oC=vec4(c,1.);oN=vec4(VN.xy,vD,id+uCls);}`;
const shared=()=>{const o=T.UniformsUtils.clone(T.UniformsLib.lights);for(const k in U)o[k]=U[k];return o};
function toon(o={}){const {sway=0,keep=0,glow=0,cls=0,...p}=o,d={};if(o.see)d.SEE=1;if(o.soft)d.SOFT=1;if(o.ball)d.BALL=1;if(o.terrain)d.TERRAIN=1;delete p.see;delete p.soft;delete p.ball;delete p.terrain;
 const m=new T.ShaderMaterial({glslVersion:T.GLSL3,lights:true,vertexColors:!o.terrain,defines:d,vertexShader:VERT,fragmentShader:FRAG,uniforms:{...shared(),uSway:{value:sway},uKeep:{value:keep},uCls:{value:cls},uGlow:{value:glow},uFade:{value:0},uFlash:{value:new T.Vector4(1,1,1,0)}},...p});return m}
/* uCls říká, co to je: -2 podlaha (měkké čáry), 0 okolí, 2 věc k sebrání, 4 ty a tvoji, 6 nepřítel (světlý okraj v post efektu) */
/* efekty: plochá barva, krytí jen v barvě (obrysová textura zůstává) */
function fxMat(frag,o={}){return new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide,
 vertexShader:o.vert||`varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;varying vec2 vU;varying vec3 vW;uniform float uTime,uK,uP;uniform vec3 uCol;${o.tx?'uniform sampler2D uTx;':''}${NOISE}\nvoid main(){vec4 c=vec4(uCol,1.);${frag}\noC=c;oN=vec4(0.);}`,
 uniforms:{uTime:U.uTime,uK:{value:0},uP:{value:0},uCol:{value:col(o.color||'#fff')},...(o.uniforms||{})},...(o.p||{})})}

/* silueta: co z postavy zakryje strom nebo dům (aspoň o metr blíž ke kameře), to je vidět jako plochá barva */
const XR={me:'#fff3dc',foe:'#ff5a66'},XM={};
function xray(root,k){const m=XM[k]=XM[k]||new T.ShaderMaterial({glslVersion:T.GLSL3,depthFunc:T.GreaterDepth,depthWrite:false,uniforms:{uCol:{value:col(XR[k])}},vertexShader:'varying float vD;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vD=-v.z;gl_Position=projectionMatrix*v;vec4 q=projectionMatrix*(v+vec4(0.,0.,1.,0.));gl_Position.z=q.z/q.w*gl_Position.w;}',fragmentShader:'layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;varying float vD;uniform vec3 uCol;void main(){oC=vec4(uCol,1.);oN=vec4(0.,0.,vD,.77);}'});
 const l=[];root.traverse(o=>{if(o.isMesh)l.push(o)});for(const o of l){const x=new T.Mesh(o.geometry,m);x.renderOrder=1;o.renderOrder=2;o.add(x)}}

/* ---------- renderer a obraz ---------- */
const QUAL={low:{dpr:.8,sh:1024,ms:0,grass:7000,weather:300,n:'Nízká'},mid:{dpr:1,sh:1536,ms:2,grass:16000,weather:600,n:'Střední'},high:{dpr:1.25,sh:2048,ms:4,grass:34000,weather:900,n:'Vysoká'},ultra:{dpr:2,sh:4096,ms:4,grass:60000,weather:1300,n:'Ultra'}};
let gl,scene,cam,sunL,RT,postS,postC,postM,Q=QUAL.high,VW=1,VH=1;
const P$={tC:{value:null},tN:{value:null},uRes:{value:new T.Vector2()},uPx:{value:1},uTime:U.uTime,uInk:{value:0},uHurt:{value:0},uFog:U.uFog,uFogR:U.uFogR,uSat:{value:1},uLine:{value:1},uHalo:{value:0},uVig:{value:.36}};
function initRender(canvas){
 gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});gl.outputColorSpace=T.LinearSRGBColorSpace;gl.autoClear=true;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.info.autoReset=false;
 scene=new T.Scene();cam=new T.PerspectiveCamera(46,1,.4,900);
 sunL=new T.DirectionalLight('#fff',1);sunL.castShadow=true;Object.assign(sunL.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:220});sunL.shadow.normalBias=.09;sunL.shadow.bias=-.0006;scene.add(sunL,sunL.target);
 postS=new T.Scene();postC=new T.OrthographicCamera(-1,1,1,-1,0,1);
 postM=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:P$,vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`out highp vec4 o;varying vec2 vU;uniform sampler2D tC,tN;uniform vec2 uRes,uFogR;uniform float uPx,uTime,uInk,uHurt,uSat,uLine,uVig,uHalo;uniform vec3 uFog;${NOISE}
 void main(){vec2 px=1./uRes;float fr=floor(uTime*5.);
 vec2 wb=(vec2(vn(vU*uRes/(26.*uPx)+fr*3.1),vn(vU*uRes/(26.*uPx)+40.+fr*2.3))-.5)*1.5*uPx*px;
 vec2 u=vU+wb;vec3 c=texture(tC,vU).rgb;vec4 m=texture(tN,u);
 float th=uPx*uLine*mix(1.15,.68,smoothstep(15.,90.,m.z))*(.72+.6*vn(vU*uRes/(50.*uPx)));vec2 s=px*th;
 vec4 a=texture(tN,u+vec2(s.x,0.)),b=texture(tN,u-vec2(s.x,0.)),d=texture(tN,u+vec2(0.,s.y)),e=texture(tN,u-vec2(0.,s.y));
 float md=min(m.z,min(min(a.z,b.z),min(d.z,e.z)));
 float dd=max(abs(a.z+b.z-2.*m.z),abs(d.z+e.z-2.*m.z))/max(md,1.);
 float ed=smoothstep(.022,.05,dd);
 float nn=length(a.xy-b.xy)+length(d.xy-e.xy);ed=max(ed,smoothstep(.75,1.25,nn)*.85*smoothstep(70.,25.,md));
 float ii=max(max(abs(a.w-m.w),abs(b.w-m.w)),max(abs(d.w-m.w),abs(e.w-m.w)));ed=max(ed,smoothstep(.012,.03,ii)*(md>800.?.55:smoothstep(120.,60.,md)));
 float gs=step(m.w,.02)*max(max(step(abs(m.w-.012),.004),step(abs(a.w-.012),.004)),max(max(step(abs(b.w-.012),.004),step(abs(d.w-.012),.004)),step(abs(e.w-.012),.004)))*step(max(max(a.w,b.w),max(d.w,e.w)),.02);
 float fg=md>800.?.45:smoothstep(uFogR.x,uFogR.y,md);
 vec3 ink=mix(vec3(.115,.085,.17),uFog*.72,fg*.9);
 float fl=step(max(m.w,max(max(a.w,b.w),max(d.w,e.w))),-.9);ink=mix(ink,c*.80,fl);
 ink=mix(ink,c*.62,gs);ed*=1.-gs*.35;c=mix(c,ink,ed*(1.-fg*.55));
 if(uHalo>0.&&m.w<1.){float hi=0.,ho=0.;for(int i=0;i<8;i++){float an=float(i)*.7854+.2;vec2 dr=vec2(cos(an),sin(an))*px*uPx*uHalo;vec4 q1=texture(tN,u+dr*1.5),q2=texture(tN,u+dr*3.9);if(q1.z<m.z+.7)hi=max(hi,q1.w);if(q2.z<m.z+.7)ho=max(ho,q2.w);}
  if(hi>1.9)c=vec3(.115,.085,.17);else if(ho>1.9)c=ho>5.9?vec3(1.,.25,.30):ho>3.9?vec3(1.,.99,.94):vec3(1.,.86,.25);}
 float g=dot(c,vec3(.33,.5,.17));c=mix(vec3(g),c,uSat);
 vec2 pp=vU*uRes/uPx;float gr=(vn(pp*.55)-.5)*.035+(vn(pp*vec2(.08,1.1))-.5)*.018+(h21(floor(pp))-.5)*.02;c+=gr;
 vec2 q=vU-.5;float vg=dot(q,q);c*=1.-smoothstep(.16,.58,vg)*uVig;
 float br=vg*2.+(fb(vU*vec2(7.,5.)+2.)-.5)*.3;c=mix(c,vec3(.62,.09,.15),smoothstep(.62,.95,br)*min(1.,uHurt)*.75);
 if(uInk>0.){float r=length(q*vec2(uRes.x/uRes.y,1.))*.62+fb(vU*vec2(uRes.x/uRes.y,1.)*5.)*.55-.1;float k=1.-uInk*1.25;c=mix(c,vec3(.115,.085,.17),smoothstep(k-.01,k+.015,r));}
 o=vec4(c,1.);}`});
 const q=new T.Mesh(new T.PlaneGeometry(2,2),postM);q.frustumCulled=false;postS.add(q)}
function makeRT(w,h){if(RT)RT.dispose();RT=new T.WebGLMultipleRenderTargets(w,h,2,{samples:Q.ms,minFilter:T.NearestFilter,magFilter:T.NearestFilter});RT.texture[0].minFilter=RT.texture[0].magFilter=T.LinearFilter;RT.texture[1].type=T.HalfFloatType;
 P$.tC.value=RT.texture[0];P$.tN.value=RT.texture[1];P$.uRes.value.set(w,h)}
function setSize(w,h,dpr){VW=w;VH=h;gl.setPixelRatio(1);const W=Math.max(2,Math.round(w*dpr)),H=Math.max(2,Math.round(h*dpr));gl.setSize(W,H,false);makeRT(W,H);P$.uPx.value=Math.max(.75,dpr*Math.max(1,Math.min(w,h)/900));cam.aspect=w/h;cam.updateProjectionMatrix()}
function setQuality(k){Q=QUAL[k];if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}sunL.shadow.mapSize.set(Q.sh,Q.sh)}
function renderAll(s=scene,c=cam){gl.info.reset();gl.setRenderTarget(RT);gl.setClearColor(0,1);gl.render(s,c);gl.setRenderTarget(null);gl.render(postS,postC)}
function gpuName(){try{const g=gl.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch(e){return ''}}

/* ---------- obloha ---------- */
let sky;const SKY={uTop:{value:col('#6fb7c9')},uHor:{value:col('#f7dcc0')},uCl:{value:col('#fff6ea')},uNight:{value:0},uCover:{value:.5},uSkyP:{value:1}};
function makeSky(){sky=new T.Mesh(new T.SphereGeometry(850,48,32),new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,depthWrite:false,uniforms:{...U,...SKY},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;varying vec3 vP;uniform vec3 uTop,uHor,uCl;uniform float uNight,uCover,uSkyP;${COMMON}
 void main(){vec3 d=normalize(vP);float id=0.;float y=d.y;
 float bands=y+ (fb(vec2(atan(d.x,d.z)*4.,y*9.))-.5)*.05;float t=smoothstep(0.,.62,bands);t=mix(t,floor(t*7.+.5)/7.,.75);vec3 c=mix(uHor,uTop,t);
 vec2 sp=vec2(atan(d.x,d.z)*40.,y*42.);float st=step(.982,h21(floor(sp)))*smoothstep(.22,.08,length(fract(sp)-.5));c=mix(c,vec3(1.,.96,.85),st*uNight*smoothstep(.05,.3,y));
 vec3 pd=normalize(vec3(-.72,.34,-.62));float pr=acos(clamp(dot(d,pd),-1.,1.));if(pr<.17){vec3 a=normalize(cross(pd,vec3(0,1,0))),b=cross(a,pd);vec2 q=vec2(dot(d,a),dot(d,b))/.17;float sh=smoothstep(-.02,.02,length(q-vec2(-.42,.3))-.92);float str=smoothstep(.0,.05,sin(q.y*13.+q.x*3.+vn(q*4.)*2.)-.4);vec3 pc=mix(mix(uHor,vec3(.95,.62,.55),.5),uTop,.18+.2*str);c=mix(pc,mix(pc,uTop,.72),sh);id=.4;}
 {vec3 a=normalize(cross(pd,vec3(0,1,0))),b=cross(a,pd);vec2 q=vec2(dot(d,a),dot(d,b));q=mat2(.94,-.34,.34,.94)*q;float e=length(q*vec2(1.,4.6));if(dot(d,pd)>.5&&e>.225&&e<.29&&!(pr<.17&&q.y>0.)){c=mix(uHor,vec3(1.,.9,.72),.55);id=.5;}}
 float sd=acos(clamp(dot(d,uSun),-1.,1.));if(sd<.055){c=mix(uSunC*1.05,vec3(1.,.98,.9),.5);id=.7;}else if(sd<.085&&uNight<.5)c=mix(c,uSunC,.35);
 float az=atan(d.x,d.z);vec2 cp=vec2(az*3.1+uTime*.004,y*9.);float cu=fb(cp*1.15)+.35*vn(cp*3.7)-.55*abs(y-.17)*4.-.33+uCover*.34;
 if(cu>.0&&y>-.05){float sh=step(fb(cp*1.15+vec2(-.12,.32))+.35*vn(cp*3.7+vec2(-.3,.8))-.55*abs(y+.03-.17)*4.-.33+uCover*.34,.05);c=mix(mix(uCl,uTop,.33),uCl,sh);id=.2+.06*sh;}
 float hz=smoothstep(.10,-.02,y);c=mix(c,uFog,hz);if(hz>.7)id=0.;
 c=sketch(c,uSkyP);c=mix(c,uFog,uDark);id*=1.-uDark;oC=vec4(c,1.);oN=vec4(0.,0.,900.,id);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky)}

/* ---------- voda ---------- */
let water;function makeWater(){const g=new T.CircleGeometry(620,64).rotateX(-Math.PI/2);water=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:U,vertexShader:`varying vec3 vW;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 v=viewMatrix*w;vD=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;varying vec3 vW;varying float vD;uniform sampler2D uHgt;${COMMON}
 void main(){vec2 p=vW.xz;float n=fb(p*.12+uTime*.03);vec2 hu=p/${WORLD}.+.5;float in_=step(max(abs(hu.x-.5),abs(hu.y-.5)),.498);float h=mix(-5.,texture(uHgt,hu).r,in_);float dp=-h;
 float an=atan(p.y,p.x)+(vn(p*.02)-.5)*1.4+uTime*.006;float w0=.5+.5*sin(an),w1=.5+.5*sin(an*2.+1.8),w2=.5+.5*sin(an*3.+4.);
 vec3 sa=mix(vec3(1.,.87,.42),vec3(.55,.92,.80),smoothstep(.35,.6,w1));sa=mix(sa,vec3(1.,.72,.80),smoothstep(.62,.8,w2)*.85);
 vec3 da=mix(vec3(1.,.70,.28),vec3(.20,.70,.72),smoothstep(.35,.6,w1));da=mix(da,vec3(.68,.50,.90),smoothstep(.62,.8,w2)*.85);
 vec3 c=mix(sa,da,smoothstep(.25,.35,dp*.28+(n-.5)*.35));c=mix(c,da*vec3(.86,.82,.95),smoothstep(.0,.05,dp*.28-.95+(n-.5)*.4));
 float w=sin((dp+n*.9)*5.2-uTime*1.1);float foam=smoothstep(.72,.8,w)*smoothstep(1.7,.5,dp)+smoothstep(.22,.12,dp+(n-.5)*.35);
 c=mix(c,vec3(.98,.97,.92),clamp(foam,0.,1.));
 vec2 q=p*vec2(.16,.42)+vec2(uTime*.10,0.);vec2 ce=floor(q),f=fract(q)-.5;float r=h21(ce);float l=step(r,.3)*smoothstep(.09,.05,abs(f.y+.12*sin(f.x*6.+r*20.)))*step(abs(f.x),.16+r*.8);
 c=mix(c,mix(vec3(.98,.97,.92),c*.6,step(.13,r)),l*smoothstep(140.,30.,vD)*.8);
 c=mix(c*uShade*1.25,c*uSunC,.72*(1.-uDark));c+=lamps(c,vW,vec3(0,1,0),n)*.7;
 c=sketch(c,max(pigment(p),smoothstep(205.,232.,length(p))));c=mix(c,uFog,fogA(vD));oC=vec4(c,1.);oN=vec4(0.,.7,vD,.33);}`}));water.position.y=0;water.frustumCulled=false;scene.add(water)}

/* ---------- tráva, která se ohýbá ve větru a před hráčem ---------- */
/* kruhy, kde tráva neroste: x, z, poloměr */const BEZT={value:Array.from({length:8},()=>new T.Vector3(9e3,9e3,0))};
let grass;function makeGrass(n){if(grass){scene.remove(grass);grass.geometry.dispose()}
 const g=new T.InstancedBufferGeometry(),pos=[],idx=[];for(let b=0;b<3;b++){const a=b*2.1,o=b*5,cx=Math.cos(a),sz=Math.sin(a);for(const [s,t] of [[-1,0],[1,0],[-.75,.5],[.75,.5],[0,1]])pos.push(cx*s*.055+cx*.09,t,sz*s*.055+sz*.09);idx.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);const S=new Float32Array(n*4);for(let i=0;i<n*4;i++)S[i]=Math.random();g.setAttribute('aS',new T.InstancedBufferAttribute(S,4));g.instanceCount=n;
 const area=Math.sqrt(n/34000)*88;
 grass=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,lights:true,side:T.DoubleSide,uniforms:{...shared(),uBez:BEZT},vertexShader:`uniform vec3 uBez[8];attribute vec4 aS;varying vec3 vC,vW;varying float vD,vT;uniform sampler2D uAlb,uHgt;uniform vec3 uMe;uniform float uTime,uWind;${NOISE}
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){const float S=${area.toFixed(1)};vec2 b=uMe.xz+mod(aS.xy*S-uMe.xz,S)-S*.5;vec2 uvv=b/${WORLD}.+.5;vec4 al=texture(uAlb,uvv);float d=length(b-uMe.xz);
 float k=step(aS.z+.02,al.a*(.35+.9*vn(b*.13)))*smoothstep(S*.5,S*.36,d)*(.55+aS.w*.75);
 for(int i=0;i<8;i++)k*=step(uBez[i].z,length(b-uBez[i].xy));
 float t=position.y;float a=aS.w*6.283;vec3 p=vec3(position.x*cos(a)-position.z*sin(a),t*.52*k,position.x*sin(a)+position.z*cos(a));p.xz*=1.6*step(.05,k);
 float wv=sin(uTime*1.7+b.x*.22+b.y*.17)+.5*sin(uTime*3.1+b.x*.7);p.xz+=vec2(.13,.07)*wv*uWind*t*t*k;
 vec2 aw=b-uMe.xz;float pu=smoothstep(1.3,.2,d);p.xz+=normalize(aw+.001)*pu*t*.55;p.y*=1.-pu*.55;
 vec4 worldPosition=vec4(b.x+p.x,texture(uHgt,uvv).r+p.y-.03,b.y+p.z,1.);if(k<.02)worldPosition.y=-90.;
 vec4 mv=viewMatrix*worldPosition;gl_Position=projectionMatrix*mv;vD=-mv.z;vW=worldPosition.xyz;vT=t;vC=al.rgb*mix(.86,1.17+aS.z*.12,t);vec3 transformedNormal=(viewMatrix*vec4(0,1,0,0)).xyz;
 #include <shadowmap_vertex>
 }`,fragmentShader:`layout(location=0) out highp vec4 oC;layout(location=1) out highp vec4 oN;varying vec3 vC,vW;varying float vD,vT;
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 ${COMMON}
 void main(){float sh=getShadowMask();float cl=mix(1.,smoothstep(.0,.05,vn(vW.xz*.016+uTime*.014)+.25*vn(vW.xz*.06+uTime*.02)-.44),uCloud);float n=fb(vW.xz*.5);vec3 c=mix(vC*uShade,vC*uSunC,sh*mix(.45,1.,cl)*(1.-uDark));c+=lamps(vC,vW,vec3(0,1,0),n);
 c=sketch(c,pigment(vW.xz));c=mix(c,uFog,fogA(vD));oC=vec4(c,1.);oN=vec4(0.,.6,vD,vD<70.?.012:0.);}`}));grass.frustumCulled=false;grass.receiveShadow=true;scene.add(grass)}

/* ---------- počasí a vznášející se částice ---------- */
let wx;const WX={uKind:{value:0},uAmt:{value:0},uCol:{value:col('#fff')},uCam:{value:V3()}};
function makeWeather(n){if(wx)scene.remove(wx);const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const S=new Float32Array(n*4);for(let i=0;i<S.length;i++)S[i]=Math.random();g.setAttribute('aS',new T.InstancedBufferAttribute(S,4));g.instanceCount=n;
 /* 0 pyl/okvětí, 1 déšť, 2 sníh, 3 popel/jiskry, 4 světlušky */
 wx=new T.Mesh(g,fxMat(`float r=length(vU);if(uKind<.5){if(length(vU*vec2(1.,1.9))>1.)discard;}else if(uKind<1.5){}else if(r>1.)discard;c=vec4(uCol,uKind<1.5&&uKind>.5?.55:.92);if(uKind<.5||uKind>3.5)c.rgb=mix(c.rgb,.68+.32*cos(6.283*(vW.y+vec3(0.,.33,.67))),.8);if(uKind>3.5)c.rgb=mix(c.rgb,vec3(1.),step(r,.45));if(vW.x<uAmt)c.a=c.a;else discard;`,{uniforms:{...WX,uTime:U.uTime},vert:`attribute vec4 aS;varying vec2 vU;varying vec3 vW;uniform float uTime,uKind,uAmt;uniform vec3 uCam;
 void main(){vU=position.xy;vW=vec3(aS.w,aS.z,0.);vec3 S=vec3(44.,24.,44.);vec3 v=uKind<.5?vec3(1.6,-.5,.8):uKind<1.5?vec3(3.,-26.,1.):uKind<2.5?vec3(1.2,-2.6,.6):uKind<3.5?vec3(.7,1.6,.3):vec3(.3,.12,.2);
 vec3 p=aS.xyz*S+v*uTime;if(uKind<.5||uKind>1.5)p+=vec3(sin(uTime*1.1+aS.w*40.),sin(uTime*.8+aS.x*30.)*.5,cos(uTime*.9+aS.y*50.))*.7;p=uCam+mod(p-uCam,S)-S*.5;
 vec4 m=viewMatrix*vec4(p,1.);float s=(uKind<.5?.075:uKind<1.5?.016:uKind<2.5?.065:uKind<3.5?.05:.07)*(.6+aS.w);vec2 q=position.xy*s;if(uKind>.5&&uKind<1.5)q.y*=26.;if(uKind<.5){float a=uTime*2.+aS.w*50.;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*vec2(1.,.6+.4*sin(a));}
 if(uKind>3.5)q*=.4+.6*step(.2,sin(uTime*2.+aS.w*60.));gl_Position=projectionMatrix*(m+vec4(q,0.,0.));}`,}));
 wx.material.fragmentShader=wx.material.fragmentShader.replace('uniform float uTime,uK,uP;','uniform float uTime,uK,uP,uKind,uAmt;');wx.frustumCulled=false;wx.renderOrder=5;scene.add(wx)}
