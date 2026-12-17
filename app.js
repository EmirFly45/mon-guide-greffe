// Application d'information. Aucune donnée de santé n'est envoyée par ce code. Seule exception gardée sur l'appareil : les parcours « Mon parcours » scannés par le patient, sans nom, effaçables.
(async () => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = $('#page'), barre = $('#barre');
const ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const memoire = { lire: k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, ecrire: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} } };
const tel = n => `<a href="tel:${n.replace(/\D/g, '').replace(/^0/, '+32')}">${n.replace(/ /g, ' ')}</a>`;
const boutonTel = (n, texte = 'Appeler le') => `<a class="bouton" href="tel:${n.replace(/\D/g, '').replace(/^0/, '+32')}">${texte} ${n.replace(/ /g, ' ')}</a>`;

const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').replace(/’/g, "'").toLowerCase();

/* ---------- Chargement ---------- */
const NOMS = { pre: 'Pré-greffe', post: 'Post-greffe', lvad: 'Assistance cardiaque', examens: 'Examens', medicaments: 'Médicaments', aide: 'Aide et vie privée', contact: 'Nous contacter et horaires', services: 'Services et numéros utiles', visite: 'Ma visite', feuille: 'Feuille à imprimer', parcours: 'Mon parcours' };
const COULEURS = { pre: 'var(--bleu)', post: 'var(--vert)', lvad: 'var(--prune)' };
const textes = {};
let R, V, P, M, A;
const ic = (n, c) => ICONES.svg(n, c);
const VERSION = self.VERSION || '?';
const appareil = () => /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone / iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'ordinateur';
const avis = (page, accueil) => { if (!self.AVIS_TESTEURS) return '';
  const texte = `Bonjour, voici ma remarque sur l'application « Mon Guide Greffe & LVAD ».\nVersion : ${VERSION}\nPage : ${page}\nAppareil : ${appareil()}\n\nMa remarque : `;
  const num = String(self.WHATSAPP_TESTS || '').replace(/\D/g, '');
  return `<div class="avis"><p class="avis-titre">${accueil ? 'Vous testez l\'application ?' : 'Une remarque sur cette page ?'}</p><a class="bouton" href="https://wa.me/${num}?text=${encodeURIComponent(texte)}" target="_blank" rel="noopener">${ic('dialogue')}${accueil ? 'Donner mon avis sur WhatsApp' : 'Le dire sur WhatsApp'}</a><small>Pour les testeurs. N'écrivez aucun nom ni donnée de patient.</small></div>`; };
try {
  const lire = async (f, j) => { const r = await fetch('contenu/' + f); if (!r.ok) throw Error(f); return j ? r.json() : r.text(); };
  [R, V, P, M, A] = await Promise.all(['reglages', 'visite', 'images', 'aspects', 'annuaire'].map(f => lire(f + '.json', 1)));
  await Promise.all(['pre', 'post', 'lvad', 'examens', 'medicaments', 'aide'].map(async n => textes[n] = analyser(await lire(n + '.md'))));
} catch (e) {
  page.innerHTML = `<h1>Contenu indisponible</h1><p>Vérifiez votre connexion internet, puis rechargez la page.</p>${boutonTel('02 764 61 00', 'Coordinateurs :')}`; return;
}

