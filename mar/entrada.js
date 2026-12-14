/* Entrada del mar 3D. La página normal se queda entera debajo: de ella salen todos los textos (ya traducidos).
   Si el navegador no puede con el 3D, o falla la carga, se quita el mar y se ve la página normal. */
const raiz=document.documentElement,V='5';
export const ASSETS=new URL('../assets/',import.meta.url).href;
const L=raiz.dataset.paginaIdioma||'es';
/* Textos que solo existen en el mar: volver, siguiente, cerrar */
const PROPIOS={es:['Volver a la fuente','Siguiente mundo','Cerrar','Ampliar captura'],en:['Back to the fountain','Next world','Close','Enlarge screenshot'],de:['Zurück zum Brunnen','Nächste Welt','Schließen','Screenshot vergrößern'],fr:['Retour à la fontaine','Monde suivant','Fermer','Agrandir la capture'],it:['Torna alla fontana','Prossimo mondo','Chiudi','Ingrandisci schermata'],pt:['Voltar à fonte','Mundo seguinte','Fechar','Ampliar captura'],'pt-BR':['Voltar à fonte','Próximo mundo','Fechar','Ampliar captura'],ru:['Назад к фонтану','Следующий мир','Закрыть','Увеличить снимок'],zh:['回到喷泉','下一个世界','关闭','放大截图'],ja:['噴水に戻る','次の世界','閉じる','画像を拡大'],ko:['분수로 돌아가기','다음 세계','닫기','화면 크게 보기']}[L];
export const CERRAR=PROPIOS[2];

export const PAGS={mar:'',ss:'sneaker-shelf',kv:'kit-vault',rb:'racebell',vy:'voy-yo',gg:'grow-greens'};
const BASE=new URL('./',location.href);
const limpia=p=>p.replace(/index\.html$/,'').replace(/\.html$/,'');
export const deRuta=p=>Object.keys(PAGS).find(k=>limpia(p)===BASE.pathname+PAGS[k]);
export const ruta=k=>BASE.pathname+(k==='mar'?'':PAGS[k]+(location.protocol==='file:'||/^(localhost|127\.)/.test(location.hostname)?'.html':''));

/* Qué cuenta cada parada de cada mundo. t: titular, b: bloques (título, texto), f: captura, a: anclas de la página normal */
const MUNDOS={
ss:{ini:['ss_h1','ss_sub','ss_pill','ss_explore'],sig:['kv','app-kitvault','Kit Vault'],ancla:'app-sneakershelf',figura:'zapatilla-pato',
  p:[['coleccion','ss_feat_title',[['ss_f1t','ss_f1s'],['ss_f3t','ss_f3s']],'01-coleccion-detalle','funciones capturas'],['valor','ss_f2t',[[0,'ss_f2s'],['ss_f4t','ss_f4s']],'08-valor'],['lanzamientos','ss_drops_title',[[0,'ss_drops_p'],['ss_drops_t1','ss_drops_s1']],'11-drops'],['wishlist','ss_drops_t2',[[0,'ss_drops_s2']],'12-wishlist']],fin:['ss_end_title','ss_end_p','ss_disclaimer']},
kv:{ini:['kv_h1','kv_sub','ss_pill','ss_explore'],sig:['rb','app-racebell','Racebell'],ancla:'app-kitvault',figura:'camiseta-pato',
  p:[['detalles','kv_feat_title',[['kv_f1t','kv_f1s']],'2-ficha','funciones'],['vitrina','kv_f2t',[[0,'kv_f2s'],['kv_f4t','kv_f4s']],'1-coleccion','capturas'],['precios','kv_price_title',[['kv_price_t1','kv_price_s1'],['kv_price_t2','kv_price_s2']],'4-valor'],['cifras','kv_f3t',[[0,'kv_f3s']],'5-stats']],fin:['kv_end_title','kv_end_p','kv_disclaimer']},
rb:{ini:['rb_h1','rb_sub','ss_pill','ss_explore'],sig:['vy','app-voyyo','¡Voy yo!'],ancla:'app-racebell',figura:'pato-corredor',
  p:[['calendario','rb_feat_title',[['rb_f1t','rb_f1s'],['rb_f2t','rb_f2s']],'finde','funciones capturas'],['cerca','rb_f4t',[[0,'rb_f4s'],['rb_f3t','rb_f3s']],'cerca'],['inscripciones','rb_su_title',[['rb_su_t1','rb_su_s1']],'plazos'],['oficial','rb_su_t2',[[0,'rb_su_s2']],'mis']],fin:['rb_end_title','rb_end_p','rb_disclaimer']},
vy:{ini:['vy_h1','vy_sub','ss_pill','ss_explore'],sig:['gg','juegos','Grow Greens'],ancla:'app-voyyo',figura:'zorrito',
  p:[['tareas','vy_feat_title',[['vy_f1t','vy_f1s'],['vy_f2t','vy_f2s']],'tareas','funciones'],['mascotas','vy_pet_title',[[0,'vy_pet_p']],'mascotas'],['equipo','vy_team_title',[[0,'vy_team_p']],'equipo'],['padres','vy_par_title',[['vy_par_t1','vy_par_s1'],['vy_par_t2','vy_par_s2']],'hoy']],fin:['vy_end_title','vy_end_p','vy_disclaimer']},
gg:{ini:['h1','gg_tagline','gg_look','gg_explore'],sig:['ss','app-sneakershelf','Sneaker Shelf'],ancla:'juegos',
  p:[['concepto','gg_dir_title',[['c1t','c1p']]],['detalles','c2t',[[0,'c2p']],0,'arte'],['plan','c3t',[[0,'c3p']]]],fin:['gg_end_title',0,'gg_caption2']}};

