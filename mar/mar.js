/* El mar de los titulares: los títulos son monumentos que salen del agua y el scroll es la cámara */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
import {recorrido,suave,limita,quieto} from './recorrido.js';
import {N,A as PA0,B as PB0} from './pato.js';
import {ASSETS,estado,deRuta,ruta,monta,coloca as ponPagina,avisar,clasica} from './entrada.js?v=1';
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
const OLAS=[[.11,.05,.9,.34],[-.07,.16,1.15,.2],[.31,-.22,1.7,.09],[.5,.43,2.3,.05]];
const ola=(x,z,t)=>OLAS.reduce((s,[a,b,v,h])=>s+h*Math.sin(x*a+z*b+t*v),0);
const u={t:{value:0},ojo:{value:new T.Vector3()},cima:{value:C(AGUA)},horiz:{value:C(CREMA)},hondo:{value:C(MARINO)},claro:{value:C(AGUA)},solC:{value:C(SOL)},solA:{value:.1},solR:{value:.1},noche:{value:0},espejo:{value:0},ref:{value:null},res:{value:new T.Vector2()},onda:{value:new T.Vector4(0,0,0,0)}};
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
`uniform float t;uniform vec4 onda;uniform vec3 ojo,hondo,claro,horiz,solC;uniform sampler2D ref;uniform vec2 res;varying vec3 w;varying float alt;
void main(){vec2 p=w.xz,n=vec2(0.);float y=0.,f;${VAL}vec2 dd=p-onda.xy;float d=length(dd)+.001,k=d*1.5-t*4.,e=exp(-d*onda.w);n+=dd/d*onda.z*1.5*cos(k)*e;
float lejos=length(w-ojo);float fi=exp(-lejos*.022);
n+=fi*.1*vec2(sin(p.x*1.9+p.y*1.1+t*1.8)+sin(p.y*3.1-t*2.2),sin(p.y*2.3-p.x*1.3+t*1.5)+sin(p.x*3.7+t*2.));
vec3 N=normalize(vec3(-n.x,1.,-n.y)),V=normalize(ojo-w);float F=pow(1.-max(dot(N,V),0.),3.);
vec2 s=gl_FragCoord.xy/res+vec2(n.x,-abs(n.y)*1.4)*(.16*fi+.015);vec3 R=texture2D(ref,clamp(s,.002,.998)).rgb;
vec3 c=mix(hondo,claro,smoothstep(-.5,.65,alt+n.x*.9+n.y*.5));c=mix(c,R,clamp(.16+F*.95,0.,.93));
float aro=smoothstep(.75,1.,sin(k))*e*step(.02,onda.z)*onda.z*2.6;c=mix(c,vec3(.98,.973,.945),clamp(aro,0.,.75));
c=mix(c,horiz,smoothstep(150.,480.,lejos));gl_FragColor=vec4(c,1.);}`));agua.frustumCulled=false;escena.add(agua);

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

/* Paradas. cielo: [cima, horizonte, hondo, claro, color del sol, altura, radio, noche] */
const DIA=[AGUA,CREMA,MARINO,AGUA,SOL,.17,.15,0],MAR=[MARINO,AGUA,MARINO,AGUA,CREMA,.3,0,0],NOCHE=[ABISMO,MARINO,ABISMO,MARINO,CREMA,.3,0,1];
const TIT=[],ESTILO=[[MARINO,AGUA,0,0,DIA],[CREMA,MARINO,0,-80,[AGUA,CREMA,MARINO,AGUA,SOL,.2,0,0]],[CREMA,AGUA,0,-165,MAR],[CREMA,AGUA,90,-290,NOCHE],[SOL,AGUA,90,-370,MAR],[MARINO,AGUA,90,-460,[AGUA,CREMA,MARINO,AGUA,SOL,.2,.31,0]]];
/* Reparte un titular en líneas parecidas: las menos posibles sin pasarse de ancho */
const regla=document.createElement('canvas').getContext('2d');
function lineas(t,estrecho){regla.font='900 100px Outfit, sans-serif';const cjk=/[\u3040-\u30ff\u4e00-\u9fff]/.test(t),sp=cjk?'':' ',ws=(cjk?(Intl.Segmenter?[...new Intl.Segmenter(document.documentElement.lang,{granularity:'word'}).segment(t)].map(x=>x.segment):[...t]).reduce((a,w)=>(/^[、。，．！？・：；ー」』）]/.test(w)&&a.length?a[a.length-1]+=w:a.push(w),a),[]):t.split(' ')),an=l=>regla.measureText(l).width/100,lim=Math.max(estrecho?6.4:12.5,...ws.map(an))+.01;
  const parte=n=>{let mejor=null;const f=(i,q,r)=>{if(q===1){const l=[...r,ws.slice(i).join(sp)],m=Math.max(...l.map(an));if(!mejor||m<mejor.m-.01)mejor={l,m};return}for(let j=i+1;j<=ws.length-q+1;j++)f(j,q-1,[...r,ws.slice(i,j).join(sp)])};f(0,n,[]);return mejor};
  let r;for(let n=Math.min(2,ws.length);n<=Math.min(estrecho?5:3,ws.length);n++){r=parte(n);if(r.m<=lim)break}return r.l}

