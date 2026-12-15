/* La fuente de los titulares: se nada alrededor de la fuente del logo; los títulos salen del agua y el scroll es la cámara */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import {recorrido,suave,limita,quieto} from './recorrido.js?v=21';
import {N,A as PA0,B as PB0} from './pato.js';
import {ASSETS,estado,deRuta,ruta,monta,coloca as ponPagina,avisar,clasica,CERRAR,barras,BARRAS} from './entrada.js?v=21';
import {fuente,PILON} from './fuente.js';
import {cartel} from './cartel.js';
import {fondo as lecho} from './fondo.js';
T.ColorManagement.enabled=false;
const lienzo=document.querySelector('#mar .lienzo'),C=h=>new T.Color(h);
const SOL='#ffda54',AGUA='#009eff',MARINO='#093480',ABISMO='#0b1730',CREMA='#faf8f1';
const r=new T.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.LinearSRGBColorSpace;
const escena=new T.Scene(),mundo=new T.Group(),cam=new T.PerspectiveCamera(42,1,.1,900);escena.add(mundo);
await Promise.race([Promise.all([document.fonts.load('900 100px Outfit',estado.actual.titulos.join('')),document.fonts.load('700 16px "DM Sans"')]),new Promise(k=>setTimeout(k,3500))]).catch(()=>{});
if(!document.documentElement.classList.contains('mar'))throw 'cancelado';
/* Si el navegador retira la tarjeta gráfica y no la devuelve, se pasa a la página normal */
let perdida;lienzo.addEventListener('webglcontextlost',()=>{perdida=setTimeout(()=>clasica('gráficos perdidos'),4000)});lienzo.addEventListener('webglcontextrestored',()=>clearTimeout(perdida));
const PREG=new URLSearchParams(location.search);let calidad=1;

/* Olas: la misma fórmula en JS (para flotar) y en el sombreador */
const OLAS=[[.13,.06,.9,.13],[-.09,.19,1.15,.09],[.34,-.25,1.7,.055],[.55,.47,2.3,.035]];
const ola=(x,z,t)=>OLAS.reduce((s,[a,b,v,h])=>s+h*Math.sin(x*a+z*b+t*v),0);
const u={t:{value:0},ojo:{value:new T.Vector3()},cima:{value:C(AGUA)},horiz:{value:C(CREMA)},hondo:{value:C(MARINO)},claro:{value:C(AGUA)},solC:{value:C(SOL)},solA:{value:.1},solR:{value:.1},noche:{value:0},espejo:{value:0},ref:{value:null},res:{value:new T.Vector2()},onda:{value:new T.Vector4(0,0,0,0)},osc:{value:0},chorro:{value:new T.Vector2(28,0)},golpe:{value:new T.Vector3()},bruma:{value:.5},aro:{value:1}};
const mat=(vs,fs,x={},o={})=>new T.ShaderMaterial({uniforms:{...u,...x},vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,...o});
/* En la pasada del reflejo el mundo se dibuja boca abajo y se corta bajo el agua */
const VS='uniform float espejo;varying vec2 vUv;varying vec3 vP,vN;void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vP.y*=espejo>.5?-1.:1.;vN=normalize(mat3(modelMatrix)*normal);if(espejo>.5)vN.y*=-1.;gl_Position=projectionMatrix*viewMatrix*p;}';
const CORTE='if(espejo>.5&&vP.y<-.15)discard;';

/* Cielo */
const cielo=new T.Mesh(new T.SphereGeometry(600,48,32),mat('varying vec3 d;uniform float espejo;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
`varying vec3 d;uniform vec3 cima,horiz,solC;uniform float solA,solR,noche,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 n=normalize(d);vec3 c=mix(horiz,cima,smoothstep(-.01,.5,n.y));vec3 s=normalize(vec3(.16,solA,-1.));float a=acos(clamp(dot(n,s),-1.,1.));
c=mix(c,solC,.35*exp(-a*a/(solR*solR*5.))*step(.001,solR));c=mix(c,solC,smoothstep(solR+.0015,solR-.0015,a)*step(.001,solR));
vec2 g=vec2(atan(n.x,n.z)*42.,n.y*46.),q=floor(g);float k=h(q);vec2 o=fract(g)-.5-(vec2(h(q+3.),h(q+7.))-.5)*.6;c+=noche*step(.9,k)*smoothstep(.13,.0,length(o))*(.65+.35*sin(t*2.+k*90.));gl_FragColor=vec4(c,1.);}`,{},{depthWrite:false}));cielo.renderOrder=-1;mundo.add(cielo);