const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(d,k)=>d.querySelector(`body [data-i18n="${k}"]:not(#mar *)`);
/* Texto limpio de una clave: sin flechas ni saltos de línea */
const plano=e=>{if(!e)return'';const c=e.cloneNode(true);c.querySelectorAll('br').forEach(b=>b.replaceWith(' '));return c.textContent.replace(/[↗↓←→↑]/g,'').replace(/[ \t\r\n]+/g,' ').replace(/\s*\+$/,'').replace(/([\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]) (?=[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef])/g,'$1').trim()};
const tx=(d,k)=>esc(plano(k==='h1'?d.querySelector('h1:not(#mar *)'):el(d,k)));
const href=(e,u)=>e?esc(new URL(e.getAttribute('href'),u).href):'#';
const pon=(t,k,h)=>h?`<${t}${k?` class="${k}"`:''}>${h}</${t}>`:'';
const parada=(id,alias,corta,h)=>`<section class="parada${corta?' corta':''}" data-id="${id}" data-alias="${alias||''}"${/^app-/.test(id)?` data-app="${id.slice(4)}"`:''}>${h}</section>`;
const pie=(d,u,fuera='')=>`<div class="pie">${fuera}${[...d.querySelectorAll('footer:not(#mar *) .legal-links a')].map(a=>`<a href="${href(a,u)}">${esc(plano(a))}</a>`).join('')}<span>${tx(d,'footer_note')}</span></div>`;