/* ---------- Format des contenus : # chapitre, ## section, ### intertitre ---------- */
function analyser(t) {
  const chapitres = []; let c, s;
  for (const l of t.split(/\r?\n/)) {
    if (!l.trim()) continue;
    const m = l.match(/^(#{1,2}) (.+?) \{#([\w-]+)\}$/);
    if (m) { const n = { titre: m[2].replace(/ ([;:?!])/g, '\u00a0$1'), id: m[3], lignes: [], sections: [], meta: {} }; if (m[1] === '#') { chapitres.push(c = n); s = n; } else { c.sections.push(n); s = n; } continue; }
    const k = l.match(/^@(\w+) (.+)/);
    k ? s.meta[k[1]] = k[2] : s.lignes.push(l);
  }
  return chapitres;
}
const enLigne = s => ech(s).replace(/ ([;:?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\b0\d{1,2}[ \/]\d{3}[ .]\d{2}[ .]\d{2}\b/g, m => tel(m.replace(/[\/.]/g, ' ')));
const signesFin = () => `<div class="signes-actions">${boutonTel(R.coordination.telephone, 'Appeler l\'équipe au')}<a class="bouton clair" href="#/contact/email">${ic('photo')}Envoyer une photo à l'équipe</a></div>`
  + `<p class="signes-note">Une photo ou un e-mail ne remplace jamais un appel. <a href="#/contact">Horaires et autres numéros</a>.<br><strong>Urgence vitale : ${tel('112')}</strong></p></section>`;
function corps(lignes, ctx) {
  let h = '', dernier = '', liste = false, table = false, pour = 'tous', sig = false; // sig : dans un encadré « :::alerte » // %%post, %%autres, %%tous : texte réservé à un parcours
  const post = ctx === 'post' || ctx === 'examens';
  const fin = () => { if (liste) h += '</ul>'; if (table) h += '</table>'; liste = table = false; };
  for (const l of lignes) {
    let m;
    if (l.startsWith('%%')) { fin(); pour = l.slice(2); if (ctx === 'examens' && pour === 'post') h += '<p><strong>Après la greffe :</strong></p>'; if (ctx === 'examens' && pour === 'autres') h += '<p><strong>Avant la greffe ou avec une assistance cardiaque :</strong></p>'; continue; }
    if (pour === 'post' && !post || pour === 'autres' && ctx === 'post') continue;
    if (l.startsWith(':::alerte')) { fin(); sig = true; h += `<section class="signes" aria-label="Signes d'alerte"><p class="signes-titre">${ic('alerte')}<span>${enLigne(l.slice(9).trim() || 'Contactez l\'équipe si vous remarquez')}</span></p>`; continue; }
    if (l === ':::' && sig) { fin(); sig = false; h += signesFin(); continue; }
    if (sig && l.startsWith('### ')) { fin(); h += `<p class="signes-sous">${enLigne(l.slice(4))}</p>`; continue; }
    if (l.startsWith('- ')) { if (!liste) { fin(); h += '<ul>'; liste = true; } const i = sig ? 'alerte' : ICONES.texte(plat(l.slice(2))); h += `<li class="${i ? 'ico' : ''}">${ic(i)}<span>${enLigne(l.slice(2))}</span></li>`; continue; }
    if (l[0] === '|') {
      const tete = l[1] === '=', cel = l.slice(tete ? 2 : 1).split('|').map(x => enLigne(x.trim()));
      if (!table) { fin(); h += '<table>'; table = true; }
      h += '<tr>' + cel.map((x, i) => tete ? `<th scope="col">${x}</th>` : i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('') + '</tr>'; continue;
    }
    fin();
    if (l.startsWith('### ')) { const i = ICONES.texte(plat(l.slice(4))); h += `<h4>${ic(i)}<span>${enLigne(l.slice(4))}</span></h4>`; dernier = i; }
    else if (l.startsWith('!! ')) h += `<p class="attention ico">${ic(/interdit|jamais|ne pas |ne prenez pas/.test(plat(l)) ? 'interdit' : 'alerte')}<span>${enLigne(l.slice(3))}</span></p>`;
    else if (m = l.match(/^\[\[(.+?)\|(.+)\]\]$/)) { const ext = /^(https?|mailto):/.test(m[1]); h += `<a class="bouton clair" href="${ext ? ech(m[1]) : '#/' + m[1]}"${/^http/.test(m[1]) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${enLigne(m[2])}</a>`; }
    else if (m = l.match(/^\{\{(\w+)(?::(.+))?\}\}$/)) h += inserer(m[1], m[2], ctx);
    else { const i = ICONES.texte(plat(l)), v = i && i !== dernier; if (v) dernier = i; h += `<p class="${v ? 'ico' : ''}">${v ? ic(i) : ''}<span>${enLigne(l)}</span></p>`; }
  }
  fin(); return h;
}
const trouver = (col, id) => textes[col].find(x => x.id === id);
function inserer(type, v, ctx) {
  if (type === 'anim') return animation(v);
  if (type === 'pictos') return `<ul class="pictos">${v.split(';').map(x => { const [i, ...s] = x.split('='); return `<li>${ic(i)}<span>${ech(s.join('='))}</span></li>`; }).join('')}</ul>`;
  if (type === 'photo') return album(v);
  if (type === 'credits') return `<ul>${P.credits.map(x => `<li>${ech(x)}</li>`).join('')}</ul>`;
  if (type === 'visites') return visitesProches();
  if (type === 'examen') return fiche(examen(trouver('examens', v), ctx));
  if (type === 'medicament') return fiche(medicament(trouver('medicaments', v)));
  if (type === 'avalider') return `<p class="note">${ech(v)}</p>`;
  if (type === 'installer') return installer();
  if (type === 'qr') return '<p>Scannez ce code avec l\'appareil photo d\'un autre téléphone pour ouvrir l\'application.</p><div id="qr"></div><p id="qr-adresse"></p>';
  return '';
}
function animation(n) {
  if (n && window.FILMS[n]) return film(n);
  const a = n && window.ANIMATIONS[n]; if (!a) return '';
  return `<figure class="anim"><svg viewBox="${a[2] || '0 0 320 230'}" role="img" aria-label="${ech(a[0])}">${a[1].replace(/(id="|href="#|url\(#)(z|sort|peau|loupe)\b/g, `$1${n}-$2`)}</svg><figcaption>${ech(a[0])}</figcaption><button type="button" class="pause">Pause</button></figure>`;
}
/* Examen en étapes : un dessin animé et une phrase à la fois, avec Précédent, Pause et Suivant */
const DUREE = 8;
const vueFilm = (n, k) => { const [t, d, v] = FILMS[n][k]; return `<svg viewBox="${v || '0 0 400 330'}" role="img" aria-label="${ech(t)}">${d}</svg>`; };
function film(n) {
  const l = FILMS[n];
  return `<figure class="anim film" data-film="${n}" data-k="0"><div class="ecran">${vueFilm(n, 0)}</div><div class="points" aria-hidden="true">${l.map((x, i) => `<i${i ? '' : ' class="ici"'}></i>`).join('')}</div><figcaption>${l.map((x, i) => `<p${i ? '' : ' class="ici"'}><b>Étape ${i + 1} sur ${l.length}</b><br>${ech(x[0])}</p>`).join('')}</figcaption><div class="trio"><button type="button" class="bouton clair" data-sens="-1">Précédent</button><button type="button" class="pause">Pause</button><button type="button" class="bouton" data-sens="1">Suivant</button></div></figure>`;
}
function montrer(f, k) {
  const n = f.dataset.film, t = FILMS[n].length; k = (k + t) % t; f.dataset.k = k; f.dataset.t = 0;
  $('.ecran', f).innerHTML = vueFilm(n, k); $('svg', f).setCurrentTime(0);
  for (const s of ['figcaption p', '.points i']) $$(s, f).forEach((x, i) => x.classList.toggle('ici', i === k));
}
const figer = (f, oui) => { f.classList.toggle('fige', oui); $('svg', f)[oui ? 'pauseAnimations' : 'unpauseAnimations'](); $('.pause', f).textContent = oui ? 'Reprendre' : 'Pause'; };
setInterval(() => { if (!document.hidden) $$('.film:not(.fige)').forEach(f => { if (!f.offsetParent) return; const t = +(f.dataset.t || 0) + 1; f.dataset.t = t; if (t >= DUREE) montrer(f, +f.dataset.k + 1); }); }, 1000);
const vide = (i, s) => `<div class="photo">${ic(i, 'grand-ic')}<span>${s}</span></div>`;
function album(n) {
  const a = P[n]; if (!a) return '';
  const img = x => x.f ? `<img loading="lazy" src="medias/photos/${x.f}" alt="${ech(x.a || x.t)}">` : vide(x.i, 'Photo à ajouter');
  if (a.liste) return `<div class="materiel">${a.images.map(x => `<figure>${img(x)}<figcaption><strong>${ech(x.t)}</strong><br>${ech(x.d)}</figcaption></figure>`).join('')}</div>`;
  return `<div class="album${a.images.length > 1 && !a.pile ? ' deux' : ''}${a.logo ? ' logo' : ''}">${a.images.map(x => `<figure>${img(x)}<figcaption>${ech(x.t)}</figcaption></figure>`).join('')}</div>${a.note ? `<p class="legende">${ech(a.note)}</p>` : ''}`;
}
const chemin = c => c && c.length ? `<ol>${c.map(x => `<li>${ech(x.texte || x)}${x.photo ? `<img loading="lazy" style="width:100%" src="medias/itineraires/${encodeURIComponent(x.photo)}" alt="">` : ''}</li>`).join('')}</ol>` : '<p>Le chemin détaillé sera ajouté ici. En attendant, demandez à l\'accueil.</p>';
const repere = (etage, route) => `<span class="repere">${ic('ascenseur')}<b>${etage ? `Niveau ${ech(etage)}` : 'Étage à préciser'}</b></span><span class="repere">${ic('lieu')}<b>${route ? `Route ${ech(route)}` : 'Route à préciser'}</b></span>`;
/* Visites des proches : les deux lieux dans un seul encadré, avec une frise des heures */
/* Visites des proches : les deux lieux dans un seul encadré, avec une frise des heures.
   CVI 1, CVI 2, U61 et U62 sont toujours montrés en pastilles de couleur, jamais en texte ordinaire. */
const PLAGES = () => Object.values(R.visitesProches).flatMap(v => v.plages);
const pastille = nom => { const p = PLAGES().find(x => x.nom === nom); return `<b class="unite" style="--u:${p ? p.couleur : 'var(--bleu)'}">${ech(nom).replace(' ', ' ')}</b>`; };
const lisible = h => h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
const enClair = hs => hs.map(([x, y]) => `de ${lisible(x)} à ${lisible(y)}`).join(', ou ');
function visitesProches() {
  const L = Object.values(R.visitesProches), D = 12, F = 21, pos = h => { const [a, b] = h.split(':'); return +((+a + b / 60 - D) / (F - D) * 100).toFixed(2); };
  const frise = `<div class="horaires" role="img" aria-label="Heures de visite. ${PLAGES().map(p => `${p.nom} : ${enClair(p.heures)}`).join('. ')}.">
    <div class="h-axe">${[12, 14, 16, 18, 20].map(h => `<i style="left:${pos(h + ':00')}%">${h}h</i>`).join('')}</div>
    ${L.map((v, k) => `<div class="h-groupe">${v.plages.map(p => `<div class="h-ligne" style="--c:${p.couleur}">${pastille(p.nom)}<div class="h-barre">${p.heures.map(([x, y]) => `<b style="left:${pos(x)}%;width:${(pos(y) - pos(x)).toFixed(2)}%"></b>`).join('')}</div><div class="h-txt">${p.heures.map(([x, y]) => `<i style="left:${((pos(x) + pos(y)) / 2).toFixed(2)}%">${lisible(x)}–${lisible(y)}</i>`).join('')}</div></div>`).join('')}</div>`).join('')}</div>`;
  const ligne = (icone, titre, texte) => `<div class="ico-bloc">${ic(icone)}<div><strong>${titre}</strong>${texte}</div></div>`;
  const groupes = v => Object.values(v.plages.reduce((g, p) => { const k = enClair(p.heures); (g[k] = g[k] || { k, noms: [] }).noms.push(p.nom); return g; }, {}));
  const carte = (v, k) => `<section class="lieu l${k}"><h4>${ic(v.icone)}<span>${ech(v.court)}</span></h4><p class="pastilles">${v.plages.map(p => pastille(p.nom)).join('')}</p>
    ${v.etage || v.route ? ligne('lieu', "Présentez-vous à l'accueil", `<p>${repere(v.etage, v.route)}</p>`) : ''}
    ${ligne('horloge', 'Heures', `<ul class="par-unite">${groupes(v).map(g => `<li><span>${g.noms.map(pastille).join('')}</span><span>${g.k}</span></li>`).join('')}</ul>${v.note ? `<p>${ech(v.note)}</p>` : ''}`)}
    ${ligne('famille', 'Visiteurs', `<p>${ech(v.limite)}</p>`)}
    ${ligne('telephone', 'Téléphone', `<ul class="par-unite">${v.telephones.map(t => `<li><span>${pastille(t.nom)}</span><span>${tel(t.telephone)}</span></li>`).join('')}${v.chambre ? `<li><span><b class="unite chambre">Chambre</b></span><span>${ech(v.chambre.replace(/ /g, ' '))} + numéro de la chambre</span></li>` : ''}</ul>`)}
    ${v.chemin.length ? chemin(v.chemin) : ''}</section>`;
  const vols = [...new Set(L.map(v => v.securite).filter(Boolean))];
  return `<div class="visites">${frise}<div class="lieux">${L.map(carte).join('')}</div>${vols.map(t => `<p class="attention ico">${ic('alerte')}<span>${ech(t)}</span></p>`).join('')}</div>`;
}
const fiche = f => `<details class="fiche" data-id="${f.id}"><summary>${ic(f.icone, 'rond')}<span><h3>${ech(f.titre)}</h3><small>${ech(f.petit)}</small></span></summary><div class="corps">${f.html}</div></details>`;
function examen(e, ctx) {
  const notes = ctx === 'pre' || ctx === 'post' ? [ctx] : ctx === 'lvad' ? [] : ['pre', 'post'], visiteur = ctx === 'post' || ctx === 'examens';
  const note = notes.filter(n => e.meta[n]).map(n => `<p class="note"><strong>${NOMS[n]} :</strong> ${enLigne(e.meta[n])}</p>`).join('');
  const [, etage, route] = (e.meta.lieu || '').match(/Niveau (\S+), route (\d+)/) || [], k = V.etapes.findIndex(x => x.examen === e.id), s = V.etapes[k];
  const lieu = `<div class="acces"><h4>${ic('marche')}<span>Où aller ?</span></h4><p>${repere(etage, route)}</p>${etage ? '' : '<p>L\'équipe vous indique l\'étage et la route de cet examen.</p>'}${s && visiteur ? `<p><strong>Moment, lors d'une visite après la greffe :</strong> ${ech(s.heure)}</p>` : ''}${s && s.chemin.length ? `<h4>${ic('lieu')}<span>Le chemin</span></h4>${chemin(s.chemin)}` : ''}${s && visiteur ? `<a class="bouton clair" href="#/visite/etape-${k}">Voir cet examen dans la journée</a>` : ''}</div>`;
  return { titre: e.titre, id: e.id, icone: ICONES.titre(plat(e.titre)), petit: etage ? `Niveau ${etage} – route ${route}` : 'Étage et route : à préciser', html: `${animation(e.meta.anim)}${e.meta.photo ? album(e.meta.photo) : ''}${note}${lieu}${corps(e.lignes, ctx)}` };
}
function dessin(x) { // schéma d'un médicament d'après la description de sa notice
  const txt = (s, cx, y, l, c) => { if (!s) return ''; const m = s.length > 7 ? s.split(/ (?=\S+$)/) : [s], t = Math.min(15, l / Math.max(...m.map(z => z.length)) * 1.6); return m.map((z, i) => `<text x="${cx}" y="${(y + (i - (m.length - 1) / 2) * t * 1.05 + t * .35).toFixed(1)}" style="font-size:${t.toFixed(1)}px" text-anchor="middle" fill="${c}">${ech(z)}</text>`).join(''); };
  const o = 'stroke="#5b6679" stroke-width="1.5"', e = x.encre || '#39445a';
  if (x.forme === 'gelule') return `<svg viewBox="0 0 200 76" aria-hidden="true"><path d="M96 15H158a23 23 0 0 1 0 46H96z" fill="${x.b}" ${o}/><path d="M104 12H42a26 26 0 0 0 0 52H104z" fill="${x.c}" ${o}/><path d="M40 20H98M110 22H156" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>${txt(x.t1, 62, 41, 66, e)}${txt(x.t2, 138, 41, 52, e)}</svg>`;
  const seul = !x.verso, w = { rond: 29, ovale: seul ? 52 : 45, oblong: seul ? 70 : 47 }[x.forme], h = { rond: 29, ovale: 28, oblong: 19 }[x.forme];
  const face = cx => x.forme === 'oblong' ? `<rect x="${cx - w}" y="${38 - h}" width="${2 * w}" height="${2 * h}" rx="${h}" fill="${x.c}" ${o}/>` : `<ellipse cx="${cx}" cy="38" rx="${w}" ry="${h}" fill="${x.c}" ${o}/>`;
  const g = seul ? 100 : 50; let s = face(g) + txt(x.t1, g, 38, w * 1.6, e);
  if (!seul) {
    const b = `<path d="M150 ${40 - h}V${36 + h}" ${o}/>`, c = `<path d="M${152 - w} 38H${148 + w}" ${o}/>`;
    s += face(150) + (x.verso === 'barre' ? b : x.verso.startsWith('croix') ? b + c + (x.verso === 'croixA' ? [[-11, -10], [11, -10], [-11, 11], [11, 11]].map(([i, j]) => txt('A', 150 + i, 38 + j, 8, e)).join('') : '') : txt(x.verso, 150, 38, w * 1.6, e));
  }
  return `<svg viewBox="0 0 200 76" aria-hidden="true">${s}</svg>`;
}
function aspects(id) { // boîte : photo. Gélule ou comprimé : photo si elle existe, sinon dessin d'après la notice
  const l = M[id] || [], d = l.some(x => x.forme && !x.comprime), img = (f, t) => `<img loading="lazy" src="medias/medicaments/${encodeURIComponent(f)}" alt="${ech(t)}">`;
  return `<h4>${ic('photo')}<span>À quoi ressemble-t-il ?</span></h4><div class="aspects">${l.map(x => `<figure><figcaption><strong>${ech(x.nom)}</strong></figcaption>${x.photo ? `<div class="boite">${img(x.photo, 'Boîte de ' + x.nom)}</div>` : `<div class="sans">${ic('photo')}<span>Photo à ajouter</span></div>`}${x.comprime ? img(x.comprime, 'Comprimés de ' + x.nom + ', des deux côtés, avec une règle en centimètres') : x.forme ? dessin(x) : ''}${x.desc ? `<figcaption>${ech(x.desc)}</figcaption>` : ''}</figure>`).join('')}</div><p class="note">${d ? 'Le dessin n\'est pas à taille réelle et l\'aspect peut changer.' : 'L\'aspect peut changer.'} Vérifiez toujours le nom et le dosage sur la boîte.</p>`;
}
function medicament(m) {
  return { titre: m.titre, id: m.id, icone: 'pilule', petit: m.meta.role, html: `${m.meta.famille ? `<p><strong>Type :</strong> ${ech(m.meta.famille)}</p>` : ''}${aspects(m.id)}${corps(m.lignes)}<p class="note">Suivez toujours votre ordonnance et les consignes de votre équipe.</p>` };
}
function chapitre(c, n) {
  return { titre: c.titre, id: c.id, icone: ICONES.titre(plat(c.titre)), html: corps(c.lignes, n) + c.sections.map(s => `<details class="section" data-id="${s.id}"><summary>${ic(ICONES.titre(plat(s.titre)), 'rond')}<h3>${ech(s.titre)}</h3></summary><div class="corps">${corps(s.lignes, n)}</div></details>`).join('') };
}
/* Chaque page de textes est un menu. Toucher une ligne ouvre un nouvel écran avec cette seule rubrique. */
const rubrique = (c, n) => n === 'examens' ? examen(c, n) : n === 'medicaments' ? medicament(c) : chapitre(c, n);
const contient = (c, id) => c.id === id || c.sections.some(s => s.id === id) || [c, ...c.sections].some(s => s.lignes.some(l => l.endsWith(`:${id}}}`)));
const menu = n => (n === 'examens' ? '<p>Les mêmes fiches servent avant et après la greffe.</p>' : '') + textes[n].map(c => { const f = rubrique(c, n); return `<a class="entree" href="#/${n}/${c.id}">${ic(f.icone, 'rond')}<span><b>${ech(f.titre)}</b>${f.petit ? `<small>${ech(f.petit)}</small>` : ''}</span></a>`; }).join('');

/* ---------- Recherche ---------- */
const index = [];
const nettoyer = l => l.join(' ').replace(/\{\{photo:([\w-]+)\}\}/g, (m, n) => P[n].images.map(x => `${x.t} ${x.d || ''}`).join(' ')).replace(/\{\{pictos:(.+?)\}\}/g, '$1').replace(/:::(alerte)?|%%\w+|\{\{.*?\}\}|\[\[.*?\]\]|[#|=*]|!!/g, ' ');
for (const n of ['pre', 'post', 'lvad', 'examens', 'medicaments', 'aide']) for (const c of textes[n]) {
  index.push({ titre: c.titre, ou: NOMS[n], lien: `${n}/${c.id}`, t: plat(c.titre), x: plat(nettoyer(c.lignes) + ' ' + Object.values(c.meta).join(' ')) });
  for (const s of c.sections) index.push({ titre: s.titre, ou: `${NOMS[n]} › ${c.titre}`, lien: `${n}/${s.id}`, t: plat(s.titre), x: plat(nettoyer(s.lignes)) });
}
index.push({ titre: 'Numéros et horaires', ou: NOMS.contact, lien: 'contact', t: 'numeros horaires contact telephone urgence coordinateur cardiologue', x: 'appeler nuit week-end ferie' },
  { titre: 'Envoyer un e-mail avec photo', ou: NOMS.contact, lien: 'contact/email', t: 'envoyer e-mail email mail photo', x: 'plaie traitement message' },
  { titre: 'Mon parcours du jour (QR code)', ou: NOMS.parcours, lien: 'parcours', t: 'mon parcours qr code scanner rendez-vous rdv journee', x: 'historique anciens rendez-vous etage route heure equipe creer ecrire ajouter noter mes rendez-vous moi-meme agenda' });
{ // les heures de visite des proches sont dans les réglages : on les rend trouvables
  const c = textes.post.find(c => [c, ...c.sections].some(x => x.lignes.includes('{{visites:tout}}'))), sec = c && [c, ...c.sections].find(x => x.lignes.includes('{{visites:tout}}'));
  if (sec) for (const v of Object.values(R.visitesProches)) index.push({ titre: `Heures de visite : ${v.court.toLowerCase()}`, ou: `${NOMS.post} › ${c.titre}`, lien: `post/${sec.id}`, t: plat(`heures visite visites proches ${v.titre} ${v.court}`), x: plat(`${v.plages.map(p => p.nom + ' ' + enClair(p.heures)).join(' ')} ${v.note || ''} ${v.limite} telephone chambre vol valeur ${v.telephones.map(t => t.nom).join(' ')}`) });
}
for (const g of annuaire()) for (const s of g.services) index.push({ titre: s.nom, ou: NOMS.services, lien: `services/${s.id}`, t: plat(`${s.nom} ${s.mots || ''} service telephone numero`), x: plat(`${s.detail || ''} ${s.etage ? 'niveau ' + s.etage : ''} ${s.route ? 'route ' + s.route : ''}`) });
V.etapes.forEach((e, i) => index.push({ titre: e.titre, ou: NOMS.visite, lien: `visite/etape-${i}`, t: plat(e.titre), x: plat(`etage route ${e.route} ${e.texte.join(' ')}`) }));
function chercher(q) {
  const mots = plat(q).split(/[^a-z0-9]+/).filter(m => m.length > 1).map(m => m.length > 4 ? m.replace(/s$/, '') : m);
  if (!mots.length) return null;
  return index.map(e => ({ e, n: mots.every(m => e.t.includes(m) || e.x.includes(m)) ? mots.reduce((a, m) => a + (e.t.includes(m) ? 10 : 1), 0) : 0 })).filter(r => r.n).sort((a, b) => b.n - a.n).slice(0, 12).map(r => r.e);
}

/* ---------- Accueil ---------- */
function accueil() {
  return `<div class="entete"><img src="medias/coeur.svg" alt=""><div><h1>Mon Guide Greffe &amp; LVAD</h1><p>Le guide de la greffe du cœur et de l'assistance cardiaque, pour vous et vos proches</p></div></div>
  <div class="recherche"><label for="q">Que cherchez-vous ?</label><input id="q" type="search" autocomplete="off" placeholder="Exemple : fièvre, biopsie"><ul class="resultats" id="res" aria-live="polite"></ul></div>
  ${(j => j ? `<a class="case" style="--c:#1d5c8f" href="#/parcours/voir-${j}">${ic('ascenseur')}<b>Mon parcours d'aujourd'hui</b><span>${ech(resume(decoder(j)))}</span></a>` : '')(parcoursDuJour())}
  <a class="case" style="--c:var(--bleu)" href="#/pre">${ic('horloge')}<b>Pré-greffe</b><span>La période d'attente et le jour de la greffe</span></a>
  <a class="case" style="--c:var(--vert)" href="#/post">${ic('coeur')}<b>Post-greffe</b><span>Le suivi, les médicaments et la vie après la greffe</span></a>
  <a class="case" style="--c:var(--prune)" href="#/lvad">${ic('pompe')}<b>Assistance cardiaque</b><span>LVAD – HeartMate 3</span></a>
  <nav class="petites" aria-label="Accès directs"><a href="#/medicaments">${ic('pilule')}Médicaments</a><a href="#/examens">${ic('ecg')}Examens</a><a href="#/visite">${ic('ascenseur')}Ma visite : étapes et étages</a><a href="#/parcours">${ic('liste')}Mon parcours (QR code)</a><a href="#/services">${ic('hopital')}Services et numéros utiles</a><a href="#/aide">${ic('question')}Aide et installation</a></nav>
  <a class="case contact" href="#/contact">${ic('telephone')}<b>Nous contacter et horaires</b><span>Téléphones, urgences, e-mail avec photo</span></a>`;
}

/* ---------- Services et numéros utiles ----------
   Données : contenu/annuaire.json. Champ vide = « À compléter » ; on n'invente aucun numéro, étage ni route. */
const AFAIRE = '<span class="afaire">À compléter</span>';
function annuaire() { // complète chaque service avec ce qui est déjà validé ailleurs dans le guide
  return A.groupes.map(g => ({ ...g, services: g.services.map(s => {
    const x = { ...s };
    if (s.visites) { const v = R.visitesProches[s.visites]; Object.assign(x, { tel: v.telephones.map(t => [t.nom, t.telephone]), etage: v.etage, route: v.route, note: [v.etage ? "Présentez-vous à l'accueil." : '', v.chambre ? `Chambre : ${v.chambre} + numéro de la chambre.` : ''].filter(Boolean).join(' ') }); }
    if (s.examen) { const e = textes.examens.find(e => e.id === s.examen), [, et, ro] = (e && e.meta.lieu || '').match(/Niveau (\S+), route (\d+)/) || []; if (!('etage' in x)) x.etage = et || ''; if (!('route' in x)) x.route = ro || ''; if (e && !x.lien) x.lien = [`examens/${e.id}`, 'Voir la fiche de l\'examen']; }
    return x; }) }));
}
const champ = (icone, titre, val) => `<p class="champ">${ic(icone)}<small>${titre}</small><span>${val}</span></p>`;
function carteService(s) {
  const tels = s.tel && (s.tel.filter(Boolean).length ? s.tel.map(t => Array.isArray(t) ? `<span>${ech(t[0])} : ${tel(t[1])}</span>` : `<span>${tel(t)}</span>`).join('') : AFAIRE);
  const x = plat([s.nom, s.detail, s.mots, s.etage && `niveau ${s.etage} etage ${s.etage}`, s.route && `route ${s.route}`, ...(s.tel || []).flat()].filter(Boolean).join(' '));
  return `<article class="service" data-id="${s.id}" tabindex="-1" data-x="${ech(x)}"><h3>${ech(s.nom)}</h3>${s.detail ? `<p class="detail">${ech(s.detail)}</p>` : ''}
    ${s.viaContact ? champ('telephone', 'Téléphone', '<a href="#/contact">Pour nous appeler : voir « Nous contacter » et ses heures d\'appel</a>') : ''}${s.tel ? champ('telephone', 'Téléphone', tels) : ''}${'etage' in s ? champ('ascenseur', 'Étage', s.etage ? `Niveau ${ech(s.etage)}` : AFAIRE) : ''}${'route' in s ? champ('lieu', 'Route', s.route ? `Route ${ech(s.route)}` : AFAIRE) : ''}
    ${s.email ? champ('lettre', 'E-mail', `<a href="mailto:${ech(s.email)}">${ech(s.email)}</a>`) : ''}${s.note ? `<p class="note-s">${ech(s.note)}</p>` : ''}${s.lien ? `<a class="suite" href="#/${s.lien[0]}">${ech(s.lien[1])} ›</a>` : ''}</article>`;
}
function services() {
  return `<p>Les numéros, étages et routes des services que vous rencontrerez. Touchez un numéro pour appeler.</p>
  <div class="recherche"><label for="qs">Chercher un service</label><input id="qs" type="search" autocomplete="off" placeholder="Exemple : dermatologie, allergie, route 555"></div>
  <p id="rien" class="note" hidden>Aucun service trouvé. Essayez un autre mot, ou voyez <a href="#/contact">Nous contacter</a>.</p>
  ${annuaire().map(g => g.repertoire
    ? `<details class="s-groupe s-repertoire" id="repertoire"><summary><h2>${ic(g.icone)}<span>${ech(g.titre)}</span></h2><span class="s-nb">${g.services.length} services · toucher pour ouvrir</span></summary><p class="note">Répertoire de l'hôpital (février 2017). Certaines informations ont pu changer : en cas de doute, demandez à l'accueil.</p>${g.services.map(carteService).join('')}</details>`
    : `<section class="s-groupe"><h2>${ic(g.icone)}<span>${ech(g.titre)}</span></h2>${g.services.map(carteService).join('')}</section>`).join('')}
  <p class="legende">« À compléter » : cette information n'est pas encore confirmée. Demandez à l'accueil ou à l'équipe.</p>`;
}
function filtrer(q) {
  const m = plat(q).split(/\s+/).filter(Boolean); let n = 0;
  $$('.service').forEach(s => { const ok = m.every(x => s.dataset.x.includes(x)); s.hidden = !ok; n += ok; });
  $$('.s-groupe').forEach(g => { g.hidden = !$$('.service:not([hidden])', g).length; });
  $('#rien').hidden = !!n;
  const r = $('#repertoire'); if (r) { if (m.length) { r.dataset.cherche = '1'; r.open = true; } else if (r.dataset.cherche) { delete r.dataset.cherche; r.open = false; } }
}

/* ---------- Contact ---------- */
function moment(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  const a = +p.year, h = +p.hour + p.minute / 60, n = s => parseFloat(s.replace('h', '.')) % 1 ? +s.split('h')[0] + s.split('h')[1] / 60 : parseInt(s);
  const k = Math.floor, g = a % 19, c = k(a / 100), hh = (c - k(c / 4) - k((8 * c + 13) / 25) + 19 * g + 15) % 30, i = hh - k(hh / 28) * (1 - k(29 / (hh + 1)) * k((21 - g) / 11)), j = (a + k(a / 4) + i + 2 - c + k(c / 4)) % 7, l = i - j, mo = 3 + k((l + 40) / 44), jo = l + 28 - 31 * k(mo / 4);
  const pq = Date.UTC(a, mo - 1, jo), js = Date.UTC(a, p.month - 1, p.day), ecart = (js - pq) / 864e5;
  const ferie = ['1/1', '1/5', '21/7', '15/8', '1/11', '11/11', '25/12'].includes(`${+p.day}/${+p.month}`) || [0, 1, 39, 49, 50].includes(ecart);
  const H = R.horaires;
  if (ferie || p.weekday === 'Sat' || p.weekday === 'Sun' || h < n(H.urgenceDebut) || h >= n(H.urgenceFin)) return 'hors';
  return h >= n(H.nonUrgentDebut) && h < n(H.nonUrgentFin) ? 'tout' : 'urgent';
}
window.__moment = moment;
function contact() {
  const H = R.horaires, m = moment(), c = R.coordination.telephone, w = R.horsHoraires, ici = '<span class="maintenant">En ce moment</span>';
  const ligne = (cle, coul, titre, quand, reste) => `<section class="ligne${cle.includes(m) ? ' active' : ''}" style="--c:${coul}">${cle.includes(m) ? ici : ''}<h3>${titre}</h3><p><strong>${quand}</strong></p>${reste}</section>`;
  return `<h2>Qui appeler, et quand ?</h2>
  <section class="ligne" style="--c:var(--rouge)"><h3>Urgence vitale</h3><p><strong>À tout moment, jour et nuit</strong></p><p>Douleur forte dans la poitrine, grande difficulté à respirer, perte de connaissance : n'attendez pas.</p><a class="bouton" style="background:var(--rouge)" href="tel:112">Appeler le 112</a></section>
  ${ligne(['tout'], 'var(--vert)', 'Question non urgente', `Du lundi au vendredi, de ${H.nonUrgentDebut} à ${H.nonUrgentFin}`, `<p>Pour une question sur vos rendez-vous, vos médicaments ou votre suivi, appelez un coordinateur.</p>${boutonTel(c)}`)}
  ${ligne(['urgent', 'tout'], '#a86a00', "Besoin urgent d'un coordinateur", `Du lundi au vendredi, de ${H.urgenceDebut} à ${H.urgenceFin}`, `<p>Si vous estimez que vous avez besoin en urgence d'un coordinateur, nous sommes disponibles pendant ces heures.</p>${boutonTel(c)}`)}
  ${ligne(['hors'], 'var(--prune)', 'Appel urgent en dehors de ces heures', `Avant ${H.urgenceDebut}, après ${H.urgenceFin}, le week-end et les jours fériés`, `<p>${ech(w.note)} Les questions non urgentes attendent le prochain jour ouvrable.</p>${w.telephone ? boutonTel(w.telephone) : '<p class="note">Le numéro sera ajouté ici. En cas d\'urgence vitale, appelez le 112.</p>'}`)}
  <h2>Autres numéros</h2><table><tr><th scope="col">Service</th><th scope="col">Téléphone</th></tr>${R.medecins.telephone ? `<tr><th scope="row">Médecins</th><td>${tel(R.medecins.telephone)}</td></tr>` : ''}${R.autresContacts.map(x => `<tr><th scope="row">${ech(x.nom)}</th><td>${tel(x.telephone)}</td></tr>`).join('')}</table><a class="bouton clair" href="#/services">${ic('hopital')}Tous les services, étages et routes</a>
  <details class="chapitre" data-id="email"><summary>${ic('lettre', 'rond')}<h2>Envoyer un e-mail, avec ou sans photo</h2></summary><div class="corps">${formulaire()}</div></details>`;
}
let photos = [];
const DEST = R.destinataires.flatMap(g => g.choix);
function formulaire() {
  return `<p class="attention">N'utilisez jamais l'e-mail pour une urgence. Il n'est pas lu en continu. En cas d'urgence, téléphonez.</p>
  <form id="mail" novalidate>
  <fieldset><legend>1. À qui écrivez-vous ?</legend><p>Vous pouvez choisir plusieurs personnes, dans plusieurs groupes.</p>${R.destinataires.map((g, n) => {
    const l = `${g.choix.map(d => `<label class="choix"><input type="checkbox" name="dest" value="${DEST.indexOf(d)}" ${d.coche ? 'checked' : ''}><span>${ech(d.nom)}</span></label>`).join('')}${g.choix.some(d => !d.email) ? '<p class="note">Certaines adresses ne sont pas encore connues. Votre message part alors à la coordination, avec le nom du ou des cardiologues choisis.</p>' : ''}`;
    return g.replie ? `<h4>${ech(g.groupe)}</h4><label class="choix"><input type="checkbox" data-groupe="g${n}"><span>Écrire à un ou plusieurs cardiologues</span></label><div class="sous" id="g${n}" hidden>${l}</div>` : `<h4>${ech(g.groupe)}</h4>${l}`;
  }).join('')}</fieldset>
  <fieldset><legend>2. Le patient</legend><label for="patient">Nom et prénom du patient</label><input id="patient" type="text" autocomplete="name" autocapitalize="words" spellcheck="false" maxlength="80"><p class="legende">Le nom sera mis dans l'objet de l'e-mail. L'application ne l'enregistre pas.</p></fieldset>
  <fieldset><legend>3. Votre message</legend><label for="sujet">Motif</label><select id="sujet"><option>Question sur mon traitement</option><option>Photo d'une plaie ou d'un pansement</option><option>Question sur un rendez-vous</option><option>Autre question</option></select><label for="texte">Message</label><textarea id="texte" rows="6"></textarea></fieldset>
  <fieldset><legend>4. Photos (facultatif, 4 au maximum)</legend><div class="duo"><button type="button" class="bouton clair" data-ouvre="appareil">Prendre une photo</button><button type="button" class="bouton clair" data-ouvre="galerie">Choisir dans la galerie</button></div><input class="cache" id="appareil" type="file" accept="image/*" capture="environment" tabindex="-1" aria-label="Appareil photo"><input class="cache" id="galerie" type="file" accept="image/*" multiple tabindex="-1" aria-label="Galerie"><div class="apercus" id="apercus"></div>
  <p>Montrez seulement la zone utile. Évitez votre visage et tout document avec votre nom ou votre numéro national.</p></fieldset>
  <div id="consigne" aria-live="polite"></div><div id="erreur" role="alert"></div><button class="bouton" id="envoyer">Ouvrir ma messagerie</button></form><div id="envoi" aria-live="polite"></div>
  <p><small>L'e-mail part de la messagerie de votre téléphone. L'équipe vous répond à l'adresse de cette messagerie. L'application ne garde ni le nom, ni le message, ni les photos.</small></p>`;
}
async function reduire(f) { // réduit la taille et supprime les données cachées (lieu, date) de la photo
  const u = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = u; await i.decode();
    const k = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); if (!b) throw 0;
    return b;
  } finally { URL.revokeObjectURL(u); }
}
const viderPhotos = () => { photos.forEach(p => URL.revokeObjectURL(p.url)); photos = []; collage = null; };
function apercus() { $('#apercus').innerHTML = photos.map((p, i) => `<div><img src="${p.url}" alt="Photo ${i + 1}"><button type="button" data-retire="${i}">Retirer</button></div>`).join(''); $('#envoi').innerHTML = ''; consigne(); }
const erreur = t => { $('#erreur').innerHTML = t ? `<p class="erreur">${ech(t)}</p>` : ''; };
/* Quatre façons d'envoyer, choisies sans rien demander au patient :
   direct  : sans photo, la messagerie s'ouvre avec tout déjà rempli ;
   coller  : iPhone avec photo. Le partage y perd l'objet et les destinataires : on ouvre donc Mail déjà rempli, photo copiée, prête à coller ;
   partage : Android avec photo. L'objet suit, les adresses sont copiées ;
   manuel  : ordinateur ou ancien téléphone, la photo s'ajoute à la main. */
const IPHONE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const enFichiers = () => photos.map((p, i) => new File([p.blob], `photo-${i + 1}.jpg`, { type: 'image/jpeg' }));
const partageable = () => { const files = enFichiers(); return !!(files.length && navigator.canShare && navigator.canShare({ files })); };
const facon = () => !photos.length ? 'direct' : IPHONE && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write ? 'coller' : partageable() ? 'partage' : 'manuel';
let courrier, collage;
async function assembler(liste) { // une seule image à coller, même avec plusieurs photos
  const im = await Promise.all(liste.map(async p => { const i = new Image(); i.src = p.url; await i.decode(); return i; }));
  const l = Math.max(...im.map(i => i.naturalWidth)), hs = im.map(i => i.naturalHeight * l / i.naturalWidth), h = hs.reduce((a, b) => a + b, 0) + 20 * (im.length - 1);
  const k = Math.min(1, Math.sqrt(4e6 / (l * h))), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = Math.round(l * k); c.height = Math.round(h * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  let y = 0; im.forEach((i, n) => { x.drawImage(i, 0, y * k, l * k, hs[n] * k); y += hs[n] + 20; });
  return new Promise((ok, non) => c.toBlob(b => b ? ok(b) : non(new Error('image')), 'image/png'));
}
function consigne() {
  const f = facon(), n = photos.length, la = n > 1 ? 'les photos' : 'la photo'; collage = null;
  if (f === 'coller') { collage = assembler([...photos]); collage.catch(() => {}); }
  $('#envoyer').textContent = { direct: 'Ouvrir ma messagerie', coller: `Copier ${la} et ouvrir Mail`, partage: 'Choisir ma messagerie', manuel: 'Ouvrir ma messagerie' }[f];
  $('#consigne').innerHTML = {
    direct: '',
    coller: `<div class="note"><b>Il reste un seul geste dans Mail :</b> appuyez longuement dans le message, puis touchez « Coller ». ${n > 1 ? 'Vos photos apparaissent' : 'Votre photo apparaît'}. Vérifiez, puis envoyez.</div>`,
    partage: `<div class="note"><b>Il reste un seul geste dans votre messagerie :</b> appuyez longuement dans le champ « À », puis touchez « Coller ». Les adresses de l'équipe seront copiées pour vous.</div>`,
    manuel: `<p class="attention">Ici, ${la} ne ${n > 1 ? 'peuvent' : 'peut'} pas être ${n > 1 ? 'jointes' : 'jointe'} automatiquement. Dans votre messagerie, ajoutez ${la} avec le trombone avant d'envoyer.</p>`
  }[f];
}
const ouvrir = lien => { location.href = lien; };
async function partager() {
  try { await navigator.clipboard.writeText(courrier.dest.join(', ')); } catch { secours('Les adresses n\'ont pas pu être copiées. Les voici.'); }
  try { await navigator.share({ files: courrier.fichiers, title: courrier.sujet, text: courrier.message }); } catch (x) { if (x.name !== 'AbortError') erreur("Le partage n'a pas fonctionné. Ouvrez votre messagerie et ajoutez la photo vous-même."); }
}
function secours(titre) {
  const c = courrier;
  $('#envoi').innerHTML = `<details class="section" open><summary><h3>${ech(titre)}</h3></summary><div class="corps"><a class="bouton clair" href="${ech(c.lien)}">Ouvrir la messagerie${c.fichiers.length ? ' sans la photo' : ''}</a>${partageable() ? '<button type="button" class="bouton clair" id="partager">Joindre la photo par le partage</button><p>Dans ce cas, les adresses sont copiées : collez-les dans le champ « À ». Si l\'objet est vide, écrivez-y le nom du patient.</p>' : ''}<p><b>Adresses :</b><br>${c.dest.map(ech).join('<br>')}</p><button type="button" class="bouton clair" id="copier">Copier les adresses</button><p><b>Objet :</b><br>${ech(c.sujet)}</p></div></details>`;
}
async function preparer() {
  const choisis = $$('[name=dest]:checked').map(x => DEST[x.value]), sans = choisis.filter(d => !d.email), dest = [...new Set([...(sans.length ? [DEST[0]] : []), ...choisis.filter(d => d.email)].map(d => d.email))], patient = $('#patient').value.trim().replace(/\s+/g, ' '), texte = $('#texte').value.trim();
  if (!dest.length) return erreur('Choisissez au moins un destinataire.');
  if (!/\p{L}{2}/u.test(patient)) { erreur('Écrivez le nom et le prénom du patient.'); return $('#patient').focus(); }
  if (!texte && !photos.length) { erreur('Écrivez un message ou ajoutez une photo.'); return $('#texte').focus(); }
  erreur('');
  const f = facon(), sujet = `Suivi Greffe / LVAD — ${patient}`;
  const message = [`Patient : ${patient}`, `Motif : ${$('#sujet').value}`, ...(sans.length ? [`À l'attention de : ${sans.map(d => d.nom).join(', ')}`] : []), '', texte].join('\n').trim();
  const corps = message + (f === 'coller' ? '\n\nPhoto (appuyez longuement ici, puis « Coller ») :\n\n' : '');
  const lien = `mailto:${dest.map(encodeURIComponent).join(',').replace(/%40/g, '@')}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps.replace(/\n/g, '\r\n'))}`;
  courrier = { dest, sujet, message, lien, fichiers: enFichiers() };
  if (f === 'partage') { secours('Un problème pour envoyer ?'); return partager(); }
  if (f === 'coller') {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': collage })]); }
    catch { return secours('La photo n\'a pas pu être copiée. Choisissez une autre façon.'); }
  }
  secours(f === 'coller' ? 'La photo ne se colle pas ?' : 'La messagerie ne s\'ouvre pas ?');
  ouvrir(lien);
}

/* ---------- Visite ---------- */
let etape = 0, minuteur;
function visite() {
  const arret = i => { const e = V.etapes[i]; return `<button type="button" class="arret" data-etape="${i}">${i ? `<i>${i}</i>` : ''}${ic(e.icone)}<span>${ech(e.court)}</span>${e.route ? `<b>Route ${e.route}</b>` : ''}</button>`; };
  const rang = (n, titre) => `<div class="etage" data-etage="${n}"><div class="niveau">${titre}</div><div class="arrets">${V.etapes.map((e, i) => e.etage === n ? arret(i) : '').join('')}</div></div>`;
  return `<p>Votre journée de consultation après la greffe. Suivez les numéros de 1 à ${V.etapes.length - 1}, de haut en bas. L'ordre des examens peut changer : suivez les indications de l'équipe.</p>
  <div class="immeuble">${rang('', ic('maison') + '<small>Chez vous</small>')}${[...new Set(V.etapes.map(e => e.etage).filter(Boolean))].map(n => rang(n, `<small>Niveau</small><b>${n}</b>`)).join('')}</div><p class="legende">* Si cet examen est prévu pour vous.</p>
  <div id="etape-texte"></div><div class="trio"><button type="button" class="bouton clair" id="avant">Précédent</button><button type="button" class="pause" id="lecture">Pause</button><button type="button" class="bouton" id="apres">Suivant</button></div>
  <h2>Le détail de chaque étape</h2>
  <ol class="temps">${V.etapes.map((e, i) => `<li data-i="${i}"><details data-id="etape-${i}"><summary>${ic(e.icone, 'rond')}<span><small>${ech(e.heure)}</small><h3>${i ? `${i}. ` : ''}${ech(e.titre)}</h3><small><b>${e.etage ? `Niveau ${e.etage}${e.route ? ` – route ${e.route}` : ''}` : 'Chez vous'}</b></small></span></summary><div class="corps">${e.etage ? `<p>${repere(e.etage, e.route)}</p>` : ''}${corps(e.texte.map(x => '- ' + x))}${e.etage ? `<h4>${ic('marche')}<span>Le chemin</span></h4>${chemin(e.chemin)}` : ''}${e.examen ? `<a class="bouton clair" href="#/examens/${e.examen}">Comprendre cet examen</a>` : ''}</div></details></li>`).join('')}</ol>
  <details class="chapitre" style="--c:var(--vert)" data-id="rythme"><summary>${ic('calendrier', 'rond')}<h2>À quelle fréquence dois-je venir ?</h2></summary><div class="corps"><div class="frise">${V.suivi.map((s, i) => `<div style="animation-delay:${i * .25}s"><strong>${ech(s[0])}</strong><span>${ech(s[1])}</span></div>`).join('')}</div><p>Le rythme peut changer selon votre situation.</p></div></details>`;
}
function allerEtape(n) {
  etape = Math.max(0, Math.min(V.etapes.length - 1, n)); const e = V.etapes[etape];
  $$('.temps>li').forEach((l, i) => { l.classList.toggle('fait', i < etape); l.classList.toggle('ici', i === etape); });
  $$('.arret').forEach(x => { const i = +x.dataset.etape; x.classList.toggle('fait', i < etape); x.classList.toggle('ici', i === etape); i === etape ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); });
  $$('.etage').forEach(x => x.classList.toggle('ici', x.dataset.etage === e.etage));
  $('#etape-texte').innerHTML = `${ic(e.icone, 'rond')}<p><small>${etape ? `Étape ${etape} sur ${V.etapes.length - 1} – ` : ''}${ech(e.heure)}</small><br><strong>${ech(e.titre)}</strong><br>${e.etage ? `Niveau ${e.etage}` : 'Chez vous'}${e.route ? `, route ${e.route}` : ''}</p>`;
}
function arreter() { clearInterval(minuteur); minuteur = 0; const b = $('#lecture'); if (b) b.textContent = 'Reprendre'; }
function lancer() { clearInterval(minuteur); minuteur = setInterval(() => allerEtape((etape + 1) % V.etapes.length), 2800); $('#lecture').textContent = 'Pause'; }
function choisirEtape(n) { arreter(); n = Math.max(0, Math.min(V.etapes.length - 1, n)); if (n === etape) return; allerEtape(n); history.replaceState({ i: ici }, '', `#/visite/etape-${n}`); }

/* ---------- Mon parcours du jour (QR code) ----------
   Le parcours est écrit dans le lien du QR code : #/parcours/AAAAMMJJ.p0800.x1400~Rendez-vous~Étage~Route
   Une lettre = un bouton rapide (réglages : parcours.raccourcis). « x » = rendez-vous écrit librement.
   Aucun nom ni numéro de patient. Le site ne reçoit jamais ce qui suit « # ».
   Sur le téléphone du patient, ses parcours sont gardés dans ce navigateur seulement (clé « parcours »), et il peut les effacer. */
let RAC;
const raccourcis = () => RAC || (RAC = R.parcours.raccourcis.map(p => { const s = annuaire().flatMap(g => g.services).find(x => x.id === p.service) || {}; return { ...p, etage: s.etage || '', route: s.route || '', lien: s.lien ? s.lien[0] : '' }; }));
const jourDe = d => new Date(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8));
const ajd = () => { const t = new Date(); return '' + t.getFullYear() + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0'); };
const jourLong = d => jourDe(d).toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const heureLisible = h => h ? h.replace(/^0(\d)/, '$1').replace(':', 'h') : '';
const coder1 = t => encodeURIComponent(t).replace(/[.~!*'()]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const decoder1 = t => { try { return decodeURIComponent(t); } catch { return t; } };
function coder(date, lignes) {
  return [date.replace(/-/g, ''), ...lignes.filter(l => l.nom.trim() || l.code).map(l => {
    const h = (l.heure || '').replace(':', ''), p = raccourcis().find(x => x.code === l.code);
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
    const p = raccourcis().find(r => r.code === m[1]); return p ? { heure, code: p.code, nom: p.nom, detail: p.detail, etage: p.etage, route: p.route, lien: p.lien } : null;
  }).filter(Boolean);
  return items.length ? { date: d, items: items.map((x, i) => ({ ...x, i })).sort((a, b) => (a.heure || '99') < (b.heure || '99') ? -1 : (a.heure || '99') > (b.heure || '99') ? 1 : a.i - b.i) } : null;
}
const gardes = () => { try { const l = JSON.parse(memoire.lire('parcours') || '[]'); return Array.isArray(l) ? l.filter(decoder) : []; } catch { return []; } };
const garder = l => memoire.ecrire('parcours', l.length ? JSON.stringify(l) : '');
const ajouterParcours = s => garder([s, ...gardes().filter(x => x.slice(0, 8) !== s.slice(0, 8))].sort().reverse().slice(0, 40)); // un seul parcours par jour : le plus récent remplace l'ancien
const parcoursDuJour = () => gardes().find(x => x.slice(0, 8) === ajd());
const resume = p => `${p.items.length} rendez-vous${p.items[0].heure ? `, le premier à ${heureLisible(p.items[0].heure)}` : ''}`;
const ios = () => /iPhone|iPad/.test(navigator.userAgent), autonome = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pastilleLieu = (icone, txt, val) => val ? `<span class="repere">${ic(icone)}<b>${txt} ${ech(val)}</b></span>` : `<span class="repere a-verifier">${ic(icone)}<b>${txt === 'Niveau' ? 'Étage' : 'Route'} à vérifier</b></span>`;
function vueParcours(s, garde) {
  const p = decoder(s); if (!p) return `<p class="attention">Ce QR code ne contient pas de parcours lisible. Demandez un nouveau QR code à l'équipe.</p><a class="bouton clair" href="#/parcours">Mes parcours</a>`;
  const d = p.date, t = ajd();
  return `<h2 class="p-titre">Votre parcours du ${jourLong(d)}</h2>
  ${d < t ? '<p class="note">Ce parcours est passé. Il reste dans vos anciens parcours.</p>' : d > t ? '<p class="note">Ce parcours est prévu pour un autre jour. Gardez-le pour ce jour-là.</p>' : ''}
  <p class="note">Suivez les étapes dans l'ordre. L'ordre peut changer : écoutez toujours les consignes de l'équipe.</p>
  <ol class="parcours">${p.items.map(x => `<li><span class="p-heure">${x.heure ? heureLisible(x.heure) : '–'}</span><div class="p-carte${x.etage && x.route ? '' : ' incomplet'}"><b>${ech(x.nom)}</b>${x.detail ? `<small>${ech(x.detail)}</small>` : ''}<p>${pastilleLieu('ascenseur', 'Niveau', x.etage)}${pastilleLieu('lieu', 'Route', x.route)}</p>${x.etage && x.route ? '' : '<p class="p-aide">Demandez votre chemin à l\'accueil.</p>'}${x.lien ? `<a href="#/${x.lien}">Voir la fiche de l'examen ›</a>` : ''}</div></li>`).join('')}</ol>
  ${garde ? `<p class="note">Ce parcours est gardé sur ce téléphone seulement, sans votre nom. Vous le retrouvez dans « Mon parcours ».</p>${ios() && !autonome() ? '<p class="note">Vous avez installé le guide sur l\'écran d\'accueil ? Ouvrez-le et touchez « Scanner mon QR code » : ce parcours y sera aussi gardé.</p>' : ''}` : ''}
  ${garde ? `<a class="bouton clair" href="#/parcours/modifier-${s}">Modifier ou ajouter un rendez-vous</a>` : ''}
  <a class="bouton clair" href="#/parcours">Tous mes parcours</a>
  ${boutonTel(R.coordination.telephone, 'Une question pendant la journée :')}<p class="p-heures">Ou repassez par le bureau de la transplantation : niveau +6, route 65.</p>`;
}
function mesParcours() {
  const l = gardes(), j = parcoursDuJour(), autres = l.filter(x => x !== j);
  const ligne = s => { const p = decoder(s); return `<li><a href="#/parcours/voir-${s}">${ech(jourLong(p.date))}<small>${ech(resume(p))} : ${ech(p.items.map(x => x.nom).join(', '))}</small></a><button type="button" class="bouton clair" data-oublie="${s}" aria-label="Effacer le parcours du ${ech(jourLong(p.date))}">Effacer</button></li>`; };
  return `${j ? `<a class="case" style="--c:var(--bleu)" href="#/parcours/voir-${j}">${ic('ascenseur')}<b>Mon parcours d'aujourd'hui</b><span>${ech(resume(decoder(j)))}</span></a>` : '<p>Vous n\'avez pas de parcours pour aujourd\'hui. Le jour de votre visite, scannez le QR code donné par l\'équipe, ou écrivez vous-même vos rendez-vous.</p>'}
  <button type="button" class="bouton" id="scanner">${ic('photo')}Scanner mon QR code</button>
  <div id="lecteur" class="lecteur" hidden></div>
  <a class="bouton clair" href="#/parcours/moi">${ic('liste')}Écrire mes rendez-vous moi-même</a>
  <h2 class="p-titre">Mes parcours</h2>
  ${autres.length ? `<ul class="p-liste">${autres.map(ligne).join('')}</ul><button type="button" class="bouton clair" id="tout-oublier">Effacer tous mes parcours</button>` : '<p>Aucun autre parcours gardé.</p>'}
  <p class="note">Vos parcours sont gardés sur ce téléphone seulement, sans votre nom. Rien n'est envoyé.</p>
  <p class="p-equipe"><a href="#/parcours/creer">Pour l'équipe : créer un parcours avec QR code ›</a></p>`;
}
function parcours(id) {
  if (id === 'creer') return creer();
  if (id === 'moi') { brouillonMoi = { date: isoDe(ajd()), lignes: [] }; editeMoi = ''; return creer('moi'); }
  if (id && id.startsWith('modifier-')) { const s0 = id.slice(9), p = decoder(s0); if (p) { brouillonMoi = { date: isoDe(p.date), lignes: enLignes(p) }; editeMoi = s0; return creer('moi'); } }
  if (id && id.startsWith('voir-')) { const s = id.slice(5); return vueParcours(s, gardes().includes(s)); }
  if (id) { const ok = decoder(id); if (ok) ajouterParcours(id); return vueParcours(id, !!ok); }
  return mesParcours();
}
/* Écran de l'équipe : rien n'est enregistré, le brouillon reste en mémoire jusqu'à la fermeture de la page */
const isoDe = d => d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8);
let brouillon = { date: isoDe(ajd()), lignes: [] };
/* Le patient peut aussi écrire lui-même ses rendez-vous : même formulaire, mais enregistré sur SON téléphone (comme un parcours scanné), sans QR code */
let brouillonMoi = { date: isoDe(ajd()), lignes: [] }, editeMoi = '';
const courant = () => $('.creer[data-mode="moi"]') ? brouillonMoi : brouillon;
const enLignes = p => p.items.map(x => ({ heure: x.heure, code: x.code, nom: x.nom, etage: x.etage, route: x.route }));
function garderMoi() {
  lireBrouillon(); const b = brouillonMoi, lignes = b.lignes.filter(l => l.nom.trim()), m = $('#p-erreur');
  if (!lignes.length) { m.textContent = 'Ajoutez au moins un rendez-vous avec son nom.'; return; }
  const d = b.date.replace(/-/g, ''), avant = !editeMoi && gardes().find(x => x.slice(0, 8) === d); // le même jour qu'un parcours déjà gardé : on ajoute à ce parcours
  const s = coder(b.date, [...(avant ? enLignes(decoder(avant)) : []), ...lignes]);
  if (editeMoi) garder(gardes().filter(x => x !== editeMoi));
  ajouterParcours(s); editeMoi = ''; brouillonMoi = { date: isoDe(ajd()), lignes: [] }; location.hash = '#/parcours/voir-' + s;
}
const ligneRdv = (l, k) => `<div class="p-ligne" data-k="${k}"><label class="p-n"><small>Rendez-vous</small><input maxlength="60" placeholder="Écrivez le rendez-vous" value="${ech(l.nom)}"></label><label class="p-h"><small>Heure</small><input type="time" value="${ech(l.heure)}"></label><label class="p-e"><small>Étage</small><input maxlength="8" placeholder="à vérifier" value="${ech(l.etage)}"></label><label class="p-r"><small>Route</small><input maxlength="8" placeholder="à vérifier" value="${ech(l.route)}"></label><button type="button" data-enleve="${k}" aria-label="Retirer ce rendez-vous">✕</button></div>`;
function creer(mode) {
  const moi = mode === 'moi', b = moi ? brouillonMoi : brouillon;
  return `<div class="creer" data-mode="${moi ? 'moi' : 'equipe'}">${moi ? `<h2 class="p-titre">${editeMoi ? 'Modifier mon parcours' : 'Écrire mes rendez-vous'}</h2><p class="note">Ajoutez vos rendez-vous avec l'heure, l'étage et la route s'ils sont sur votre convocation. Ils restent sur ce téléphone seulement.</p><p class="attention">N'écrivez pas votre nom. Si vous ne connaissez pas l'étage ou la route, laissez vide : demandez à l'accueil.</p>` : '<p class="attention">Ne mettez ni nom, ni date de naissance, ni numéro de patient. Rien n\'est enregistré.</p>'}
  <div class="formulaire"><label for="p-date">Date du rendez-vous</label><input type="date" id="p-date" value="${ech(b.date)}">
  <p class="p-lbl">Ajouter un rendez-vous fréquent (étage et route remplis tout seuls)</p>
  <div class="p-raccourcis">${raccourcis().map(p => `<button type="button" class="bouton clair" data-ajoute="${p.code}">+ ${ech(p.court || p.nom)}</button>`).join('')}</div>
  <p class="p-lbl">Les rendez-vous de la journée</p>
  <div id="p-lignes">${b.lignes.map(ligneRdv).join('')}</div>
  <button type="button" class="bouton clair" data-ajoute="x">+ Autre rendez-vous (texte libre)</button></div>
  ${moi ? `<button type="button" class="bouton" id="p-garder">Enregistrer sur mon téléphone</button><p id="p-erreur" class="p-erreur" role="status"></p><a class="bouton clair" href="#/parcours">Annuler</a>` : '<div class="p-qr" id="p-qr" aria-live="polite"></div>'}</div>`;
}
function lireBrouillon() {
  const d = $('#p-date'); if (!d) return;
  const b = courant(); b.date = d.value || isoDe(ajd());
  b.lignes = $$('.p-ligne').map(r => { const [n, h, e, ro] = $$('input', r).map(i => i.value); return { ...b.lignes[+r.dataset.k], heure: h, nom: n, etage: e, route: ro }; });
}
function dessinerParcours() {
  const z = $('#p-qr'); if (!z) return;
  const lignes = brouillon.lignes.filter(l => l.nom.trim());
  if (!lignes.length) { z.innerHTML = '<p class="note">Ajoutez au moins un rendez-vous : le QR code apparaîtra ici.</p>'; return; }
  const s = coder(brouillon.date, lignes), u = location.origin + location.pathname + '#/parcours/' + s, q = qrcode(0, 'M'); q.addData(u); q.make();
  const svg = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }), p = decoder(s);
  z.innerHTML = `<h2 class="p-titre">QR code à scanner par le patient</h2><div class="qr">${svg}</div><p>Le patient scanne ce code avec l'appareil photo de son téléphone.</p>
  ${u.length > 300 ? '<p class="attention">Ce QR code devient très chargé et peut être difficile à scanner. Raccourcissez les textes libres.</p>' : ''}
  ${/^(localhost|127\.)/.test(location.hostname) ? '<p class="note">Version d\'essai : ce code ne fonctionnera sur un téléphone qu\'après la mise en ligne.</p>' : ''}
  <div class="deux"><button type="button" class="bouton" id="imprimer">Imprimer</button><a class="bouton clair" href="#/parcours/voir-${s}">Voir comme le patient</a></div>
  <button type="button" class="bouton clair" id="p-vider">Nouveau parcours</button>
  <div class="p-imprime"><h2>Votre parcours du ${ech(jourLong(p.date))}</h2><div class="qr">${svg}</div><p>Scannez ce code avec l'appareil photo de votre téléphone.</p>
  <table><tr><th>Heure</th><th>Rendez-vous</th><th>Étage</th><th>Route</th></tr>${p.items.map(x => `<tr><td>${x.heure ? heureLisible(x.heure) : ''}</td><td>${ech(x.nom)}</td><td>${x.etage ? ech(x.etage) : 'à vérifier'}</td><td>${x.route ? ech(x.route) : 'à vérifier'}</td></tr>`).join('')}</table>
  <p>L'ordre peut changer : écoutez toujours les consignes de l'équipe. Une question pendant la journée : ${ech(R.coordination.telephone)}, ou repassez par le bureau du 6e étage (route 65).</p></div>`;
}
function ajouterRdv(code) {
  lireBrouillon();
  const p = raccourcis().find(x => x.code === code);
  const b = courant(); b.lignes.push(p ? { heure: p.heure || '', code: p.code, nom: p.nom, etage: p.etage, route: p.route } : { heure: '', nom: '', etage: '', route: '' });
  $('#p-lignes').innerHTML = b.lignes.map(ligneRdv).join(''); dessinerParcours();
  const r = $$('.p-ligne').pop(); $(p ? '.p-h input' : '.p-n input', r).focus();
}
/* Lecteur de QR code dans l'application (utile quand le guide est installé sur l'écran d'accueil) */
let flux = null, lecture = 0;
const arreterLecteur = () => { cancelAnimationFrame(lecture); lecture = 0; if (flux) flux.getTracks().forEach(t => t.stop()); flux = null; };
const chargerLecteur = () => self.jsQR ? Promise.resolve() : new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = non; document.head.append(s); });
const messageLecteur = t => { const m = $('#lecteur-msg'); if (m) m.textContent = t; };
function lu(texte) {
  const m = String(texte).match(/#\/parcours\/(?:voir-)?([^/?#\s]+)/);
  if (!m || !decoder(m[1])) { messageLecteur('Ce QR code n\'est pas un parcours du guide. Visez le QR code donné par l\'équipe.'); return false; }
  arreterLecteur(); location.hash = '#/parcours/' + m[1]; return true;
}
async function ouvrirLecteur() {
  const z = $('#lecteur'); if (!z) return;
  z.hidden = false; $('#scanner').hidden = true;
  z.innerHTML = `<video playsinline muted aria-label="Image de l'appareil photo"></video><p id="lecteur-msg" role="status">Préparation de l'appareil photo…</p><button type="button" class="bouton clair" data-ouvre="fichier-qr">${ic('photo')}Prendre une photo du QR code</button><input type="file" id="fichier-qr" accept="image/*" capture="environment" hidden><button type="button" class="bouton clair" id="fermer-lecteur">Fermer</button>`;
  try { await chargerLecteur(); } catch { messageLecteur('Le lecteur n\'a pas pu se charger. Vérifiez votre connexion, ou scannez avec l\'appareil photo du téléphone.'); return; }
  const v = $('video', z);
  try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); v.srcObject = flux; await v.play(); }
  catch { v.hidden = true; messageLecteur('L\'appareil photo n\'est pas accessible. Touchez « Prendre une photo du QR code ».'); return; }
  messageLecteur('Visez le QR code avec l\'appareil photo.');
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); let dernier = 0;
  const boucle = t => {
    if (!flux || !v.isConnected) return arreterLecteur();
    if (t - dernier > 200 && v.videoWidth) { dernier = t; const k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); if (r && lu(r.data)) return; }
    lecture = requestAnimationFrame(boucle);
  };
  lecture = requestAnimationFrame(boucle);
}
async function photoQr(input) {
  const f = input.files[0]; input.value = ''; if (!f) return;
  try {
    await chargerLecteur(); const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k;
    const x = c.getContext('2d'); x.drawImage(b, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
    r ? lu(r.data) : messageLecteur('Aucun QR code trouvé sur la photo. Recommencez de plus près, bien droit et avec assez de lumière.');
  } catch { messageLecteur('Cette photo n\'a pas pu être lue. Essayez encore.'); }
}

/* ---------- Aide ---------- */
let invite;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; const b = $('#poser'); if (b) b.hidden = false; });
const partageIos = '<svg viewBox="0 0 24 24" width="28" height="28" style="vertical-align:middle" aria-hidden="true"><path d="M12 15V3M7.5 7L12 2.5 16.500 7M8 10H5v11h14V10h-3" fill="none" stroke="#123f7a" stroke-width="2"/></svg>';
function installer() {
  return `<button type="button" class="bouton" id="poser" ${invite ? '' : 'hidden'}>Ajouter à mon écran d'accueil</button>
  <h4>Sur iPhone</h4><ol><li>Ouvrez cette page avec Safari.</li><li>Touchez le bouton « Partager » ${partageIos}. Il se trouve parfois derrière les trois points.</li><li>Choisissez « Sur l'écran d'accueil ».</li><li>Touchez « Ajouter ».</li></ol>
  <h4>Sur Android</h4><ol><li>Ouvrez cette page avec Chrome.</li><li>Touchez les trois points <strong aria-hidden="true">⋮</strong> en haut à droite.</li><li>Choisissez « Ajouter à l'écran d'accueil » ou « Installer l'application ».</li><li>Confirmez.</li></ol><p>Le cœur apparaît ensuite parmi vos applications.</p>`;
}
function dessinerQr() {
  const d = $('#qr'); if (!d) return;
  const u = location.origin + location.pathname, q = qrcode(0, 'M'); q.addData(u); q.make();
  d.innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); $('#qr-adresse').textContent = u;
  if (/^(localhost|127\.)/.test(location.hostname)) $('#qr-adresse').textContent += ' (version d\'essai : ce code ne fonctionnera sur un téléphone qu\'après la mise en ligne)';
}
const feuille = () => `<button type="button" class="bouton" id="imprimer">Imprimer cette feuille</button><p>Écrivez sur le papier. L'application n'enregistre rien.</p><h2>Mes points à surveiller</h2><table class="feuille"><tr><th>Date</th><th>Tension</th><th>Poids</th><th>Activité</th><th>Autre</th></tr>${'<tr><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(14)}</table><h2>Mes questions</h2><table class="feuille">${'<tr><td></td></tr>'.repeat(6)}</table>`;