/* Agua con reflejo real de la escena */
const VAL=OLAS.map(([a,b,v,h])=>`f=p.x*${a.toFixed(3)}+p.y*${b.toFixed(3)}+t*${v.toFixed(3)};y+=${h.toFixed(3)}*sin(f);n+=vec2(${a.toFixed(3)},${b.toFixed(3)})*${h.toFixed(3)}*cos(f);`).join('');
const FINO=Math.min(innerWidth,innerHeight)<600?170:260,geoA=new T.PlaneGeometry(520,520,FINO,FINO);geoA.rotateX(-Math.PI/2);{const p=geoA.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/260,z=p.getZ(i)/260;p.setX(i,Math.sign(x)*Math.abs(x)**2.2*560);p.setZ(i,Math.sign(z)*Math.abs(z)**2.2*560)}}
const agua=new T.Mesh(geoA,mat(`uniform float t;uniform vec4 onda;varying vec3 w;varying float alt;void main(){vec4 q=modelMatrix*vec4(position,1.);vec2 p=q.xz,n=vec2(0.);float y=0.,f;${VAL}float d=distance(p,onda.xy);y+=onda.z*sin(d*1.5-t*4.)*exp(-d*onda.w);q.y+=y;alt=y;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
`uniform float t,bruma,aro;uniform vec4 onda;uniform vec2 chorro;uniform vec3 golpe,ojo,hondo,claro,horiz,solC;uniform sampler2D ref;uniform vec2 res;varying vec3 w;varying float alt;
void main(){vec2 p=w.xz,n=vec2(0.),oc=abs(p);if(max(max(oc.x,oc.y),(oc.x+oc.y)*.70711)>${PILON.toFixed(1)})discard;float y=0.,f,es=0.;${VAL}n*=1.7;
/* anillos donde caen los chorros y donde sale un letrero */
for(int i=0;i<2;i++){vec2 q=p-chorro*(i==0?1.:-1.);float r=length(q)/aro+.001,m=exp(-r*.085),z=r*1.25-t*5.;n+=q/r/aro*.3*cos(z)*m;es+=smoothstep(.55,.2,abs(r-4.6-.25*sin(t*3.)))+smoothstep(.4,.1,abs(r-7.-.3*sin(t*3.+1.)))*.8+smoothstep(2.6,1.2,r);}
{vec2 q=p-golpe.xy;float r=length(q)+.001,m=exp(-r*.16)*golpe.z;n+=q/r*.55*cos(r*2.1-t*8.)*m;es+=smoothstep(.8,1.,sin(r*2.1-t*8.))*m*.8;}
vec2 dd=p-onda.xy;float d=length(dd)+.001,k=d*1.5-t*4.,e=exp(-d*onda.w);n+=dd/d*onda.z*1.5*cos(k)*e;
float lejos=length(w-ojo);float fi=exp(-lejos*.022);
n+=fi*.1*vec2(sin(p.x*1.9+p.y*1.1+t*1.8)+sin(p.y*3.1-t*2.2),sin(p.y*2.3-p.x*1.3+t*1.5)+sin(p.x*3.7+t*2.));
vec3 N=normalize(vec3(-n.x,1.,-n.y)),V=normalize(ojo-w);float F=pow(1.-max(dot(N,V),0.),3.);
vec2 s=gl_FragCoord.xy/res+vec2(n.x,-abs(n.y)*1.4)*(.16*fi+.015);vec3 R=texture2D(ref,clamp(s,.002,.998)).rgb;
vec3 c=mix(hondo,claro,smoothstep(-.5,.65,alt+n.x*.9+n.y*.5));c=mix(c,R,clamp(.16+F*.95,0.,.93));
float aro=smoothstep(.75,1.,sin(k))*e*step(.02,onda.z)*onda.z*4.6;c=mix(c,vec3(.98,.973,.945),clamp(aro,0.,.75));
c=mix(c,vec3(.98,.973,.945),clamp(es,0.,.92));
/* sombra junto al borde de piedra */
c=mix(c,hondo,.35*smoothstep(${(PILON-7).toFixed(1)},${PILON.toFixed(1)},max(max(oc.x,oc.y),(oc.x+oc.y)*.70711)));c=mix(c,horiz,bruma*smoothstep(110.,420.,lejos));gl_FragColor=vec4(c,1.);}`));agua.frustumCulled=false;escena.add(agua);

/* La fuente del logo, en el centro. Todo lo demás cuelga de un brazo que gira alrededor de ella, a RP de la columna */
const RP=72,GR=Math.PI/180,FTE=fuente(T,{mat,VS,CORTE,u});mundo.add(FTE.g);
const brazo=(o,a)=>{const b=o.brazo??=new T.Group();b.rotation.y=a;if(o.parent!==b)b.add(o);if(!b.parent)mundo.add(b);return o};
const rota=(v,a)=>{const s=Math.sin(a),c=Math.cos(a),x=v.x;v.x=x*c+v.z*s;v.z=-x*s+v.z*c;return v},vo=new T.Vector3(),olaDe=(o,t)=>{rota(vo.copy(o.position),o.brazo.rotation.y);return ola(vo.x,vo.z,t)};
/* bajo el agua no hay olas: los letreros se apoyan en el suelo */
const CART=cartel(T,{mat,VS,CORTE,mundo,ola:(x,z,t)=>cual==='mar'?ola(x,z,t):0,quieto,u}),LECHO=lecho(T,{mat});LECHO.g.visible=false;escena.add(LECHO.g);
/* Pato */
const gp=new T.BufferGeometry();{const lee=t=>{const b=atob(t),n=b.length/2,o=new Uint16Array(n);for(let i=0;i<n;i++)o[i]=b.charCodeAt(i)|b.charCodeAt(i+n)<<8;return o};
const d=lee(PA0),q=new Float32Array(N*3);for(let e=0;e<3;e++){let v=0;for(let i=0;i<N;i++){const x=d[e*N+i];v+=x&1?-(x+1)/2:x/2;q[i*3+e]=v*4/8000}}let alto=0;const ix=lee(PB0).map(x=>{const v=alto-x;if(!x)alto++;return v});
gp.setAttribute('position',new T.BufferAttribute(q,3));gp.setIndex(new T.BufferAttribute(ix,1))}gp.computeVertexNormals();
const pato=new T.Mesh(gp,mat(VS,`uniform float espejo;uniform vec3 ojo,solC,horiz,claro;varying vec3 vP,vN;void main(){${CORTE}vec3 N=normalize(vN),V=normalize(ojo-vP);float l=dot(N,normalize(vec3(-.35,.8,.45)))*.5+.5;
vec3 c=mix(vec3(.96,.73,.24),vec3(1.,.855,.33),smoothstep(.1,.62,l));c=mix(c,vec3(1.,.95,.72),smoothstep(.86,1.,l)*.4);c=mix(c,claro,smoothstep(.0,-.7,N.y)*.12);c=mix(c,vec3(1.,.95,.72),pow(1.-max(dot(N,V),0.),4.)*.3);gl_FragColor=vec4(c,1.);}`));pato.scale.setScalar(1.25);mundo.add(pato);

/* Letrero con grosor: capas apiladas de la misma textura */
function letrero(lineas,cara,canto){
  const px=230,lh=.86,c=document.createElement('canvas'),x=c.getContext('2d'),fu=`900 ${px}px Outfit, sans-serif`;x.font=fu;x.letterSpacing='-9px';
  const an=Math.max(...lineas.map(l=>x.measureText(l).width))+24,al=px*(lh*lineas.length+.32);c.width=an;c.height=al;x.font=fu;x.letterSpacing='-9px';x.fillStyle='#fff';x.textBaseline='alphabetic';lineas.forEach((l,i)=>x.fillText(l,8,px*(lh*i+.86)));
  const tx=new T.CanvasTexture(c);tx.anisotropy=8;tx.colorSpace=T.NoColorSpace;const E=3.3/px,g=new T.Group(),geo=new T.PlaneGeometry(an*E,al*E);
  const FS=`uniform float espejo;uniform sampler2D tx;uniform vec3 col;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}float a=texture2D(tx,vUv).a;a=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.);if(a<.02)discard;gl_FragColor=vec4(col,a);}`;
  const mc=mat(VS,FS,{tx:{value:tx},col:{value:C(cara)}},{alphaToCoverage:true}),ml=mat(VS,FS,{tx:{value:tx},col:{value:C(canto)}},{alphaToCoverage:true});
  for(let i=16;i>=0;i--){const m=new T.Mesh(geo,i?ml:mc);m.position.z=-i*.07;g.add(m)}
  g.an=an*E;g.al=al*E;return g;
}
const carga=new T.TextureLoader(),imagen=s=>{const t=carga.load(s,x=>r.initTexture(x));t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t};
/* Vídeo como textura: sin sonido, en bucle y solo mientras está a la vista */
const video=s=>{const v=document.createElement('video');Object.assign(v,{src:s,muted:true,loop:true,playsInline:true,preload:'auto'});v.setAttribute('playsinline','');const t=new T.VideoTexture(v);t.colorSpace=T.NoColorSpace;t.v=v;return t};
const enMarcha=(t,si)=>{if(!t?.v)return;if(si&&t.v.paused)t.v.play().catch(()=>{});else if(!si&&!t.v.paused)t.v.pause()};

/* Paradas. cielo: [cima, horizonte, hondo, claro, color del sol, altura, radio, noche] */
/* grados que se avanza alrededor de la fuente */
const ANG={mar:[0,62,...Array.from({length:8},(_,j)=>110+j*17.5),283,345],mundo:n=>[0,...Array.from({length:n},(_,j)=>50+j*22),50+(n-1)*22+55]};
const DIA=[AGUA,CREMA,MARINO,AGUA,SOL,.17,.15,0],MAR=[MARINO,AGUA,MARINO,AGUA,CREMA,.3,0,0],NOCHE=[ABISMO,MARINO,ABISMO,MARINO,CREMA,.3,0,1];
const TIT=[],ESTILO=[[MARINO,AGUA,0,0,DIA],[CREMA,ABISMO,0,0,MAR],[CREMA,ABISMO,0,0,NOCHE],[MARINO,AGUA,0,0,[AGUA,CREMA,MARINO,AGUA,SOL,.2,.31,0]]];
/* Reparte un titular en líneas parecidas: las menos posibles sin pasarse de ancho */
const regla=document.createElement('canvas').getContext('2d');
function lineas(t,estrecho){regla.font='900 100px Outfit, sans-serif';const cjk=/[\u3040-\u30ff\u4e00-\u9fff]/.test(t),sp=cjk?'':' ',ws=(cjk?(Intl.Segmenter?[...new Intl.Segmenter(document.documentElement.lang,{granularity:'word'}).segment(t)].map(x=>x.segment):[...t]).reduce((a,w)=>(/^[、。，．！？・：；ー」』）]/.test(w)&&a.length?a[a.length-1]+=w:a.push(w),a),[]):t.split(' ')),an=l=>regla.measureText(l).width/100,lim=Math.max(estrecho?6.4:12.5,...ws.map(an))+.01;
  const parte=n=>{let mejor=null;const f=(i,q,r)=>{if(q===1){const l=[...r,ws.slice(i).join(sp)],m=Math.max(...l.map(an));if(!mejor||m<mejor.m-.01)mejor={l,m};return}for(let j=i+1;j<=ws.length-q+1;j++)f(j,q-1,[...r,ws.slice(i,j).join(sp)])};f(0,n,[]);return mejor};
  let r;for(let n=Math.min(2,ws.length);n<=Math.min(estrecho?5:3,ws.length);n++){r=parte(n);if(r.m<=lim)break}return r.l}

/* Los mundos están en el fondo de la fuente: agua con la luz de cada icono. cielo: [arriba, -, sombra, agua].
   ancla: la parada de la portada a la que se vuelve. agua: [claro, medio] del viaje submarino. piezas: lo que sale del agua en cada parada */
const MUNDOS={
kv:{ancla:'app-kitvault',color:'#c6f469',agua:'#5d9c2c',cielo:['#c6f469',CREMA,'#12351f','#6fae2b','#c6f469',.3,0,0]},
ss:{ancla:'app-sneakershelf',color:'#f26a22',agua:'#d9541a',cielo:['#f26a22',CREMA,'#6b2208','#f0772f','#f26a22',.3,0,0]},
rb:{ancla:'app-racebell',color:'#16c6df',agua:'#0f9fb8',cielo:['#16c6df',CREMA,'#07485c','#16b4cc','#16c6df',.3,0,0]},
vy:{ancla:'app-voyyo',ladea:true,color:'#ae86e6',agua:'#7d55c4',cielo:['#ae86e6',CREMA,'#34205c','#8d63d2','#ae86e6',.3,0,0]},
cr:{ancla:'app-cromio',video:'cromio/video/',color:'#FF4B2B',agua:'#C2321A',cielo:['#FF4B2B',CREMA,'#1F0B07','#E43F22','#FF4B2B',.3,0,0]},
nx:{ancla:'app-nextisode',video:'nextisode/video/',color:'#C9F56B',agua:'#142A29',cielo:['#C9F56B',CREMA,'#0B1716','#203B30','#C9F56B',.3,0,0]},
st:{ancla:'app-stubspan',color:'#713B65',agua:'#4D3653',cielo:['#713B65',CREMA,'#2F2035','#74567B','#713B65',.3,0,0]},
hp:{ancla:'app-holepath',color:'#BFD8A4',agua:'#5E9B4F',cielo:['#BFD8A4',CREMA,'#0B1724','#172D42','#BFD8A4',.3,0,0]},
/* discos: recortes redondos del arte conceptual: centro x, centro y, radio (sobre el ancho) */
gg:{ancla:'juegos',color:'#8fd64a',agua:'#2f9a3e',cielo:['#4fb649',CREMA,'#0c4a2c','#2f9a4e',SOL,.2,.13,0],discos:[[.62,.2,.27],[.5,.722,.46],[.55,.878,.21]]}};
/* Mundo redondo de Grow Greens: la cámara lo atraviesa */
const txg={value:null},golf=()=>{txg.value??=imagen(ASSETS+'golf.webp')};
const luna=new T.Mesh(new T.CircleGeometry(12,96),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec2 q=vec2(vUv.x,.5+(vUv.y-.5)*.5628+.16);float d=length(vUv-.5);vec3 c=texture2D(tx,q).rgb;c=mix(c,vec3(1.,.855,.33),smoothstep(.482,.485,d));gl_FragColor=vec4(c,1.);}`,{tx:txg}));luna.position.set(0,11,RP-16);
/* Apps como monolitos */
const ks=['voyyo','cromio','sneakershelf','nextisode','stubspan','kitvault','racebell','misreyes'],NL=ks.length,L=7,forma=new T.Shape(),q=1.6,m=L/2;
forma.moveTo(-m+q,-m);forma.lineTo(m-q,-m);forma.quadraticCurveTo(m,-m,m,-m+q);forma.lineTo(m,m-q);forma.quadraticCurveTo(m,m,m-q,m);forma.lineTo(-m+q,m);forma.quadraticCurveTo(-m,m,-m,m-q);forma.lineTo(-m,-m+q);forma.quadraticCurveTo(-m,-m,-m+q,-m);
const geoL=new T.ExtrudeGeometry(forma,{depth:1.3,bevelEnabled:false,curveSegments:14});geoL.translate(0,0,-1.3);
const losas=ks.map((k,j)=>{const t=new T.Mesh(geoL,mat(VS.replace('vUv=uv;',`vUv=position.xy/${L.toFixed(1)}+.5;`).replace('vN=normalize(mat3(modelMatrix)*normal)','vN=normal'),`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP,vN;void main(){${CORTE}vec3 c=texture2D(tx,vUv).rgb;c=mix(vec3(.98,.973,.945),c,step(.5,abs(normalize(vN).z)));if(abs(normalize(vN).z)<.5)c*=.8+.2*normalize(vN).y;gl_FragColor=vec4(c,1.);}`,{tx:{value:null}}));
  t.position.set(0,0,RP);t.icono=k;return t});
