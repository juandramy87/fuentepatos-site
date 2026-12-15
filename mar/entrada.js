/* Entrada del mar 3D. La página normal se queda entera debajo: de ella salen todos los textos (ya traducidos).
   Si el navegador no puede con el 3D, o falla la carga, se quita el mar y se ve la página normal. */
const raiz=document.documentElement,V='21';
export const ASSETS=new URL('../assets/',import.meta.url).href;
const L=raiz.dataset.paginaIdioma||'es';
/* Textos que solo existen en el mar: volver, siguiente, cerrar */
const PROPIOS={es:['Volver a la fuente','Siguiente mundo','Cerrar','Ampliar captura','Todas las apps','Ver el vídeo'],en:['Back to the fountain','Next world','Close','Enlarge screenshot','All apps','Watch the video'],de:['Zurück zum Brunnen','Nächste Welt','Schließen','Screenshot vergrößern','Alle Apps','Video ansehen'],fr:['Retour à la fontaine','Monde suivant','Fermer','Agrandir la capture','Toutes les apps','Voir la vidéo'],it:['Torna alla fontana','Prossimo mondo','Chiudi','Ingrandisci schermata','Tutte le app','Guarda il video'],pt:['Voltar à fonte','Mundo seguinte','Fechar','Ampliar captura','Todas as apps','Ver o vídeo'],'pt-BR':['Voltar à fonte','Próximo mundo','Fechar','Ampliar captura','Todos os apps','Ver o vídeo'],ru:['Назад к фонтану','Следующий мир','Закрыть','Увеличить снимок','Все приложения','Смотреть видео'],zh:['回到喷泉','下一个世界','关闭','放大截图','全部应用','观看视频'],ja:['噴水に戻る','次の世界','閉じる','画像を拡大','すべてのアプリ','動画を見る'],ko:['분수로 돌아가기','다음 세계','닫기','화면 크게 보기','모든 앱','영상 보기']}[L];
export const CERRAR=PROPIOS[2];

export const PAGS={mar:'',ss:'sneaker-shelf',kv:'kit-vault',rb:'racebell',vy:'voy-yo',cr:'cromio',nx:'nextisode',st:'stubspan',hp:'holepath',gg:'grow-greens'};
const BASE=new URL('./',location.href);
const limpia=p=>p.replace(/index\.html$/,'').replace(/\.html$/,'');
export const deRuta=p=>Object.keys(PAGS).find(k=>limpia(p)===BASE.pathname+PAGS[k]);
export const ruta=k=>BASE.pathname+(k==='mar'?'':PAGS[k]+(location.protocol==='file:'||/^(localhost|127\.)/.test(location.hostname)?'.html':''));