function paradasMar(d,u){
  const g=ruta('gg'),fichas=[...d.querySelectorAll('.app-card:not(#mar *)')].map(c=>{const id=c.querySelector('img').getAttribute('src').match(/apps\/(\w+)\./)[1],a=c.querySelector('.app-link'),s=c.querySelector('.app-soon');
    return parada('app-'+id,'',1,`<div class="panel"><h3>${esc(c.querySelector('h3').textContent)}</h3><p>${esc(plano(c.querySelector('p')))}</p>${a?`<a class="boton" href="${href(c,u)}">${esc(plano(a))}</a>`:`<span class="pronto">${esc(plano(s))}</span>`}</div>`)}).join('');
  return parada('inicio','contenido',0,`<h1>${tx(d,'hero_title')}</h1><div class="panel"><p>${tx(d,'hero_intro')}</p><a class="boton" href="#juegos">${tx(d,'hero_cta')}</a></div>`)
  +parada('juegos','',0,`<h2>${tx(d,'games_title')}</h2><div class="panel"><h3>Grow Greens</h3><p>${tx(d,'gg_tagline')}</p><div class="acciones"><a class="boton" href="${g}">${tx(d,'gg_link')}</a><a class="enlace" href="${g}#avisame">${tx(d,'home_aviso')}</a></div><small>${tx(d,'gg_caption')}</small></div>`)
  +parada('apps','',0,`<h2>${tx(d,'apps_title')}</h2><div class="panel"><p class="lema">${tx(d,'apps_pill')}</p></div>`)+fichas
  +parada('estudio','',0,`<h2>${tx(d,'studio_title')}</h2><div class="panel"><p class="lema">${tx(d,'studio_large')}</p><p>${tx(d,'studio_p1')}</p><p>${tx(d,'studio_p2')}</p></div>`)
  +parada('diario','',0,`<h2>${tx(d,'journal_title')}</h2><div class="panel"><a class="enlace" href="${g}#concepto">${tx(d,'journal_row')}</a><details><summary>${tx(d,'journal_sum')}</summary><p>${tx(d,'journal_p')}</p></details></div>`)
  +parada('contacto','',0,`<h2>${tx(d,'contact_title')}</h2><div class="panel"><p>${tx(d,'contact_p')}</p><a class="boton" href="mailto:contact@fuentepatos.com">${tx(d,'contact_mail')}</a><small>${tx(d,'contact_soon')}</small>${pie(d,u)}</div>`);
}
function paradasMundo(k,d,u){
  const M=MUNDOS[k],[h1,a,b,bot]=M.ini,[ft,fp,fn]=M.fin,fin=d.querySelector('#final'),priv=fin.querySelector('.ss-priv'),mail=fin.querySelector('a.button[href^=mailto]'),est=el(d,'gg_end_cta');
  return parada('inicio','contenido',0,`<h1>${tx(d,h1)}</h1><div class="panel"><p class="lema">${tx(d,a)}</p><p>${tx(d,b)}</p>${k==='gg'?`<small>${tx(d,'pill')}</small>`:''}<a class="boton" href="#${M.p[0][0]}">${tx(d,bot)}</a></div>`)
  +M.p.map(([id,t,bl,f,alias])=>parada(id,alias,1,`<div class="panel"><h2>${tx(d,t)}</h2>${bl.map(([h,p])=>(h?pon('h3','',tx(d,h)):'')+pon('p','',tx(d,p))).join('')}${f&&f!=='mascotas'?`<button type="button" class="enlace" data-amplia>${PROPIOS[3]}</button>`:''}</div>`)).join('')
  +parada('final','avisame',0,`<h2>${tx(d,ft)}</h2><div class="panel">${fp?`<p>${tx(d,fp)}</p>`:''}<div class="acciones"><button type="button" class="boton" data-avisame>${esc(plano(d.querySelector('#avisame [data-i18n=aviso_btn]')))}</button><a class="enlace" href="${ruta('mar')}#${M.sig[1]}">${PROPIOS[1]}: ${M.sig[2]}</a></div><small>${tx(d,fn)}</small><div class="pie">${priv?`<a href="${href(priv,u)}">${esc(plano(priv))}</a>`:''}${mail?`<a href="${href(mail,u)}">${esc(plano(mail))}</a>`:''}${est?`<a href="${ruta('mar')}#estudio">${esc(plano(est))}</a>`:''}</div></div>`);
}
/* Todo lo que se ve de un mundo, a partir de su página normal */
export function monta(k,d){
  const u=new URL(ruta(k),location.href).href,nav=[...d.querySelectorAll('#nav a')].filter(a=>a.dataset.i18n!=='nav_journal'),fotos=MUNDOS[k]?.p.map(p=>p[3]&&d.querySelector(`main#contenido img[src*="/${p[3]}."]`)).filter(Boolean).map(i=>({src:new URL(i.getAttribute('src'),u).href,alt:i.alt,prop:i.getAttribute('height')/i.getAttribute('width'),suelta:/\/mascotas\./.test(i.src)}))||[];
  const t=document.createElement('div');t.innerHTML=`<header class="barra"><a href="${ruta('mar')}#inicio" aria-label="FuentePatos, ${tx(d,'tab_home')}"><img src="${ASSETS}logo.webp" alt="FuentePatos" width="148" height="46"></a><nav aria-label="FuentePatos">${nav.map(a=>`<a href="${ruta('mar')}${new URL(a.href,u).hash}">${esc(plano(el(d,a.dataset.i18n.replace('nav_','tab_'))||a))}</a>`).join('')}</nav></header>${k==='mar'?'':`<a class="salida" href="${ruta('mar')}#${MUNDOS[k].ancla}">${PROPIOS[0]}</a>`}<main>${k==='mar'?paradasMar(d,u):paradasMundo(k,d,u)}</main>`;
  const form=d.querySelector('#avisame:not(#mar *)');let aviso=null;
  if(form){aviso=document.importNode(form,true);aviso.id='mar-avisame';aviso.querySelector('#aviso-email').id='mar-email';aviso.querySelector('label[for]').htmlFor='mar-email';aviso.querySelectorAll('a[href]').forEach(a=>a.href=new URL(a.getAttribute('href'),u).href)}
  const tit=s=>t.querySelector(`[data-id=${s}]>h1,[data-id=${s}]>h2`).textContent;
  return{k,piezas:[...t.children],aviso,fotos,figura:MUNDOS[k]?.figura,titulos:(k==='mar'?['inicio','juegos','apps','estudio','diario','contacto']:['inicio','final']).map(tit),nombre:d.title};
}
/* Cambia lo que se ve por otro mundo */
const caja=document.createElement('div');caja.id='mar';const dialogo=document.createElement('dialog');dialogo.className='aviso';
export function coloca(m){
  document.title=m.nombre;raiz.dataset.mundo=m.k;document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(raiz).getPropertyValue('--cima').trim().replace(/^var.*/,'#009eff'));caja.querySelectorAll(':scope>.barra,:scope>.salida,:scope>main').forEach(e=>e.remove());m.piezas.forEach(p=>caja.append(p));
  const lang=document.querySelector('.lang');if(lang)caja.append(lang);
  dialogo.replaceChildren();if(m.aviso){const x=document.createElement('button');x.type='button';x.className='cierra';x.setAttribute('aria-label',PROPIOS[2]);x.textContent='×';x.onclick=()=>dialogo.close();dialogo.append(x,m.aviso);if(!m.aviso.dataset.lista){m.aviso.dataset.lista=1;window.prepararAviso?.(m.aviso)}}
}
/* Barras de Safari en el iPhone: toman el color de lo que hay pegado a cada borde, pero solo lo miran cuando aparece un elemento nuevo.
   Por eso hay una franja arriba y otra abajo que se renuevan cada vez que cambia el color de la escena */