/* ¡Voy yo! va destacada: sus mascotas asoman delante del icono */
const txMas={value:null},mascotas=new T.Mesh(new T.PlaneGeometry(10.4,10.4*655/1400),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec4 c=texture2D(tx,vUv);if(c.a<.03)discard;gl_FragColor=c;}`,{tx:txMas},{alphaToCoverage:true}));mascotas.position.set(0,-3.3,1.1);losas[0].add(mascotas);
const iconoDe=t=>{t.material.uniforms.tx.value??=imagen(new URL(`./iconos/${t.icono}.webp`,import.meta.url).href);if(t.icono==='voyyo')txMas.value??=imagen(ASSETS+'voy-yo/mascotas.webp')};

/* Piezas de los mundos: móviles gigantes con las capturas reales, o discos con el arte del juego */
const redondo=(a,b,q)=>{const s=new T.Shape();s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);return s};
const MA=2.5,MB=MA*1043/480,AM=MA,BM=MB,geoC=new T.ExtrudeGeometry(redondo(AM+.17,BM+.17,.78),{depth:.6,bevelEnabled:false,curveSegments:14}),geoP=new T.ShapeGeometry(redondo(AM,BM,.62),14);geoC.translate(0,0,-.62);
const matM=mat(VS.replace('vN=normalize(mat3(modelMatrix)*normal)','vN=normal'),`uniform float espejo;varying vec3 vP,vN;void main(){${CORTE}vec3 N=normalize(vN);gl_FragColor=vec4(mix(vec3(.043,.09,.188),vec3(.3,.42,.5),smoothstep(.2,.9,abs(N.x))*.6),1.);}`);
/* móvil por defecto; si la captura es apaisada, tableta; si va suelta (las mascotas), un recorte sin aparato */
const TA=5.5,TB=TA*.75,geoTC=new T.ExtrudeGeometry(redondo(TA+.28,TB+.28,.72),{depth:.6,bevelEnabled:false,curveSegments:14}),geoTP=new T.ShapeGeometry(redondo(TA,TB,.46),14);geoTC.translate(0,0,-.62);
const sueltaDe=f=>{const g=new T.Group(),o=new T.Mesh(new T.PlaneGeometry(12.4,12.4*f.prop),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec4 c=texture2D(tx,vUv);if(c.a<.03)discard;gl_FragColor=c;}`,{tx:{value:imagen(f.src)}},{alphaToCoverage:true}));g.add(o);g.suelta=true;g.alto=12.4*f.prop/2+.2;return g};
const movilDe=f=>{if(f.suelta)return sueltaDe(f);const g=new T.Group(),ta=f.prop<1,AM=ta?TA:MA,BM=ta?TB:MB,src=f.src;g.am=AM;g.bm=BM;if(ta)g.alto=5.6;g.add(new T.Mesh(ta?geoTC:geoC,matM),new T.Mesh(ta?geoTP:geoP,mat(VS.replace('vUv=uv;',`vUv=position.xy/vec2(${(2*AM).toFixed(3)},${(2*BM).toFixed(4)})+.5;`),`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}gl_FragColor=vec4(texture2D(tx,vUv).rgb,1.);}`,{tx:{value:imagen(src)}})));return g};
const RD=4.7,discoDe=([x,y,a,asp=.5628,tx=txg])=>{const g=new T.Group(),canto=new T.Mesh(new T.CylinderGeometry(RD,RD,.7,72),mat(VS,`uniform float espejo;varying vec3 vP,vN;void main(){${CORTE}gl_FragColor=vec4(vec3(1.,.855,.33)*(.82+.18*normalize(vN).y),1.);}`));canto.rotation.x=Math.PI/2;canto.position.z=-.37;
  g.add(canto,new T.Mesh(new T.CircleGeometry(RD,72),mat(VS,`uniform float espejo;uniform sampler2D tx;uniform vec3 rec;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec2 d=(vUv-.5)*2.;vec3 c=texture2D(tx,rec.xy+d*rec.z*vec2(1.,${asp})).rgb;float l=length(d);c=mix(c,vec3(1.,.855,.33),smoothstep(.945-fwidth(l),.945,l));gl_FragColor=vec4(c,1.);}`,{tx,rec:{value:new T.Vector3(x,y,a)}})));g.disco=true;return g};
