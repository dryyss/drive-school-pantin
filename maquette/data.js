/* Contenus de la maquette DriveSchool Pantin.
   Source : driveschoolpantin.fr et VroomVroom (relevé du 05/12/2026).
   p: null = prix à confirmer avec l'auto-école. */
const ECOLE = {
  nom: 'DriveSchool Pantin',
  adresse: '30 quai de l’Aisne, 93500 Pantin',
  tel: '09 86 65 53 50', telHref: '+33986655350',
  email: 'driveschool93@gmail.com',
  agrement: 'E2409300380',
  siret: '949 973 325 00010',
  instagram: 'https://www.instagram.com/driveschool93/',
  vroomvroom: 'https://www.vroomvroom.fr/auto-ecoles/seine-saint-denis/pantin/drive-school',
  note: 5.0, nbAvis: 24,
  villes: ['Pantin', 'Bobigny', 'Bondy', 'Les Lilas', 'Noisy-le-Sec', 'Romainville', 'Montreuil'],
};

/* Horaires de l'agence : jour (0 = dimanche) → [ouverture, fermeture] en minutes */
const HORAIRES = { 1: [600, 1200], 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [600, 960], 0: null };

const INCLUS = ['Gestion administrative et inscription ANTS', 'Code de la route en ligne (6 mois)', 'Livret d’apprentissage numérique', 'Examen blanc avant le passage'];

const FORMATIONS = [
  { id: 'manuelle', n: 'Permis B boîte manuelle', court: 'Boîte manuelle', ic: 'manual', dur: '2 à 4 mois en moyenne',
    d: 'La formule classique. Vous apprenez à conduire tous les véhicules du permis B.',
    forfaits: [{ h: 10, p: 650 }, { h: 20, p: 890, best: true }, { h: 30, p: 1300 }], inclus: INCLUS },
  { id: 'auto', n: 'Permis B boîte automatique', court: 'Boîte automatique', ic: 'auto', dur: '1 à 3 mois en moyenne',
    d: 'Moins d’heures nécessaires en général. Passerelle possible vers la boîte manuelle après 3 mois.',
    forfaits: [{ h: 10, p: 700 }, { h: 20, p: null, best: true }, { h: 30, p: null }], inclus: INCLUS },
  { id: 'accelere', n: 'Formation accélérée', court: 'Accélérée', ic: 'fast', dur: 'Quelques semaines', b: 'Rapide',
    d: 'Code et conduite en intensif, en boîte manuelle ou automatique, pour obtenir le permis au plus vite.',
    forfaits: [{ h: null, p: 1500, label: 'Forfait accéléré' }], inclus: INCLUS },
  { id: 'aac', n: 'Conduite accompagnée (AAC)', court: 'Accompagnée', ic: 'aac', dur: 'Dès 15 ans, 1 an minimum',
    d: 'Dès 15 ans : 20 heures avec un moniteur, puis au moins 3 000 km avec un accompagnateur. Meilleur taux de réussite.',
    forfaits: [{ h: 20, p: 1200 }], inclus: [...INCLUS, 'Rendez-vous préalable avec l’accompagnateur', 'Deux rendez-vous pédagogiques'] },
  { id: 'supervisee', n: 'Conduite supervisée', court: 'Supervisée', ic: 'aac', dur: 'Dès 18 ans, sans durée minimum',
    d: 'Après le code, vous conduisez avec un accompagnateur pour gagner en expérience avant l’examen.',
    forfaits: [{ h: 20, p: 1200 }], inclus: [...INCLUS, 'Rendez-vous préalable avec l’accompagnateur', 'Guide de l’accompagnateur'] },
  { id: 'perf', n: 'Perfectionnement', court: 'Perfectionnement', ic: 'perf', dur: 'À la carte',
    d: 'Pour reprendre confiance après une longue pause, ou se préparer à la conduite en ville et sur périphérique.',
    forfaits: [{ h: 1, p: 60, label: 'L’heure' }], inclus: ['Bilan de départ avec le moniteur', 'Parcours adapté à vos besoins'] },
];

