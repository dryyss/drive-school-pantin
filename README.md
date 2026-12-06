# drive-school-pantin

Maquette de présentation du site de **DriveSchool Pantin** (30 quai de l'Aisne, 93500 Pantin), réalisée par Magar Développement.

Site statique dans `maquette/` (HTML, CSS, JS, sans build), déployé tel quel sur Vercel (`vercel.json`).

- Site public : formations avec forfaits détaillés (heures, contenu, prix), tarifs à l'unité, financements, avis, demande d'inscription
- Inscription en ligne : formule, coordonnées, pièces ANTS, paiement en 1 ou 3 fois (simulé) : `#/inscription`
- Espace élève : heures, solde, documents, réservation des leçons, code en ligne, parrainage : `#/eleve`
- Espace auto-école : demandes, élèves, planning, paiements, vue moniteur, statistiques, réglages : `#/auto-ecole`
- Panneau « Devis » (onglet à gauche) : formules Essentiel 1 700 €, Pro 2 900 €, Premium 3 900 €, chaque fonctionnalité se coche ou se décoche et le prix se recalcule, le site s'adapte en direct
- Lien direct par formule : `?formule=essentiel`, `?formule=pro`, `?formule=premium` ; masquer le panneau : `?demo=0`

Même nomenclature que `dryyss/Magma-food` :

| Fichier | Rôle |
| --- | --- |
| `maquette/index.html` | Toutes les vues (site, inscription, espace élève, espace auto-école, légal) |
| `maquette/styles.css` | Base commune des maquettes Magar Développement |
| `maquette/driveschool.css` | Charte de l'enseigne (surcharge de la base) |
| `maquette/data.js` | Contenus : formations, forfaits, tarifs à l'unité, financements, avis |
| `maquette/app.js` | Logique, formules et fonctionnalités (`PLANS`, `FEAT`), état en `localStorage` |

Tout est simulé, rien n'est envoyé. Les données sont reprises de driveschoolpantin.fr et de VroomVroom (relevé du 05/12/2026).

À faire avant la version finale : logo et couleurs officiels, photos de l'agence, des véhicules et des moniteurs, prix des forfaits 20 h et 30 h en boîte automatique, contenu exact de chaque forfait, mentions légales (forme juridique, directeur de publication).