/* Se construye un mundo la primera vez que hace falta */
function crea(k,pag){
  if(k==='mar'){if(PAS.mar)return false;losas.forEach(iconoDe);TIT.push(...pag.titulos.map((t,j)=>{const[c,kk,x,z,s]=ESTILO[j];return{t,c,k:kk,x,z,s,w:'mar',n:[0,1,NL+2,NL+3][j],alto:j>1}}));PAS.mar=[];return true}
  const M=MUNDOS[k];if(!M||M.piezas)return false;if(M.discos)golf();
  M.piezas=M.discos?M.discos.map(discoDe):pag.fotos.map(movilDe);
  if(M.video){const V=ASSETS+M.video;
    /* el vídeo: un ojo de buey con el borde amarillo de la marca; al tocarlo se abre en grande y con sonido */
    const ojo=discoDe([.5,.5,.5,.5625,{value:video(V+'trailer.mp4')}]);ojo.tv=ojo.children[1].material.uniforms.tx.value;ojo.cine=V+'trailer.mp4';M.piezas[1]=ojo}
  M.piezas.forEach((g,j)=>{g.position.set(0,0,RP);g.visible=false});const n=M.piezas.length;M.piezas.forEach((g,j)=>brazo(g,ANG.mundo(n)[j+1]*GR));
  M.tit=[{t:pag.titulos[0],x:0,z:0,n:0,alto:k==='gg'},{t:pag.titulos[1],x:0,z:0,n:n+1,alto:true,fin:true}].map(o=>({...o,w:k,c:CREMA,k:M.cielo[2],s:M.cielo}));TIT.push(...M.tit);
  if(pag.figura){M.fig=new T.Mesh(new T.PlaneGeometry(7.6,7.6),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec4 c=texture2D(tx,vUv);if(c.a<.03)discard;gl_FragColor=c;}`,{tx:{value:imagen(ASSETS+pag.fotos[0].src.split('/assets/')[1].split('/')[0]+'/'+pag.figura+'.webp')}},{alphaToCoverage:true}));M.fig.visible=false;brazo(M.fig,ANG.mundo(n).at(-1)*GR)}
  return true}

const porAncla=id=>Object.keys(MUNDOS).find(k=>MUNDOS[k].ancla===id);
let cual=estado.k,llegada=0,hundir=0,zam=-1,oculto=false,viajando=false,despega=false;const PAS={};crea(cual,estado.actual);
let W,H,movil,cambio=true,PA=[];const ojo=new T.Vector3(),mira=new T.Vector3(),rt=new T.WebGLRenderTarget(4,4);u.ref.value=rt.texture;
function montar(){
  const antes=movil;W=innerWidth;H=lienzo.clientHeight||innerHeight;movil=W/H<.85;const dpr=+PREG.get('dpr')||Math.max(.75,Math.min(devicePixelRatio,movil?1.75:2,Math.sqrt(3.4e6/(W*H)))*calidad);r.setPixelRatio(dpr);r.setSize(W,H,false);
  const bw=r.domElement.width,bh=r.domElement.height;rt.setSize(bw>>1,bh>>1);u.res.value.set(bw,bh);cam.aspect=W/H;cam.fov=movil?50:42;cam.updateProjectionMatrix();
  if(antes!==movil)TIT.forEach(o=>{if(o.g){o.g.brazo.removeFromParent();o.g.children.forEach(c=>c.geometry.dispose());o.g=null}});
  coloca();cambio=true;
}
function coloca(){
  TIT.forEach(o=>{if(o.g)return;const l=lineas(o.t,movil);o.g4=l.length>3;o.g3=l.length>2;o.g=letrero(l,o.c,o.k);o.g.position.set(0,o.g.al/2-.55,RP);o.g.visible=false;brazo(o.g,(o.w==='mar'?ANG.mar[o.n]:o.fin?ANG.mundo(MUNDOS[o.w].piezas.length).at(-1):0)*GR)});
  const tg=Math.tan(cam.fov*Math.PI/360),asp=W/H;
  const deT=o=>{const D=Math.max(Math.max(o.g.an,o.fin&&!movil?28:0)*(movil?1.1:1.2)/(2*tg*asp),Math.max(o.g.al,o.w==='mar'?0:6)*(movil?(H<720&&(o.g4||o.fin)?3.5:o.fin&&o.g4?2.9:2.2):2.5)/(2*tg)),cy=3.3,baja=movil?(o.alto?(H<720?(o.fin?-.24:o.g4?-.33:-.42):o.fin&&o.g4?-.17:-.26):H<720&&o.w!=='mar'&&o.g3?-.2:0):(o.alto?-.24:-.08);
    return{ojo:[movil?0:-D*.12,cy,RP+D],mira:[0,cy+D*tg*(baja+(movil?.06:.1)),RP],pato:[D*(movil?.42:.5)*tg*asp*(movil?.3:.74)-(movil?0:D*.06),RP+D*.5,.8],giro:.25,s:o.s,arco:17}};
  /* piezas: la cámara se aparta un poco para que la fuente asome al lado */
  const FI=movil?0:-.42,gira=(D,y,dx,my,pd,pz,s)=>{const S=Math.sin(FI),C=Math.cos(FI);return{ojo:[D*S,y,RP+D*C],mira:[-dx*C,my,RP+dx*S],pato:[pd*C+pz*S,RP-pd*S+pz*C],giro:.4+FI,s,arco:0}};
  const deA=t=>{const D=movil?L*1.55/(2*tg*asp):20;return gira(D,movil?3.4:3,movil?0:4.6,movil?1.2:5.4,movil?1.6:.6,D*(movil?.3:.4),t?.icono==='voyyo'?MUNDOS.vy.cielo:MAR)};
  /* las piezas anchas (tableta, mascotas) dejan al pato a un lado, o debajo en el móvil, para no taparlas */
  const deM=(cl,an)=>{const D=movil?34:22;if(an){const q=gira(D,3.4,movil?0:3,movil?1.5:6,movil?2.4:7.3,D*(movil?.34:.1),cl);if(movil)q.pato.push(.95);return q}return gira(D,3.4,movil?0:5,movil?1.5:6,movil?2.2:3.9,D*(movil?.3:.36),cl)};
  const conA=(a,g)=>a.map((q,j)=>({...q,a:g[j]*GR}));losas.forEach((t,j)=>{brazo(t,ANG.mar[2+j]*GR);t.fi=FI});brazo(luna,ANG.mar[1]*GR);
  for(const k in MUNDOS){const M=MUNDOS[k];if(!M.piezas)continue;const a=PAS[k]=[deT(M.tit[0]),...M.piezas.map(o=>deM(M.cielo.with(6,0),o.alto)),deT(M.tit[1])];a[0].arco=9;a[a.length-2].arco=9;PAS[k]=conA(a,ANG.mundo(M.piezas.length));M.piezas.forEach(o=>o.fi=FI)}
  if(PAS.mar){const t=TIT.filter(o=>o.w==='mar').map(deT),P=PAS.mar=[t[0],t[1],...losas.map(deA),t[2],t[3]];P[1].arco=12;P[NL+1].arco=12;PAS.mar=conA(P,ANG.mar)}PA=PAS[cual];
}
const prepara=(k,pag)=>{if(crea(k,pag))coloca()};
montar();addEventListener('resize',montar);

const mix=(a,b,f)=>a+(b-a)*f,ca=new T.Color(),cb=new T.Color(),col=(d,a,b,f)=>d.value.copy(ca.set(a)).lerp(cb.set(b),f);
const meta1=new T.Vector3(),meta2=new T.Vector3();
let rx=0,ry=0,px=0,py=0,yaw=.25,ax=null,az=0,salto=0,vs=0,vuelta=0,pulso=0;
if(!quieto){addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){rx=e.clientX/W-.5;ry=e.clientY/H-.5}});
  addEventListener('click',e=>{if(e.target.closest('a,button,.panel,summary,dialog,.lang'))return;if(viajando||capturaDe(e))return;if(salto<=.01)vs=cual==='mar'?11:6;pulso=1})}

/* ?lento=8 ralentiza los viajes para revisarlos */
const LENTO=+PREG.get('lento')||1;

/* Salpicadura: gotas lanzadas desde el punto de entrada */
const NG=170,gotas=new T.Points(new T.BufferGeometry(),mat(`uniform float tg,alto;uniform vec3 pg;attribute vec4 va;varying float vida;void main(){float s=tg*va.w;vec3 q=pg+vec3(va.x*(s+.28),va.y*s-13.*s*s,va.z*(s+.28));vida=step(0.,tg)*step(-.6,q.y-pg.y);vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=vida*alto*(.05+.11*fract(va.x*7.3))/max(-m.z,.1)*2.;}`,
`uniform vec3 claro;varying float vida;void main(){vec2 q=gl_PointCoord-.5;if(vida<.5||length(q)>.5)discard;gl_FragColor=vec4(mix(claro,vec3(.98,.973,.945),smoothstep(.5,-.3,q.y+q.x*.4)),1.);}`,{tg:{value:-1},pg:{value:new T.Vector3()},alto:{value:800}}));
{const va=new Float32Array(NG*4);for(let i=0;i<NG;i++){const a=i*2.39996,f=(i*.618)%1;va.set([Math.cos(a)*(.7+f*2.6),5+((i*.377)%1)*7*(1.2-f*.6),Math.sin(a)*(.7+f*2.6),.85+((i*.71)%1)*.3],i*4)}gotas.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(NG*3),3));gotas.geometry.setAttribute('va',new T.BufferAttribute(va,4));gotas.frustumCulled=false;gotas.visible=false;escena.add(gotas)}
const salpica=()=>{if(cual!=='mar')return;gotas.material.uniforms.pg.value.set(pato.position.x,.1,pato.position.z);gotas.material.uniforms.tg.value=0;gotas.visible=true;pulso=2.4};

/* El viaje bajo el agua: una capa que sube desde la superficie (A) y se funde con el fondo, donde está el mundo */
const capa=new T.Scene(),camB=new T.PerspectiveCamera(40,1,.1,60);camB.position.z=10;
const ub={alfa:{value:1},A:{value:-.2},B:{value:-.2},prof:{value:0},tono:{value:0},asp:{value:1},pb:{value:new T.Vector3(0,9,0)},c1:{value:C(SOL)},c2:{value:C(SOL)},t:u.t};
const fondo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:ub,blending:T.CustomBlending,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform float A,B,prof,tono,asp,t,alfa;uniform vec3 pb,c1,c2;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float burb(vec2 q,float r){float d=length(q)/r;return smoothstep(1.,.93,d)*(.16+.75*smoothstep(.62,.97,d))+smoothstep(.2,.1,length(q/r-vec2(-.35,.38)))*.9;}
void main(){vec2 p=vec2((v.x-.5)*asp,v.y);
float w=.022*sin(p.x*5.+t*2.6)+.013*sin(p.x*11.-t*3.4)+.006*sin(p.x*23.+t*5.);
float da=A+w-v.y,db=v.y-(B+w*1.2),e=fwidth(v.y)*1.5,al=smoothstep(0.,e,da)*smoothstep(0.,e,db);if(al<.004)discard;
float y=clamp(v.y+.35-prof*.5,0.,1.);
vec3 az=mix(vec3(.035,.2,.5),vec3(0.,.62,1.),smoothstep(0.,1.1,y)),ve=mix(c2,c1,smoothstep(.75,-.1,v.y+(prof-1.)*.6));
vec3 c=mix(az,ve,smoothstep(0.,1.,tono*1.9-v.y*.9));
/* haces de luz desde la superficie */
float an=p.x*1.1+(v.y-1.)*-.42,ra=sin(an*9.+t*.5)*.5+sin(an*17.-t*.35)*.3+sin(an*31.+t*.7)*.2;c+=vec3(.9,1.,.85)*smoothstep(.1,.9,ra)*smoothstep(-.1,1.1,v.y)*.2;
/* burbujas: tres planos que pasan a distinta velocidad */
for(int i=0;i<3;i++){float f=float(i),n=5.+f*4.;vec2 q=p*n;q.y-=prof*n*(1.9-f*.45)+t*(.5+f*.1);vec2 g=floor(q);float k=h(g+f*17.);vec2 o=fract(q)-.5-(vec2(h(g+3.1),h(g+8.7))-.5)*.5;c=mix(c,vec3(.98,1.,.96),burb(o,.07+.17*h(g+5.))*step(.66,k)*(.8-f*.2));}
/* estela del pato */
for(int i=0;i<18;i++){float f=float(i),k=fract(f*.618+t*.85);vec2 o=pb.xy+vec2((h(vec2(f,1.))-.5)*(.08+k*.2)+sin(t*5.+f)*.012,pb.z*(.02+k*.42));c=mix(c,vec3(.98,1.,.96),burb(p-o,(.008+.02*h(vec2(f,4.)))*(1.-k*.5))*smoothstep(1.,.7,k));}
/* espuma en las dos superficies */
float es=smoothstep(.02,.0,abs(da-.008))+smoothstep(.02,.0,abs(db-.008));c=mix(c,vec3(.98,.973,.945),clamp(es,0.,.9));
gl_FragColor=vec4(c,al*alfa);}`}));fondo.frustumCulled=false;fondo.renderOrder=-1;capa.add(fondo);
const patoB=new T.Mesh(gp,pato.material), hundidos={};
/* lo que está hundido a medio camino: el icono de la app o el disco de Grow Greens. Solo se ve dentro del agua, con el mismo borde ondulado que la capa */
const BORDE='uniform float A,B,asp,t;uniform vec2 res;void main(){vec2 s=gl_FragCoord.xy/res;float px=(s.x-.5)*asp,w=.022*sin(px*5.+t*2.6)+.013*sin(px*11.-t*3.4)+.006*sin(px*23.+t*5.);if(s.y>A+w-.012||s.y<B+w*1.2+.012)discard;';
function hundidoDe(k){if(hundidos[k])return hundidos[k];if(k==='gg')golf();else iconoDe(losas[ks.indexOf(MUNDOS[k].ancla.slice(4))]);const o=k==='gg'?discoDe([.5,.66,.5]):new T.Mesh(geoL,losas[ks.indexOf(MUNDOS[k].ancla.slice(4))].material);
  o.traverse(h=>{if(!h.isMesh)return;const v=h.material,m=h.material=v.clone();m.uniforms={...v.uniforms,A:ub.A,B:ub.B,asp:ub.asp};m.fragmentShader=v.fragmentShader.replace('void main(){',BORDE)});o.visible=false;capa.add(o);return hundidos[k]=o}