const UNITAIRES = [
  ['Frais administratifs', [['Gestion administrative', 150], ['Demande d’inscription ANTS', 75], ['Demande de titre ANTS', 50], ['Évaluation de départ', 60]]],
  ['Supports', [['Code en ligne 3 mois', 60], ['Livret numérique', 30]]],
  ['Conduite', [['Leçon boîte manuelle (1 h)', 55], ['Leçon boîte automatique (1 h)', 60], ['Accompagnement à l’examen', 60], ['Heure de perfectionnement', 60]]],
];

const FINANCEMENTS = [
  { n: 'Permis à 1 € par jour', d: 'Prêt à taux zéro de 600 à 1 200 € pour les 15 à 25 ans, remboursé 30 € par mois.', l: 'https://www.securite-routiere.gouv.fr/passer-son-permis-de-conduire/financer-son-permis-de-conduire/le-permis-1-euro-par-jour' },
  { n: 'Compte personnel de formation (CPF)', d: 'Pour les salariés et demandeurs d’emploi. DriveSchool est certifiée Qualiopi, votre formation est éligible.', l: 'https://www.moncompteformation.gouv.fr' },
  { n: 'Chèque permis Île-de-France', d: 'Jusqu’à 1 300 € pour les 18 à 25 ans en insertion professionnelle.', l: 'https://www.iledefrance.fr' },
  { n: 'Aide France Travail', d: 'Pour les demandeurs d’emploi dont le permis est nécessaire pour retrouver un travail.', l: 'https://www.francetravail.fr' },
];

const PIECES = [
  { id: 'id', n: 'Pièce d’identité', d: 'Carte d’identité ou passeport en cours de validité' },
  { id: 'photo', n: 'Photo e-photo', d: 'Code photo signature numérique (photomaton agréé ANTS)' },
  { id: 'domicile', n: 'Justificatif de domicile', d: 'De moins de 6 mois' },
  { id: 'assr', n: 'ASSR 2 ou attestation JDC', d: 'Selon votre âge' },
];

/* Avis : résumé des avis publiés, à remplacer par les textes exacts des élèves */
const AVIS = [
  { n: 'Aicha S.', q: 'Des moniteurs pédagogues et professionnels, et des plannings vraiment flexibles.', w: 'Permis obtenu en février 2025' },
  { n: 'Marc W.', q: 'Une équipe sérieuse qui m’a permis d’obtenir mon permis en moins de 3 mois.', w: 'Permis obtenu en juin 2026' },
  { n: 'Léa C.', q: 'Des horaires flexibles et des examens blancs qui m’ont beaucoup aidée contre le stress.', w: 'Permis obtenu en décembre 2024' },
  { n: 'Mohamed B.', q: 'Moniteurs patients, leçons enrichissantes, et facile d’avoir des heures.', w: 'Permis obtenu en mars 2025' },
];

const MONITEURS = [
  { n: 'Nabil', r: 'Gérant et enseignant', c: '#0B2E59' },
  { n: 'Moniteur 2', r: 'Enseignant de la conduite', c: '#1F5FA8' },
  { n: 'Moniteur 3', r: 'Enseignant de la conduite', c: '#3D7CC9' },
];

const QUIZ = [
  { q: 'Sur autoroute, par temps de pluie, la vitesse maximale est de :', c: ['130 km/h', '110 km/h', '100 km/h'], ok: 1 },
  { q: 'Un jeune conducteur en période probatoire peut avoir un taux d’alcool maximum de :', c: ['0,2 g/l de sang', '0,5 g/l de sang', '0,8 g/l de sang'], ok: 0 },
  { q: 'La distance de sécurité minimale correspond à :', c: ['1 seconde', '2 secondes', '4 secondes'], ok: 1 },
];