export const BARRAS=('standalone' in navigator&&navigator.maxTouchPoints>0)||location.search.includes('barras');const franjas={};
export function barras(arriba,abajo){if(!BARRAS)return;raiz.style.backgroundColor=arriba;document.querySelector('meta[name=theme-color]')?.setAttribute('content',arriba);for(const [n,c] of [['arriba',arriba],['abajo',abajo]]){if(franjas[n]?.color===c)continue;const e=document.createElement('i');e.className='franja '+n;e.setAttribute('aria-hidden','true');e.style.backgroundColor=c;e.color=c;caja.append(e);const vieja=franjas[n];if(vieja)setTimeout(()=>vieja.remove(),160);franjas[n]=e}}
export const avisar=()=>{if(dialogo.children.length&&!dialogo.open)dialogo.showModal()};
dialogo.addEventListener('click',e=>{if(e.target===dialogo)dialogo.close()});
document.addEventListener('click',e=>{if(e.target.closest('[data-avisame]'))avisar()});

export const estado={};let dentro=true,iniciado=false;
export function clasica(motivo){
  if(!dentro)return;dentro=false;if(iniciado){const u=new URL(location.href);u.searchParams.set('clasica','');location.replace(u);return}console.info('Mar 3D no disponible:',motivo);dialogo.open&&dialogo.close();
  const lang=caja.querySelector('.lang');if(lang)document.querySelector('header .menu,header .theme')?.before(lang);
  caja.remove();raiz.style.backgroundColor='';window.quitaMar();scrollTo(0,0);
}
if(raiz.classList.contains('mar')&&raiz.dataset.idioma){
  const k=deRuta(location.pathname);let actual;
  try{if(!k)throw 'ruta';
    const l=document.createElement('canvas');l.className='lienzo';l.setAttribute('aria-hidden','true');caja.append(l,dialogo);document.body.prepend(caja);
    actual=monta(k,document);const carga=document.createElement('div');carga.className='cargando';carga.setAttribute('aria-hidden','true');caja.append(carga);coloca(actual);{const e=getComputedStyle(raiz),v=(n,d)=>{const x=e.getPropertyValue(n).trim();return x&&!x.startsWith('var')?x:d};barras(v('--cima','#009eff'),v('--fondo','#093480'))}estado.k=k;estado.actual=actual;
    if(window.hashInicial){history.replaceState(history.state,'',location.pathname+location.search+window.hashInicial);window.hashInicial=''}
    /* 20 s de margen, contados solo con la pestaña a la vista */
    let seg=0;const tope=setInterval(()=>{if(!document.hidden&&++seg>=20){clearInterval(tope);clasica('tarda demasiado')}},1000);
    import('./mar.js?v='+V).then(m=>m.arranca()).then(()=>{clearInterval(tope);iniciado=true;setTimeout(()=>carga.remove(),700)}).catch(e=>{clearInterval(tope);console.error(e);clasica('error')});
  }catch(e){console.error(e);clasica('error')}
}