let iconoB=null;
capa.add(patoB);let bajo=false;

let viaje,pPrev=-1;const vaiven=new T.Vector3(),vp=new T.Vector3(),reposo={ojo:new T.Vector3(),mira:new T.Vector3()},osc=c=>c[1]===CREMA?0:c[0]===AGUA?0:1;
let apert=cual==='mar'&&(!location.hash||location.hash==='#inicio')&&!quieto?1:0;const io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
/* Si el dispositivo no llega a 45 imágenes por segundo, se baja la resolución poco a poco. ?medidor enseña las cifras */
let rT=0,rN=0,rI=0,rPeor=0,rLento=0,rPrimera=0;const med=PREG.has('medidor')&&document.querySelector('#mar').appendChild(Object.assign(document.createElement('output'),{className:'medidor',textContent:'Midiendo…'}));
function ritmo(){const a=performance.now(),d=a-rT;rT=a;if(!rPrimera){rPrimera=a;rI=a;return}if(document.hidden||viajando||d>1000){rN=0;rI=a;rPeor=0;return}rN++;rPeor=Math.max(rPeor,d);
  if(a-rI<1500)return;const ips=rN*1000/(a-rI);if(med)med.textContent=`${Math.round(ips)} imágenes/s · peor ${Math.round(rPeor)} ms · calidad ${r.getPixelRatio().toFixed(2)} · abierta en ${(rPrimera/1000).toFixed(1)} s`;
  /* solo baja tras dos medidas lentas seguidas, y no pasa de 1,2 (letras dentadas) salvo que vaya de verdad a tirones */
  rLento=a-rPrimera>4000&&ips<45?rLento+1:0;if(rLento>1&&!PREG.get('dpr')&&r.getPixelRatio()*.85>(ips<26?.74:Math.min(1.2,devicePixelRatio*.8))){calidad*=.85;rLento=0;remonta=true}rN=0;rI=a;rPeor=0}