/* Qué cuenta cada parada de cada mundo. t: titular, b: bloques (título, texto), f: captura, a: anclas de la página normal */
const MUNDOS={
ss:{ini:['ss_h1','ss_sub','ss_pill','ss_explore'],sig:['nx','app-nextisode','Nextisode'],ancla:'app-sneakershelf',figura:'zapatilla-pato',
  p:[['coleccion','ss_feat_title',[['ss_f1t','ss_f1s'],['ss_f3t','ss_f3s']],'01-coleccion-detalle','funciones capturas'],['valor','ss_f2t',[[0,'ss_f2s'],['ss_f4t','ss_f4s']],'08-valor'],['lanzamientos','ss_drops_title',[[0,'ss_drops_p'],['ss_drops_t1','ss_drops_s1']],'11-drops'],['wishlist','ss_drops_t2',[[0,'ss_drops_s2']],'12-wishlist']],fin:['ss_end_title','ss_end_p','ss_disclaimer']},
kv:{ini:['kv_h1','kv_sub','ss_pill','ss_explore'],sig:['rb','app-racebell','Racebell'],ancla:'app-kitvault',figura:'camiseta-pato',
  p:[['detalles','kv_feat_title',[['kv_f1t','kv_f1s']],'2-ficha','funciones'],['vitrina','kv_f2t',[[0,'kv_f2s'],['kv_f4t','kv_f4s']],'1-coleccion','capturas'],['precios','kv_price_title',[['kv_price_t1','kv_price_s1'],['kv_price_t2','kv_price_s2']],'4-valor'],['cifras','kv_f3t',[[0,'kv_f3s']],'5-stats']],fin:['kv_end_title','kv_end_p','kv_disclaimer']},
rb:{ini:['rb_h1','rb_sub','ss_pill','ss_explore'],sig:['vy','app-voyyo','¡Voy yo!'],ancla:'app-racebell',figura:'pato-corredor',
  p:[['calendario','rb_feat_title',[['rb_f1t','rb_f1s'],['rb_f2t','rb_f2s']],'finde','funciones capturas'],['cerca','rb_f4t',[[0,'rb_f4s'],['rb_f3t','rb_f3s']],'cerca'],['inscripciones','rb_su_title',[['rb_su_t1','rb_su_s1']],'plazos'],['oficial','rb_su_t2',[[0,'rb_su_s2']],'mis']],fin:['rb_end_title','rb_end_p','rb_disclaimer']},
vy:{ini:['vy_h1','vy_sub','ss_pill','ss_explore'],sig:['cr','app-cromio','Cromio'],ancla:'app-voyyo',figura:'zorrito',
  p:[['tareas','vy_feat_title',[['vy_f1t','vy_f1s'],['vy_f2t','vy_f2s']],'tareas','funciones'],['mascotas','vy_pet_title',[[0,'vy_pet_p']],'mascotas'],['equipo','vy_team_title',[[0,'vy_team_p']],'equipo'],['padres','vy_par_title',[['vy_par_t1','vy_par_s1'],['vy_par_t2','vy_par_s2']],'hoy']],fin:['vy_end_title','vy_end_p','vy_disclaimer']},
cr:{ini:['cr_h1','cr_sub','ss_pill','ss_explore'],sig:['ss','app-sneakershelf','Sneaker Shelf'],ancla:'app-cromio',video:'cromio/video/',
  p:[['uso','cr_feat_title',[['cr_f1t','cr_f1s'],['cr_f2t','cr_f2s']],'coleccion','funciones capturas'],['mas','cr_f4t',[[0,'cr_f4s'],['cr_f3t','cr_f3s']],'estadisticas'],['destacado','cr_su_title',[['cr_su_t1','cr_su_s1']],'intercambio'],['extra','cr_su_t2',[[0,'cr_su_s2']],'cruce']],fin:['cr_end_title','cr_end_p','cr_disclaimer']},
nx:{ini:['nx_h1','nx_sub','ss_pill','ss_explore'],sig:['st','app-stubspan','Stubspan'],ancla:'app-nextisode',video:'nextisode/video/',
  p:[['uso','nx_feat_title',[['nx_f1t','nx_f1s'],['nx_f2t','nx_f2s']],'inicio','funciones capturas'],['mas','nx_f4t',[[0,'nx_f4s'],['nx_f3t','nx_f3s']],'estadisticas'],['destacado','nx_su_title',[['nx_su_t1','nx_su_s1']],'porver'],['extra','nx_su_t2',[[0,'nx_su_s2']],'ficha']],fin:['nx_end_title','nx_end_p','nx_disclaimer']},
st:{ini:['st_h1','st_sub','ss_pill','ss_explore'],sig:['kv','app-kitvault','Kit Vault'],ancla:'app-stubspan',
  p:[['uso','st_feat_title',[['st_f1t','st_f1s'],['st_f2t','st_f2s']],'inicio','funciones capturas'],['mas','st_f4t',[[0,'st_f4s'],['st_f3t','st_f3s']],'proximo'],['destacado','st_su_title',[['st_su_t1','st_su_s1']],'ficha'],['extra','st_su_t2',[[0,'st_su_s2']],'problema']],fin:['st_end_title','st_end_p','st_disclaimer']},
hp:{ini:['hp_h1','hp_sub','ss_pill','ss_explore'],sig:['vy','app-voyyo','¡Voy yo!'],ancla:'app-holepath',
  p:[['uso','hp_feat_title',[['hp_f1t','hp_f1s'],['hp_f2t','hp_f2s']],'juego','funciones capturas'],['mas','hp_f4t',[[0,'hp_f4s'],['hp_f3t','hp_f3s']],'estadisticas'],['destacado','hp_su_title',[['hp_su_t1','hp_su_s1']],'green'],['extra','hp_su_t2',[[0,'hp_su_s2']],'linea']],fin:['hp_end_title','hp_end_p','hp_disclaimer']},
gg:{ini:['h1','gg_tagline','gg_look','gg_explore'],sig:['ss','app-sneakershelf','Sneaker Shelf'],ancla:'juegos',
  p:[['concepto','gg_dir_title',[['c1t','c1p']]],['detalles','c2t',[[0,'c2p']],0,'arte'],['plan','c3t',[[0,'c3p']]]],fin:['gg_end_title',0,'gg_caption2']}};

