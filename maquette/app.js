'use strict';
/* DriveSchool Pantin · maquette (même nomenclature que Magma-food).
   Contenus dans data.js. Tout est simulé, rien n’est envoyé. */

/* ---------- utilitaires ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const NB = ' ';
const E0 = v => Math.round(v).toLocaleString('fr-FR') + NB + '€';
const E2 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + NB + '€';
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const stars = n => Array.from({ length: 5 }, (_, i) => `<svg class="${i < n ? 'on' : ''}" aria-hidden="true"><use href="#star"/></svg>`).join('');
const ck = '<svg class="ck" aria-hidden="true"><use href="#ck"/></svg>';
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const DAYS3 = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const hm = m => `${Math.floor(m / 60)}${NB}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const FORM = Object.fromEntries(FORMATIONS.map(f => [f.id, f]));

/* ---------- formules et fonctionnalités (mêmes clés que src/config/features.ts) ---------- */
const PLANS = { essentiel: { l: 'Essentiel', p: 1700 }, pro: { l: 'Pro', p: 2900 }, premium: { l: 'Premium', p: 3900 } };
const RANK = { essentiel: 0, pro: 1, premium: 2 };
const FEAT = {
  onlineSignup: { l: 'Inscription en ligne avec dépôt des pièces ANTS', from: 'pro', price: 300 },
  onlinePay: { l: 'Paiement en ligne en 1 ou 3 fois', from: 'pro', price: 300 },
  studentSpace: { l: 'Espace élève et gestion des élèves', from: 'pro', price: 300 },
  lessonBooking: { l: 'Réservation des leçons sur le planning des moniteurs', from: 'pro', price: 300, with: 'studentSpace' },
  reminders: { l: 'Rappel par e-mail avant chaque leçon', from: 'pro', price: 0, with: 'lessonBooking' },
  instructorApp: { l: 'Application moniteur : planning, validation des heures, suivi', from: 'premium', price: 300, with: 'lessonBooking' },
  codeOnline: { l: 'Code de la route en ligne dans l’espace élève', from: 'premium', price: 250, with: 'studentSpace' },
  leadFollowup: { l: 'Suivi des demandes et relances automatiques', from: 'premium', price: 150 },
  dashboard: { l: 'Tableau de bord : inscriptions, CA, heures, réussite', from: 'premium', price: 150 },
  reviewRequest: { l: 'Demande d’avis Google après l’examen', from: 'premium', price: 75 },
  referral: { l: 'Parrainage élève', from: 'premium', price: 75, with: 'studentSpace' },
  smsReminders: { l: 'Rappels par SMS', from: 'option', price: 250, with: 'lessonBooking' },
  giftCard: { l: 'Carte cadeau « Offrez le permis »', from: 'option', price: 290 },
  english: { l: 'Version anglaise', from: 'option', price: 490, ghost: true },
};
const INCLUDED = 'site sur mesure refait de zéro, pages formations avec heures et prix, tarifs, financements, avis 5/5, équipe, formulaire de demande, référencement local sur 7 villes, fiche Google, modification des tarifs et des textes, mentions légales.';