let remonta=false;
/* Lee, sin frenar el dibujo, el color de la primera y la última fila de la imagen y lo pasa a las barras del iPhone */
const gl=r.getContext(),bor={t:0,ya:null};
function bordes(){if(!BARRAS||!document.documentElement.classList.contains('listo'))return;const a=performance.now();
  if(bor.fin){const e=gl.clientWaitSync(bor.fin,0,0);if(e===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(bor.fin);bor.fin=null;if(e===gl.WAIT_FAILED)return;
    const n=bor.n,d=new Uint8Array(n*8);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,bor.b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,d);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    /* un píxel de los más oscuros de cada fila: así el sol, las letras o los reflejos claros no tiñen la barra. En reposo cambia muy despacio, para que no parpadee con las olas */
    const s=[0,n].flatMap(o=>{const l=[];for(let i=o;i<o+n;i+=4)l.push(i*4);l.sort((x,y)=>d[x]+d[x+1]*2-d[y]-d[y+1]*2);const m=l[l.length*.15|0];return[d[m],d[m+1],d[m+2]]});
    /* en la superficie, abajo manda el color del agua de la escena: el reflejo del letrero va y viene con las olas */
    if(cual==='mar'&&!viajando){const c=u.hondo.value,e=u.claro.value;s.splice(3,3,...['r','g','b'].map(k=>mix(c[k],e[k],.3)*255))}
    bor.ya=s.map((v,i)=>bor.ya?mix(bor.ya[i],v,viajando||apert>0||!viaje?.parada()?.5:.08):v);const q=bor.ya.map(Math.round);if(!bor.ult||q.some((v,i)=>Math.abs(v-bor.ult[i])>(viaje?.parada()&&!viajando&&!(apert>0)?9:2))){bor.ult=q;barras(`rgb(${q.slice(0,3)})`,`rgb(${q.slice(3)})`)}}
  if(a-bor.t<80)return;bor.t=a;const n=r.domElement.width,h=r.domElement.height;bor.b??=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,bor.b);if(bor.n!==n){bor.n=n;gl.bufferData(gl.PIXEL_PACK_BUFFER,n*8,gl.STREAM_READ)}
  gl.readPixels(0,h-1,n,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.readPixels(0,0,n,1,gl.RGBA,gl.UNSIGNED_BYTE,n*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);bor.fin=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
viaje=recorrido((p,t,dt,w)=>{if(remonta){remonta=false;montar()}dt/=viajando?LENTO:1;const mar=cual==='mar';
  let i=Math.min(Math.floor(p),PA.length-2),f=suave(p-i),A=PA[i],B=PA[i+1],fl=1,kv=0;
  /* vuelo entre paradas lejanas: lo de aquí se hunde, la cámara sube y rodea la fuente por el lado corto, y lo de allí emerge */
  if(w){const g=PA[w.b].a-PA[w.a].a;f=suave(w.f);A={...PA[w.a],arco:0};B={...PA[w.b],a:A.a+Math.atan2(Math.sin(g),Math.cos(g))};fl=w.f<.5?1-suave(w.f*2.9):suave((w.f-.6)*2.5);kv=Math.sin(Math.PI*f)**2}
  const sub=w?0:Math.sin(Math.PI*f);
  px+=(rx-px)*(1-Math.exp(-4*dt));py+=(ry-py)*(1-Math.exp(-4*dt));
  /* se interpola en el brazo y después se gira alrededor de la columna */
  const lado=A.arco?sub*(movil?2:5):0,th=mix(A.a,B.a,f),pot=A.arco?sub:0;vaiven.set(px*1.5+Math.sin(t*.23)*.22,0,0);
  ojo.set(mix(A.ojo[0],B.ojo[0],f)+lado+vaiven.x,mix(A.ojo[1],B.ojo[1],f)+A.arco*sub-py*.6+Math.sin(t*.31)*.08,mix(A.ojo[2],B.ojo[2],f)+pot*6);
  mira.set(mix(A.mira[0],B.mira[0],f)+px*.6,mix(A.mira[1],B.mira[1],f)+pot*3,mix(A.mira[2],B.mira[2],f)-pot*45);rota(vaiven,th);
  ojo.y=Math.max(ojo.y,1.1);
  /* llegada: la cámara cae del cielo. hundir: baja a ras de agua, junto al pato */
  if(llegada){ojo.y+=llegada*13;ojo.z+=llegada*26;mira.y+=llegada*4}
  rota(ojo,th);rota(mira,th);
  let ka=0;
  /* apertura: la cámara empieza dentro del pilón, a la altura de la cruz, y baja rodeando la fuente hasta el agua.
     Nunca sale del pilón ni cambia el tamaño de nada: así el agua llena siempre la imagen */
  if(apert>0){if(viaje)apert=quieto?0:Math.max(0,apert-Math.min(dt,.05)/3.2);const k=apert*apert*(3-2*apert);ka=k;rota(meta1.set(0,movil?52:44,movil?122:96),th-(movil?.4:.75)*k);meta2.set(0,movil?17:19,0);ojo.lerp(meta1,k);mira.lerp(meta2,k)}
  if(kv){if(mar){ka=Math.max(ka,kv);rota(meta1.set(0,movil?50:42,movil?122:100),th);meta2.set(0,movil?17:18,0);ojo.lerp(meta1,kv);mira.lerp(meta2,kv)}else{ojo.y+=kv*7;mira.y+=kv*3}}
  if(hundir){const D=movil?9:7.5;rota(meta1.set(movil?0:-1.4,1.35,D),th).add(vo.set(pato.position.x,0,pato.position.z));rota(meta2.set(movil?0:-1.4,1.5,-4),th).add(vo);ojo.lerp(meta1,hundir);mira.lerp(meta2,hundir)}
  cam.position.copy(ojo);cam.up.set(sub*(A.arco?.06:.03)*Math.cos(th),1,-sub*(A.arco?.06:.03)*Math.sin(th));cam.lookAt(mira);
  /* pato */
  const fx=w?f:suave(limita((p-i)*1.12)),pa=rota(vp.set(mix(A.pato[0],B.pato[0],fx),0,mix(A.pato[1],B.pato[1],fx)+(A.arco?Math.sin(Math.PI*fx)*-4:0)),mix(A.a,B.a,fx)),x=pa.x,z=pa.z;
  if(ax===null){ax=x;az=z}const dx=x-ax,dz=z-az,v=Math.hypot(dx,dz)/Math.max(dt,.001);ax=x;az=z;
  let g=v>2.5?Math.atan2(dz,-dx):mix(A.giro,B.giro,fx)+mix(A.a,B.a,fx);g=Math.atan2(Math.sin(g-yaw),Math.cos(g-yaw));yaw+=g*(1-Math.exp(-(v>2.5?6:2.6)*dt));
  if(vs||salto>0){vs-=(mar?26:9)*dt;salto+=vs*dt;vuelta=despega?-1.1:vuelta+dt*(mar?7.4:4.71);if(salto<=0){salto=0;vs=0;vuelta=0;salpica()}}
  pulso*=Math.exp(-.9*dt);const y=ola(x,z,t);pato.position.set(x,y+.44*pato.scale.x+salto,z);pato.rotation.set(Math.sin(t*1.1)*.05,yaw,(ola(x-1,z,t)-ola(x+1,z,t))*-.4+Math.sin(t*1.4)*.04+(salto?vuelta:0));pato.visible=!oculto;
  if(!mar){pato.position.y=mix(A.pato[2]??2.5,B.pato[2]??2.5,f)+salto+Math.sin(t*.9)*.3;pato.rotation.z+=Math.cos(t*.9)*.1;pato.rotation.x+=Math.sin(t*2.6)*.06}
  /* zambullida: salto corto y de cabeza al agua */
  if(zam>=0){const v=9.6-22*zam;pato.position.y+=9.6*zam-11*zam*zam;pato.rotation.set(0,yaw,Math.atan(-v/5)*suave(zam*5))}
  const ug=gotas.material.uniforms;if(gotas.visible){ug.tg.value+=dt;ug.alto.value=r.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));if(ug.tg.value>1.6)gotas.visible=false}
  /* luz y agua */
  const a=A.s,b=B.s;col(u.cima,a[0],b[0],f);col(u.horiz,a[1],b[1],f);col(u.hondo,a[2],b[2],f);col(u.claro,a[3],b[3],f);col(u.solC,a[4],b[4],f);u.solA.value=mix(a[5],b[5],f);u.solR.value=mix(a[6],b[6],f);u.noche.value=mix(a[7],b[7],f);
  u.osc.value=mix(osc(a),osc(b),f);u.golpe.value.z*=Math.exp(-1.5*dt);const est=mar?limita(1-Math.abs(p-NL-2)*1.6)*fl:0;u.onda.value.set(x,z,.05+est*.14+pulso*.12,mix(.2,.045,est));
  losas.forEach((o,j)=>{o.visible=mar&&p>.5&&p<NL+2.6;const c=suave(1.35-Math.abs(p-2-j))*fl,y0=olaDe(o,t);o.visible&&=c>.002;o.position.y=mix(-3.6,3.9,c)+y0*.8;o.rotation.set(Math.sin(t*.7+j)*.03,o.fi+(movil?0:.2)*c+Math.sin(t*.5+j*2)*.05+(1-c)*.5*(j%2?1:-1),Math.sin(t*.6+j*1.3)*.035+(1-c)*.12*(j%2?1:-1))});
  const sal=suave((p-.2)*1.5)*(1-suave((p-1.08)*1.7))*fl;luna.visible=false;luna.position.y=mix(-11,9.2,sal);luna.scale.setScalar(.84);
  /* en reposo ante una puerta se prepara su mundo, para que la zambullida no espere */
  if(mar&&!w&&p%1===0&&p!==pPrev){pPrev=p;const k=porAncla(viaje?.parada()?.dataset.id);if(k)setTimeout(()=>pagina(k).then(m=>{if(!viajando){prepara(k,m);hundidoDe(k)}}).catch(()=>{}),350)}
  TIT.forEach(o=>{const n=o.n,s=(n?suave((p-n+.75)*1.5):1)*(1-suave((p-n-.1)*1.9))*(n||w?1:1-suave(ka*2.2))*fl;o.g.visible=o.w===cual&&s>0;o.g.position.y=mix(-o.g.al*.6,o.g.al/2-(mar?.55:movil?-.35:-1.1),s)+(o.g.visible?mar?olaDe(o.g,t)*.6:Math.sin(t*.8)*.16:0)});
  for(const k in MUNDOS){const M=MUNDOS[k],n=M.piezas?.length;if(!n)continue;const aqui=k===cual;
    M.piezas.forEach((o,j)=>{o.visible=aqui&&p>.15&&p<n+1.6;if(!o.visible)return;const c=suave((o.alto?1.06:1.35)-Math.abs(p-1-j))*fl;if(c<.002){o.visible=false;return}o.position.y=mix(o.disco?-5.6:-6.4,o.disco?5.7:o.alto?o.alto+(movil?H<720?.9:2:0):6.3,c)+Math.sin(t*.8+j*2)*.22;o.rotation.set(Math.sin(t*.7+j)*.025,(o.fi+(movil?-.1:.2)*c)+Math.sin(t*.5+j*2)*.05+(1-c)*.5*(j%2?1:-1),Math.sin(t*.6+j*1.3)*.025+(1-c)*.12*(j%2?1:-1))});
    M.piezas.forEach(o=>enMarcha(o.tv,o.visible));
    if(M.fig){const f=M.fig,F=M.tit[1],cs=suave((p-n-.3)*1.5)*fl;f.visible=aqui&&cs>0&&!(movil&&H<720);if(f.visible){f.position.set((movil?1.5:M.ladea?F.g.an*.5+2.2:F.g.an*.42),mix(-6,movil?F.g.al+1.3:M.ladea?7:8.8,cs)+Math.sin(t*1.2)*.15,RP-3);f.scale.setScalar(movil?.5:1);f.rotation.z=Math.sin(t*.9)*.05}}}
  cielo.position.set(ojo.x,0,ojo.z);cielo.rotation.y=th;FTE.gira(Math.atan2(ojo.x,ojo.z),r.domElement.height/(2*Math.tan(cam.fov*Math.PI/360)),.83,1);u.bruma.value=.5*(1-ka);
  {const act=viaje?.activa(),n=act?viaje.indice():-1;if(n>=0&&apert<.16&&!viajando){const q=PA[n];rota(reposo.ojo.set(...q.ojo),q.a);rota(reposo.mira.set(...q.mira),q.a)}CART.pinta({toca:n>=0&&apert<.16&&!viajando?act.querySelector('.panel'):null,reposo,vaiven,cam,W,H,fov:cam.fov,movil,t,dt,cambio});cambio=false}
  agua.position.set(ojo.x,0,ojo.z);u.ojo.value.copy(ojo);u.t.value=t;
  FTE.g.visible=cielo.visible=mar;LECHO.g.visible=!mar;
  /* el reflejo solo hace falta en la superficie */
  if(mar){u.espejo.value=1;mundo.scale.y=-1;agua.visible=false;r.setRenderTarget(rt);r.render(escena,cam);u.espejo.value=0;mundo.scale.y=1}
  else LECHO.pinta(ojo,th,pato,r.domElement.height/(2*Math.tan(cam.fov*Math.PI/360)));
  agua.visible=mar;r.setRenderTarget(null);r.render(escena,cam);
  if(bajo){u.ojo.value.copy(camB.position);r.autoClear=false;r.clearDepth();r.render(capa,camB);r.autoClear=true}
  bordes();ritmo();
},{larga:3000,corta:1500});

