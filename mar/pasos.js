/* Un gesto = una escena, en vertical o en horizontal: hacia arriba o hacia la izquierda se avanza. Avisa con +1/-1 (o 'ini'/'fin') y absorbe la inercia del trackpad */
export function gestos({mover,ocupado,libre=''}){
  let ult=0,fuerza=0;
  /* Con el formulario o la lista de idiomas, mandan ellos */
  const ajeno=e=>e.target.closest?.('dialog,input,textarea,select,.lang');
  /* Una ficha más alta que su hueco conserva su propio scroll */
  const interior=(el,dy)=>{const p=el.closest?.('.panel');return p&&p.scrollHeight>p.clientHeight+2&&(dy>0?p.scrollTop+p.clientHeight<p.scrollHeight-1:p.scrollTop>0)};
  addEventListener('wheel',e=>{
    if(e.ctrlKey||ajeno(e))return;const k=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1,lado=Math.abs(e.deltaX)>Math.abs(e.deltaY),dy=(lado?e.deltaX:e.deltaY)*k;if(!lado&&interior(e.target,dy))return;e.preventDefault();
    const n=Math.abs(dy),hueco=e.timeStamp-ult,antes=fuerza;ult=e.timeStamp;fuerza=n;
    if(ocupado()||n<4)return;
    /* gesto nuevo: hubo pausa, acelera de golpe o es un clic de rueda de ratón */
    if(hueco>140||n>antes*1.5+6||n>=90)mover(Math.sign(dy));
  },{passive:false});
  let y0=null,x0=0,hecho=false,el=null;
  addEventListener('touchstart',e=>{el=e.target;y0=e.touches.length>1||ajeno(e)||(libre&&el.closest(libre))?null:e.touches[0].clientY;x0=e.touches[0].clientX;hecho=false},{passive:true});
  addEventListener('touchmove',e=>{if(y0===null)return;const dy=y0-e.touches[0].clientY,dx=x0-e.touches[0].clientX;const lado=Math.abs(dx)>Math.abs(dy),d=lado?dx:dy;if(!hecho&&!lado&&interior(el,dy))return;if(e.cancelable)e.preventDefault();
    if(!hecho&&Math.abs(d)>28){hecho=true;if(!ocupado())mover(Math.sign(d))}},{passive:false});
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||ajeno(e))return;const k=e.key;if(k===' '&&e.target.closest('a,button,summary'))return;
    const m={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1,Home:'ini',End:'fin',' ':e.shiftKey?-1:1}[k];if(!m)return;e.preventDefault();if(!ocupado()&&!e.repeat)mover(m)});
}
