// Gioco a tutto schermo sui telefoni e icona nella schermata Home.
// - Safari su iPhone non dà lo schermo intero, ma ritira le sue barre quando la pagina scorre:
//   la pagina è più alta dello schermo, il gioco resta fermo e basta un colpo di dito verso l'alto.
// - Con ?casa la pagina aiuta a mettere l'icona: dove si può con un tasto, su iPhone con i passaggi.
(function () {
	'use strict';
	const iphone = /iPhone|iPod/.test(navigator.userAgent);
	const daIcona = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
	if (daIcona || window.top !== window) return;
	const casa = new URLSearchParams(location.search).has('casa');
	// L'icona deve aprire subito il gioco, senza le istruzioni.
	if (casa) history.replaceState(null, '', location.pathname);
	let invito = null;
	addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; dispatchEvent(new Event('invito')); });

	const stile = document.createElement('style');
	stile.textContent = `
#casa,#scorri{position:fixed;inset:0;background:#08090d;color:#fff;font:600 16px/1.35 Arial,sans-serif;display:flex;padding:14px 20px;touch-action:pan-y}
#casa{z-index:20;overflow:auto}#scorri{z-index:15;background:#04050ad9;text-align:center;-webkit-user-select:none;user-select:none}
#casa>div,#scorri>div{margin:auto;width:min(620px,100%)}
#casa h1,#scorri b{display:block;margin:0 0 8px;font:italic 900 24px/1.05 'Arial Black',Arial,sans-serif;color:#b6ff00}
#casa p,#scorri p{margin:0 0 10px;color:#c9ccd4}
#casa ol{margin:0 0 12px;padding-left:24px}#casa li{margin:5px 0}#casa li::marker{color:#b6ff00;font-weight:900}
#casa li svg{height:1.25em;vertical-align:-.25em}
#casa nav{display:flex;flex-wrap:wrap;gap:10px}
#casa button,#casa a{flex:1 1 200px;box-sizing:border-box;min-height:46px;padding:12px;border:0;border-radius:8px;background:#b6ff00;color:#08090d;font:italic 900 15px/1.4 Arial,sans-serif;text-align:center;text-decoration:none}
#casa a,#casa .poi{background:#23252d;color:#fff}#casa [hidden]{display:none}
#scorri svg{height:84px;animation:su 1.1s ease-in-out infinite}@keyframes su{from{transform:translateY(14px)}to{transform:translateY(-10px)}}
#scorri button,#scorri a{display:inline-block;border:0;background:none;color:#fff;font:700 15px/1 Arial,sans-serif;padding:14px;text-decoration:underline}
#ritira{position:fixed;z-index:14;top:0;left:50%;transform:translateX(-50%);padding:10px 26px 14px;border-radius:0 0 14px 14px;background:#b6ff00;color:#08090d;font:800 14px/1 Arial,sans-serif;touch-action:pan-y;-webkit-user-select:none;user-select:none}
#ritira[hidden]{display:none}`;

	function istruzioni() {
		const d = document.createElement('div');
		d.id = 'casa';
		d.innerHTML = '<div><h1>IL GIOCO SULLO SCHERMO</h1>' + (iphone ?
			`<p>Apple chiede di farlo a mano, una volta sola:</p>
<ol><li>Tocca <b>Condividi</b> <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>, nella barra di Safari. Se non lo vedi, è dentro i tre puntini.</li>
<li>Scorri e scegli <b>Aggiungi alla schermata Home</b> (Add to Home Screen).</li>
<li>Lascia acceso <b>Apri come app web</b>, se compare, e conferma.</li></ol>
<p>Da lì il gioco si apre senza barre.</p>` :
			'<p class="come">Tocca il tasto: il browser ti chiede conferma e mette l\'icona. Da lì il gioco si apre senza barre.</p>') +
			`<nav><button type="button" class="metti" hidden>METTI L'ICONA</button><button type="button" class="poi">GIOCA QUI</button><a href="../../#favignana-drift">TORNA AL SITO</a></nav></div>`;
		document.body.appendChild(d);
		const metti = d.querySelector('.metti'), come = d.querySelector('.come');
		const pronto = () => { metti.hidden = false; };
		if (iphone) metti.remove(); else if (invito) pronto(); else addEventListener('invito', pronto, { once: true });
		if (come) setTimeout(() => { if (!invito) come.textContent = 'Apri il menu del browser e scegli "Installa" o "Aggiungi a schermata Home". Se l\'icona c\'è già, apri il gioco da lì.'; }, 4000);
		metti.onclick = async () => {
			invito.prompt();
			const scelta = await invito.userChoice;
			metti.hidden = true;
			come.textContent = scelta.outcome === 'accepted' ? 'Fatto: trovi Fav Drift tra le tue app.' : 'Va bene, niente icona. Puoi giocare qui.';
		};
		d.querySelector('.poi').onclick = () => { d.remove(); document.getElementById('canvas').focus(); controlla(); };
	}

	// ----- iPhone: barre di Safari
	let metro, pieno = 0, velo = null, linguetta, visto = false;
	const largo = () => innerWidth > innerHeight;
	const scrive = () => /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName);
	// lvh è l'altezza della finestra quando le barre sono ritirate.
	const libere = () => innerHeight >= (pieno || metro.offsetHeight) - 8;
	const gioca = () => { visto = true; if (velo) { velo.remove(); velo = null; } if (!document.getElementById('chiguida')) document.getElementById('canvas').focus({ preventScroll: true }); controlla(); };

	function mostraVelo() {
		if (velo) return;
		velo = document.createElement('div');
		velo.id = 'scorri';
		velo.innerHTML = '<div><svg viewBox="0 0 48 64" fill="none" stroke="#b6ff00" stroke-width="7" aria-hidden="true"><path d="M24 60V8M6 26L24 7l18 19"/></svg><b>SCORRI IN SU</b><p>Un colpo di dito e le barre si ritirano.</p><button type="button">Gioca così</button><a href="../../#favignana-drift">Torna al sito</a></div>';
		document.body.appendChild(velo);
		velo.querySelector('button').onclick = gioca;
		const inizio = scrollY;
		// Dopo un vero scorrimento si gioca comunque, anche se Safari non ha ritirato nulla.
		velo.addEventListener('touchend', () => setTimeout(() => {
			if (!velo || Math.abs(scrollY - inizio) < 40) return;
			pieno = innerHeight;
			gioca();
		}, 700));
	}

	function controlla() {
		if (!iphone || !metro) return;
		const occupato = !largo() || scrive() || document.getElementById('casa') || document.getElementById('attesa');
		if (velo && (libere() || !largo())) { if (libere()) gioca(); else { velo.remove(); velo = null; } return; }
		// Prima del nome: con le barre aperte la tastiera coprirebbe la casella.
		if (!occupato && !visto && !libere()) mostraVelo();
		linguetta.hidden = !!(occupato || document.getElementById('chiguida') || velo || !visto || libere());
	}

	document.addEventListener('DOMContentLoaded', () => {
		document.head.appendChild(stile);
		if (casa) istruzioni();
		if (!iphone) return;
		const s = document.createElement('style');
		s.textContent = 'html,body{height:auto!important}body{overflow:visible!important;touch-action:auto!important;min-height:calc(100lvh + 2400px)}#canvas{position:fixed!important;left:0!important;top:0!important;touch-action:none}#metro{position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden}';
		document.head.appendChild(s);
		metro = document.createElement('div');
		metro.id = 'metro';
		linguetta = document.createElement('div');
		linguetta.id = 'ritira';
		linguetta.hidden = true;
		linguetta.textContent = '↑ scorri per togliere le barre';
		document.body.append(metro, linguetta);
		addEventListener('resize', controlla);
		let verso = largo();
		addEventListener('resize', () => { if (largo() !== verso) { verso = largo(); pieno = 0; visto = false; controlla(); } });
		// La casella del nome e la schermata di attesa appaiono e spariscono da sole.
		new MutationObserver(() => setTimeout(controlla, 350)).observe(document.body, { childList: true });
		document.addEventListener('focusout', () => setTimeout(controlla, 500));
		controlla();
	});
})();