/* Desplegable de «Apps»: cada app lleva a su mundo, con la zambullida del pato */
const APPS=[['vy','voyyo','¡Voy yo!'],['cr','cromio','Cromio'],['ss','sneakershelf','Sneaker Shelf'],['nx','nextisode','Nextisode'],['st','stubspan','Stubspan'],['kv','kitvault','Kit Vault'],['rb','racebell','Racebell']];
const menuApps=n=>`<div class="apps-menu"><button type="button" aria-expanded="false" aria-controls="apps-lista">${n}<span aria-hidden="true"></span></button><div class="apps-lista" id="apps-lista" hidden>${APPS.map(([k,id,nombre])=>`<a href="${ruta(k)}" data-mundo="${k}"><img src="${ASSETS}apps/${id}.webp" alt="" width="40" height="40">${nombre}</a>`).join('')}<a class="todas" href="${ruta('mar')}#apps">${PROPIOS[4]}</a></div></div>`;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(d,k)=>d.querySelector(`body [data-i18n="${k}"]:not(#mar *)`);
/* Texto limpio de una clave: sin flechas ni saltos de línea */
const plano=e=>{if(!e)return'';const c=e.cloneNode(true);c.querySelectorAll('br').forEach(b=>b.replaceWith(' '));return c.textContent.replace(/[↗↓←→↑]/g,'').replace(/[ \t\r\n]+/g,' ').replace(/\s*\+$/,'').replace(/([\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]) (?=[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef])/g,'$1').trim()};
const tx=(d,k)=>esc(plano(k==='h1'?d.querySelector('h1:not(#mar *)'):el(d,k)));
const href=(e,u)=>e?esc(new URL(e.getAttribute('href'),u).href):'#';
const pon=(t,k,h)=>h?`<${t}${k?` class="${k}"`:''}>${h}</${t}>`:'';
const parada=(id,alias,corta,h)=>`<section class="parada${corta?' corta':''}" data-id="${id}" data-alias="${alias||''}"${/^app-/.test(id)?` data-app="${id.slice(4)}"`:''}>${h}</section>`;
const pie=(d,u,fuera='')=>`<div class="pie">${fuera}${[...d.querySelectorAll('footer:not(#mar *) .legal-links a')].map(a=>`<a href="${href(a,u)}">${esc(plano(a))}</a>`).join('')}<span>${tx(d,'footer_note')}</span></div>`;