/* Los mundos: cada uno es el mismo mar con la luz de su icono.
   ancla: la parada de la portada a la que se vuelve. agua: [claro, medio] del viaje submarino. piezas: lo que sale del agua en cada parada */
const MUNDOS={
kv:{ancla:'app-kitvault',color:'#c6f469',agua:'#5d9c2c',cielo:['#c6f469',CREMA,'#12351f','#6fae2b','#c6f469',.3,0,0]},
ss:{ancla:'app-sneakershelf',color:'#f26a22',agua:'#d9541a',cielo:['#f26a22',CREMA,'#6b2208','#f0772f','#f26a22',.3,0,0]},
rb:{ancla:'app-racebell',color:'#16c6df',agua:'#0f9fb8',cielo:['#16c6df',CREMA,'#07485c','#16b4cc','#16c6df',.3,0,0]},
/* discos: recortes redondos del arte conceptual: centro x, centro y, radio (sobre el ancho) */
gg:{ancla:'juegos',color:'#8fd64a',agua:'#2f9a3e',cielo:['#4fb649',CREMA,'#0c4a2c','#2f9a4e',SOL,.2,.13,0],discos:[[.62,.2,.27],[.5,.722,.46],[.55,.878,.21]]}};
/* Mundo redondo de Grow Greens: la cámara lo atraviesa */
const txg={value:null},golf=()=>{txg.value??=imagen(ASSETS+'golf.webp')};
const luna=new T.Mesh(new T.CircleGeometry(12,96),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec2 q=vec2(vUv.x,.5+(vUv.y-.5)*.5628+.16);float d=length(vUv-.5);vec3 c=texture2D(tx,q).rgb;c=mix(c,vec3(1.,.855,.33),smoothstep(.482,.485,d));gl_FragColor=vec4(c,1.);}`,{tx:txg}));luna.position.set(0,11,-92);mundo.add(luna);
/* Apps como monolitos */
const ks=['cromio','sneakershelf','nextisode','stubspan','kitvault','racebell','holepath'],L=7,forma=new T.Shape(),q=1.6,m=L/2;
forma.moveTo(-m+q,-m);forma.lineTo(m-q,-m);forma.quadraticCurveTo(m,-m,m,-m+q);forma.lineTo(m,m-q);forma.quadraticCurveTo(m,m,m-q,m);forma.lineTo(-m+q,m);forma.quadraticCurveTo(-m,m,-m,m-q);forma.lineTo(-m,-m+q);forma.quadraticCurveTo(-m,-m,-m+q,-m);
const geoL=new T.ExtrudeGeometry(forma,{depth:1.3,bevelEnabled:false,curveSegments:14});geoL.translate(0,0,-1.3);
const losas=ks.map((k,j)=>{const t=new T.Mesh(geoL,mat(VS.replace('vUv=uv;',`vUv=position.xy/${L.toFixed(1)}+.5;`).replace('vN=normalize','vN=normal;vN=normalize'),`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP,vN;void main(){${CORTE}vec3 c=texture2D(tx,vUv).rgb;c=mix(vec3(.98,.973,.945),c,step(.5,abs(normalize(vN).z)));if(abs(normalize(vN).z)<.5)c*=.8+.2*normalize(vN).y;gl_FragColor=vec4(c,1.);}`,{tx:{value:null}}));
  t.position.set(j*15,0,-215-(j%2)*5);mundo.add(t);t.icono=k;return t});const iconoDe=t=>{t.material.uniforms.tx.value??=imagen(new URL(`./iconos/${t.icono}.webp`,import.meta.url).href)};

/* Piezas de los mundos: móviles gigantes con las capturas reales, o discos con el arte del juego */
const redondo=(a,b,q)=>{const s=new T.Shape();s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);return s};
const AM=2.5,BM=AM*1043/480,geoC=new T.ExtrudeGeometry(redondo(AM+.17,BM+.17,.78),{depth:.6,bevelEnabled:false,curveSegments:14}),geoP=new T.ShapeGeometry(redondo(AM,BM,.62),14);geoC.translate(0,0,-.62);
const matM=mat(VS,`uniform float espejo;varying vec3 vP,vN;void main(){${CORTE}vec3 N=normalize(vN);gl_FragColor=vec4(mix(vec3(.043,.09,.188),vec3(.3,.42,.5),smoothstep(.2,.9,abs(N.x))*.6),1.);}`);
const movilDe=src=>{const g=new T.Group();g.add(new T.Mesh(geoC,matM),new T.Mesh(geoP,mat(VS.replace('vUv=uv;',`vUv=position.xy/vec2(${(2*AM).toFixed(3)},${(2*BM).toFixed(4)})+.5;`),`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}gl_FragColor=vec4(texture2D(tx,vUv).rgb,1.);}`,{tx:{value:imagen(src)}})));return g};
const RD=4.7,discoDe=([x,y,a])=>{const g=new T.Group(),canto=new T.Mesh(new T.CylinderGeometry(RD,RD,.7,72),mat(VS,`uniform float espejo;varying vec3 vP,vN;void main(){${CORTE}gl_FragColor=vec4(vec3(1.,.855,.33)*(.82+.18*normalize(vN).y),1.);}`));canto.rotation.x=Math.PI/2;canto.position.z=-.37;
  g.add(canto,new T.Mesh(new T.CircleGeometry(RD,72),mat(VS,`uniform float espejo;uniform sampler2D tx;uniform vec3 rec;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec2 d=(vUv-.5)*2.;vec3 c=texture2D(tx,rec.xy+d*rec.z*vec2(1.,.5628)).rgb;float l=length(d);c=mix(c,vec3(1.,.855,.33),smoothstep(.945-fwidth(l),.945,l));gl_FragColor=vec4(c,1.);}`,{tx:txg,rec:{value:new T.Vector3(x,y,a)}})));g.disco=true;return g};
/* Se construye un mundo la primera vez que hace falta */
function crea(k,pag){
  if(k==='mar'){if(PAS.mar)return false;golf();losas.forEach(iconoDe);TIT.push(...pag.titulos.map((t,j)=>{const[c,kk,x,z,s]=ESTILO[j];return{t,c,k:kk,x,z,s,w:'mar',n:[0,1,2,10,11,12][j],alto:j===1||j===3}}));PAS.mar=[];return true}
  const M=MUNDOS[k];if(!M||M.piezas)return false;if(M.discos)golf();
  M.piezas=M.discos?M.discos.map(discoDe):pag.fotos.map(movilDe);
  M.piezas.forEach((g,j)=>{g.position.set(j*14+6,0,-46-(j%2)*5);g.visible=false;mundo.add(g)});const n=M.piezas.length;
  M.tit=[{t:pag.titulos[0],x:0,z:0,n:0,alto:k==='gg'},{t:pag.titulos[1],x:n*14-2,z:-120,n:n+1,alto:true,fin:true}].map(o=>({...o,w:k,c:ABISMO,k:M.color,s:M.cielo}));TIT.push(...M.tit);
  if(pag.figura){M.fig=new T.Mesh(new T.PlaneGeometry(7.6,7.6),mat(VS,`uniform float espejo;uniform sampler2D tx;varying vec2 vUv;varying vec3 vP;void main(){${CORTE}vec4 c=texture2D(tx,vUv);if(c.a<.03)discard;gl_FragColor=c;}`,{tx:{value:imagen(ASSETS+pag.fotos[0].split('/assets/')[1].split('/')[0]+'/'+pag.figura+'.webp')}},{alphaToCoverage:true}));M.fig.visible=false;mundo.add(M.fig)}
  return true}

const porAncla=id=>Object.keys(MUNDOS).find(k=>MUNDOS[k].ancla===id);
let cual=estado.k,llegada=0,hundir=0,zam=-1,oculto=false,viajando=false,despega=false;const PAS={};crea(cual,estado.actual);
let W,H,movil,PA=[];const ojo=new T.Vector3(),mira=new T.Vector3(),rt=new T.WebGLRenderTarget(4,4);u.ref.value=rt.texture;
function montar(){
  const antes=movil;W=innerWidth;H=lienzo.clientHeight||innerHeight;movil=W/H<.85;const dpr=+PREG.get('dpr')||Math.max(.75,Math.min(devicePixelRatio,movil?1.75:2,Math.sqrt(3.4e6/(W*H)))*calidad);r.setPixelRatio(dpr);r.setSize(W,H,false);
  const bw=r.domElement.width,bh=r.domElement.height;rt.setSize(bw>>1,bh>>1);u.res.value.set(bw,bh);cam.aspect=W/H;cam.fov=movil?50:42;cam.updateProjectionMatrix();
  if(antes!==movil)TIT.forEach(o=>{if(o.g){mundo.remove(o.g);o.g.children.forEach(c=>c.geometry.dispose());o.g=null}});
  coloca();
}
function coloca(){
  TIT.forEach(o=>{if(o.g)return;const l=lineas(o.t,movil);o.g4=l.length>3;o.g=letrero(l,o.c,o.k);o.g.position.set(o.x,o.g.al/2-.75,o.z);o.g.visible=false;mundo.add(o.g)});
  const tg=Math.tan(cam.fov*Math.PI/360),asp=W/H;
  const deT=o=>{const D=Math.max(Math.max(o.g.an,o.fin&&!movil?28:0)*(movil?1.1:1.2)/(2*tg*asp),Math.max(o.g.al,o.w==='mar'?0:6)*(movil?(H<720&&(o.g4||o.fin)?3.5:2.2):2.5)/(2*tg)),cy=3.3,baja=movil?(o.alto?(H<720?(o.fin?-.24:o.g4?-.33:-.42):-.26):0):(o.alto?-.24:-.08);
    return{ojo:[o.x+(movil?0:-D*.12),cy,o.z+D],mira:[o.x,cy+D*tg*baja,o.z],pato:[o.x+D*(movil?.42:.5)*tg*asp*(movil?.3:.74)-(movil?0:D*.06),o.z+D*(movil?.5:.5)],giro:.25,s:o.s,arco:12}};
  const deA=(t,j)=>{const D=movil?L*1.55/(2*tg*asp):19,x=t.position.x,z=t.position.z;return{ojo:[x+(movil?0:-2)+(j%2?2:-3),movil?3.4:3,z+D],mira:[x-(movil?0:4.4),movil?1.2:4.6,z],pato:[x+(movil?1.6:-.4),z+D*(movil?.3:.45)],giro:.4,s:MAR,arco:0}};
  const deM=(t,j,cl)=>{const D=movil?27:20,x=t.position.x,z=t.position.z;return{ojo:[x+(movil?0:-2)+(j%2?2:-3),3.4,z+D],mira:[x-(movil?0:4.6),movil?.5:5,z],pato:[x+(movil?2.2:-3.2),z+D*(movil?.3:.42)],giro:.4,s:cl,arco:0}};
  for(const k in MUNDOS){const M=MUNDOS[k];if(!M.piezas)continue;const a=PAS[k]=[deT(M.tit[0]),...M.piezas.map((t,j)=>deM(t,j,M.cielo.with(6,0))),deT(M.tit[1])];a[0].arco=7;a[a.length-2].arco=6}
  if(PAS.mar){const t=TIT.filter(o=>o.w==='mar').map(deT),P=PAS.mar=[t[0],t[1],t[2],...losas.map(deA),t[3],t[4],t[5]];P[1].arco=9;P[2].arco=14;P[9].arco=8}PA=PAS[cual];
}
const prepara=(k,pag)=>{if(crea(k,pag))coloca()};
montar();addEventListener('resize',montar);

const mix=(a,b,f)=>a+(b-a)*f,ca=new T.Color(),cb=new T.Color(),col=(d,a,b,f)=>d.value.copy(ca.set(a)).lerp(cb.set(b),f);
const meta1=new T.Vector3(),meta2=new T.Vector3();
let rx=0,ry=0,px=0,py=0,yaw=.25,ax=null,az=0,salto=0,vs=0,vuelta=0,pulso=0;
if(!quieto){addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){rx=e.clientX/W-.5;ry=e.clientY/H-.5}});
  addEventListener('click',e=>{if(e.target.closest('a,button,.panel,summary,dialog,.lang'))return;if(viajando)return;if(salto<=.01)vs=11;pulso=1})}

/* ?lento=8 ralentiza los viajes para revisarlos */
const LENTO=+PREG.get('lento')||1;

/* Salpicadura: gotas lanzadas desde el punto de entrada */
const NG=170,gotas=new T.Points(new T.BufferGeometry(),mat(`uniform float tg,alto;uniform vec3 pg;attribute vec4 va;varying float vida;void main(){float s=tg*va.w;vec3 q=pg+vec3(va.x*(s+.28),va.y*s-13.*s*s,va.z*(s+.28));vida=step(0.,tg)*step(-.6,q.y-pg.y);vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=vida*alto*(.05+.11*fract(va.x*7.3))/max(-m.z,.1)*2.;}`,
`uniform vec3 claro;varying float vida;void main(){vec2 q=gl_PointCoord-.5;if(vida<.5||length(q)>.5)discard;gl_FragColor=vec4(mix(claro,vec3(.98,.973,.945),smoothstep(.5,-.3,q.y+q.x*.4)),1.);}`,{tg:{value:-1},pg:{value:new T.Vector3()},alto:{value:800}}));
{const va=new Float32Array(NG*4);for(let i=0;i<NG;i++){const a=i*2.39996,f=(i*.618)%1;va.set([Math.cos(a)*(.7+f*2.6),5+((i*.377)%1)*7*(1.2-f*.6),Math.sin(a)*(.7+f*2.6),.85+((i*.71)%1)*.3],i*4)}gotas.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(NG*3),3));gotas.geometry.setAttribute('va',new T.BufferAttribute(va,4));gotas.frustumCulled=false;gotas.visible=false;escena.add(gotas)}
const salpica=()=>{gotas.material.uniforms.pg.value.set(pato.position.x,.1,pato.position.z);gotas.material.uniforms.tg.value=0;gotas.visible=true;pulso=2.4};

/* Bajo el agua: una capa entre dos superficies, la del mar de arriba (A) y la del mundo de abajo (B) */
const capa=new T.Scene(),camB=new T.PerspectiveCamera(40,1,.1,60);camB.position.z=10;
const ub={A:{value:-.2},B:{value:-.2},prof:{value:0},tono:{value:0},asp:{value:1},pb:{value:new T.Vector3(0,9,0)},c1:{value:C(SOL)},c2:{value:C(SOL)},t:u.t};
const fondo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:ub,blending:T.CustomBlending,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform float A,B,prof,tono,asp,t;uniform vec3 pb,c1,c2;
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
gl_FragColor=vec4(c,al);}`}));fondo.frustumCulled=false;fondo.renderOrder=-1;capa.add(fondo);
const patoB=new T.Mesh(gp,pato.material), hundidos={};
/* lo que está hundido a medio camino: el icono de la app o el disco de Grow Greens. Solo se ve dentro del agua, con el mismo borde ondulado que la capa */
const BORDE='uniform float A,B,asp,t;uniform vec2 res;void main(){vec2 s=gl_FragCoord.xy/res;float px=(s.x-.5)*asp,w=.022*sin(px*5.+t*2.6)+.013*sin(px*11.-t*3.4)+.006*sin(px*23.+t*5.);if(s.y>A+w-.012||s.y<B+w*1.2+.012)discard;';
function hundidoDe(k){if(hundidos[k])return hundidos[k];if(k==='gg')golf();else iconoDe(losas[ks.indexOf(MUNDOS[k].ancla.slice(4))]);const o=k==='gg'?discoDe([.5,.66,.5]):new T.Mesh(geoL,losas[ks.indexOf(MUNDOS[k].ancla.slice(4))].material);
  o.traverse(h=>{if(!h.isMesh)return;const v=h.material,m=h.material=v.clone();m.uniforms={...v.uniforms,A:ub.A,B:ub.B,asp:ub.asp};m.fragmentShader=v.fragmentShader.replace('void main(){',BORDE)});o.visible=false;capa.add(o);return hundidos[k]=o}