/* ---- Viajar entre mundos sin recargar ---- */
const anima=(ms,f)=>quieto?(f(1),Promise.resolve()):new Promise(ok=>{let k=0,a=performance.now();const m=t=>{k=limita(k+limita(t-a,0,250)/ms/LENTO);a=t;f(k);k<1?requestAnimationFrame(m):ok()};requestAnimationFrame(m)});
const tramo=(m,a,b)=>limita((m-a)/(b-a)),sal3=x=>1-(1-x)**3;
const paginas={[cual]:Promise.resolve(estado.actual)};const pagina=k=>paginas[k]??=fetch(ruta(k)).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(h=>monta(k,new DOMParser().parseFromString(h,'text/html'))).then(async m=>{await document.fonts.load('900 100px Outfit',m.titulos.join('')).catch(()=>{});return m}).catch(e=>{delete paginas[k];throw e});
function cambia(k,m,h){ponPagina(m);cual=k;PA=PAS[k];ax=null;salto=vs=vuelta=0;viaje.cambia(h)}
/* Coloca todo lo que se ve bajo el agua. y: altura del pato en pantalla (0 abajo, 1 arriba); q: avance de 0 (mar) a 1 (mundo) */
function buzo(y,q,baja){const al=2*10*Math.tan(20*Math.PI/180),asp=innerWidth/innerHeight,s=u.t.value;camB.aspect=asp;camB.updateProjectionMatrix();ub.asp.value=asp;
  const x=Math.sin(q*5.5)*Math.min(.16*asp,.2);patoB.position.set(x*al,(y-.5)*al,0);patoB.scale.setScalar(asp<.85?.62:.85);patoB.rotation.set(Math.sin(s*3)*.12,.35+Math.sin(q*6)*.4,(baja?1.05:-1.05)+Math.sin(s*7)*.09);
  ub.pb.value.set(x,y,baja?1:-1);ub.prof.value=q*2.2;ub.tono.value=io(tramo(q,.2,.85));
  /* el icono, hundido a medio camino */
  iconoB.position.set(asp<.85?.7:3.1,mix(-13,9.5,q),-5);iconoB.rotation.set(.12,-.45+q*.5,.2-q*.35);iconoB.scale.setScalar(asp<.85?.62:.85)}
