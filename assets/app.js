import {avvia3D,Vista,giraTutto,creaG,creaOggetto} from './scena.js?v=4';
import {apriChat,chiudiChat} from './commenti.js';

// ===== LE APP =====
// Per aggiungere un'app basta aggiungere una voce qui.
// stato: "available" (si apre), "soldout" (non si apre), "next" (in arrivo)
// oggetto: la grafica 3D, tra "valigia", "isola", "cabinato", "macchina" e "telo" (si creano in scena.js)
// soloOnline: l'app è fatta di più file, quindi niente pulsante Download
// schermoIntero: aggiunge il pulsante Full screen quando l'app è aperta
// interaTel: sul telefono si apre a tutta pagina, senza la barra del sito (l'app ha la sua freccia per tornare)
// icona: pulsante che mette l'app nella schermata Home; su iPhone inoltre si apre a tutta pagina, così le barre di Safari si ritirano
// chatInterna: l'app ha già la sua chat, quindi niente pulsante Comments del sito
const APP=[
 {nome:"App Argentina",slug:"argentina",cat:"viaggi",stato:"available",oggetto:"valigia",url:"apps/argentina/",peso:"6,1 MB",
  testo:"Basta chat infinite su dove andare. Scegli i posti sulla cartina, componi il tuo giro e guarda quelli degli altri.",
  puoi:["Comporre il tuo viaggio trascinando i posti sulla cartina","Salvarlo sul sito e vedere i viaggi di tutti","Partire dal viaggio di un altro e cambiarlo","Vedere giorni, chilometri e tempi di ogni spostamento","Scoprire foto, esperienze e piatti di ogni posto","Stimare il budget a persona"]},
 {nome:"My Favignana",slug:"favignana",cat:"viaggi",stato:"available",oggetto:"isola",chatInterna:true,interaTel:true,url:"apps/favignana/",peso:"2,4 MB",
  testo:"Dove si fa il bagno oggi? Vento, onde e marea ti dicono quali cale di Favignana hanno il mare calmo, adesso e nei prossimi giorni.",
  puoi:["Vedere sulla mappa quali cale sono calme, ora per ora","Aprire ogni cala con foto, accesso e indicazioni","Lasciare foto e commenti di chi c'è stato","Chattare con tutti e consigliare una cala","Creare gruppi, aperti o privati con un link","Girare l'isola in 3D o dal satellite"]},
 {nome:"Favignana Drift",slug:"favignana-drift",cat:"giochi",stato:"available",oggetto:"cabinato",soloOnline:true,schermoIntero:true,icona:true,url:"apps/favignana-drift/",
  testo:"Favignana di notte, sotto la pioggia, tutta di traverso. Tre giri contro il tempo: scrivi il tuo nome, fai fumare le gomme e scala la classifica.",
  puoi:["Giocare dal browser, su computer e telefono","Correre una gara di tre giri: contano tempo e punti drift","Entrare in classifica con il tuo nome e battere i record","Scegliere tra quattro auto: Lampuga, Tonno, Sarago e Tracina","Passare per la Tonnara, il paese, Cala Rossa e il faro","Usare il cambio automatico o manuale","Allungare la derapata per moltiplicare i punti","Ascoltare la radio: tarantella, funk brasiliano o elettronica"]},
 {nome:"App PLIS",slug:"plis",cat:"manutenzione",stato:"soldout",oggetto:"macchina"},
 {nome:"???",slug:"next",cat:"in arrivo",stato:"next",oggetto:"telo"}
];
const ETI={available:"Available",soldout:"Sold out",next:"Next drop"};

const $=i=>document.getElementById(i), calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const con3D=avvia3D(); let vScheda=null,filtro="tutte",viste=[];
await Promise.race([Promise.all([document.fonts.load("900 40px Archivo"),document.fonts.load('40px "Permanent Marker"')]),new Promise(r=>setTimeout(r,3500))]).catch(()=>{});

