/* El recorrido va de parada en parada: cada gesto reproduce la animación entera hasta la siguiente */
import {gestos} from './pasos.js';
export const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches||location.search.includes('quieto');
export const limita=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const suave=x=>{x=limita(x);return x*x*x*(x*(x*6-15)+10)};
export function recorrido(pinta,{curva=x=>x,larga=2400,corta=1300,bucle=false}={}){
  let ps=[...document.querySelectorAll('#mar .parada')],N=ps.length,bloqueo=false;const raiz=document.documentElement;
  const deHash=h=>h?ps.findIndex(s=>[s.dataset.id,...s.dataset.alias.split(' ')].includes(h.slice(1))):-1;
  let i=Math.max(0,deHash(location.hash)),p=i,v=null,espera=null,antes=0,activa=-1;
  scrollTo(0,0);history.scrollRestoration='manual';
  const lanza=(a,b)=>{v={a,b,t:0,d:ps[a].matches('.corta')&&ps[b%N].matches('.corta')?corta:larga}};
  function ir(n){
    n=limita(n,0,bucle?N:N-1);if(v){espera=n;return}if(n===i)return;
    if(quieto){i=p=n%N;return}
    /* salto largo (menú): se vuela directo al destino, sin pasar por las paradas de en medio */
    if(Math.abs(n-i)>1&&n!==N){v={a:i,b:n,t:0,d:2900,vuelo:true};return}
    lanza(i,n);
  }
  gestos({ocupado:()=>!!v||bloqueo,mover:m=>ir(m==='ini'?0:m==='fin'?N-1:i+m)});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||a.pathname.replace(/index\.html$/,'')!==location.pathname.replace(/index\.html$/,'')||a.host!==location.host)return;const n=deHash(a.hash);if(n<0)return;e.preventDefault();if(bloqueo)return;history.replaceState(null,'',a.hash);ir(n)});
  addEventListener('hashchange',()=>{const n=deHash(location.hash);if(n>=0&&!bloqueo)ir(n)});
  const marco=t=>{const real=Math.min(t-antes,250),dt=Math.min(real/1000,.05);antes=t;
    let w=null;if(v){v.t+=real;const f=limita(v.t/v.d);if(v.vuelo){w={a:v.a,b:v.b,f};p=f<.5?v.a:v.b}else p=v.a+(v.b-v.a)*curva(f);if(f===1){i=v.b%N;p=i;v=w=null;if(espera!==null){const n=espera;espera=null;ir(n)}}}
    const c=bloqueo?-1:v?(w?w.f>.84?v.b:w.f<.03?v.a:-1:Math.abs(p-v.b)<.1?v.b%N:Math.abs(p-v.a)<.04?v.a:-1):i;
    if(c!==activa){ps[activa]?.classList.remove('activa');ps[c]?.classList.add('activa');activa=c}
    pinta(p,quieto?2:t/1000,dt,w);requestAnimationFrame(marco)};
  requestAnimationFrame(t=>{marco(t);setTimeout(()=>raiz.classList.add('listo'),80)});
  return{volver:()=>ir(bucle?N:0),parada:()=>v?null:ps[i],activa:()=>ps[activa],indice:()=>activa,bloquea:b=>{bloqueo=b},
    /* el <main> ha cambiado: se vuelve a leer el recorrido y se entra por la parada pedida */
    cambia(h){ps.forEach(s=>s.classList.remove('activa'));ps=[...document.querySelectorAll('#mar .parada')];ps.forEach(s=>s.classList.remove('activa'));N=ps.length;v=null;espera=null;activa=-1;i=p=Math.max(0,deHash(h))}};
}