let iconoB=null;
capa.add(patoB);let bajo=false;

let viaje,pPrev=-1;
/* Si el dispositivo no llega a 45 imágenes por segundo, se baja la resolución poco a poco. ?medidor enseña las cifras */
let rT=0,rN=0,rI=0,rPeor=0,rLento=0,rPrimera=0;const med=PREG.has('medidor')&&document.querySelector('#mar').appendChild(Object.assign(document.createElement('output'),{className:'medidor',textContent:'Midiendo…'}));
function ritmo(){const a=performance.now(),d=a-rT;rT=a;if(!rPrimera){rPrimera=a;rI=a;return}if(document.hidden||viajando||d>1000){rN=0;rI=a;rPeor=0;return}rN++;rPeor=Math.max(rPeor,d);
  if(a-rI<1500)return;const ips=rN*1000/(a-rI);if(med)med.textContent=`${Math.round(ips)} imágenes/s · peor ${Math.round(rPeor)} ms · calidad ${r.getPixelRatio().toFixed(2)} · abierta en ${(rPrimera/1000).toFixed(1)} s`;
  /* solo baja tras dos medidas lentas seguidas, y no pasa de 1,2 (letras dentadas) salvo que vaya de verdad a tirones */
  rLento=a-rPrimera>4000&&ips<45?rLento+1:0;if(rLento>1&&!PREG.get('dpr')&&r.getPixelRatio()*.85>(ips<26?.74:Math.min(1.2,devicePixelRatio*.8))){calidad*=.85;rLento=0;montar()}rN=0;rI=a;rPeor=0}
