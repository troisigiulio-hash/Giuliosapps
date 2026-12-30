// Finestra commenti, una chat separata per ogni app.
// CONFIG: i dati del progetto Firebase. Non è una password: la protezione sta nelle regole di Firestore. Con null la chat torna in prova, solo su questo dispositivo.
const CONFIG={
 apiKey:'AIzaSyDATmb7kF7XoB7LULTJsX0VTMZHyCj1S6g',
 authDomain:'giuliosapps-672e5.firebaseapp.com',
 projectId:'giuliosapps-672e5',
 storageBucket:'giuliosapps-672e5.firebasestorage.app',
 messagingSenderId:'966631776030',
 appId:'1:966631776030:web:0dde81c664c11b380bf30f'
};

const $=i=>document.getElementById(i), MAX=1000;
const mem={leggi(k){try{return localStorage.getItem(k)}catch{return null}},scrivi(k,v){try{localStorage.setItem(k,v)}catch{}}};

// --- archivio di prova, solo su questo dispositivo
const locale={prova:true,io:()=>'io',capo:()=>false,
 lista:s=>{try{return JSON.parse(mem.leggi('commenti-'+s))||[]}catch{return[]}},
 ascolta(s,cb){this.cb=cb;cb(this.lista(s));return()=>this.cb=null},
 async invia(s,m){const l=[...this.lista(s),{...m,id:String(Date.now()),uid:'io',quando:Date.now()}];mem.scrivi('commenti-'+s,JSON.stringify(l));this.cb?.(l)},
 async cancella(s,id){const l=this.lista(s).filter(m=>m.id!==id);mem.scrivi('commenti-'+s,JSON.stringify(l));this.cb?.(l)}};

// --- archivio online condiviso
async function online(){const F=await import('./firebase.js'),app=F.initializeApp(CONFIG),auth=F.getAuth(app),db=F.getFirestore(app);
 await new Promise(r=>{const st=F.onAuthStateChanged(auth,()=>{st();r()})});if(!auth.currentUser)await F.signInAnonymously(auth);
 const col=s=>F.collection(db,'app',s,'commenti');
 return{io:()=>auth.currentUser?.uid,capo:()=>!!auth.currentUser&&!auth.currentUser.isAnonymous,
  ascolta:(s,cb,ko)=>F.onSnapshot(F.query(col(s),F.orderBy('quando'),F.limitToLast(200)),q=>cb(q.docs.map(d=>{const m=d.data({serverTimestamps:'estimate'});return{...m,id:d.id,quando:m.quando?.toMillis()}})),ko),
  invia:(s,m)=>F.addDoc(col(s),{nome:m.nome,testo:m.testo,uid:auth.currentUser.uid,quando:F.serverTimestamp()}),
  cancella:(s,id)=>F.deleteDoc(F.doc(col(s),id)),
  entra:()=>F.signInWithPopup(auth,new F.GoogleAuthProvider()),esci:async()=>{await F.signOut(auth);await F.signInAnonymously(auth)}}}

let arch=null,slug=null,stacca=null,torna=null,ultimi=[],giro=0;
const c=$('chat'),lista=$('chlista'),testo=$('chtesto'),nome=$('chnome'),stato=$('chstato'),invia=$('chinvia');
nome.value=mem.leggi('commenti-nome')||'';
const giorno=t=>{const d=new Date(t),o=new Date(),i=new Date();i.setDate(o.getDate()-1);return d.toDateString()===o.toDateString()?'Oggi':d.toDateString()===i.toDateString()?'Ieri':d.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:d.getFullYear()===o.getFullYear()?undefined:'numeric'})};
const el=(t,cl,x)=>{const e=document.createElement(t);if(cl)e.className=cl;if(x!=null)e.textContent=x;return e};

function disegna(l){ultimi=l;const inFondo=lista.scrollHeight-lista.scrollTop-lista.clientHeight<80;lista.replaceChildren();
 if(!l.length)lista.append(el('p','vuoto','Ancora nessun commento. Scrivi il primo.'));
 let g='',chi='';for(const m of l){const q=giorno(m.quando);if(q!==g){lista.append(el('p','giorno',q));g=q;chi=''}
  const mio=m.uid===arch.io(),b=el('article',mio?'msg mio':'msg');if(chi!==m.uid+m.nome&&!mio)b.append(el('strong','',m.nome));chi=m.uid+m.nome;
  b.append(el('p','',m.testo));const r=el('footer');r.append(el('time','',new Date(m.quando).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})));
  if(mio||arch.capo()){const x=el('button','','Elimina');x.type='button';x.setAttribute('aria-label',`Elimina il commento di ${m.nome}`);x.onclick=async()=>{if(!x.dataset.ok){x.dataset.ok=1;x.textContent='Sicuro?';setTimeout(()=>{delete x.dataset.ok;x.textContent='Elimina'},3000);return}try{await arch.cancella(slug,m.id)}catch{stato.textContent='Non puoi eliminare questo commento.'}};r.append(x)}
  b.append(r);lista.append(b)}
 if(inFondo||l.at(-1)?.uid===arch.io())lista.scrollTop=lista.scrollHeight}

export async function apriChat(a){if(!c.hidden&&slug===a.slug)return chiudiChat();chiudiChat();torna=document.activeElement;slug=a.slug;const n=++giro;
 $('chtitolo').textContent=a.nome;c.hidden=false;document.body.classList.add('conchat');stato.textContent='';lista.replaceChildren(el('p','vuoto','Carico i commenti...'));invia.disabled=true;(nome.value?testo:nome).focus();
 try{arch??=CONFIG?await online():locale;if(n!==giro)return;invia.disabled=false;$('chprova').hidden=!arch.prova;$('chpub').hidden=!!arch.prova;$('chcapo').hidden=!!arch.prova;capo();
  stacca=arch.ascolta(slug,disegna,()=>lista.replaceChildren(el('p','vuoto','Non riesco a caricare i commenti. Riprova tra poco.')))}
 catch{if(n===giro)lista.replaceChildren(el('p','vuoto','Non riesco a caricare i commenti. Controlla la connessione e riapri la finestra.'))}}
export function chiudiChat(){giro++;stacca?.();stacca=null;if(c.hidden)return;c.hidden=true;document.body.classList.remove('conchat');if(torna?.isConnected)torna.focus()}
const capo=()=>$('chcapo').textContent=arch.capo()?'Esci da gestore':'Accesso gestore';
$('chcapo').onclick=async()=>{try{arch.capo()?await arch.esci():await arch.entra();capo();stacca?.();stacca=arch.ascolta(slug,disegna)}catch{stato.textContent='Accesso non riuscito.'}};
$('chchiudi').onclick=chiudiChat;c.onkeydown=e=>{if(e.key==='Escape')chiudiChat()};
const alza=()=>{testo.style.height='auto';testo.style.height=Math.min(testo.scrollHeight+6,150)+'px'};testo.oninput=()=>{alza();stato.textContent=''};
testo.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(hover:none)').matches){e.preventDefault();$('chform').requestSubmit()}};
$('chform').onsubmit=async e=>{e.preventDefault();if(invia.disabled)return;const m={nome:nome.value.trim().slice(0,40),testo:testo.value.trim().slice(0,MAX)};
 if(!m.nome){stato.textContent='Scrivi il tuo nome.';nome.focus();return}if(!m.testo){testo.focus();return}
 invia.disabled=true;stato.textContent='';try{await arch.invia(slug,m);mem.scrivi('commenti-nome',m.nome);testo.value='';alza()}catch{stato.textContent='Commento non inviato. Riprova.'}invia.disabled=false;testo.focus()};
