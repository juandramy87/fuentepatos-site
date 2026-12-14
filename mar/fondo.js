/* El fondo de la fuente: donde viven los mundos de las apps. Suelo de losas con la luz del agua,
   la superficie vista desde abajo, rayos, monedas de los deseos y burbujas */
const LUZ=`float luz(vec2 p){vec2 q=mod(p*.55,6.2832)-250.,i=q;float c=1.,s=t*.55+3.;for(int n=0;n<3;n++){float k=s*(1.-3.5/float(n+1));i=q+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(q.x/(sin(i.x+k)/.005),q.y/(cos(i.y+k)/.005)));}c=1.17-pow(c/3.,1.4);return clamp(pow(abs(c),8.),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}`;
export function fondo(T,{mat}){
  const g=new T.Group(),pon=(geo,m,o=0)=>{const x=new T.Mesh(geo,m);x.frustumCulled=false;x.renderOrder=o;g.add(x);return x};
  const agua=pon(new T.SphereGeometry(600,48,32),mat('varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',`varying vec3 d;uniform float t;uniform vec3 cima,hondo,claro;${LUZ}
void main(){vec3 n=normalize(d),cr=vec3(.98,.973,.945),c=mix(claro,mix(cima,cr,.15),smoothstep(.02,.62,n.y));
float u=max(n.y,.001);vec2 p=n.xz/u*9.;float l=luz(p*.5)*smoothstep(.1,.5,u);c=mix(c,cr,l*.75);
float a=atan(n.x,-n.z)+n.y*.35,r=sin(a*17.+t*.35)*.5+sin(a*31.-t*.27)*.3+sin(a*53.+t*.5)*.2;c+=cr*smoothstep(.15,.95,r)*smoothstep(-.02,.45,n.y)*.2;
gl_FragColor=vec4(c,1.);}`,{},{depthWrite:false}),-1);
  const sg=new T.PlaneGeometry(900,900);sg.rotateX(-Math.PI/2);
  const suelo=pon(sg,mat('varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',`varying vec3 w;uniform float t;uniform vec3 ojo,hondo,claro;uniform vec4 sombra;${LUZ}
void main(){vec2 p=w.xz;float lejos=length(w-ojo),f=exp(-lejos*.016);vec3 cr=vec3(.98,.973,.945),c=mix(hondo,claro,.42);
/* losas al tresbolillo */
vec2 q=p/9.;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),e=abs(fract(q)-.5);c*=.92+.14*h(id);float an=fwidth(q.y)+fwidth(q.x);c=mix(c,hondo,smoothstep(.5-.018-an,.5-.01,max(e.x,e.y))*.6*f);
/* monedas */
vec2 m=p/3.4,k=floor(m);float s=h(k+9.);vec2 o=(fract(m)-.5-(vec2(h(k+3.),h(k+7.))-.5)*.5)*3.4;float r=length(o),b=fwidth(r)+.01;if(s>.87){c=mix(c,hondo,.5*smoothstep(.62+b,.5,length(o-vec2(.1,.12))));vec3 oro=mix(vec3(.91,.66,.17),vec3(1.,.855,.33),step(.1,abs(r-.36)));c=mix(c,oro,smoothstep(.5+b,.5-b,r));}
c*=1.-.45*smoothstep(sombra.z,0.,length((p-sombra.xy)));
c=mix(c,cr,luz(p*.42)*.6*f);c=mix(claro,c,smoothstep(0.,.75,f));gl_FragColor=vec4(c,1.);}`,{sombra:{value:new T.Vector4(0,0,3.2,0)}}));
  /* burbujas sueltas alrededor de la cámara y las que va soltando el pato */
  const N=130,E=34,va=new Float32Array(N*4),bg=new T.BufferGeometry();for(let i=0;i<N;i++)va.set([(i*.618034)%1,(i*.754877)%1,(i*.569840)%1,i<N-E?0:1],i*4);
  bg.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));bg.setAttribute('va',new T.BufferAttribute(va,4));
  const un={alto:{value:800},pico:{value:new T.Vector3()}},bur=new T.Points(bg,mat(`uniform float t,alto;uniform vec3 ojo,pico;attribute vec4 va;varying float v;void main(){vec3 q;float r;if(va.w<.5){vec3 b=vec3(70.,26.,70.);q=va.xyz*b+vec3(sin(t*.8+va.x*40.)*.5,t*(1.1+va.y*1.4),0.);q.xz=mod(q.xz-ojo.xz,b.xz)-b.xz*.5+ojo.xz;q.y=mod(q.y,b.y);r=.07+.2*fract(va.x*9.);v=.75;}else{float k=fract(t*.42+va.x);q=pico+vec3((va.y-.5)*(.4+k*1.8)+sin(t*4.+va.x*30.)*.12,k*9.,(va.z-.5)*(.4+k*1.8));r=.05+.13*va.z;v=1.-k;}
vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;float z=max(-m.z,.1);v*=smoothstep(3.,8.,z);gl_PointSize=alto*r*2./z;}`,
  `varying float v;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);if(d>1.)discard;float a=smoothstep(1.,.9,d)*(.14+.75*smoothstep(.6,.97,d))+smoothstep(.22,.1,length(q-vec2(-.35,-.38)))*.9;gl_FragColor=vec4(.98,1.,.96,clamp(a,0.,1.)*v);}`,un,{transparent:true,depthWrite:false}));bur.frustumCulled=false;bur.renderOrder=3;g.add(bur);
  return{g,pinta(ojo,th,pato,alto){agua.position.copy(ojo);agua.rotation.y=th;suelo.position.set(ojo.x,0,ojo.z);suelo.material.uniforms.sombra.value.set(pato.position.x,pato.position.z,3.4,0);un.alto.value=alto;un.pico.value.copy(pato.position);un.pico.value.y+=.6}};
}