function redes(d){const r=[...d.querySelectorAll('.contact .rrss a')].map(a=>`<a href="${a.getAttribute('href')}" target="_blank" rel="noopener" title="${a.title}" aria-label="${a.getAttribute('aria-label')}">${a.querySelector('svg').outerHTML}</a>`).join('');return r?`<div class="redes">${r}</div>`:''}
function paradasMar(d,u){
  const g=ruta('gg'),fichas=[...d.querySelectorAll('.app-card:not(#mar *)')].map(c=>{const id=c.querySelector('img').getAttribute('src').match(/apps\/(\w+)\./)[1],a=c.querySelector('.app-link'),s=c.querySelector('.app-soon');
    return parada('app-'+id,'',1,`<div class="panel">${c.querySelector('.app-nueva')?`<small class="nueva">${esc(plano(c.querySelector('.app-nueva')))}</small>`:''}<h3>${esc(c.querySelector('h3').textContent)}</h3><p>${esc(plano(c.querySelector('p')))}</p>${a?`<a class="boton" href="${href(c,u)}">${esc(plano(a))}</a>`:`<span class="pronto">${esc(plano(s))}</span>`}</div>`)}).join('');
  return parada('inicio','contenido',0,`<h1>${tx(d,'hero_title')}</h1><div class="panel"><p>${tx(d,'hero_intro')}</p><a class="boton" href="#apps">${tx(d,'hero_cta')}</a></div>`)
  +parada('apps','',0,`<h2>${tx(d,'apps_title')}</h2><div class="panel"><p class="lema">${tx(d,'apps_pill')}</p></div>`)+fichas
  +parada('estudio','',0,`<h2>${tx(d,'studio_title')}</h2><div class="panel"><p class="lema">${tx(d,'studio_large')}</p><p>${tx(d,'studio_p1')}</p><p>${tx(d,'studio_p2')}</p></div>`)
  +parada('contacto','',0,`<h2>${tx(d,'contact_title')}</h2><div class="panel"><p>${tx(d,'contact_p')}</p><a class="boton" href="mailto:contact@fuentepatos.com">${tx(d,'contact_mail')}</a>${redes(d)}${pie(d,u)}</div>`);
}
function paradasMundo(k,d,u){
  const M=MUNDOS[k],[h1,a,b,bot]=M.ini,[ft,fp,fn]=M.fin,fin=d.querySelector('#final'),priv=fin.querySelector('.ss-priv'),mail=fin.querySelector('a.button[href^=mailto]'),est=el(d,'gg_end_cta');
  return parada('inicio','contenido',0,`<h1>${tx(d,h1)}</h1><div class="panel"><p class="lema">${tx(d,a)}</p><p>${tx(d,b)}</p>${k==='gg'?`<small>${tx(d,'pill')}</small>`:''}<a class="boton" href="#${M.p[0][0]}">${tx(d,bot)}</a></div>`)
  +M.p.map(([id,t,bl,f,alias],j)=>parada(id,alias,1,`<div class="panel"><h2>${tx(d,t)}</h2>${bl.map(([h,p])=>(h?pon('h3','',tx(d,h)):'')+pon('p','',tx(d,p))).join('')}${f&&f!=='mascotas'&&!(M.video&&j===1)?`<button type="button" class="enlace" data-amplia>${PROPIOS[3]}</button>`:''}</div>`)).join('')
  +parada('final','avisame',0,`<h2>${tx(d,ft)}</h2><div class="panel">${fp?`<p>${tx(d,fp)}</p>`:''}<div class="acciones"><button type="button" class="boton" data-avisame>${esc(plano(d.querySelector('#avisame [data-i18n=aviso_btn]')))}</button><a class="enlace" href="${ruta('mar')}#${M.sig[1]}">${PROPIOS[1]}: ${M.sig[2]}</a></div><small>${tx(d,fn)}</small><div class="pie">${priv?`<a href="${href(priv,u)}">${esc(plano(priv))}</a>`:''}${mail?`<a href="${href(mail,u)}">${esc(plano(mail))}</a>`:''}${est?`<a href="${ruta('mar')}#estudio">${esc(plano(est))}</a>`:''}</div></div>`);
}
/* Todo lo que se ve de un mundo, a partir de su página normal */
export function monta(k,d){
  const u=new URL(ruta(k),location.href).href,nav=[...d.querySelectorAll('#nav a')].filter(a=>a.dataset.i18n!=='nav_journal'),fotos=MUNDOS[k]?.p.map(p=>p[3]&&d.querySelector(`main#contenido img[src*="/${p[3]}."]`)).filter(Boolean).map(i=>({src:new URL(i.getAttribute('src'),u).href,alt:i.alt,prop:i.getAttribute('height')/i.getAttribute('width'),suelta:/\/mascotas\./.test(i.src)}))||[];
  const t=document.createElement('div');t.innerHTML=`<header class="barra"><a href="${ruta('mar')}#inicio" aria-label="FuentePatos, ${tx(d,'tab_home')}"><img src="${ASSETS}logo.webp" alt="FuentePatos" width="148" height="46"></a><nav aria-label="FuentePatos">${nav.map(a=>{const n=esc(plano(el(d,a.dataset.i18n.replace('nav_','tab_'))||a));return a.dataset.i18n==='nav_apps'?menuApps(n):`<a href="${ruta('mar')}${new URL(a.href,u).hash}">${n}</a>`}).join('')}</nav></header>${k==='mar'?'':`<a class="salida" href="${ruta('mar')}#${MUNDOS[k].ancla}">${PROPIOS[0]}</a>`}<main>${k==='mar'?paradasMar(d,u):paradasMundo(k,d,u)}</main>`;
  const form=d.querySelector('#avisame:not(#mar *)');let aviso=null;
  if(form){aviso=document.importNode(form,true);aviso.id='mar-avisame';aviso.querySelector('#aviso-email').id='mar-email';aviso.querySelector('label[for]').htmlFor='mar-email';aviso.querySelectorAll('a[href]').forEach(a=>a.href=new URL(a.getAttribute('href'),u).href)}
  const tit=s=>t.querySelector(`[data-id=${s}]>h1,[data-id=${s}]>h2`).textContent;
  return{k,piezas:[...t.children],aviso,fotos,figura:MUNDOS[k]?.figura,titulos:(k==='mar'?['inicio','apps','estudio','contacto']:['inicio','final']).map(tit),nombre:d.title};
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

/* Abre y cierra el desplegable de «Apps» de la barra del mar */
document.addEventListener('click',e=>{const b=e.target.closest('#mar .apps-menu>button'),l=document.querySelector('#mar .apps-lista');if(!l)return;
  if(b){const abre=l.hidden||(matchMedia('(hover:hover) and (pointer:fine)').matches&&e.detail>0);l.hidden=!abre;b.setAttribute('aria-expanded',String(abre));if(abre)l.querySelector('[aria-current]')?.focus?.();return}
  l.hidden=true;document.querySelector('#mar .apps-menu>button')?.setAttribute('aria-expanded','false')},true);
document.addEventListener('keydown',e=>{const l=document.querySelector('#mar .apps-lista:not([hidden])');if(e.key==='Escape'&&l){e.preventDefault();l.hidden=true;const b=document.querySelector('#mar .apps-menu>button');b?.setAttribute('aria-expanded','false');b?.focus()}});
/* Con ratón, el desplegable de «Apps» se abre al pasar por encima y se cierra al salir */
{const fino=matchMedia('(hover:hover) and (pointer:fine)');let t=0;
const pon=abre=>{const l=document.querySelector('#mar .apps-lista'),b=document.querySelector('#mar .apps-menu>button');if(!l||!b||l.hidden===!abre)return;l.hidden=!abre;b.setAttribute('aria-expanded',String(abre))};
document.addEventListener('pointerover',e=>{if(!fino.matches||e.pointerType!=='mouse'||!e.target.closest?.('#mar .apps-menu'))return;clearTimeout(t);pon(true)});
document.addEventListener('pointerout',e=>{if(!fino.matches||e.pointerType!=='mouse'||!e.target.closest?.('#mar .apps-menu')||e.relatedTarget?.closest?.('#mar .apps-menu'))return;clearTimeout(t);t=setTimeout(()=>pon(false),220)});}