/* ---------- Navigation ---------- */
const ZOOM = { min: 80, max: 150, pas: 10 };
const zoom = () => { // 100 % = taille normale ; « taille » est l'ancien réglage du bouton A+
  const z = +memoire.lire('zoom') || [100, 120, 130][+memoire.lire('taille')] || 100;
  return Math.min(ZOOM.max, Math.max(ZOOM.min, z));
};
function taille() {
  const z = zoom(); document.documentElement.style.fontSize = 18 * z / 100 + 'px';
  if (!$('#zoom')) return;
  $('#zoom').textContent = z + '\u00a0%'; $('#moins').disabled = z <= ZOOM.min; $('#plus').disabled = z >= ZOOM.max;
}
function zoomer(sens) { // le texte lu reste en place à l'écran
  const haut = () => barre.getBoundingClientRect().bottom, y = haut() + 20;
  const repere = scrollY > 0 && document.elementFromPoint(innerWidth / 2, y), avant = repere && repere.getBoundingClientRect();
  memoire.ecrire('zoom', String(Math.min(ZOOM.max, Math.max(ZOOM.min, zoom() + sens * ZOOM.pas)))); memoire.ecrire('taille', ''); taille();
  if (repere && page.contains(repere) && repere !== page) { const a = repere.getBoundingClientRect(); scrollBy(0, a.top + a.height * (y - avant.top) / (avant.height || 1) - y); }
}
let vue;
function afficher() {
  const [v = '', id] = location.hash.replace(/^#\/?/, '').split('/');
  clearInterval(minuteur); minuteur = 0; viderPhotos(); courrier = null; arreterLecteur();
  const vues = { '': accueil, contact, visite, feuille, services, parcours };
  const n = vue = v in vues ? v : textes[v] ? v : '', c = id && textes[n] && (textes[n].find(x => x.id === id) || textes[n].find(x => contient(x, id))), f = c && rubrique(c, n);
  barre.innerHTML = (n ? `<button type="button" id="retour">‹ Retour</button><a href="#/" aria-label="Accueil">${ic('maison')}</a>` : '') + `<b>${n ? NOMS[n] : 'Accueil'}</b><div class="zoom" role="group" aria-label="Taille du texte"><button type="button" id="moins" aria-label="Réduire le texte">A−</button><span id="zoom" role="status"></span><button type="button" id="plus" aria-label="Agrandir le texte">A+</button></div>`;
  barre.classList.toggle('interieur', !!n); taille();
  page.style.setProperty('--c', COULEURS[n] || 'var(--bleu)');
  page.innerHTML = (f ? `<h1 class="titre">${ic(f.icone, 'rond')}<span>${ech(f.titre)}${f.petit ? `<small>${ech(f.petit)}</small>` : ''}</span></h1><div class="ecran-rubrique">${f.html}</div>` : (n ? `<h1>${NOMS[n]}${n === 'lvad' ? ' : LVAD – HeartMate 3' : ''}</h1>` : '') + (vues[n] ? vues[n](id) : menu(n))) + (!n ? avis('Accueil', true) : n === 'contact' ? '' : avis(f ? f.titre : NOMS[n])) + `<footer><a href="#/aide/installer">Installer</a><a href="#/aide/qr">QR code</a><a href="#/aide/mode-emploi">Mode d'emploi</a><a href="#/aide/vie-privee">Vie privée</a><a href="#/aide/credits">Images</a><p class="version">Version ${ech(VERSION)}</p></footer>`;
  document.title = (f ? f.titre + ' – ' : n ? NOMS[n] + ' – ' : '') + 'Mon Guide Greffe & LVAD';
  if (n === 'aide') dessinerQr();
  if (n === 'parcours' && id === 'creer') dessinerParcours();
  if (n === 'visite') { const d = id && id.startsWith('etape-'); allerEtape(d ? +id.slice(6) : 0); d ? arreter() : lancer(); }
  const cible = id && $$('[data-id]', page).find(e => e.dataset.id === id);
  if (cible) { for (let e = cible; e && e !== page; e = e.parentElement) if (e.tagName === 'DETAILS') e.open = true; scrollTo(0, cible.getBoundingClientRect().top + scrollY - barre.offsetHeight - 10); ($('summary', cible) || cible).focus({ preventScroll: true }); }
  else { scrollTo(0, 0); page.focus({ preventScroll: true }); }
}

/* ---------- Retour : un appui = l'écran précédent ----------
   Les sous-menus dépliés ne comptent jamais comme une étape.
   L'écran précédent revient comme on l'avait laissé : même hauteur, mêmes sous-menus ouverts. */
let pas = {}, ici = 0;
try { pas = JSON.parse(sessionStorage.getItem('pas')) || {}; } catch {}
const noter = () => { pas[ici] = { ouverts: $$('details', page).flatMap((d, i) => d.open ? [i] : []), y: scrollY, etape, q: ($('#q') || {}).value || '' }; };
function revenir(i) {
  const s = pas[i]; ici = i; afficher(); if (!s) return;
  $$('details', page).forEach((d, k) => { d.open = s.ouverts.includes(k); });
  if (vue === 'visite') { arreter(); allerEtape(s.etape); }
  if (s.q && $('#q')) { $('#q').value = s.q; resultats(s.q); }
  scrollTo(0, s.y);
}
addEventListener('popstate', e => { if (e.state && 'i' in e.state) { noter(); revenir(e.state.i); } });
addEventListener('hashchange', () => { if (history.state && 'i' in history.state) return; ici++; delete pas[ici]; history.replaceState({ i: ici }, ''); afficher(); });
addEventListener('pagehide', () => { noter(); try { sessionStorage.setItem('pas', JSON.stringify(pas)); } catch {} });
document.addEventListener('click', e => { if (e.target.closest('a[href^="#/"]')) noter(); }, true);
function retour() { // sans écran précédent (lien direct), on remonte au menu, puis à l'accueil
  if (ici > 0) return history.back();
  const [v, id] = location.hash.replace(/^#\/?/, '').split('/');
  history.replaceState({ i: 0 }, '', id && textes[v] ? '#/' + v : '#/'); delete pas[0]; afficher();
}
function basculer(b, pause) { const s = $('svg', b.closest('figure')); const p = pause ?? !s.animationsPaused(); p ? s.pauseAnimations() : s.unpauseAnimations(); b.textContent = p ? 'Reprendre' : 'Pause'; }

document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.closest('.film'); if (f) return b.dataset.sens ? (montrer(f, +f.dataset.k + +b.dataset.sens), figer(f, false)) : figer(f, !f.classList.contains('fige'));
  if (b.id === 'moins' || b.id === 'plus') zoomer(b.id === 'plus' ? 1 : -1);
  else if (b.id === 'retour') retour();
  else if (b.id === 'lecture') minuteur ? arreter() : lancer();
  else if (b.classList.contains('pause')) basculer(b);
  else if (b.dataset.etape) choisirEtape(+b.dataset.etape);
  else if (b.id === 'avant' || b.id === 'apres') choisirEtape(etape + (b.id === 'apres' ? 1 : -1));
  else if (b.id === 'scanner') ouvrirLecteur();
  else if (b.id === 'fermer-lecteur') { arreterLecteur(); $('#lecteur').hidden = true; $('#lecteur').innerHTML = ''; $('#scanner').hidden = false; }
  else if (b.dataset.ajoute) ajouterRdv(b.dataset.ajoute);
  else if (b.dataset.enleve) { lireBrouillon(); const c = courant(); c.lignes.splice(+b.dataset.enleve, 1); $('#p-lignes').innerHTML = c.lignes.map(ligneRdv).join(''); dessinerParcours(); }
  else if (b.id === 'p-garder') garderMoi();
  else if (b.id === 'p-vider') { brouillon = { date: isoDe(ajd()), lignes: [] }; afficher(); }
  else if (b.dataset.oublie) { if (confirm('Effacer ce parcours de ce téléphone ?')) { garder(gardes().filter(x => x !== b.dataset.oublie)); afficher(); } }
  else if (b.id === 'tout-oublier') { if (confirm('Effacer tous vos parcours gardés sur ce téléphone ? Ils ne pourront pas être récupérés, sauf en scannant à nouveau le QR code.')) { garder([]); afficher(); } }
  else if (b.id === 'imprimer') print();
  else if (b.id === 'poser' && invite) { invite.prompt(); invite = null; b.hidden = true; }
  else if (b.dataset.ouvre) $('#' + b.dataset.ouvre).click();
  else if (b.dataset.retire) { URL.revokeObjectURL(photos.splice(+b.dataset.retire, 1)[0].url); apercus(); }
  else if (b.id === 'copier') { try { await navigator.clipboard.writeText(courrier.dest.join(', ')); b.textContent = 'Adresses copiées'; } catch { b.textContent = 'Copie impossible : appuyez longuement sur les adresses'; } }
  else if (b.id === 'partager') partager();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') resultats(e.target.value);
  else if (e.target.id === 'qs') filtrer(e.target.value);
  else if (e.target.closest('#mail')) $('#envoi').innerHTML = '';
  else if (e.target.closest('.creer')) { lireBrouillon(); dessinerParcours(); }
});
function resultats(q) { const r = chercher(q); $('#res').innerHTML = !r ? '' : r.length ? r.map(x => `<li><a href="#/${x.lien}">${ech(x.titre)}<small>${ech(x.ou)}</small></a></li>`).join('') : '<li>Aucun résultat. Essayez un autre mot, ou appelez un coordinateur.</li>'; }
document.addEventListener('change', async e => {
  const g = e.target.dataset.groupe; if (g) { $('#' + g).hidden = !e.target.checked; if (!e.target.checked) $$('input', $('#' + g)).forEach(x => x.checked = false); return; }
  if (e.target.id === 'fichier-qr') return photoQr(e.target);
  if (e.target.type !== 'file') return;
  const fs = [...e.target.files]; e.target.value = ''; erreur('');
  for (const f of fs) { if (photos.length >= 4) { erreur('Vous pouvez joindre 4 photos au maximum.'); break; } try { const blob = await reduire(f); photos.push({ blob, url: URL.createObjectURL(blob) }); } catch { erreur("Cette image n'a pas pu être lue. Essayez une autre photo."); } }
  if ($('#apercus')) apercus(); else viderPhotos();
});
document.addEventListener('submit', e => { e.preventDefault(); preparer(); });
page.addEventListener('toggle', e => { if (e.target.open) $$('.anim svg', e.target).forEach(s => s.setCurrentTime(0)); }, true);
memoire.ecrire('adresse', ''); // ancienne version : l'adresse du patient n'est plus demandée, on l'efface
history.scrollRestoration = 'manual';
taille();
ici = (history.state && history.state.i) || 0;
const deja = history.state && pas[ici]; history.replaceState({ i: ici }, ''); deja ? revenir(ici) : afficher();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