viaje=recorrido((p,t,dt)=>{dt/=viajando?LENTO:1;const mar=cual==='mar';
  const i=Math.min(Math.floor(p),PA.length-2),f=suave(p-i),A=PA[i],B=PA[i+1],sub=Math.sin(Math.PI*f);
  px+=(rx-px)*(1-Math.exp(-4*dt));py+=(ry-py)*(1-Math.exp(-4*dt));
  const cruza=mar&&i===1,lado=A.arco&&!cruza?sub*(movil?3:9):0;
  ojo.set(mix(A.ojo[0],B.ojo[0],f)+lado*.4+px*2.6+Math.sin(t*.23)*.35,mix(A.ojo[1],B.ojo[1],f)+(cruza?Math.sin(Math.PI*limita(f*1.9))*8.6:A.arco*sub)-py*1.2+Math.sin(t*.31)*.16,mix(A.ojo[2],B.ojo[2],f));
  mira.set(mix(A.mira[0],B.mira[0],f)+px,mix(A.mira[1],B.mira[1],f)+(cruza?Math.sin(Math.PI*limita(f*1.9))*7:0),mix(A.mira[2],B.mira[2],f)-sub*(A.arco?45:0));
  ojo.y=Math.max(ojo.y,1.1);
  /* llegada: la cámara cae del cielo. hundir: baja a ras de agua, junto al pato */
  if(llegada){ojo.y+=llegada*13;ojo.z+=llegada*26;mira.y+=llegada*4}
  if(hundir){const D=movil?9:7.5;meta1.set(pato.position.x+(movil?0:-1.4),1.35,pato.position.z+D);meta2.set(pato.position.x+(movil?0:-1.4),1.5,pato.position.z-4);ojo.lerp(meta1,hundir);mira.lerp(meta2,hundir)}
  cam.position.copy(ojo);cam.up.set(Math.sin(sub*(A.arco?.14:.05)*(i%2?-1:1)),1,0);cam.lookAt(mira);
  /* pato */
  const fx=suave(limita((p-i)*1.12)),x=mix(A.pato[0],B.pato[0],fx)+(A.arco?Math.sin(Math.PI*fx)*(movil?9:17):0),z=mix(A.pato[1],B.pato[1],fx);
  if(ax===null){ax=x;az=z}const dx=x-ax,dz=z-az,v=Math.hypot(dx,dz)/Math.max(dt,.001);ax=x;az=z;
  let g=v>2.5?Math.atan2(dz,-dx):mix(A.giro,B.giro,fx);g=Math.atan2(Math.sin(g-yaw),Math.cos(g-yaw));yaw+=g*(1-Math.exp(-(v>2.5?6:2.6)*dt));
  if(vs||salto>0){vs-=26*dt;salto+=vs*dt;vuelta=despega?-1.1:vuelta+dt*7.4;if(salto<=0){salto=0;vs=0;vuelta=0;salpica()}}
  pulso*=Math.exp(-.9*dt);const y=ola(x,z,t);pato.position.set(x,y+.62+salto,z);pato.rotation.set(Math.sin(t*1.1)*.05,yaw,(ola(x-1,z,t)-ola(x+1,z,t))*-.4+Math.sin(t*1.4)*.04+(salto?vuelta:0));pato.visible=!oculto;
  /* zambullida: salto corto y de cabeza al agua */
  if(zam>=0){const v=9.6-22*zam;pato.position.y+=9.6*zam-11*zam*zam;pato.rotation.set(0,yaw,Math.atan(-v/5)*suave(zam*5))}
  const ug=gotas.material.uniforms;if(gotas.visible){ug.tg.value+=dt;ug.alto.value=r.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));if(ug.tg.value>1.6)gotas.visible=false}
  /* luz y agua */
  const a=A.s,b=B.s;col(u.cima,a[0],b[0],f);col(u.horiz,a[1],b[1],f);col(u.hondo,a[2],b[2],f);col(u.claro,a[3],b[3],f);col(u.solC,a[4],b[4],f);u.solA.value=mix(a[5],b[5],f);u.solR.value=mix(a[6],b[6],f);u.noche.value=mix(a[7],b[7],f);
  const est=mar?limita(1-Math.abs(p-10)*1.6):0;u.onda.value.set(x,z,.07+est*.3+pulso*.16,mix(.2,.045,est));
  losas.forEach((o,j)=>{o.visible=mar&&p>1.5&&p<10.6;const c=suave(1.35-Math.abs(p-3-j)),y0=ola(o.position.x,o.position.z,t);o.position.y=mix(-1.6,3.9,c)+y0*.5;o.rotation.set(Math.sin(t*.7+j)*.03,(movil?0:-.28)*c+Math.sin(t*.5+j*2)*.05+(1-c)*.5*(j%2?1:-1),Math.sin(t*.6+j*1.3)*.035+(1-c)*.12*(j%2?1:-1))});
  const sal=suave((p-.12)*1.5);luna.visible=mar&&p<1.95&&sal>0;luna.position.y=mix(-14,11,sal);
  /* en reposo ante una puerta se prepara su mundo, para que la zambullida no espere */
  if(mar&&p%1===0&&p!==pPrev){pPrev=p;const k=porAncla(viaje?.parada()?.dataset.id);if(k)setTimeout(()=>pagina(k).then(m=>{if(!viajando){prepara(k,m);hundidoDe(k)}}).catch(()=>{}),350)}
  TIT.forEach(o=>{const n=o.n,s=n?suave((p-n+.88)*1.5):1;o.g.visible=o.w===cual&&s>0&&p<n+.9;o.g.position.y=mix(-o.g.al*.6,o.g.al/2-.75,s)});
  for(const k in MUNDOS){const M=MUNDOS[k],n=M.piezas?.length;if(!n)continue;const aqui=k===cual;
    M.piezas.forEach((o,j)=>{o.visible=aqui&&p>.15&&p<n+1.6;if(!o.visible)return;const c=suave(1.35-Math.abs(p-1-j)),y0=ola(o.position.x,o.position.z,t);o.position.y=mix(o.disco?-5.2:-4.6,o.disco?(movil?4.2:4.6):movil?3.6:5.1,c)+y0*.4;o.rotation.set(Math.sin(t*.7+j)*.025,(movil?-.1:-.34)*c+Math.sin(t*.5+j*2)*.05+(1-c)*.5*(j%2?1:-1),Math.sin(t*.6+j*1.3)*.025+(1-c)*.12*(j%2?1:-1))});
    if(M.fig){const f=M.fig,F=M.tit[1],cs=suave((p-n-.3)*1.5);f.visible=aqui&&cs>0&&!(movil&&H<720);if(f.visible){f.position.set(F.x+(movil?1.5:F.g.an*.42),mix(-6,movil?F.g.al+.9:7.6,cs)+Math.sin(t*1.2)*.15,F.z-3);f.scale.setScalar(movil?.5:1);f.rotation.z=Math.sin(t*.9)*.05}}}
  cielo.position.set(ojo.x,0,ojo.z);agua.position.set(ojo.x,0,ojo.z);u.ojo.value.copy(ojo);u.t.value=t;
  u.espejo.value=1;mundo.scale.y=-1;agua.visible=false;r.setRenderTarget(rt);r.render(escena,cam);
  u.espejo.value=0;mundo.scale.y=1;agua.visible=true;r.setRenderTarget(null);r.render(escena,cam);
  if(bajo){u.ojo.value.copy(camB.position);r.autoClear=false;r.clearDepth();r.render(capa,camB);r.autoClear=true}
  ritmo();
},{larga:3000,corta:1500});

