/* Los letreros son piedras de verdad: salen del agua, flotan y se reflejan. El texto sigue siendo HTML,
   pegado encima con la misma perspectiva que la piedra y cortado por la línea de agua */
export function cartel(T,{mat,VS,CORTE,mundo,ola,quieto,u}){
  const PIE=16,HONDO=150,m=new T.Mesh(new T.BufferGeometry(),mat(VS.replace('vUv=uv;','vUv=position.xy;').replace('vN=normalize(mat3(modelMatrix)*normal)','vN=normal'),`uniform float espejo;uniform vec2 dim;uniform vec3 cara,trazo;varying vec2 vUv;varying vec3 vP,vN;void main(){${CORTE}vec2 q=abs(vUv-dim*.5)-dim*.5+28.;float d=min(max(q.x,q.y),0.)+length(max(q,0.))-28.,e=fwidth(d);vec3 c=mix(cara,trazo,smoothstep(-5.5-e,-5.5+e,d));if(abs(vN.z)<.5)c=trazo;gl_FragColor=vec4(c,1.);}`,{dim:{value:new T.Vector2(1,1)},cara:{value:new T.Color()},trazo:{value:new T.Color()}}));
  m.matrixAutoUpdate=false;m.frustumCulled=false;m.visible=false;mundo.add(m);
  const cam=new T.PerspectiveCamera(),P=new T.Vector3(),fw=new T.Vector3(),Q=new T.Matrix4(),R=new T.Matrix4(),S=new T.Matrix4(),V=new T.Matrix4(),eu=new T.Euler(0,0,0,'YXZ');
  let el=null,w=0,h=0,s=1,giro=0,e=0,v=0,sube=false,medir=false;const ro=new ResizeObserver(()=>{medir=true});
  function forma(){
    const a=new T.Shape(),q=28,H=h+PIE+HONDO;a.moveTo(q,0);a.lineTo(w-q,0);a.quadraticCurveTo(w,0,w,q);a.lineTo(w,H);a.lineTo(0,H);a.lineTo(0,q);a.quadraticCurveTo(0,0,q,0);
    m.geometry.dispose();m.geometry=new T.ExtrudeGeometry(a,{depth:30,bevelEnabled:false,curveSegments:10});m.geometry.translate(0,0,-30.5);m.material.uniforms.dim.value.set(w,H);
  }
  function planta(pose,W,Hp,fov,movil){
    w=el.offsetWidth;h=el.offsetHeight;forma();
    cam.fov=fov;cam.aspect=W/Hp;cam.updateProjectionMatrix();cam.position.copy(pose.ojo);cam.up.set(0,1,0);cam.lookAt(pose.mira);cam.updateMatrixWorld();cam.getWorldDirection(fw);
    const lado=movil?(W-w)/2:Math.min(64,Math.max(18,W*.04)),bajo=movil?14:30;
    P.set((lado+w/2)/W*2-1,bajo/Hp*2-1,.5).unproject(cam).sub(cam.position);if(P.y>-.02)P.y=-.02;P.multiplyScalar(-cam.position.y/P.y);
    s=2*P.dot(fw)*Math.tan(fov*Math.PI/360)/Hp;P.add(cam.position);giro=Math.atan2(-fw.x,-fw.z)+(movil?.02:.07);
  }
  return{
    /* toca: panel de la parada en la que se está (o null). reposo: cámara de esa parada. vaiven: lo que se mueve la cámara en reposo */
    pinta({toca,reposo,vaiven,cam:c,W,H,fov,movil,t,dt,cambio}){
      if(toca!==el&&(e<=.001||!el)){if(el){el.classList.remove('flota');ro.unobserve(el)}el=toca;e=v=0;if(el){const ini=el.parentElement.dataset.id==='inicio';m.material.uniforms.cara.value.set(ini?'#093480':'#faf8f1');m.material.uniforms.trazo.value.set(ini?'#faf8f1':'#093480');el.classList.add('flota');ro.observe(el);planta(reposo,W,H,fov,movil)}}
      const va=toca===el&&!!el;if(va&&!sube)u.golpe.value.set(P.x,P.z,1);sube=va;
      if(!el){m.visible=false;return}
      if(va&&(cambio||medir)){medir=false;if(cambio||el.offsetHeight!==h||el.offsetWidth!==w)planta(reposo,W,H,fov,movil)}
      if(quieto)e=va?1:0;else if(va){for(let i=0;i<2;i++){v+=((1-e)*95-v*13)*dt/2;e+=v*dt/2}}else{v=Math.min(v,0)-30*dt;e=Math.max(0,e+v*dt)}
      const alto=(h+PIE)*s,y=ola(P.x,P.z,t)+(e-1)*(alto+.25);
      eu.set((1-e)*-.28+Math.sin(t*.9)*.006,giro,Math.sin(t*.7)*.007+(1-e)*.05);
      Q.makeRotationFromEuler(eu);R.makeTranslation(P.x+vaiven.x*.85,y,P.z+vaiven.z*.85).multiply(Q).multiply(S.makeScale(s,-s,s)).multiply(Q.makeTranslation(-w/2,-(h+PIE),0));
      m.matrix.copy(R);m.matrixWorldNeedsUpdate=true;m.visible=true;
      /* misma matriz, en píxeles de pantalla */
      c.updateMatrixWorld();V.set(W/2,0,0,W/2,0,-H/2,0,H/2,0,0,1,0,0,0,0,1).multiply(c.projectionMatrix).multiply(Q.copy(c.matrixWorld).invert()).multiply(R);
      const a=V.elements,k=1/a[15];if(k>0){const f=i=>(a[i]*k).toFixed(7);el.style.transform=`matrix3d(${f(0)},${f(1)},0,${f(3)},${f(4)},${f(5)},0,${f(7)},0,0,1,0,${f(12)},${f(13)},0,1)`}
      const corte=-((y-ola(P.x,P.z,t))/s)-PIE+3;el.style.clipPath=corte>0?`inset(0 0 ${Math.min(h,corte).toFixed(1)}px 0)`:'none';
      el.style.opacity=k>0&&e>.02?1:0;el.style.pointerEvents=va&&e>.6?'auto':'none';
    }};
}