async function bucea(k,d,h){
  const w=k==='mar'?cual:k;ub.c1.value.set(MUNDOS[w].color);ub.c2.value.set(MUNDOS[w].agua);if(iconoB)iconoB.visible=false;iconoB=hundidoDe(w);iconoB.visible=true;
  let cambiado=false,hecho=0;const una=(n,f)=>{if(hecho<n){hecho=n;f()}};
  const pasa=()=>{if(!cambiado){cambiado=true;cambia(k,d,h);oculto=true;hundir=0}};
  if(k!=='mar')await anima(4000,x=>{const m=x*4000;
    /* bajar: salto, zambullida, descenso y caída en el mundo */
    if(m<2000){zam=m/1000;hundir=io(tramo(m,0,950));if(m>880)una(1,salpica);if(m>1250)oculto=true}
    bajo=m>760&&m<3450;ub.A.value=mix(-.15,1.15,io(tramo(m,820,1560)));ub.B.value=-.3;ub.alfa.value=1-io(tramo(m,2560,3400));
    buzo(m<2500?mix(1.3,.52,sal3(tramo(m,1150,2100)))-.04*tramo(m,2100,2500):mix(.48,-.45,tramo(m,2500,3050)**2),tramo(m,900,3200),true);
    if(m>=2000){zam=-1;pasa();llegada=1-sal3(tramo(m,2600,4000))}
    if(m>3000)una(2,()=>{oculto=false;salto=11;vs=-5})});
  else await anima(3900,x=>{const m=x*3900;
    /* subir: despega, atraviesa el agua hacia arriba y asoma en el mar */
    if(m<1900){llegada=tramo(m,0,1250)**2;if(m>60)una(1,()=>{despega=true;salto=.01;vs=24});if(m>800)oculto=true}
    bajo=m>250&&m<3250;ub.B.value=-.3;ub.alfa.value=io(tramo(m,250,1000));ub.A.value=mix(1.15,-.15,io(tramo(m,2420,3160)));
    buzo(m<1950?mix(-.4,.5,sal3(tramo(m,900,1800))):mix(.5,1.4,tramo(m,1950,2550)**2),1-tramo(m,800,3000),false);
    if(m>=1900){despega=false;pasa();llegada=0;hundir=1-io(tramo(m,2500,3900))}
    if(m>2750)una(2,()=>{oculto=false;salto=.01;vs=12;salpica()})});
  pasa();bajo=false;oculto=false;hundir=llegada=0;zam=-1;
}
async function viajar(k,h,empuja=true){
  if(viajando)return;viajando=true;const url=ruta(k)+h,antes=cual;let d;
  try{d=await pagina(k)}catch{location.href=url;return}
  prepara(k,d);const par=viaje.parada();
  viaje.bloquea(true);
  if(empuja){if(antes==='mar'&&par)history.replaceState(null,'','#'+par.dataset.id);history.pushState(null,'',url)}
  if(quieto)cambia(k,d,h);else await bucea(k,d,h);
  viaje.bloquea(false);viajando=false;const t=document.querySelector('#mar main h1');if(k!=='mar'&&t){t.tabIndex=-1;t.focus({preventScroll:true})}if(h==='#avisame')avisar()
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.host!==location.host)return;const k=deRuta(a.pathname);if(!k||k===cual)return;e.preventDefault();viajar(k,a.hash)});
addEventListener('popstate',()=>{const k=deRuta(location.pathname);if(k&&k!==cual){if(viajando)location.reload();else viajar(k,location.hash,false)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open],.lang-list.open,#mar .apps-lista:not([hidden])')&&!e.target.closest?.('.lang,dialog'))document.querySelector('#mar .salida')?.click()});
/* El propio icono también es la entrada */
const rayo=new T.Raycaster(),pt=new T.Vector2();
const tocada=e=>{if(cual!=='mar'||viajando||e.target.closest('a,button,.panel,summary,dialog,.lang'))return;const s=viaje.parada(),k=porAncla(s?.dataset.id);if(!k)return;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);rayo.setFromCamera(pt,cam);return rayo.intersectObject(k==='gg'?luna:losas[ks.indexOf(s.dataset.app)]).length?s.querySelector('a.boton'):undefined};
/* Pantalla de cine: el tráiler a pantalla completa y con sonido */
const abreCine=(src,o)=>{let d=document.querySelector('dialog.cine');if(!d){d=document.createElement('dialog');d.className='cine';d.innerHTML=`<button type="button" class="cerrar" aria-label="${CERRAR}"><span aria-hidden="true">✕</span></button><video controls playsinline preload="none"></video><span class="anillo" aria-hidden="true"></span>`;(document.querySelector('#mar')||document.body).append(d);d.querySelector('.cerrar').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>d.querySelector('video').pause())}
  const v=d.querySelector('video');if(v.getAttribute('src')!==src)v.src=src;d.showModal();v.currentTime=0;v.play().catch(()=>{});
  if(o&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const b=v.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,R=Math.hypot(b.width,b.height)/2,dx=o.x-cx,dy=o.y-cy,r=Math.max(o.r,30),e='cubic-bezier(.32,.72,0,1)',D=820,a=d.querySelector('.anillo');
    /* el aro se abre en su sitio y el móvil sale a través de él hasta quedar centrado */
    const s0=Math.min(1,2*r/b.height);
    a.style.cssText=`left:${cx-r}px;top:${cy-r}px;width:${2*r}px;height:${2*r}px`;
    a.animate([{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(1.25)`,opacity:1,offset:.3},{transform:`translate(${dx}px,${dy}px) scale(1.9)`,opacity:0}],{duration:D,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'});
    v.animate([{transform:`translate(${dx}px,${dy}px) scale(${s0*.55})`,opacity:0},{transform:`translate(${dx}px,${dy}px) scale(${s0*.8})`,opacity:1,offset:.22},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:D,easing:e});
    d.querySelector('.cerrar').animate({opacity:[0,0,1]},{duration:D})}};
const circuloEn=g=>{const c=new T.Vector3(),b=new T.Vector3();g.getWorldPosition(c);b.copy(c).add(new T.Vector3(RD*g.scale.x,0,0).applyQuaternion(cam.quaternion));c.project(cam);b.project(cam);const x=(c.x+1)/2*W,y=(1-c.y)/2*H;return{x,y,r:Math.hypot((b.x+1)/2*W-x,(1-b.y)/2*H-y)}};
document.addEventListener('click',e=>{const s=e.target.closest('[data-cine]');if(s){e.preventDefault();abreCine(s.dataset.cine);return}const M=MUNDOS[cual];if(!M||viajando||e.target.closest('a,button,.panel,summary,dialog,.lang'))return;const g=(M.piezas||[]).find(o=>o?.cine&&o.visible);if(!g)return;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);rayo.setFromCamera(pt,cam);if(rayo.intersectObject(g,true).length)abreCine(g.cine,g.disco?circuloEn(g):null)});
/* Las capturas se amplían: el móvil salta del agua al centro de la pantalla */
const capturaDe=e=>{const M=MUNDOS[cual];if(!M||M.discos||viajando)return null;const j=viaje.parada()?viaje.indice()-1:-1,g=M.piezas?.[j];if(!g||!g.visible||g.suelta||g.disco)return null;if(e){if(e.target.closest('a,button,.panel,summary,dialog,.lang'))return null;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);rayo.setFromCamera(pt,cam);if(!rayo.intersectObject(g,true).length)return null}return{g,j}};
const enPantalla=(g,w,h)=>{g.updateWorldMatrix(true,false);cam.updateMatrixWorld();const m=new T.Matrix4().set(W/2,0,0,W/2,0,-H/2,0,H/2,0,0,1,0,0,0,0,1).multiply(cam.projectionMatrix).multiply(new T.Matrix4().copy(cam.matrixWorld).invert()).multiply(g.matrixWorld).multiply(new T.Matrix4().makeScale(2*g.am/w,-2*g.bm/h,1)).multiply(new T.Matrix4().makeTranslation(-w/2,-h/2,0)).elements,k=1/m[15];return m.map(v=>v*k)};
const visor=document.createElement('dialog');visor.className='visor';document.querySelector('#mar').append(visor);let deDonde=null;
/* de la foto centrada (f=0) a la pantalla del móvil en el agua (f=1), mezclando las matrices para que no se deforme por el camino */
const mueve=(img,g,f)=>{const w=img.offsetWidth,h=img.offsetHeight,x=(W-w)/2,y=(innerHeight-h)/2,e=enPantalla(g,w,h),b=[1,0,0,0,0,1,0,0,0,0,1,0,x,y,0,1],m=b.map((v,i)=>[2,6,8,9,10,11,14].includes(i)?v:mix(v,e[i],f));img.style.transform=`matrix3d(${m.map(v=>v.toFixed(6))})`};
async function amplia(c){if(!c||visor.open)return;const f=(await pagina(cual)).fotos[c.j],img=new Image();img.src=f.src;img.alt=f.alt;img.style.setProperty('--prop',f.prop);await img.decode().catch(()=>{});if(visor.open)return;const x=document.createElement('button');x.type='button';x.className='cierra';x.textContent='×';x.setAttribute('aria-label',CERRAR);visor.replaceChildren(img,x);visor.showModal();document.body.style.cursor='';deDonde=c.g;mueve(img,c.g,1);c.g.children.forEach(o=>o.visible=false);visor.classList.add('abierto');await anima(460,k=>mueve(img,c.g,1-sal3(k)));visor.dataset.listo=1}
async function recoge(){if(!visor.open||!visor.dataset.listo)return;delete visor.dataset.listo;visor.classList.remove('abierto');const img=visor.querySelector('img');await anima(300,k=>mueve(img,deDonde,io(k)));deDonde.children.forEach(o=>o.visible=true);visor.close()}
visor.addEventListener('click',recoge);visor.addEventListener('cancel',e=>{e.preventDefault();recoge()});addEventListener('resize',()=>{if(visor.dataset.listo)mueve(visor.querySelector('img'),deDonde,0)});
addEventListener('click',e=>{if(e.target.closest('[data-amplia]'))return amplia(capturaDe());const c=capturaDe(e);if(c)return amplia(c);tocada(e)?.click()});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!visor.open)document.body.style.cursor=tocada(e)?'pointer':capturaDe(e)?'zoom-in':''});
if(cual!=='mar')setTimeout(()=>pagina('mar').catch(()=>{}),1500);if(location.hash==='#avisame')avisar();

export const arranca=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
