// Favignana Drift: casella del nome e classifica online.
// Dati in Firestore, app/favignana-drift/classifica/<nome>. Il gioco li chiede con window.classificaDrift.
(function () {
	'use strict';
	// Dati pubblici del progetto Firebase del sito: la protezione sono le regole di Firestore.
	const CONFIG = {
		apiKey: 'AIzaSyDATmb7kF7XoB7LULTJsX0VTMZHyCj1S6g',
		authDomain: 'giuliosapps-672e5.firebaseapp.com',
		projectId: 'giuliosapps-672e5',
		appId: '1:966631776030:web:0dde81c664c11b380bf30f'
	};
	const DOVE = 'projects/' + CONFIG.projectId + '/databases/(default)/documents/app/favignana-drift';
	const API = 'https://firestore.googleapis.com/v1/';
	const INTERI = ['tempo', 'punti', 'voto', 'tempoMigliore', 'puntiMigliori'];
	const TESTI = ['nome', 'auto'];

	const chiave = n => n.toLowerCase().replace(/ /g, '_');
	const chiama = async (url, opzioni) => {
		const r = await fetch(url, { signal: AbortSignal.timeout(9000), ...opzioni });
		if (!r.ok) { const e = new Error('HTTP ' + r.status); e.stato = r.status; throw e; }
		return r.json();
	};
	const daCampi = f => {
		const r = {};
		for (const k of TESTI) r[k] = (f[k] && f[k].stringValue) || '';
		for (const k of INTERI) r[k] = Number((f[k] && f[k].integerValue) || 0);
		return r;
	};

	let accesso = null;
	function entra() {
		// Lo stesso accesso anonimo dei commenti del sito.
		accesso = accesso || (async () => {
			const F = await import(new URL('../../assets/firebase.js', document.baseURI).href);
			const auth = F.getAuth(F.initializeApp(CONFIG));
			await new Promise(ok => { const via = F.onAuthStateChanged(auth, () => { via(); ok(); }); });
			if (!auth.currentUser) await F.signInAnonymously(auth);
			return auth;
		})();
		accesso.catch(() => { accesso = null; });
		return accesso;
	}

	async function leggi() {
		const righe = await chiama(API + DOVE + ':runQuery?key=' + CONFIG.apiKey, {
			method: 'POST',
			body: JSON.stringify({ structuredQuery: {
				from: [{ collectionId: 'classifica' }],
				orderBy: [{ field: { fieldPath: 'voto' }, direction: 'DESCENDING' }],
				limit: 200
			} })
		});
		return righe.filter(r => r.document).map(r => daCampi(r.document.fields));
	}

	function unisci(a, b) {
		if (!a) return b;
		const r = { ...(b.voto > a.voto ? b : a) };
		r.tempoMigliore = Math.min(a.tempoMigliore, b.tempoMigliore);
		r.puntiMigliori = Math.max(a.puntiMigliori, b.puntiMigliori);
		return r;
	}

	async function scrivi(nuovo, tentativi = 2) {
		const auth = await entra();
		const doc = DOVE + '/classifica/' + chiave(nuovo.nome);
		const testa = { Authorization: 'Bearer ' + await auth.currentUser.getIdToken() };
		let vecchio = null;
		try { vecchio = daCampi((await chiama(API + doc, { headers: testa })).fields); }
		catch (e) { if (e.stato !== 404) throw e; }
		const r = unisci(vecchio, nuovo);
		if (vecchio && [...INTERI].every(k => r[k] === vecchio[k])) return vecchio;
		const fields = { uid: { stringValue: auth.currentUser.uid } };
		for (const k of TESTI) fields[k] = { stringValue: String(r[k]) };
		for (const k of INTERI) fields[k] = { integerValue: String(Math.round(r[k])) };
		try {
			await chiama(API + 'projects/' + CONFIG.projectId + '/databases/(default)/documents:commit', {
				method: 'POST', headers: testa,
				body: JSON.stringify({ writes: [{ update: { name: doc, fields },
					updateTransforms: [{ fieldPath: 'quando', setToServerValue: 'REQUEST_TIME' }] }] })
			});
		} catch (e) {
			// Qualcun altro con lo stesso nome può aver fatto meglio proprio adesso: si rilegge.
			if (tentativi > 1) return scrivi(nuovo, tentativi - 1);
			throw e;
		}
		return r;
	}

	function chiedi(attuale, fatto) {
		const d = document.createElement('div');
		d.id = 'chiguida';
		d.innerHTML = '<form><b>CHI GUIDA?</b><p>Con un nome già in classifica provi a battere il suo record.</p>' +
			'<input maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" aria-label="Il tuo nome">' +
			'<button>AVANTI</button><small>Il nome è visibile a tutti: va bene anche un soprannome.</small></form>';
		const campo = d.querySelector('input');
		campo.value = attuale;
		// I tasti scritti qui non devono guidare l'auto.
		for (const t of ['keydown', 'keyup', 'keypress']) d.addEventListener(t, e => e.stopPropagation());
		d.querySelector('form').onsubmit = e => {
			e.preventDefault();
			const nome = campo.value.normalize('NFD').replace(/[^A-Za-z0-9 _-]/g, '').replace(/ +/g, ' ').trim();
			if (nome.length < 2) { campo.classList.add('no'); campo.focus(); d.querySelector('p').textContent = 'Servono almeno 2 lettere o numeri.'; return; }
			campo.blur();
			d.remove();
			const c = document.querySelector('canvas');
			if (c) c.focus();
			fatto(nome);
		};
		document.body.appendChild(d);
		// Sui telefoni la tastiera si apre solo al tocco.
		if (matchMedia('(hover:hover)').matches) { campo.focus(); campo.select(); }
	}

	window.classificaDrift = {
		leggi: fatto => { leggi().then(r => fatto(JSON.stringify(r)), () => fatto('"errore"')); },
		scrivi: (testo, fatto) => { scrivi(JSON.parse(testo)).then(r => fatto(JSON.stringify(r)), () => fatto('"errore"')); },
		chiedi
	};

	const stile = document.createElement('style');
	stile.textContent = '@font-face{font-family:ArchivoDrift;src:url(../../assets/fonts/archivo.woff2);font-weight:100 900;font-stretch:62% 125%}' +
		'#chiguida{position:fixed;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:#04050aeb;color:#fff;font-family:ArchivoDrift,Arial,sans-serif;touch-action:manipulation;overflow:auto}' +
		'#chiguida form{display:flex;flex-direction:column;gap:clamp(8px,2.4vh,18px);width:min(460px,86vw);text-align:center;margin:auto;padding:12px 0}' +
		'#chiguida b{font-size:clamp(30px,8vh,60px);font-weight:900;font-stretch:125%;letter-spacing:-.02em;line-height:1}' +
		'#chiguida p,#chiguida small{margin:0;font-size:15px;line-height:1.35;color:#d5d8de}#chiguida small{font-size:13px}' +
		'#chiguida input,#chiguida button{font:900 clamp(22px,6vh,34px)/1 ArchivoDrift,Arial,sans-serif;border:0;border-radius:12px;padding:clamp(10px,2.6vh,18px);text-align:center;box-sizing:border-box;width:100%}' +
		'#chiguida input{background:#fff;color:#0b0b0b;text-transform:uppercase;outline:4px solid transparent}#chiguida input:focus{outline-color:#b6ff00}#chiguida input.no{outline-color:#ff3b30}' +
		'#chiguida button{background:#b6ff00;color:#0b0b0b;cursor:pointer}#chiguida button:focus-visible{outline:4px solid #fff}';
	document.head.appendChild(stile);
})();