/* ---------- état (partagé entre onglets via localStorage) ---------- */
const KEY = 'driveschool-maquette-v1';
const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
function seedStudent() {
  const t = day0(), D = 864e5;
  return {
    id: 1, name: 'Inès Benali', tel: '06 12 34 56 78', email: 'ines.b@exemple.fr', f: 'manuelle', h: 20, total: 890, plan3: true,
    docs: { id: 'ok', photo: 'ok', domicile: 'ok', assr: 'ok' }, done: 8, permis: false, avis: false, since: t - 40 * D,
    pays: [{ t: t - 40 * D, a: 296.67, l: 'Échéance 1 sur 3' }, { t: t - 10 * D, a: 296.67, l: 'Échéance 2 sur 3' }],
    lessons: [{ k: slotKey(t + D, 1080, 0), st: 'planned' }, { k: slotKey(t - 2 * D, 1020, 0), st: 'done', note: 'Créneaux et ronds-points maîtrisés. À travailler : insertion sur voie rapide.' }],
  };
}
const DEF = () => ({ plan: 'pro', on: {}, leads: [{ id: 1, t: Date.now() - 3 * 36e5, name: 'Yanis K.', tel: '07 61 22 33 44', f: 'auto', msg: 'Disponible le soir après 18 h.', st: 'nouveau' }], students: [seedStudent()], me: 1, prices: {}, quiz: null, gifts: 0 });
function load() { try { return { ...DEF(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEF(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* stockage indisponible : la démo reste utilisable */ } }
let st = load();
const Q = new URLSearchParams(location.search);
if (PLANS[Q.get('formule')]) { st.plan = Q.get('formule'); st.on = {}; save(); }
const base = k => FEAT[k].from !== 'option' && RANK[st.plan] >= RANK[FEAT[k].from];
const on = k => { const d = FEAT[k]; if (!d) return false; const v = k in st.on ? st.on[k] : base(k); return v && (!d.with || on(d.with)); };
const me = () => st.students.find(s => s.id === st.me) || st.students[0];
const priceOf = (f, h) => st.prices[f + '-' + h] ?? FORM[f].forfaits.find(x => x.h === h)?.p ?? null;
const paid = s => s.pays.reduce((a, p) => a + p.a, 0);

/* ---------- planning : créneaux d’une heure, 3 moniteurs ---------- */
function slotKey(dayTs, min, mon) { return `${dayTs}|${min}|${mon}`; }
function parseKey(k) { const [d, m, mon] = k.split('|').map(Number); return { d, m, mon, date: new Date(d) }; }
const keyLabel = k => { const { date, m } = parseKey(k); return `${DAYS[date.getDay()]} ${date.getDate()}/${String(date.getMonth() + 1).padStart(2, '0')} à ${hm(m)}`; };
function rng(seed) { let s = 7; for (const ch of seed) s = (Math.imul(s, 31) + ch.charCodeAt(0)) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const takenBy = k => st.students.find(s => s.lessons.some(l => l.k === k && l.st !== 'cancel'));
const busyDemo = k => rng(k)() < .4;
function days(n = 7) { const out = [], t = day0(); for (let i = 1; out.length < n; i++) { const d = t + i * 864e5; if (HORAIRES[new Date(d).getDay()]) out.push(d); } return out; }
function slotsOf(d) { const [a, b] = HORAIRES[new Date(d).getDay()]; const o = []; for (let m = a; m <= b - 60; m += 60) o.push(m); return o; }

/* ---------- horaires ---------- */
function status() {
  const r = HORAIRES[new Date().getDay()], n = nowMin(), dot = $('#dot'), t = $('#statusTxt');
  if (r && n >= r[0] && n < r[1]) { dot.className = 'dot'; t.textContent = 'Agence ouverte jusqu’à ' + hm(r[1]); }
  else { dot.className = 'dot off'; t.textContent = r && n < r[0] ? 'Agence fermée, ouvre à ' + hm(r[0]) : 'Agence fermée, inscription en ligne 24 h/24'; if (!on('onlineSignup')) t.textContent = t.textContent.replace(', inscription en ligne 24 h/24', ''); }
}

/* ---------- site public ---------- */
let fTab = 'manuelle';
function renderSite() {
  $('#heroStars').innerHTML = $('#scoreStars').innerHTML = stars(5);
  $('#fTabs').innerHTML = FORMATIONS.map(f => `<button role="tab" aria-selected="${f.id === fTab}" class="${f.id === fTab ? 'on' : ''}" data-ftab="${f.id}">${f.court}</button>`).join('');
  const f = FORM[fTab];
  $('#fBody').innerHTML = `<div class="fcard">
    <div class="fintro">${f.b ? `<span class="tag">${f.b}</span>` : ''}<h3>${f.n}</h3><p>${f.d}</p><p class="dur">⏱ ${f.dur}</p>
      <h4>Inclus dans le forfait</h4><ul class="incl">${f.inclus.map(i => `<li>${ck}${i}</li>`).join('')}</ul></div>
    <div class="offers">${f.forfaits.map(o => { const p = priceOf(f.id, o.h); return `<div class="offer ${o.best ? 'best' : ''}">${o.best ? '<span class="ribbon">Le plus choisi</span>' : ''}<b class="oh">${o.label || o.h + ' heures de conduite'}</b><span class="op">${p ? (f.id === 'perf' ? '' : '') + E0(p) : 'Sur demande'}</span><small>${p ? (f.id === 'perf' ? 'par heure' : on('onlinePay') ? 'ou 3 × ' + E2(Math.round(p / 3 * 100) / 100) + ' sans frais' : 'paiement en 3 fois sans frais') : 'Prix à confirmer avec l’agence'}</small><button class="btn ${o.best ? 'p' : 'w'}" data-pick="${f.id}|${o.h}">${on('onlineSignup') && p ? 'Choisir ce forfait' : 'Me renseigner'}</button></div>`; }).join('')}</div></div>`;
  $('#units').innerHTML = UNITAIRES.map(([t, L]) => `<div class="panel"><h3>${t}</h3>${L.map(([n, p]) => `<div class="urow"><span>${n}</span><b>${E0(p)}</b></div>`).join('')}</div>`).join('');
  $('#reviews').innerHTML = AVIS.map(a => `<figure class="rev"><span class="stars">${stars(5)}</span><blockquote>${a.q}</blockquote><figcaption><span class="av">${a.n[0]}</span><b>${a.n}</b><small>${a.w}</small></figcaption></figure>`).join('');
  $('#fin').innerHTML = FINANCEMENTS.map(x => `<a class="finc" href="${x.l}" target="_blank" rel="noopener"><h3>${x.n}</h3><p>${x.d}</p><span>En savoir plus →</span></a>`).join('');
  $('#team').innerHTML = MONITEURS.map(m => `<div class="mon"><span class="ph" style="--c:${m.c}">${m.n[0]}</span><b>${m.n}</b><small>${m.r}</small></div>`).join('');
  $('#lForm').innerHTML = FORMATIONS.map(f => `<option value="${f.id}">${f.n}</option>`).join('');
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<div class="${d === new Date().getDay() ? 'today' : ''}"><span>${DAYS[d]}</span><span>${HORAIRES[d] ? hm(HORAIRES[d][0]) + ' à ' + hm(HORAIRES[d][1]) : 'Fermé'}</span></div>`).join('');
  $('#fFoot').innerHTML = FORMATIONS.map(f => `<li><a href="#formations" data-ftab="${f.id}">${f.n}</a></li>`).join('');
  $('#cities').textContent = ECOLE.villes.join(' · ');
  $('#year').textContent = new Date().getFullYear();
  const mb = $('#mbarBtn'); mb.textContent = on('onlineSignup') ? 'S’inscrire' : 'Demander'; mb.href = on('onlineSignup') ? '#/inscription' : '#contact';
}

/* ---------- inscription en ligne ---------- */
const SU_STEPS = ['Formule', 'Coordonnées', 'Pièces', 'Paiement'];
let su = { step: 0, f: 'manuelle', h: 20, name: '', tel: '', email: '', birth: '', docs: {}, pay: '3x', done: null };
function renderSignup() {
  $('#stepper').innerHTML = SU_STEPS.map((s, i) => `<li class="${i < su.step || su.done ? 'ok' : i === su.step ? 'cur' : ''}"><b>${i < su.step || su.done ? '✓' : i + 1}</b>${s}</li>`).join('');
  const b = $('#suBody'), p = priceOf(su.f, su.h), f = FORM[su.f];
  if (su.done) {
    const s = st.students.find(x => x.id === su.done);
    b.innerHTML = `<div class="su-done"><span class="big-ck">${ck}</span><h2>Bienvenue ${esc(s.name.split(' ')[0])} !</h2><p>Votre inscription <b>${f.n}</b> est enregistrée${s.pays.length ? ` et votre paiement de ${E2(s.pays[0].a)} est confirmé` : ''}.</p><p class="note">${Object.values(s.docs).every(v => v) ? 'L’agence vérifie vos pièces sous 24 h, puis vous pourrez réserver vos leçons.' : 'Il vous reste des pièces à déposer pour compléter votre dossier.'} Un e-mail de confirmation vous est envoyé.</p>${on('studentSpace') ? `<a class="btn p big" href="#/eleve">Accéder à mon espace élève</a>` : `<a class="btn p big" href="#accueil">Retour au site</a>`}</div>`;
    return;
  }
  const nav = (next, label = 'Continuer', dis = false) => `<div class="sunav">${su.step ? '<button class="btn w" data-su="back">Retour</button>' : '<span></span>'}<button class="btn p" data-su="${next}" ${dis ? 'disabled' : ''}>${label}</button></div>`;
  const recap = `<div class="recap"><span>${f.n} · ${f.forfaits.find(o => o.h === su.h)?.label || su.h + ' h'}</span><b>${p ? E0(p) : 'Sur demande'}</b></div>`;
  if (su.step === 0) {
    b.innerHTML = `<h2>Quelle formation ?</h2><div class="pickf">${FORMATIONS.filter(x => x.id !== 'perf').map(x => `<button class="${x.id === su.f ? 'on' : ''}" data-suf="${x.id}"><b>${x.n}</b><small>${x.dur}</small></button>`).join('')}</div>
    <h3 style="margin-top:22px">Votre forfait</h3><div class="pickh">${f.forfaits.map(o => { const pp = priceOf(f.id, o.h); return `<button class="${o.h === su.h ? 'on' : ''}" data-suh="${o.h}" ${pp ? '' : 'disabled'}><b>${o.label || o.h + ' h'}</b><span>${pp ? E0(pp) : 'Prix sur demande'}</span></button>`; }).join('')}</div>${recap}${nav('next', 'Continuer', !p)}`;
  } else if (su.step === 1) {
    const fld = (k, l, t = 'text', a = '') => `<label>${l}<input data-sufield="${k}" type="${t}" value="${esc(su[k])}" ${a} required></label>`;
    b.innerHTML = `<h2>Vos coordonnées</h2><div class="form">${fld('name', 'Nom et prénom', 'text', 'autocomplete="name"')}${fld('birth', 'Date de naissance', 'date')}${fld('tel', 'Téléphone', 'tel', 'autocomplete="tel"')}${fld('email', 'E-mail', 'email', 'autocomplete="email"')}</div>${recap}${nav('next')}`;
  } else if (su.step === 2) {
    b.innerHTML = `<h2>Vos pièces pour l’ANTS</h2><p class="note">Prenez-les en photo avec votre téléphone. Vous pouvez aussi les ajouter plus tard${on('studentSpace') ? ' depuis votre espace élève' : ' à l’agence'}.</p><div class="docs">${PIECES.map(d => `<div class="doc ${su.docs[d.id] ? 'ok' : ''}"><div><b>${d.n}</b><small>${d.d}</small></div><button class="btn ${su.docs[d.id] ? 'w' : 'p'} sm" data-sudoc="${d.id}">${su.docs[d.id] ? '✓ Ajoutée' : 'Ajouter'}</button></div>`).join('')}</div>${nav('next')}`;
  } else {
    const t3 = Math.round(p / 3 * 100) / 100;
    b.innerHTML = on('onlinePay') ? `<h2>Paiement sécurisé</h2><div class="pickh two"><button class="${su.pay === '1x' ? 'on' : ''}" data-supay="1x"><b>En une fois</b><span>${E0(p)}</span></button><button class="${su.pay === '3x' ? 'on' : ''}" data-supay="3x"><b>En 3 fois sans frais</b><span>3 × ${E2(t3)}</span></button></div>
      <div class="cardf"><label>Numéro de carte<input value="4242 4242 4242 4242" inputmode="numeric"></label><label>Expiration<input value="12/28"></label><label>CVC<input value="123"></label></div><p class="note">🔒 Paiement traité par un prestataire sécurisé. Démonstration : aucun débit.</p>${recap}${nav('pay', 'Payer ' + E2(su.pay === '3x' ? t3 : p))}`
      : `<h2>Règlement</h2><p>Vous réglez à l’agence lors de votre premier rendez-vous : carte, espèces ou virement, en une fois ou en 3 fois sans frais.</p>${recap}${nav('pay', 'Valider mon inscription')}`;
  }
}
function suNext(act, btn) {
  if (act === 'back') { su.step--; return renderSignup(); }
  if (su.step === 1) { const miss = ['name', 'birth', 'tel', 'email'].find(k => !su[k].trim()); if (miss) { toast('Merci de compléter tous les champs'); $(`[data-sufield="${miss}"]`).focus(); return; } }
  if (act === 'pay') {
    const go = () => {
      const p = priceOf(su.f, su.h), id = Math.max(...st.students.map(s => s.id)) + 1, a = on('onlinePay') ? (su.pay === '3x' ? Math.round(p / 3 * 100) / 100 : p) : 0;
      st.students.push({ id, name: su.name.trim(), tel: su.tel, email: su.email, f: su.f, h: su.h, total: p, plan3: su.pay === '3x', docs: Object.fromEntries(PIECES.map(d => [d.id, su.docs[d.id] ? 'sent' : ''])), done: 0, permis: false, avis: false, since: Date.now(), pays: a ? [{ t: Date.now(), a, l: su.pay === '3x' ? 'Échéance 1 sur 3' : 'Paiement du forfait' }] : [], lessons: [] });
      st.me = id; su.done = id; save(); renderSignup(); scrollTo(0, 0);
    };
    if (on('onlinePay')) { btn.disabled = true; btn.textContent = 'Paiement sécurisé…'; setTimeout(go, 900); } else go();
    return;
  }
  su.step++; renderSignup(); scrollTo(0, 0);
}

/* ---------- espace élève ---------- */
let eTab = 'home', bookDay = null;
const docsOk = s => PIECES.every(d => s.docs[d.id] === 'ok');
function renderEleve() {
  const b = $('#eBody');
  if (!on('studentSpace')) { $('#eWho').textContent = ''; b.innerHTML = upsell('L’espace élève', 'Heures effectuées, solde, documents, réservation des leçons : tout est inclus dès la formule Pro.'); return; }
  const s = me(), f = FORM[s.f], planned = s.lessons.filter(l => l.st === 'planned'), left = s.h - s.done - planned.length, due = Math.max(0, s.total - paid(s));
  $('#eWho').innerHTML = `<span class="av">${esc(s.name[0])}</span>${esc(s.name)}`;
  const T = [['home', 'Accueil'], ['lecons', 'Mes leçons'], ['paie', 'Paiements'], ['docs', 'Documents'], ['code', 'Code', 'codeOnline'], ['parrain', 'Parrainage', 'referral']].filter(t => !t[2] || on(t[2]));
  if (!T.find(t => t[0] === eTab)) eTab = 'home';
  let h = `<div class="etabs">${T.map(t => `<button class="${t[0] === eTab ? 'on' : ''}" data-etab="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  if (eTab === 'home') {
    const pct = Math.round(s.done / s.h * 100), next = planned.sort((a, b) => a.k.localeCompare(b.k))[0];
    h += `<h1 class="hi">Bonjour ${esc(s.name.split(' ')[0])} 👋</h1><p class="note">${f.n} · forfait ${s.h} heures</p>
    <div class="kgrid">
      <div class="kcard"><span class="kl">Progression</span><b>${s.done} h <small>/ ${s.h} h</small></b><i class="bar"><u style="width:${pct}%"></u></i><small>${s.h - s.done} heures restantes</small></div>
      <div class="kcard"><span class="kl">Prochaine leçon</span><b class="sm">${next ? keyLabel(next.k) : 'Aucune'}</b><small>${next ? 'Avec ' + MONITEURS[parseKey(next.k).mon].n : on('lessonBooking') ? 'Réservez votre prochaine leçon' : 'L’agence vous appelle pour la planifier'}</small>${on('lessonBooking') ? `<button class="btn p sm" data-etab="lecons">${next ? 'Voir mes leçons' : 'Réserver'}</button>` : ''}</div>
      <div class="kcard"><span class="kl">Reste à payer</span><b>${E2(due)}</b><small>${due ? (s.plan3 ? 'Prochaine échéance : ' + E2(Math.min(due, Math.round(s.total / 3 * 100) / 100)) : 'À régler') : 'Forfait réglé ✓'}</small>${due && on('onlinePay') ? '<button class="btn w sm" data-etab="paie">Régler</button>' : ''}</div>
      <div class="kcard"><span class="kl">Dossier ANTS</span><b class="sm">${docsOk(s) ? '✓ Validé' : 'En cours'}</b><small>${PIECES.filter(d => s.docs[d.id] === 'ok').length} pièce(s) validée(s) sur ${PIECES.length}</small>${docsOk(s) ? '' : '<button class="btn w sm" data-etab="docs">Compléter</button>'}</div>
    </div>`;
    if (s.permis && on('reviewRequest')) h += `<div class="panel hl-panel"><h3>Félicitations pour votre permis ! 🎉</h3><p>Votre avis aide d’autres élèves à nous choisir. Ça prend 30 secondes.</p><a class="btn p" href="https://www.google.com/search?q=drive+school+pantin" target="_blank" rel="noopener">Laisser un avis Google</a></div>`;
    const lastNote = s.lessons.filter(l => l.note).slice(-1)[0];
    if (lastNote) h += `<div class="panel"><h3>Le mot de votre moniteur</h3><p>« ${esc(lastNote.note)} »</p><small class="note">${keyLabel(lastNote.k)}</small></div>`;
  } else if (eTab === 'lecons') {
    const L = [...s.lessons].filter(l => l.st !== 'cancel').sort((a, b) => b.k.localeCompare(a.k));
    h += `<h2>Mes leçons</h2>`;
    if (on('lessonBooking')) {
      if (!docsOk(s)) h += `<div class="alert">La réservation s’ouvre dès que l’agence a validé votre dossier (pièce d’identité, e-photo, justificatif de domicile, ASSR ou JDC).</div>`;
      else if (left <= 0) h += `<div class="alert">Toutes vos heures sont planifiées. ${on('onlinePay') ? '<button class="btn p sm" data-buy="5">Acheter 5 heures</button>' : 'Contactez l’agence pour ajouter des heures.'}</div>`;
      else {
        const D = days(7); if (!D.includes(bookDay)) bookDay = D[0];
        h += `<div class="panel"><h3>Réserver une leçon <small class="note">${left} heure(s) disponible(s)</small></h3><div class="dpick">${D.map(d => { const x = new Date(d); return `<button class="${d === bookDay ? 'on' : ''}" data-day="${d}"><small>${DAYS3[x.getDay()]}</small><b>${x.getDate()}</b></button>`; }).join('')}</div>
        <div class="slots">${slotsOf(bookDay).map(m => { const free = MONITEURS.map((_, i) => slotKey(bookDay, m, i)).filter(k => !takenBy(k) && !busyDemo(k)); return `<button ${free.length ? '' : 'disabled'} data-book="${free[0] || ''}">${hm(m)}<small>${free.length ? MONITEURS[parseKey(free[0]).mon].n : 'Complet'}</small></button>`; }).join('')}</div>
        <p class="note">Annulation gratuite jusqu’à 48 h avant. ${on('reminders') ? 'Rappel par e-mail' + (on('smsReminders') ? ' et SMS' : '') + ' la veille.' : ''}</p></div>`;
      }
    } else h += `<div class="alert">Vos leçons sont planifiées par l’agence. Appelez le 09 86 65 53 50 pour les modifier.</div>`;
    h += `<div class="list">${L.map(l => { const p = parseKey(l.k); return `<div class="lrow ${l.st}"><span class="when">${keyLabel(l.k)}</span><span>${MONITEURS[p.mon].n}</span><span class="pill ${l.st}">${l.st === 'done' ? 'Effectuée' : 'Prévue'}</span>${l.st === 'planned' && on('lessonBooking') ? `<button class="btn w sm" data-cancel="${l.k}">Annuler</button>` : '<span></span>'}${l.note ? `<small class="lnote">${esc(l.note)}</small>` : ''}</div>`; }).join('') || '<p class="note">Aucune leçon pour l’instant.</p>'}</div>`;
  } else if (eTab === 'paie') {
    const t3 = Math.round(s.total / 3 * 100) / 100;
    h += `<h2>Paiements</h2><div class="kgrid two"><div class="kcard"><span class="kl">Forfait</span><b>${E0(s.total)}</b><small>${s.plan3 ? 'En 3 fois sans frais' : 'En une fois'}</small></div><div class="kcard"><span class="kl">Reste à payer</span><b>${E2(due)}</b>${due && on('onlinePay') ? `<button class="btn p sm" data-paynext>Régler ${E2(Math.min(due, s.plan3 ? t3 : due))}</button>` : due ? '<small>À régler à l’agence</small>' : '<small>Forfait réglé ✓</small>'}</div></div>
    <div class="list">${s.pays.map(p => `<div class="lrow"><span class="when">${new Date(p.t).toLocaleDateString('fr-FR')}</span><span>${p.l}</span><b>${E2(p.a)}</b><a href="#" data-invoice>Facture PDF</a></div>`).join('') || '<p class="note">Aucun paiement enregistré.</p>'}</div>
    ${on('onlinePay') ? `<div class="panel"><h3>Besoin de plus d’heures ?</h3><p class="note">Leçon à ${E0(s.f === 'auto' ? 60 : 55)} l’heure.</p><button class="btn w" data-buy="1">Acheter 1 heure</button> <button class="btn p" data-buy="5">Acheter 5 heures</button></div>` : ''}`;
  } else if (eTab === 'docs') {
    h += `<h2>Mon dossier</h2><div class="docs">${PIECES.map(d => { const v = s.docs[d.id]; return `<div class="doc ${v === 'ok' ? 'ok' : ''}"><div><b>${d.n}</b><small>${d.d}</small></div>${v === 'ok' ? '<span class="pill done">Validée</span>' : v === 'sent' ? '<span class="pill planned">En vérification</span>' : `<button class="btn p sm" data-edoc="${d.id}">Ajouter</button>`}</div>`; }).join('')}</div>
    <h3 style="margin-top:24px">Documents</h3><div class="list"><div class="lrow"><span>Contrat de formation</span><a href="#" data-invoice>PDF</a></div><div class="lrow"><span>Livret d’apprentissage numérique</span><a href="#" data-invoice>Ouvrir</a></div>${s.pays.map(p => `<div class="lrow"><span>Facture · ${p.l}</span><a href="#" data-invoice>PDF</a></div>`).join('')}</div>`;
  } else if (eTab === 'code') {
    const q = st.quiz;
    h += `<h2>Code de la route</h2><p class="note">Séries d’entraînement corrigées, comme à l’examen. Démonstration : 3 questions.</p>`;
    if (!q || q.i >= QUIZ.length) h += `${q ? `<div class="panel hl-panel"><h3>${q.ok} / ${QUIZ.length} bonnes réponses</h3><p>${q.ok === QUIZ.length ? 'Parfait, continuez comme ça !' : 'Revoyez les corrections et retentez une série.'}</p></div>` : ''}<button class="btn p big" data-quiz="start">${q ? 'Nouvelle série' : 'Commencer une série'}</button>`;
    else { const x = QUIZ[q.i]; h += `<div class="panel quiz"><small class="note">Question ${q.i + 1} sur ${QUIZ.length}</small><h3>${x.q}</h3><div class="qopts">${x.c.map((c, i) => `<button class="${q.a != null ? (i === x.ok ? 'good' : i === q.a ? 'bad' : '') : ''}" data-qa="${i}" ${q.a != null ? 'disabled' : ''}>${c}</button>`).join('')}</div>${q.a != null ? '<button class="btn p" data-quiz="next">Suivante</button>' : ''}</div>`; }
  } else if (eTab === 'parrain') {
    const code = s.name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '') + '50';
    h += `<h2>Parrainage</h2><div class="panel hl-panel"><p>Un ami s’inscrit avec votre code : <b>50 € de réduction pour lui, 50 € remboursés pour vous.</b></p><div class="code">${code}</div><button class="btn p" data-copy="${code}">Copier mon code</button></div><p class="note">Montant de la réduction à définir avec l’auto-école.</p>`;
  }
  b.innerHTML = h;
}
function upsell(t, d) { return `<div class="upsell"><h2>${t}</h2><p>${d}</p><button class="btn p" data-opendemo>Voir dans le devis</button> <a class="btn w" href="#accueil">Retour au site</a></div>`; }

/* ---------- espace auto-école ---------- */
let aTab = 'leads', monSel = 0;
const ATABS = [['leads', 'Demandes'], ['students', 'Élèves', 'studentSpace'], ['planning', 'Planning', 'lessonBooking'], ['pay', 'Paiements', 'onlinePay'], ['mono', 'Vue moniteur', 'instructorApp'], ['stats', 'Statistiques', 'dashboard'], ['content', 'Tarifs et contenu']];
function renderEcole() {
  const tabs = ATABS.filter(t => !t[2] || on(t[2]));
  if (!tabs.find(t => t[0] === aTab)) aTab = 'leads';
  const newL = st.leads.filter(l => l.st === 'nouveau').length, pend = st.students.filter(s => PIECES.some(d => s.docs[d.id] === 'sent')).length;
  $('#aTabs').innerHTML = tabs.map(t => `<button role="tab" aria-selected="${t[0] === aTab}" class="${t[0] === aTab ? 'on' : ''}" data-atab="${t[0]}">${t[1]}${t[0] === 'leads' && newL ? ` <em>${newL}</em>` : ''}${t[0] === 'students' && pend ? ` <em>${pend}</em>` : ''}</button>`).join('');
  const b = $('#aBody');
  if (aTab === 'leads') {
    b.innerHTML = `<h2>Demandes de contact</h2>${on('leadFollowup') ? '<p class="note">Relance automatique par SMS à J+2 puis J+7 pour les personnes non inscrites.</p>' : ''}<div class="list">${st.leads.map(l => `<div class="lrow"><span class="when">${new Date(l.t).toLocaleDateString('fr-FR')} ${new Date(l.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span><b>${esc(l.name)}</b><span>${FORM[l.f]?.court || ''}</span><a href="tel:${esc(l.tel)}">${esc(l.tel)}</a><span class="pill ${l.st === 'inscrit' ? 'done' : l.st === 'relancé' ? 'planned' : 'new'}">${l.st}</span>${l.st !== 'inscrit' ? `<span class="acts">${on('leadFollowup') && l.st === 'nouveau' ? `<button class="btn w sm" data-relance="${l.id}">Relancer</button>` : ''}<button class="btn p sm" data-inscrit="${l.id}">Inscrit</button></span>` : '<span></span>'}${l.msg ? `<small class="lnote">« ${esc(l.msg)} »</small>` : ''}</div>`).join('') || '<p class="note">Aucune demande. Envoyez-en une depuis le formulaire du site.</p>'}</div>`;
  } else if (aTab === 'students') {
    b.innerHTML = `<h2>Élèves</h2><div class="list">${st.students.map(s => { const pend = PIECES.filter(d => s.docs[d.id] === 'sent'), miss = PIECES.filter(d => !s.docs[d.id]); return `<div class="srow"><div><b>${esc(s.name)}</b><small>${FORM[s.f].court} · ${s.h} h · ${esc(s.tel)}</small></div><div><i class="bar"><u style="width:${Math.round(s.done / s.h * 100)}%"></u></i><small>${s.done} h / ${s.h} h</small></div><div><small>Payé ${E2(paid(s))} sur ${E0(s.total)}</small></div><div>${pend.length ? `<button class="btn p sm" data-validate="${s.id}">Valider ${pend.length} pièce(s)</button>` : miss.length ? `<span class="pill new">${miss.length} pièce(s) manquante(s)</span>` : '<span class="pill done">Dossier validé</span>'}</div><div>${s.permis ? '<span class="pill done">Permis obtenu 🎉</span>' : `<button class="btn w sm" data-permis="${s.id}">Permis obtenu</button>`}</div><button class="btn o dark sm" data-view="${s.id}">Voir son espace</button></div>`; }).join('')}</div>`;
  } else if (aTab === 'planning') {
    const D = days(6);
    b.innerHTML = `<h2>Planning des moniteurs</h2><p class="note">Créneaux réservés par les élèves depuis leur espace. Les cases grises sont occupées (démo).</p><div class="pgrid" style="--n:${D.length}"><div></div>${D.map(d => { const x = new Date(d); return `<div class="ph">${DAYS3[x.getDay()]} ${x.getDate()}</div>`; }).join('')}${MONITEURS.map((m, i) => `<div class="pm">${m.n}</div>` + D.map(d => `<div class="pc">${slotsOf(d).map(mm => { const k = slotKey(d, mm, i), s = takenBy(k); return s ? `<span class="pl me" title="${esc(s.name)}">${hm(mm)} ${esc(s.name.split(' ')[0])}</span>` : busyDemo(k) ? `<span class="pl busy">${hm(mm)}</span>` : ''; }).join('')}</div>`).join('')).join('')}</div>`;
  } else if (aTab === 'pay') {
    const P = st.students.flatMap(s => s.pays.map(p => ({ ...p, s }))).sort((a, b) => b.t - a.t);
    b.innerHTML = `<h2>Paiements reçus</h2><div class="list">${P.map(p => `<div class="lrow"><span class="when">${new Date(p.t).toLocaleDateString('fr-FR')}</span><b>${esc(p.s.name)}</b><span>${p.l}</span><b>${E2(p.a)}</b><span class="pill done">Payé</span></div>`).join('')}</div><button class="btn w" data-export>Exporter pour la comptabilité</button>`;
  } else if (aTab === 'mono') {
    const L = st.students.flatMap(s => s.lessons.filter(l => l.st === 'planned' && parseKey(l.k).mon === monSel).map(l => ({ l, s }))).sort((a, b) => a.l.k.localeCompare(b.l.k));
    b.innerHTML = `<div class="phone-frame"><div class="pf-top">Application moniteur</div><div class="pf-body"><select data-mon aria-label="Moniteur">${MONITEURS.map((m, i) => `<option value="${i}" ${i === monSel ? 'selected' : ''}>${m.n}</option>`).join('')}</select><h3>Mes prochaines leçons</h3>${L.map(({ l, s }) => `<div class="mcard"><b>${keyLabel(l.k)}</b><span>${esc(s.name)} · ${s.done} h / ${s.h} h</span><a href="tel:${esc(s.tel)}">${esc(s.tel)}</a><textarea data-note="${l.k}" rows="2" placeholder="Note de suivi pour l’élève"></textarea><button class="btn p sm" data-valid="${l.k}">Valider l’heure</button></div>`).join('') || '<p class="note">Aucune leçon planifiée. Réservez-en une depuis l’espace élève.</p>'}</div></div>`;
  } else if (aTab === 'stats') {
    const ca = st.students.reduce((a, s) => a + paid(s), 0), hv = st.students.reduce((a, s) => a + s.h, 0), hd = st.students.reduce((a, s) => a + s.done, 0), ins = st.leads.filter(l => l.st === 'inscrit').length;
    b.innerHTML = `<h2>Tableau de bord</h2><div class="kgrid"><div class="kcard"><span class="kl">Élèves</span><b>${st.students.length}</b></div><div class="kcard"><span class="kl">Encaissé</span><b>${E0(ca)}</b></div><div class="kcard"><span class="kl">Heures vendues</span><b>${hv} h</b><small>${hd} h effectuées</small></div><div class="kcard"><span class="kl">Demandes → inscrits</span><b>${st.leads.length ? Math.round(ins / st.leads.length * 100) : 0} %</b><small>${ins} sur ${st.leads.length}</small></div><div class="kcard"><span class="kl">Réussite à l’examen</span><b>78 %</b><small>Chiffre de démonstration</small></div><div class="kcard"><span class="kl">Note Google</span><b>5,0 ★</b><small>${st.students.filter(s => s.avis).length} demande(s) d’avis envoyée(s)</small></div></div>
    <div class="panel"><h3>Inscriptions par formation</h3>${FORMATIONS.map(f => { const n = st.students.filter(s => s.f === f.id).length; return `<div class="hbar"><span>${f.court}</span><i class="bar"><u style="width:${st.students.length ? n / st.students.length * 100 : 0}%"></u></i><b>${n}</b></div>`; }).join('')}</div>`;
  } else {
    b.innerHTML = `<h2>Tarifs et contenu</h2><p class="note">Modifiez vos prix : le site est mis à jour immédiatement. Les textes, photos et horaires se modifient de la même façon dans le site final.</p><div class="list">${FORMATIONS.flatMap(f => f.forfaits.map(o => `<div class="lrow"><b>${f.n}</b><span>${o.label || o.h + ' h'}</span><label class="pin"><input type="number" min="0" step="10" data-price="${f.id}-${o.h}" value="${priceOf(f.id, o.h) ?? ''}" placeholder="À définir" aria-label="Prix ${esc(f.n)} ${o.h} h"> €</label></div>`)).join('')}</div>`;
  }
}
function simulate() {
  const N = ['Sofia M.', 'Karim D.', 'Léa P.', 'Mehdi A.', 'Camille R.'], F = ['manuelle', 'auto', 'accelere', 'aac'];
  st.leads.unshift({ id: Date.now(), t: Date.now(), name: N[Math.floor(Math.random() * N.length)], tel: '06 ' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0').replace(/(\d\d)(?=\d)/g, '$1 '), f: F[Math.floor(Math.random() * F.length)], msg: 'Demande envoyée depuis le site (démo).', st: 'nouveau' });
  save(); aTab = 'leads'; renderEcole(); toast('Nouvelle demande reçue');
}

/* ---------- panneau devis ---------- */
const sw = (attr, checked, label) => `<button class="sw" role="switch" aria-checked="${checked}" aria-label="${esc(label)}" ${attr}></button>`;
function renderDemo() {
  $('#demoPlan').textContent = PLANS[st.plan].l;
  const row = k => { const d = FEAT[k], inc = base(k), dep = d.with && !on(d.with); return `<div class="frow ${dep ? 'dep' : ''}"><span>${d.l}${d.ghost ? ' <em>(non visible dans la maquette)</em>' : ''}${dep ? ` <em>(nécessite : ${FEAT[d.with].l.toLowerCase()})</em>` : ''}</span><em>${inc ? (on(k) || !d.price ? 'inclus' : '−' + E0(d.price)) : d.price ? '+' + E0(d.price) : 'offert'}</em>${sw(`data-feat="${k}"`, on(k), d.l)}</div>`; };
  const grp = (t, from) => `<h4>${t}</h4>` + Object.keys(FEAT).filter(k => FEAT[k].from === from).map(row).join('');
  $('#demoBody').innerHTML = `<p class="note" style="margin-top:0">Choisissez une formule, puis cochez ou décochez chaque fonctionnalité : le prix se recalcule et le site s’adapte en direct.</p>
  <div class="plans">${Object.entries(PLANS).map(([k, p]) => `<button class="${k === st.plan ? 'on' : ''}" data-plan="${k}">${p.l}<span>${E0(p.p)}</span></button>`).join('')}</div>
  <p class="note" style="margin:14px 0 0"><b>Toujours inclus :</b> ${INCLUDED}</p>${grp('Dès la formule Pro', 'pro')}${grp('Formule Premium', 'premium')}${grp('Options à la carte', 'option')}
  <h4>Options mensuelles</h4><div class="frow"><span>Maintenance et mises à jour</span><em>49 € / mois</em><span></span></div><div class="frow"><span>Google Ads et référencement</span><em>290 € / mois</em><span></span></div>`;
  const extra = plan => Object.keys(FEAT).filter(k => on(k) && (FEAT[k].from === 'option' || RANK[plan] < RANK[FEAT[k].from])).reduce((s, k) => s + FEAT[k].price, 0);
  const less = Object.keys(FEAT).filter(k => base(k) && !on(k) && FEAT[k].price).reduce((s, k) => s + FEAT[k].price, 0);
  const cost = plan => PLANS[plan].p + extra(plan);
  const tot = Math.max(1700, cost(st.plan) - less);
  const best = Object.keys(PLANS).filter(k => RANK[k] > RANK[st.plan] && cost(k) <= tot).sort((x, y) => cost(x) - cost(y))[0];
  $('#demoFoot').innerHTML = `<div class="quote"><span>Total</span><span>${E0(tot)}</span></div><p class="note" style="margin:2px 0 10px">Formule ${PLANS[st.plan].l}${extra(st.plan) ? ' + ' + E0(extra(st.plan)) + ' d’options' : ''}${less ? ' − ' + E0(less) + ' de fonctionnalités retirées' : ''}. Net, TVA non applicable.${best ? ` <b class="tip">La formule ${PLANS[best].l} revient au même prix ou moins cher : ${E0(cost(best))}.</b>` : ''}</p>
  <div class="dfa"><a class="btn w sm" href="#/eleve" data-close>Espace élève</a><a class="btn w sm" href="#/auto-ecole" data-close>Espace auto-école</a><button class="btn o dark sm" data-reset>Remettre à zéro</button></div>`;
}

/* ---------- rendu global et navigation ---------- */
function applyFlags() {
  $$('[data-f]').forEach(e => e.hidden = !on(e.dataset.f));
  $$('[data-nf]').forEach(e => e.hidden = on(e.dataset.nf));
}
function route() {
  const h = location.hash, v = h.startsWith('#/inscription') ? 'signup' : h.startsWith('#/eleve') ? 'eleve' : h.startsWith('#/auto-ecole') ? 'ecole' : h.startsWith('#/legal') ? 'legal' : 'site';
  if (v === 'signup' && !on('onlineSignup')) { location.hash = '#contact'; return; }
  const was = !$('#' + v).hidden;
  ['site', 'signup', 'eleve', 'ecole', 'legal'].forEach(id => $('#' + id).hidden = id !== v);
  $('#demoTab').hidden = Q.get('demo') === '0';
  status(); renderDemo();
  if (v === 'signup') renderSignup();
  if (v === 'eleve') renderEleve();
  if (v === 'ecole') renderEcole();
  if (v === 'legal') { const s = document.getElementById('lg-' + (h.split('/')[2] || '')); s ? s.scrollIntoView() : scrollTo(0, 0); }
  else if (!was) { if (v === 'site' && h.length > 1 && !h.startsWith('#/')) { const t = document.getElementById(h.slice(1)); t ? t.scrollIntoView() : scrollTo(0, 0); } else scrollTo(0, 0); }
}
function renderAll() { renderSite(); applyFlags(); route(); }

/* ---------- fenêtres ---------- */
const scrim = $('#scrim');
let lastFocus = null;
function openO(el) { $$('.drawer,.modal').forEach(e => e.classList.remove('on')); lastFocus = document.activeElement; el.classList.add('on'); scrim.classList.add('on'); setTimeout(() => el.querySelector('.x').focus(), 60); }
function closeAll() { $$('.drawer,.modal').forEach(e => e.classList.remove('on')); scrim.classList.remove('on'); if (lastFocus && lastFocus.focus) lastFocus.focus(); lastFocus = null; }
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); }

/* ---------- événements ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) return;
  const d = b.dataset, s = me();
  if ('close' in d) closeAll();
  if ('opendemo' in d) { renderDemo(); openO($('#demo')); }
  // site
  if (d.ftab) { fTab = d.ftab; renderSite(); applyFlags(); }
  if (d.pick) { const [f, h] = d.pick.split('|'); if (on('onlineSignup') && priceOf(f, +h)) { su = { ...su, step: 0, f, h: +h, done: null }; location.hash = '#/inscription'; renderSignup(); } else { $('#lForm').value = f; location.hash = '#contact'; document.getElementById('contact').scrollIntoView(); setTimeout(() => $('#lName').focus(), 300); } }
  // inscription
  if (d.suf) { su.f = d.suf; su.h = (FORM[su.f].forfaits.find(o => o.best && priceOf(su.f, o.h)) || FORM[su.f].forfaits.find(o => priceOf(su.f, o.h)) || FORM[su.f].forfaits[0]).h; renderSignup(); }
  if (d.suh) { su.h = +d.suh; renderSignup(); }
  if (d.sudoc) { su.docs[d.sudoc] = !su.docs[d.sudoc]; renderSignup(); }
  if (d.supay) { su.pay = d.supay; renderSignup(); }
  if (d.su) suNext(d.su, b);
  // espace élève
  if (d.etab) { eTab = d.etab; if (!location.hash.startsWith('#/eleve')) location.hash = '#/eleve'; renderEleve(); scrollTo(0, 0); }
  if (d.day) { bookDay = +d.day; renderEleve(); }
  if (d.book) { s.lessons.push({ k: d.book, st: 'planned' }); save(); renderEleve(); toast('Leçon réservée : ' + keyLabel(d.book)); }
  if (d.cancel) { const l = s.lessons.find(x => x.k === d.cancel); l.st = 'cancel'; save(); renderEleve(); toast('Leçon annulée, l’heure est recréditée'); }
  if (d.buy) { const n = +d.buy, pr = s.f === 'auto' ? 60 : 55; s.h += n; s.total += n * pr; s.pays.push({ t: Date.now(), a: n * pr, l: `${n} heure(s) supplémentaire(s)` }); save(); renderEleve(); toast(`${n} heure(s) ajoutée(s) à votre solde`); }
  if ('paynext' in d) { const due = s.total - paid(s), a = Math.min(due, s.plan3 ? Math.round(s.total / 3 * 100) / 100 : due); s.pays.push({ t: Date.now(), a, l: s.plan3 ? `Échéance ${Math.min(3, s.pays.length + 1)} sur 3` : 'Solde du forfait' }); save(); renderEleve(); toast('Paiement de ' + E2(a) + ' confirmé'); }
  if (d.edoc) { s.docs[d.edoc] = 'sent'; save(); renderEleve(); toast('Pièce envoyée à l’agence'); }
  if ('invoice' in d) { e.preventDefault(); toast('Le PDF s’ouvre ici dans le site final'); }
  if (d.quiz === 'start') { st.quiz = { i: 0, ok: 0, a: null }; save(); renderEleve(); }
  if (d.quiz === 'next') { st.quiz.i++; st.quiz.a = null; save(); renderEleve(); }
  if (d.qa) { st.quiz.a = +d.qa; if (+d.qa === QUIZ[st.quiz.i].ok) st.quiz.ok++; save(); renderEleve(); }
  if (d.copy) { navigator.clipboard?.writeText(d.copy).catch(() => {}); toast('Code copié'); }
  // espace auto-école
  if (d.atab) { aTab = d.atab; renderEcole(); }
  if (d.relance) { st.leads.find(l => l.id === +d.relance).st = 'relancé'; save(); renderEcole(); toast('SMS de relance envoyé'); }
  if (d.inscrit) { st.leads.find(l => l.id === +d.inscrit).st = 'inscrit'; save(); renderEcole(); }
  if (d.validate) { const x = st.students.find(y => y.id === +d.validate); PIECES.forEach(p => { if (x.docs[p.id] === 'sent') x.docs[p.id] = 'ok'; }); save(); renderEcole(); toast('Dossier validé, l’élève peut réserver'); }
  if (d.permis) { const x = st.students.find(y => y.id === +d.permis); x.permis = true; if (on('reviewRequest')) x.avis = true; save(); renderEcole(); toast(on('reviewRequest') ? 'Félicitations envoyées avec la demande d’avis Google' : 'Permis enregistré'); }
  if (d.view) { st.me = +d.view; eTab = 'home'; save(); location.hash = '#/eleve'; }
  if (d.valid) { const x = st.students.find(y => y.lessons.some(l => l.k === d.valid)), l = x.lessons.find(y => y.k === d.valid), n = $(`[data-note="${d.valid}"]`); l.st = 'done'; if (n && n.value.trim()) l.note = n.value.trim(); x.done++; save(); renderEcole(); toast('Heure validée, le solde de l’élève est à jour'); }
  if ('export' in d) toast('Export CSV pour le comptable dans le site final');
  // devis
  if (d.plan) { st.plan = d.plan; st.on = {}; save(); renderAll(); }
  if (d.feat) { st.on[d.feat] = !on(d.feat); save(); renderAll(); }
  if ('reset' in d) { const plan = st.plan; st = DEF(); st.plan = plan; su = { step: 0, f: 'manuelle', h: 20, name: '', tel: '', email: '', birth: '', docs: {}, pay: '3x', done: null }; save(); renderAll(); toast('Démo remise à zéro'); }
});
$('#demoTab').onclick = () => { renderDemo(); openO($('#demo')); };
$('#simBtn').onclick = simulate;
scrim.onclick = closeAll;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
document.addEventListener('input', e => { const k = e.target.dataset.sufield; if (k) su[k] = e.target.value; });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.price) { const v = parseFloat(t.value); if (v > 0) st.prices[t.dataset.price] = v; else delete st.prices[t.dataset.price]; save(); renderSite(); applyFlags(); toast('Prix mis à jour sur le site'); }
  if ('mon' in t.dataset) { monSel = +t.value; renderEcole(); }
});
$('#leadForm').onsubmit = e => {
  e.preventDefault();
  st.leads.unshift({ id: Date.now(), t: Date.now(), name: $('#lName').value.trim(), tel: $('#lTel').value.trim(), f: $('#lForm').value, msg: $('#lMsg').value.trim(), st: 'nouveau' }); save();
  const m = $('#leadMsg'); m.hidden = false; m.textContent = `Merci ${$('#lName').value.trim().split(' ')[0]}, votre demande est bien envoyée. On vous rappelle dans la journée.${on('leadFollowup') ? ' Vous recevez un SMS de confirmation.' : ''}`;
  e.target.reset();
};
addEventListener('hashchange', route);
addEventListener('storage', e => { if (e.key === KEY) { st = load(); renderAll(); } });

/* ---------- apparitions au défilement ---------- */
const rvIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); rvIO.unobserve(x.target); } }), { threshold: .12 }) : null;
$$('.units .panel, .rev, .finc, .mon').forEach(x => rvIO ? (x.classList.add('rv'), rvIO.observe(x)) : 0);

renderAll();
setInterval(status, 60000);
