// « Mon parcours du jour » : page autonome, en attendant que l'application soit prête.
// - Sans « #p= » : écran de l'équipe (créer les rendez-vous et le QR code). Rien n'est enregistré.
// - Avec « #p=... » : ce que voit le patient. Rien n'est enregistré ni envoyé : les rendez-vous sont dans le lien,
//   et le site ne reçoit jamais ce qui suit « # ».
// Format (le même que « Mon parcours » dans l'application) : AAAAMMJJ.p0800.x1400~Rendez-vous~Étage~Route
// Une lettre = un rendez-vous fréquent ; « x » = rendez-vous écrit librement.
// NE JAMAIS changer la lettre d'un rendez-vous fréquent : elle est écrite dans les QR codes déjà donnés.
(() => {
'use strict';
const QUESTIONS = '02 764 61 00', BUREAU = 'Ou repassez par le bureau de la transplantation : niveau +6, route 65.';
// « Nous contacter » : mêmes numéros, heures et repères que la rubrique « Nous contacter » du guide.
const H = { nonUrgent: 'de 10h à 12h', urgent: 'de 8h à 15h', debut: '8h', fin: '15h' }, HORS = { telephone: '', note: 'Uniquement pour les appels urgents.' };
const RACCOURCIS = [
  { code: 'p', nom: 'Prise de sang', court: 'Prise de sang', detail: 'Bureau de la transplantation', etage: '+6', route: '65' },
  { code: 'b', nom: 'Biopsie cardiaque', court: 'Biopsie', etage: '−2', route: '584' },
  { code: 'r', nom: 'Radiographie du thorax', court: 'RX thorax', etage: '−2', route: '610' },
  { code: 'e', nom: 'Électrocardiogramme', court: 'ECG', etage: '−2', route: '555' },
  { code: 'h', nom: 'Échographie du cœur', court: 'Écho cœur', etage: '−2', route: '588' },
  { code: 'c', nom: 'Consultation cardiologue', court: 'Cardiologue', etage: '−2', route: '555', heure: '13:00' }
];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = $('#page');
const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const telLien = (n, avant) => `<a class="bouton" href="tel:${n.replace(/\D/g, '').replace(/^0/, '+32')}">${avant} ${n.replace(/ /g, ' ')}</a>`;
const jourDe = d => new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8));
const ajd = () => { const t = new Date(); return '' + t.getFullYear() + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0'); };
const isoDe = d => d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8);
const jourLong = d => jourDe(d).toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const heureLisible = h => h ? h.replace(/^0(\d)/, '$1').replace(':', 'h') : '';
const coder1 = t => encodeURIComponent(t).replace(/[.~!*'()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const decoder1 = t => { try { return decodeURIComponent(t); } catch { return t; } };

function coder(date, lignes) {
  return [date.replace(/-/g, ''), ...lignes.map(l => {
    const h = (l.heure || '').replace(':', ''), p = RACCOURCIS.find(x => x.code === l.code);
    return p && l.nom === p.nom && l.etage === p.etage && l.route === p.route ? p.code + h : 'x' + h + '~' + [l.nom.trim(), l.etage.trim(), l.route.trim()].map(coder1).join('~');
  })].join('.');
}
function decoder(s) {
  const [d, ...l] = String(s || '').split('.');
  if (!/^\d{8}$/.test(d) || isNaN(jourDe(d))) return null;
  const items = l.map(x => {
    const m = x.match(/^([a-z])(\d{4})?(?:~(.*))?$/); if (!m) return null;
    const heure = m[2] && +m[2].slice(0, 2) < 24 && +m[2].slice(2) < 60 ? m[2].slice(0, 2) + ':' + m[2].slice(2) : '';
    if (m[1] === 'x') { const [nom = '', etage = '', route = ''] = (m[3] || '').split('~').map(decoder1); return nom.trim() ? { heure, nom: nom.slice(0, 80), etage: etage.slice(0, 12), route: route.slice(0, 12) } : null; }
    const p = RACCOURCIS.find(r => r.code === m[1]); return p ? { heure, ...p } : null;
  }).filter(Boolean);
  const cle = x => x.heure || '99';
  return items.length ? { date: d, items: items.map((x, i) => ({ ...x, i })).sort((a, b) => cle(a) < cle(b) ? -1 : cle(a) > cle(b) ? 1 : a.i - b.i) } : null;
}

/* ---------- Nous contacter ---------- */
const versContact = () => `<button type="button" class="bouton clair vers-contact" data-contact>☎ Nous contacter : numéros et horaires</button>`;
const carte = (coul, titre, quand, texte, action) => `<section class="ligne" style="--c:${coul}"><h3>${titre}</h3><p><strong>${quand}</strong></p><p>${texte}</p>${action}</section>`;
const nousContacter = () => `<section class="contact" id="contact" tabindex="-1"><h2>Nous contacter</h2>
  ${carte('var(--rouge)', 'Urgence vitale', 'À tout moment, jour et nuit', 'Douleur forte dans la poitrine, grande difficulté à respirer, perte de connaissance : n\'attendez pas.', '<a class="bouton" style="background:var(--rouge)" href="tel:112">Appeler le 112</a>')}
  ${carte('#1d5c8f', 'Pendant votre journée de rendez-vous', 'Une question, un retard, vous êtes perdu ?', `Appelez la coordination, ou repassez par le bureau de la transplantation : <b>niveau +6, route 65</b>.`, telLien(QUESTIONS, 'Appeler le'))}
  ${carte('#14533c', 'Question non urgente', `Du lundi au vendredi, ${H.nonUrgent}`, 'Pour une question sur vos rendez-vous, vos médicaments ou votre suivi, appelez un coordinateur.', telLien(QUESTIONS, 'Appeler le'))}
  ${carte('#a86a00', 'Besoin urgent d\'un coordinateur', `Du lundi au vendredi, ${H.urgent}`, 'Si vous estimez que vous avez besoin en urgence d\'un coordinateur, nous sommes disponibles pendant ces heures.', telLien(QUESTIONS, 'Appeler le'))}
  ${carte('#5a2460', 'Appel urgent en dehors de ces heures', `Avant ${H.debut}, après ${H.fin}, le week-end et les jours fériés`, `${HORS.note} Les questions non urgentes attendent le prochain jour ouvrable.`, HORS.telephone ? telLien(HORS.telephone, 'Appeler le') : '<p class="note">Le numéro sera ajouté ici. En cas d\'urgence vitale, appelez le 112.</p>')}
  </section>`;

/* ---------- Ce que voit le patient ---------- */
const pastille = (txt, val, vide) => val ? `<span class="repere">${txt} ${ech(val)}</span>` : `<span class="repere a-verifier">${vide} à vérifier</span>`;
function patient(s) {
  const p = decoder(s);
  if (!p) return `<p class="attention">Ce QR code ne contient pas de rendez-vous lisibles. Demandez un nouveau QR code à l'équipe.</p>${nousContacter()}`;
  const t = ajd();
  return `<h1>Votre parcours du ${ech(jourLong(p.date))}</h1>
  ${versContact()}
  ${p.date < t ? '<p class="note">Ce parcours est passé.</p>' : p.date > t ? '<p class="note">Ce parcours est prévu pour un autre jour.</p>' : ''}
  <p class="note">Suivez les étapes dans l'ordre. L'ordre peut changer : écoutez toujours les consignes de l'équipe.</p>
  <ol class="parcours">${p.items.map(x => `<li><span class="p-heure">${x.heure ? heureLisible(x.heure) : '–'}</span><div class="p-carte${x.etage && x.route ? '' : ' incomplet'}"><b>${ech(x.nom)}</b>${x.detail ? `<small>${ech(x.detail)}</small>` : ''}<p>${pastille('Niveau', x.etage, 'Étage')}${pastille('Route', x.route, 'Route')}</p>${x.etage && x.route ? '' : '<p class="p-aide">Demandez votre chemin à l\'accueil.</p>'}</div></li>`).join('')}</ol>
  <p class="note">Gardez la feuille avec le QR code : vous pouvez le scanner à nouveau à tout moment. Rien n'est enregistré sur ce téléphone.</p>
  ${nousContacter()}`;
}

/* ---------- Écran de l'équipe ---------- */
let brouillon = { date: isoDe(ajd()), lignes: [] };
const ligneRdv = (l, k) => `<div class="p-ligne" data-k="${k}"><label class="p-n"><small>Rendez-vous</small><input maxlength="60" placeholder="Écrivez le rendez-vous" value="${ech(l.nom)}"></label><label class="p-h"><small>Heure</small><input type="time" value="${ech(l.heure)}"></label><label class="p-e"><small>Étage</small><input maxlength="8" placeholder="à vérifier" value="${ech(l.etage)}"></label><label class="p-r"><small>Route</small><input maxlength="8" placeholder="à vérifier" value="${ech(l.route)}"></label><button type="button" data-enleve="${k}" aria-label="Retirer ce rendez-vous">✕</button></div>`;
const equipe = () => `<div class="creer"><h1>Créer un parcours avec QR code</h1>
  ${versContact()}
  <p class="attention">Ne mettez ni nom, ni date de naissance, ni numéro de patient. Rien n'est enregistré.</p>
  <div class="formulaire"><label class="p-lbl" for="p-date">Date du rendez-vous</label><input type="date" id="p-date" value="${ech(brouillon.date)}">
  <p class="p-lbl">Ajouter un rendez-vous fréquent (étage et route remplis tout seuls)</p>
  <div class="p-raccourcis">${RACCOURCIS.map(p => `<button type="button" class="bouton clair" data-ajoute="${p.code}">+ ${ech(p.court)}</button>`).join('')}</div>
  <p class="p-lbl">Les rendez-vous de la journée</p>
  <div id="p-lignes">${brouillon.lignes.map(ligneRdv).join('')}</div>
  <button type="button" class="bouton clair" data-ajoute="x">+ Autre rendez-vous (texte libre)</button></div>
  <div class="p-qr" id="p-qr" aria-live="polite"></div></div>${nousContacter()}`;
function lire() {
  const d = $('#p-date'); if (!d) return;
  brouillon.date = d.value || isoDe(ajd());
  brouillon.lignes = $$('.p-ligne').map(r => { const [n, h, e, ro] = $$('input', r).map(i => i.value); return { ...brouillon.lignes[+r.dataset.k], heure: h, nom: n, etage: e, route: ro }; });
}
function dessiner() {
  const z = $('#p-qr'); if (!z) return;
  const lignes = brouillon.lignes.filter(l => l.nom.trim());
  if (!lignes.length) { z.innerHTML = '<p class="note">Ajoutez au moins un rendez-vous : le QR code apparaîtra ici.</p>'; return; }
  const s = coder(brouillon.date, lignes), u = location.origin + location.pathname + '#p=' + s, q = qrcode(0, 'M'); q.addData(u); q.make();
  const svg = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }), p = decoder(s);
  z.innerHTML = `<h2>QR code à scanner par le patient</h2><div class="qr">${svg}</div><p>Le patient scanne ce code avec l'appareil photo de son téléphone.</p>
  ${u.length > 300 ? '<p class="attention">Ce QR code devient très chargé et peut être difficile à scanner. Raccourcissez les textes libres.</p>' : ''}
  ${/^(localhost|127\.)/.test(location.hostname) ? '<p class="note">Version d\'essai : ce code ne fonctionnera sur un téléphone qu\'après la mise en ligne.</p>' : ''}
  <div class="deux"><button type="button" class="bouton" id="imprimer">Imprimer</button><a class="bouton clair" href="#p=${s}" target="_blank" rel="noopener">Voir comme le patient</a></div>
  <button type="button" class="bouton clair" id="p-vider">Nouveau parcours</button>
  <div class="p-imprime"><h2>Votre parcours du ${ech(jourLong(p.date))}</h2><div class="qr">${svg}</div><p>Scannez ce code avec l'appareil photo de votre téléphone.</p>
  <table><tr><th>Heure</th><th>Rendez-vous</th><th>Étage</th><th>Route</th></tr>${p.items.map(x => `<tr><td>${x.heure ? heureLisible(x.heure) : ''}</td><td>${ech(x.nom)}</td><td>${x.etage ? ech(x.etage) : 'à vérifier'}</td><td>${x.route ? ech(x.route) : 'à vérifier'}</td></tr>`).join('')}</table>
  <p>L'ordre peut changer : écoutez toujours les consignes de l'équipe. Une question pendant la journée : ${QUESTIONS}, ou repassez par le bureau du 6e étage (route 65). Urgence vitale : 112.</p></div>`;
}
const redessinerLignes = () => { $('#p-lignes').innerHTML = brouillon.lignes.map(ligneRdv).join(''); dessiner(); };