// ----- video e grana
// il video si avvia da solo da uno script in index.html, prima di tutto il resto
{const c=document.querySelector('.grana'),g=c.getContext('2d');c.width=720;c.height=300;const d=g.createImageData(720,300);let n=0;const f=()=>{if(!(n++%4)&&scrollY<innerHeight&&!$('sito').hidden){for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=34}g.putImageData(d,0,0)}if(!calmo)requestAnimationFrame(f)};f()}

// ----- logo
if(con3D){new Vista($('g'),creaG,{z:8.4});new Vista($('g2'),v=>creaG(v,{vel:.5}),{z:7});giraTutto(calmo)}
else for(const i of['g','g2'])$(i).replaceWith(Object.assign(document.createElement('b'),{textContent:'G',className:'gfissa'}));

// ----- card
function disegna(){
 viste.forEach(v=>v.chiudi());viste=[];const cats=["tutte",...new Set(APP.map(a=>a.cat))];$('filtri').hidden=APP.length<6;
 $('filtri').innerHTML=cats.map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===filtro}">${c}</button>`).join("");
 const l=APP.filter(a=>filtro==="tutte"||a.cat===filtro);
 $('griglia').innerHTML=l.map(a=>{const T=a.stato==="available"?["a",`href="#${a.slug}"`]:["button",'type="button"'];
  return `<${T[0]} ${T[1]} class="card ${a.stato}" data-s="${a.slug}"><canvas aria-hidden="true"></canvas><span class="voce" aria-live="polite"></span><span class="sotto"><strong>${a.nome==="???"?'<span aria-label="Prossima app">???</span>':a.nome}</strong><em>${ETI[a.stato]}</em></span></${T[0]}>`}).join("");
 [...$('griglia').children].forEach((el,i)=>{const a=l[i],cv=el.querySelector('canvas'),voce=el.querySelector('.voce');let v,to;
  if(con3D){v=new Vista(cv,q=>creaOggetto(q,{oggetto:a.oggetto,soldout:a.stato==="soldout"}),{z:11.5,y:1.1,fov:26});viste.push(v)}
  const dici=t=>{voce.textContent=t;el.classList.add('parla');clearTimeout(to);to=setTimeout(()=>{el.classList.remove('parla');voce.textContent=''},2400)};
  let su=false;const set=b=>{su=b;v?.su(b)};
  el.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&set(true));el.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&set(false));
  el.addEventListener('focus',()=>el.matches(':focus-visible')&&set(true));el.addEventListener('blur',()=>set(false));
  if(a.stato==="soldout")el.onclick=()=>{if(!v)return dici("Troppo tardi.");if(!su){set(true);return}if(v.rompi())dici("Troppo tardi.")};
  if(a.stato==="next")el.onclick=()=>{v?.scuoti();dici("Non si sbircia.")}})}
$('filtri').onclick=e=>{const c=e.target.dataset.c;if(c){filtro=c;disegna()}};
disegna();

// ----- schermata dell'app
const scarica=a=>`href="${a.url}index.html" download="app-${a.slug}.html"`;
const iphone=/iPhone|iPod/.test(navigator.userAgent);
function scheda(a){const s=$('scheda');
 s.innerHTML=`<section class="palco"><canvas aria-hidden="true"></canvas></section><section class="info"><a class="indietro" href="#apps">← Back</a><h1 tabindex="-1">${a.nome}</h1><p class="desc">${a.testo}</p><h2>Cosa puoi fare</h2><ul>${a.puoi.map(p=>`<li>${p}</li>`).join("")}</ul>
 <div class="azioni"><a class="az usa" href="#${a.slug}-live"><b>Use it online</b><span>${(a.interaTel&&innerWidth<=760)||(a.icona&&iphone)?'Si apre a tutto schermo':'Si apre qui, dentro il sito'}</span></a>${a.icona?`<a class="az icona" href="${a.url}index.html?casa"><b>Add to Home</b><span>Icona sullo schermo, senza barre</span></a>`:""}${a.soloOnline?"":`<a class="az giu" ${scarica(a)}><b>Download</b><span>Un file da tenere, ${a.peso}</span><i></i><i></i><i></i><i></i></a>`}${a.chatInterna?"":'<button class="az fb" type="button"><b>Comments</b><span>Leggi e scrivi, come in chat</span></button>'}</div><p class="man"><a href="${a.url}manuale.html">Leggi il manuale</a></p></section>`;
 s.querySelector('.fb')?.addEventListener('click',()=>apriChat(a));const u=s.querySelector('.usa');u.onpointermove=e=>{const r=u.getBoundingClientRect();u.style.setProperty('--x',e.clientX-r.left+'px');u.style.setProperty('--y',e.clientY-r.top+'px')};
 if(con3D)vScheda=new Vista(s.querySelector('canvas'),q=>creaOggetto(q,{oggetto:a.oggetto,trascina:true}),{z:10.5,y:1,fov:28})}