/* ---- Viajar entre mundos sin recargar ---- */
const anima=(ms,f)=>quieto?(f(1),Promise.resolve()):new Promise(ok=>{let k=0,a=performance.now();const m=t=>{k=limita(k+limita(t-a,0,250)/ms/LENTO);a=t;f(k);k<1?requestAnimationFrame(m):ok()};requestAnimationFrame(m)});
const tramo=(m,a,b)=>limita((m-a)/(b-a)),sal3=x=>1-(1-x)**3,io=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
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
    bajo=m>760&&m<3500;ub.A.value=mix(-.15,1.15,io(tramo(m,820,1560)));ub.B.value=mix(-.15,1.15,io(tramo(m,2620,3400)));
    buzo(m<2500?mix(1.3,.52,sal3(tramo(m,1150,2100)))-.04*tramo(m,2100,2500):mix(.48,-.45,tramo(m,2500,3050)**2),tramo(m,900,3200),true);
    if(m>=2000){zam=-1;pasa();llegada=1-sal3(tramo(m,2600,4000))}
    if(m>3000)una(2,()=>{oculto=false;salto=11;vs=-5})});
  else await anima(3900,x=>{const m=x*3900;
    /* subir: despega, atraviesa el agua hacia arriba y asoma en el mar */
    if(m<1900){llegada=tramo(m,0,1250)**2;if(m>60)una(1,()=>{despega=true;salto=.01;vs=24});if(m>800)oculto=true}
    bajo=m>420&&m<3250;ub.B.value=mix(1.15,-.15,io(tramo(m,480,1260)));ub.A.value=mix(1.15,-.15,io(tramo(m,2420,3160)));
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
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open],.lang-list.open')&&!e.target.closest?.('.lang,dialog'))document.querySelector('#mar .salida')?.click()});
/* El propio icono también es la entrada */
const rayo=new T.Raycaster(),pt=new T.Vector2();
const tocada=e=>{if(cual!=='mar'||viajando||e.target.closest('a,button,.panel,summary,dialog,.lang'))return;const s=viaje.parada(),k=porAncla(s?.dataset.id);if(!k)return;pt.set(e.clientX/W*2-1,1-e.clientY/H*2);rayo.setFromCamera(pt,cam);return rayo.intersectObject(k==='gg'?luna:losas[ks.indexOf(s.dataset.app)]).length?s.querySelector('a.boton'):undefined};
addEventListener('click',e=>tocada(e)?.click());
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')document.body.style.cursor=tocada(e)?'pointer':''});
if(cual!=='mar')setTimeout(()=>pagina('mar').catch(()=>{}),1500);if(location.hash==='#avisame')avisar();

export const arranca=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
