/* La fuente del logo en 3D. Medidas sacadas del dibujo: pilón octogonal, columna, taza, cruz y dos chorros.
   El agua del recorrido es la del pilón: todo gira alrededor de la columna, que está en (0,0) */
export const PILON=150,CAIDA=28,ALTO=37;
export function fuente(T,{mat,VS,CORTE,u}){
  const g=new T.Group(),centro=new T.Group(),frente=new T.Group();g.add(centro);centro.add(frente);
  /* De día, trazo marino y piedra crema; de noche, los colores de la versión oscura del logo */
  const pinta=(c,x='')=>mat(VS,`uniform float espejo,osc,t,bruma;uniform vec3 horiz,claro;varying vec2 vUv;varying vec3 vP,vN;void main(){${CORTE}vec3 N=normalize(vN);float l=.5+.5*dot(N,normalize(vec3(-.35,.8,.45)));vec3 tinta=mix(vec3(.036,.204,.502),vec3(.596,.792,1.),osc),piedra=mix(vec3(.98,.973,.945),vec3(.16,.26,.45),osc),c;${c}c=mix(c,mix(horiz,claro,${x==='1.'?'.6':'.0'}),bruma*${x==='1.'?'1.3':x||'.0'});gl_FragColor=vec4(c,1.);}`);
  const tinta=pinta('c=tinta*(.86+.3*l);','.25'),obra=pinta('c=tinta*(.86+.3*l);','1.'),canto=pinta('c=mix(piedra*vec3(.9,.865,.82),piedra,smoothstep(.45,.9,l));'),dentro=pinta('c=mix(piedra*vec3(.92,.89,.85),piedra,smoothstep(.0,1.,vUv.y));','.6');
  const pon=(geo,m,d=g)=>{const o=new T.Mesh(geo,m);o.frustumCulled=false;d.add(o);return o};
  const V=p=>p.map(([x,y])=>new T.Vector2(x,y)),k8=1/Math.cos(Math.PI/8);
  const oct=p=>{const q=new T.LatheGeometry(V(p.map(([x,y])=>[x*k8,y])),8,Math.PI/8).toNonIndexed();q.computeVertexNormals();return q};
  const B=14,h=7.5,s=-26;
  pon(oct([[PILON,-3],[PILON,h],[PILON+B,h],[PILON+B,s],[0,s]]),canto);
  /* trazo del dibujo en cada arista, todo en una sola malla para que pese poco */
  const trozos=[],junta=(geo,x=0,y=0,z=0)=>{const q=geo.index?geo.toNonIndexed():geo;q.translate(x,y,z);trozos.push(q)};
  const aro=(x,y,q)=>junta(oct([[x-q,y-q],[x+q,y-q],[x+q,y+q],[x-q,y+q],[x-q,y-q]]));
  aro(PILON,h,.75);aro(PILON+B,h,1.1);aro(PILON+B,s,1.1);
  for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;for(const[x,y0,y1,q]of[[PILON+B,s,h,1.1],[PILON,-3,h,.55]])junta(new T.CylinderGeometry(q,q,y1-y0,6),Math.sin(a)*x*k8,(y0+y1)/2,Math.cos(a)*x*k8)}
  {const geo=new T.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const l=trozos.map(q=>q.attributes[k].array),v=new Float32Array(l.reduce((s,a)=>s+a.length,0));let i=0;for(const a of l){v.set(a,i);i+=a.length}geo.setAttribute(k,new T.BufferAttribute(v,n))}pon(geo,tinta)}
  /* columna y taza */
  pon(new T.LatheGeometry(V([[7.2,-4],[7.1,0],[6.4,3],[5.6,9],[4.9,18.4],[5.9,18.7],[6.5,19.7],[6.2,20.9],[5.6,21.3],[9,21.7],[13.5,22.8],[17.8,24.4],[20.8,26.1],[22,27.2],[21.9,27.9],[21.2,28.1],[20.4,27.7]]),72),obra,centro);
  pon(new T.LatheGeometry(V([[0,25.6],[8,25.8],[15,26.5],[20.5,27.75]]),72),dentro,centro);
  /* cruz: siempre de cara, como en el logo */
  const f=new T.Shape(),a=1.35,b=4.4,y0=25.4,y1=31.1,y2=33.8,y3=ALTO;[[-a,y0-6],[a,y0-6],[a,y1],[b,y1],[b,y2],[a,y2],[a,y3],[-a,y3],[-a,y2],[-b,y2],[-b,y1],[-a,y1]].forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));
  const cz=new T.ExtrudeGeometry(f,{depth:1.7,bevelEnabled:true,bevelSize:.3,bevelThickness:.3,bevelSegments:3});cz.translate(0,0,-.85);const cruz=pon(cz,obra,frente);
  /* chorros: parábola desde el borde de la taza, con el agua corriendo por dentro */
  const curva=new T.CatmullRomCurve3(Array.from({length:14},(_,i)=>{const k=i/13;return new T.Vector3(20.6+7.4*Math.sin(k*Math.PI/2)**.9,27.9-29.4*k**1.9,0)})),tubo=new T.TubeGeometry(curva,40,1,12);
  const agua=mat(`uniform float espejo,t;varying vec2 vUv;varying vec3 vP,vN;void main(){vUv=uv;vec3 q=position+normal*(.45+.32*uv.x+.13*sin(uv.x*26.-t*11.+uv.y*6.283)+.08*sin(uv.x*51.-t*17.));vec4 p=modelMatrix*vec4(q,1.);vP=p.xyz;vP.y*=espejo>.5?-1.:1.;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
  `uniform float espejo,t,osc;uniform vec3 claro,ojo;varying vec2 vUv;varying vec3 vP,vN;void main(){${CORTE}vec3 V=normalize(ojo-vP);float b=1.-abs(dot(normalize(vN),V)),r=sin(vUv.y*18.85+sin(vUv.x*9.-t*5.)*.8),q=sin(vUv.x*34.-t*13.+r);vec3 c=mix(claro,vec3(.98,.973,.945),smoothstep(.55,.95,b)*.75);c=mix(c,vec3(.98,.973,.945),smoothstep(.72,1.,r*.6+q*.4)*.6);c=mix(c,vec3(.98,.973,.945),smoothstep(.93,1.,vUv.x)*.7);gl_FragColor=vec4(c,1.);}`);
  pon(tubo,agua,frente);const c2=pon(tubo,agua,frente);c2.rotation.y=Math.PI;
  /* gotas que saltan donde caen los chorros */
  const N=56,va=new Float32Array(N*4),gg=new T.BufferGeometry();for(let i=0;i<N;i++){const an=i*2.39996;va.set([i%2?1:-1,an,(i*.618)%1,1.6+((i*.377)%1)*2.4],i*4)}gg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));gg.setAttribute('va',new T.BufferAttribute(va,4));
  const altoPx={value:800},gotas=new T.Points(gg,mat(`uniform float t,altoPx,espejo;attribute vec4 va;void main(){float k=fract(t*.9+va.z),v=va.w;vec3 q=vec3(va.x*${CAIDA}.+cos(va.y)*(1.+k*v*1.1),k*(1.-k)*v*4.2,sin(va.y)*(1.+k*v*1.1));vec4 m=viewMatrix*modelMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=altoPx*(.16+.2*fract(va.z*7.))*(1.-k*.5)/max(-m.z,.1)*(1.-step(.5,espejo));}`,
  `uniform vec3 claro;void main(){vec2 q=gl_PointCoord-.5;if(length(q)>.5)discard;gl_FragColor=vec4(mix(claro,vec3(.98,.973,.945),.75),1.);}`,{altoPx}));gotas.frustumCulled=false;frente.add(gotas);
  return{g,gira(az,px,esc,cerca){cruz.position.y=cerca*5.4;centro.scale.setScalar(esc);frente.rotation.y=az;altoPx.value=px*esc;u.chorro.value.set(Math.cos(az)*CAIDA*esc,-Math.sin(az)*CAIDA*esc);u.aro.value=esc}};
}