// ----- app usata dentro il sito
function live(a){$('live').innerHTML=`<div class="barra"><a href="#${a.slug}">← Back</a><strong>${a.nome}</strong><span>${a.schermoIntero?'<button type="button" class="intero">Full screen</button>':""}${a.soloOnline?"":`<a ${scarica(a)}>Download</a>`}${a.chatInterna?"":'<button type="button" class="comm">Comments</button>'}</span></div><iframe src="${a.url}index.html" title="${a.nome}" allow="fullscreen; clipboard-write; geolocation"></iframe>${a.schermoIntero?'<button type="button" class="esci" aria-label="Esci dallo schermo intero">✕</button>':''}`;$('live').querySelector('.intero')?.addEventListener('click',()=>pieno(true));$('live').querySelector('.esci')?.addEventListener('click',()=>pieno(false));$('live').querySelector('.comm')?.addEventListener('click',()=>apriChat(a))}

// ----- schermo intero: dove il browser non lo permette (iPhone) si nasconde almeno la barra del sito
const intero=()=>document.fullscreenElement||document.webkitFullscreenElement;
async function pieno(si){const l=$('live');l.classList.toggle('pieno',si);l.querySelector('iframe')?.focus();
 try{if(si){await(l.requestFullscreen?.({navigationUI:'hide'})??l.webkitRequestFullscreen?.());await screen.orientation?.lock?.('landscape')}else if(intero())await(document.exitFullscreen?.()??document.webkitExitFullscreen?.())}catch{}}
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,()=>{if(!intero())$('live').classList.remove('pieno')});

// ----- navigazione: #apps, #argentina, #argentina-live
let yHome=0,prima='sito';
function rotta(){const h=decodeURIComponent(location.hash.slice(1)),a=APP.find(x=>x.stato==="available"&&(h===x.slug||h===x.slug+'-live')),dove=!a?'sito':h.endsWith('-live')?'live':'scheda';
 if(dove==='live'&&a.interaTel&&matchMedia('(max-width:760px),(pointer:coarse) and (max-height:500px)').matches)return location.replace(a.url);
 if(dove==='live'&&a.icona&&iphone)return location.replace(a.url+'index.html');
 if(prima==='sito'&&dove!=='sito')yHome=scrollY;chiudiChat();if(dove!=='live'&&$('live').classList.contains('pieno'))pieno(false);
 vScheda?.chiudi();vScheda=null;$('scheda').innerHTML=$('live').innerHTML='';for(const i of['sito','scheda','live'])$(i).hidden=i!==dove;document.body.className=dove;
 document.title=a?`${a.nome} · Giulio's Apps`:"Giulio's Apps";
 if(dove==='scheda'){scheda(a);scrollTo(0,0);$('scheda').querySelector('h1').focus({preventScroll:true})}
 else if(dove==='live')live(a);
 else if(prima!=='sito'){scrollTo({top:yHome,behavior:'instant'});window.avviaVideo?.()}
 else if(h==='home')scrollTo({top:0,behavior:'smooth'});
 if(dove==='sito'&&(h==='home'||h==='apps'))history.replaceState(null,'',location.pathname+location.search);
 prima=dove}
addEventListener('hashchange',rotta);rotta();