/* ---------- Affichage ---------- */
function afficher() {
  const m = location.hash.match(/^#p=([^/?#\s]+)/), vuePatient = !!m;
  document.body.classList.toggle('vue-patient', vuePatient);
  $('#titre').textContent = vuePatient ? 'Mon parcours du jour' : 'Parcours du jour – équipe';
  document.title = vuePatient ? 'Mon parcours du jour' : 'Créer un parcours – équipe';
  page.innerHTML = vuePatient ? patient(m[1]) : equipe();
  if (!vuePatient) dessiner();
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('contact' in b.dataset) { const c = $('#contact'); c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.focus({ preventScroll: true }); return; }
  if (b.dataset.ajoute) {
    lire(); const p = RACCOURCIS.find(x => x.code === b.dataset.ajoute);
    brouillon.lignes.push(p ? { heure: p.heure || '', code: p.code, nom: p.nom, etage: p.etage, route: p.route } : { heure: '', nom: '', etage: '', route: '' });
    redessinerLignes(); const r = $$('.p-ligne').pop(); $(p ? '.p-h input' : '.p-n input', r).focus();
  }
  else if (b.dataset.enleve) { lire(); brouillon.lignes.splice(+b.dataset.enleve, 1); redessinerLignes(); }
  else if (b.id === 'imprimer') print();
  else if (b.id === 'p-vider') { brouillon = { date: isoDe(ajd()), lignes: [] }; afficher(); }
});
document.addEventListener('input', e => { if (e.target.closest('.creer')) { lire(); dessiner(); } });
addEventListener('hashchange', afficher);
afficher();
})();
