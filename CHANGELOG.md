# Changelog

Historique des modifications de Youri V2. Format inspiré de [Keep a Changelog](https://keepachangelog.com).

> **Process** : ce fichier est mis à jour à la fin de chaque sprint OU à la fin de chaque session significative. Une entrée = une date + une liste de changements groupés par catégorie (`Added`, `Changed`, `Fixed`, `Removed`).

---

## [Résidence — bouton « Modifier »] — 2026-12-28

### Added
- Fiche résidence : bouton **Modifier** pour changer son nom (ex. « The Joke 2026 » / « The Joke 2027 »). Les titres des mois suivent, la salle ne change pas.

---

## [Compte artiste — le règlement du déficit solde les dates] — 2026-12-23

### Fixed
- Versement de l'artiste « Règlement du déficit » (idem KN) : quand il remet le compte à zéro, les dates jouées encore ouvertes passent **Soldées** (avant, une date en déficit restait « À solder » en attendant une quote-part). Règlement partiel : rien n'est soldé. Supprimer le versement rouvre ces dates.
- Formulaire de quote-part à 0 € : le bouton indique « Solder 1 date » au lieu de « Verser et solder 1 date ».

---

## [Production — avance de trésorerie depuis des cachets non payés · statut « Validé »] — 2026-10-16

### Added
- Compte artiste → « Versement de l'artiste » → **Avance de trésorerie** (idem KN) : on peut cocher des cachets de l'artiste pas encore payés (Booking / Cachets). Montant pré-rempli = cachets cochés (modifiable). Le statut du cachet ne change pas. Migration `deal_artiste_cash_advance` (`DealArtiste.cashAdvanceId`).
- Mouvement : « · depuis <deals> » ; fiches Booking / Cachets : badge « Avance tréso · <production> » sur la ligne artiste pour ne pas le payer deux fois. Supprimer l'avance libère les cachets.
- KPI « À reverser » : un cachet utilisé en avance n'est compté qu'une fois (via le compte artiste).

### Changed
- KPI « À reverser » : le détail liste les deals (artistes + charges), puis les management fees **regroupées par personne** (« MF Angath », « MF Certe »…, lien vers la page Management fees filtrée).
- Statut paiement **« Validé »** en violet (le teal se confondait avec le vert « Payé »).

### Fixed
- Compte artiste : l'ancien message d'erreur ne reste plus affiché après un enregistrement réussi.

---

## [Dashboard — « À reverser », anneau de marge, projection] — 2026-10-16

### Added
- KPI **« À reverser — à date »** (même logique que KN) : l'argent reçu par Pangee et pas encore versé — cachets artistes, charges, management fees, solde > 0 des comptes artiste et frais généraux des productions. Tant que ce n'est pas « Payé », c'est dû ; au prorata de ce qui est réellement reçu (acompte de 50 % → 50 % de chaque versement). Détail artistes / charges / MF + ligne TVA 20 % indicative ; au clic, la liste des deals et productions concernés.
- Graphique : barre bleue **« Projection »** empilée = marge nette des deals à venir pas encore encaissée, au mois de leur date.
- Infobulle du graphique : ligne **« Total »** (encaissé + projection) quand un mois a les deux.
- Dashboard : filtres toujours sous le titre (ils changeaient de place en passant de Mois à Année).
- Dev local : **connexion automatique** sans Google (`DEV_AUTO_LOGIN_EMAIL` dans `.env.local`, `next dev` + réseau local uniquement — jamais en prod).

### Changed
- Graphique de marge remonté au-dessus des KPI (comme KN).
- KPI : libellé avec la période (« — année » / « — mois »), « Mes management fees » ; taux de marge nette dans un anneau à couleur fixe ; titres sur 2 lignes au lieu d'être coupés.

---

## [Production — « Autres recettes »] — 2026-10-14

### Added
- Tableau de production d'une date : nouvelle recette **« Autres recettes »** (hors billetterie), toujours affichée, avec sous-lignes libres via « + ». Comptée dans le total des recettes, la marge, la part artiste, les bilans PDF / Excel et le compte artiste ; colonne « DL + autres » dans l'export des dates.
- Les calculs auto CNM (3,5 %) / SACD (15 %) restent sur la billetterie (hors autres recettes).

---

## [Production — frais avancés et avances de trésorerie de l'artiste] — 2026-10-12

### Added
- **Frais avancés par l'artiste** : bouton « Payé par l'artiste ? » sur les charges d'une date de production et case « Payé par l'artiste » sur les frais généraux. La dépense reste une charge (bilan inchangé) et Pangee la doit tout de suite à l'artiste (sans attendre la billetterie). Migration `artist_advances`.
- Compte artiste : chiffre « Frais avancés », liste des frais (à rembourser / remboursé), solde = quote-part + frais à rembourser.
- Remboursement **avec la quote-part** (frais cochés dans « Versement de quote-part », inclus dans le montant, sans régler les dates) ou **séparé** (« Rendre l'avance », mouvement `EXPENSES`). Supprimer le versement remet les frais « à rembourser ».
- Un frais remboursé est verrouillé (montant, statut, suppression) tant que son versement existe.
- **Versement de l'artiste** : choix explicite **Règlement du déficit** (solde l'exploitation en déficit, mouvement `REFUND`) ou **Avance de trésorerie** (mouvement `CASH_ADVANCE`, à lui rendre comme les frais avancés, avec la quote-part ou via « Rendre l'avance »). Migration `artist_cash_advance`.

### Changed
- Une date en déficit est **compensée par les dates positives** : elle passe « réglée » dès qu'une date suivante est réglée. Solde négatif avec des dates à venir = « Déficit à date » (sinon dû par l'artiste en fin d'exploitation).
- Libellés : « Versement de quote-part » (vers l'artiste) / « Versement de l'artiste » (vers nous) ; avances « À rendre / Imputée sur le déficit / Rendue » ; bandeau « Déficit à date » / « Déficit final, dû par l'artiste ».
- Sens de l'argent affiché sur chaque mouvement (Pangee → artiste / artiste → Pangee). Bilan PDF / Excel : remboursements, frais avancés, avances de trésorerie, frais / avances rendus.

---

## [Champs chiffrés, création de lieu depuis un deal] — 2026-10-09

### Fixed
- **Champs montant / %** (MoneyInput, PctInput) : la valeur est sélectionnée APRÈS le passage de l'affichage formaté à la valeur brute → la frappe remplace le « 0 » au lieu de s'y ajouter. Tout champ chiffré sélectionne sa valeur au clic (components/ui/input.tsx) — même correctif que KN.
- Plus de valeurs d'exemple (0, 0,00, 0 €, %, €, heures…) dans les champs.
- Valider un nouveau lieu / contact depuis un deal n'enregistre / ne ferme plus le deal (submit qui remontait à travers le portail du dialog).

### Added
- Formulaire de deal : « Créer un nouveau lieu… » dans le choix du lieu (comme le « + » de KN).
- Recherche de lieux / contacts sans accents ni majuscules, multi-mots, lieux triés par nom — via l'API annuaire KN (déployée côté KN).

---

## [FDR Booking — retours de Stan] — 2026-10-05

### Added
- **Salle libre ou nouvelle** : dans le choix du lieu, « Utiliser « X » » (nom gardé sur la FDR sans l'enregistrer dans l'annuaire) ou « Créer « X » dans l'annuaire… » (fiche lieu pré-remplie, sélectionnée à la création).
- **Voyageurs par trajet** (migration `briefing_travel_travelers`) : artistes du deal à cocher + noms libres, affichés dans le titre du trajet (éditeur + FDR imprimée). Rien de coché = tout le monde.
- **Runs départ → arrivée** : point de départ + point d'arrivée par run (enchaînement pré-rempli). Anciens runs repris automatiquement.
- **Modifier un contact de la FDR** (rôle, nom, société, téléphone) sans toucher l'annuaire, avec « Recharger depuis l'annuaire » ; coordonnées modifiables dès l'ajout depuis l'annuaire.

### Fixed
- Organisateur pré-rempli sur la FDR sans téléphone ni société : coordonnées désormais reprises de l'annuaire KN (rattrapage des FDR existantes à l'ouverture).
- Lien « complète l'adresse depuis Lieux » qui pointait vers localhost.

---

## [Production — analyse d'architecture, points 2 à 5] — 2026-10-01

### Changed
- **Recette HT : un seul endroit, origine visible** (migration `deal_recette_manual`) — saisie uniquement dans le bloc Financier (le relevé du mois de résidence devient un affichage + lien). En salle louée : « = billetterie des séances (calcul auto) », ou « Saisie à la main » (la billetterie ne l'écrase plus) avec « reprendre la billetterie ». Reprise : recettes déjà différentes de la billetterie marquées « à la main ».
- Lien « À régler · compte artiste → » d'une date : ouvre l'onglet Artiste avec « Verser une quote-part » déplié et la date cochée (ouvrait l'onglet Suivi).

### Added
- **Tâches liées par un identifiant fixe** (migration `task_sync_key`) : Contrat / MEV / VHR synchronisés avec la check-list par `syncKey`, plus par le libellé — renommer une tâche ne casse plus la synchro.
- Bulles « ? » (glossaire production) : prod-exé, co-prod, accord avec le lieu, co-réa, suivi Contrat / MEV / VHR, CNM, SACD, DL Prod, VHR, frais généraux, quote-part, étapes d'une date.
- « Pour démarrer cette production » (contrat → dates → frais généraux) sur une production sans contrat ou sans date.
- « Enregistré ✓ » après chaque sauvegarde du bloc Paramètres & suivi.

### Removed
- Ancien « Mois complet » et champs payants / remplissage / ticket moyen / CA saisis sur la carte de la date : toutes les dates ont des séances (source de vérité), la dernière séance ne peut pas être supprimée.

---

## [Production — retours de Stan : accueil en onglets, dates soldées, cycle de vie (portage KN)] — 2026-10-01

### Added
- **Accueil Productions en 3 onglets** : Prochaines dates (4 + dépliable), Spectacles (À clôturer avec « Clôturer », En cours, Dates à rattacher, Terminés), Retard / à solder (cautions + dates passées non soldées).
- **« Nouvelle production »** (`createProduction`) : le spectacle se crée avant ses dates (nom unique par artiste).
- **Dates soldées** (migration `deal_settlement`) : « Verser une quote-part » coche les dates qu'elle solde ; frais généraux figés au solde ; « Rouvrir » ; supprimer le versement rouvre ses dates ; reprise des dates déjà réglées (cachets compris).
- **Cycle de vie unique d'une date** (`lib/date-lifecycle.ts`, identique à KN) : À confirmer → En préparation → Prête → À solder → Soldée.
- Tâche **« Paiement taxes SACD CNM »** entre « Envoie Facture » et « Paiement Artiste » (migration `add_task_paiement_taxes` : modèle + dates dont le paiement artiste reste à faire).
- **Export Excel de toutes les dates** sur l'accueil (porté de KN, sans management fees) ; `lib/excel-export.ts` aligné sur KN.
- Rond de remplissage 3 couleurs sur les lignes de date et les résidences ; bouton « ✨ Auto 15 % » sur la SACD (avec CNM 3,5 %).
- Mois de résidence : suivi, modèle salle, % co-réa et jauge répercutés sur tous les mois par défaut (+ tâches liées), choix « Ce mois seulement ».

### Changed
- Vocabulaire Production / Date ; fiche production Suivi + Dates fusionnés ; fiche date en 2 blocs (Paramètres & suivi / Financier).
- Charges toujours toutes visibles dans les comptes d'une date (comme KN).
- Plus d'« estimé » : bilans PDF/Excel, Résultats et compte artiste en réalisé à date.
- Management fees du profil « Production » : statut « Encaissé » affiché en étiquette (plus d'apparence cliquable).

### Removed
- Vue « Toutes les dates » (`/shows?view=dates` et `/deals/prod-executive` redirigent vers l'accueil) — `prod-exe-deals-list.tsx`, `lib/prod-executive-list.ts`.

---

## [Statuts artiste — resynchro quotidienne] — 2026-09-30

### Fixed

- Statut artiste des dates de production : recalculé pour toutes les productions une fois par jour, à la première page ouverte. Une date ne devient « jouée » qu'au lendemain de sa dernière séance : une billetterie et un versement saisis le soir même laissaient la date « En cours » jusqu'à la modification suivante.

---

## [Profil « Production » — Nour (booking@pangeeprod.com)] — 2026-09-30

### Added

- Rôle `PRODUCTION` (portage du profil Nour de KN) et compte `booking@pangeeprod.com` (Nour, externe aux associés), créé par migration avec un mot de passe inutilisable : connexion Google (email à ajouter à `AUTH_ALLOWED_EMAILS`) ou mot de passe défini par Stan dans Réglages → Utilisateurs.
- Accès de Nour : Productions (deals Production, accès total : dates, résidences, FDR, bilans, compte artiste), Artistes / Contacts / Lieux (accès total, sans export de l'annuaire), Tâches (uniquement les siennes : valider, rouvrir, notes), Management fees (uniquement les siennes, en lecture — les paiements sont faits par les associés). Arrivée sur Productions.
- Refusé (menu masqué, pages redirigées, actions serveur refusées) : dashboard, Booking, Cachets, reporting, corbeille (restaurer / supprimer définitivement), réglages, templates de tâches, MF des associés, tâches des autres. Fiche artiste : deals Production uniquement.
- Nour ajoutée à l'équipe (lib/pangee-team.ts) : bénéficiaire de management fees (Apport / Travail) en plus de Stan, Certe et Angath, assignable aux tâches, contact Pangee de la FDR (06 51 95 51 69).
- Tests : `tests/auth/roles.test.ts`, `tests/integration/production-access.test.ts`.

### Fixed

- Reprise des données : une résidence commencée en fin de mois (1er soir saisi en date simple, ex. Sossam aux Dix Heures le dernier samedi de septembre) est rattachée à sa résidence.

---

## [Production — revue pré-déploiement] — 2026-09-30

### Fixed

- Migrations : noms de spectacle normalisés comme l'app (casse, accents, espaces multiples → plus de productions en double) ; dates en corbeille rattachées ; dates sans nom rattachées via le titre « Artiste - Spectacle @ Salle » (KN link_productions_by_title) ; horaires multiples « 19h / 21h / 23h » découpés en autant de séances ; jours en double ignorés ; salle louée : billetterie reprise de la Recette HT.
- Rattachement : doublons de production (même nom normalisé) fusionnés automatiquement ; ordre déterministe.
- Tableau de production : mêmes taux que le calcul serveur (taux vide = 0 %, pas de contrat = pas de part Pangee).
- Formulaire : co-prod pré-remplie en modification, artiste enregistré avant le nom du spectacle, erreurs des enregistrements enchaînés affichées ; co-prod vide par défaut (plus de contrat « co-prod 0 % » implicite).
- Actions : check-list résidence en liste blanche, séances / acomptes refusés sur une date en corbeille, résidence d'une autre production refusée, date à moitié créée supprimée en cas d'échec, date de paiement d'un frais général conservée.
- Suppression définitive d'un artiste qui porte une production refusée ; productions des artistes en corbeille masquées.
- FDR sur les dates de production (comme KN) : bouton « Créer la FDR » / « Ouvrir la FDR » sur la fiche date → `/shows/[id]/briefing` (même éditeur, PDF et aperçu que la FDR Booking ; retours vers la production).
- Reprise des taux (modèle KN) : contrat principal = taux des dates uniques ; si les mois de résidence avaient un autre taux, « Contrat résidences » séparé (ex. Sossam : résidence Paris 10 %, autres dates 15 %) → aucun taux de date modifié. Test : `tests/integration/production-migration.test.ts`.
- Répétition : dates dont le taux d'origine diffère de leur contrat cible signalées.
- Suite de tests d'intégration (`tests/integration/production-flow.test.ts`) : parcours complet étapes 1 → 5 sur base temporaire.

---

## [Production — étape 5 : bilan d'exploitation et compte de production] — 2026-09-29

### Added

- Bilan d'exploitation d'une production (onglet Résultats → « Bilan PDF » / « Bilan Excel ») : KPI, synthèse public + compte d'exploitation (Réalisé / Estimé), détail par date (chaque poste en colonne), compte artiste, frais généraux, notes de méthode.
- Compte de production d'une date (onglet Comptes → « Compte Excel » / « Compte PDF ») : synthèse, compte d'exploitation, détail des postes (cachets artistes, frais généraux inclus).
- Charte commune bleu nuit + or (`lib/finance/report-excel-kit.ts`, `components/shows/report-print-kit.tsx`) ; PDF A4 paysage rendus par Chromium depuis `/print/production/[id]` et `/print/compte/[showId]`.
- Aucune management fee dans ces documents : garde statique étendue + test du contenu Excel.

---

## [Production — étape 4 : compte artiste, KPI, fiches en onglets] — 2026-09-29

### Added

- Modèle `ArtistMovement` (migration `20260929230000_add_artist_movements`) : compte artiste par production — quote-parts versées et remboursements de l'artiste. Reprise : chaque date déjà marquée « Part artiste payée » devient un mouvement.
- Onglet « Artiste » de la production : part acquise (dates jouées), dont appelable (billetterie encaissée), en attente, estimé fin d'exploitation, mouvements, solde (Pangee doit / l'artiste doit / soldé) ; lien de solde dans l'onglet Suivi.
- KPI visuels (onglet Résultats) : anneaux remplissage et représentations jouées, ticket moyen, résultat par représentation.
- Fiche date en 3 onglets (KN) : Suivi (check-list, jauge, séances, acompte) / Comptes (recettes, charges, parts, management fees — écran interne) / Contrat (modèle salle, contrat artiste, notes).

### Changed

- Statut « Part artiste réglée » d'une date de production DÉRIVÉ du compte artiste (plus de case à cocher) : la liste et la fiche date renvoient vers l'onglet Artiste.

---

## [Production — étape 3 : acompte salle et tournées] — 2026-09-29

### Added

- Modèle `VenueDeposit` (migration `20260929220000_add_venue_deposits`) : acompte versé à la salle = caution, un par engagement (résidence OU date de tournée), sans impact sur le résultat. Carte « Acompte salle » sur la fiche résidence et la fiche date de tournée ; warning orange tant qu'il n'est pas récupéré (bandeau Suivi de la production, carte `/shows`).
- Suppression d'une résidence refusée tant qu'un acompte n'est pas récupéré.
- Assistant « Ajouter une tournée » : plusieurs dates d'un coup (salle de l'annuaire KN → ville et jauge reprises, horaire « 19:00 / 21:30 » = doublé, modèle salle par ligne, statut commun) ; après une erreur partielle, les lignes déjà créées sont retirées (pas de doublon au 2e clic).

---

## [Production — étape 2 : séances et résidences] — 2026-09-29

### Added

- Modèles `Performance` (séances : jour, horaire, jauge, payants, invités, billetterie HT, annulée) et `Residency` (salle KN id + snapshot, mois à l'intérieur) ; `Deal.residencyId`. Migration `20260929200000_add_performances_residencies` : séances créées depuis les dates (jours cochés des mois complets, doublés « 21h00 / 22h30 » → 2 séances, payants / billetterie repris), résidences regroupées par production + salle, doublons fusionnés.
- Séances = source de vérité : nombre de représentations, date, horaires, payants, invités, billetterie dérivés ; salle louée → Recette HT = billetterie des séances. Une date dont toutes les séances sont annulées compte 0 représentation.
- Carte « Séances » sur la fiche date (saisie par séance, doublé, annulation, suppression).
- Assistant « Ajouter une résidence » (salle, période multi-mois, jours, horaires, jauge, modèle salle, aperçu avec exclusion de séances) et « Ajouter des séances » (sans doublon) ; fiche résidence `/shows/residence/[id]` (KPI, un bloc par mois : séances, relevé du théâtre, résultat), check-list appliquée à tous les mois (+ tâches du pipeline), suppression (mois à la corbeille, résidence effacée avec son dernier mois).
- Contrat « Résidences » appliqué aux mois de résidence.

### Changed

- Formulaire : « Mois complet » retiré (séries = assistant résidence, doublés = carte Séances). Une date simple modifiée : ses séances suivent (jour, horaires).

### Fixed

- Une date mise à la corbeille garde sa production et sa résidence (restauration à l'identique).

---

## [Production — étape 1 : socle Production] — 2026-09-29

Portage de la refonte « Production » de KuroNeko-App (commits 9ddb445 → b53c55e). « Prod Exé » devient « Production » partout ; routes KN `/shows`.

### Added

- Modèles `Production` (spectacle d'UN artiste : contrat, frais généraux, clôture) et `ProductionOverhead`. `Deal.productionId`, `Deal.artistShareKind`, `Deal.coprodKnPct`. Migration `20260929180000_add_productions` : productions regroupées par (artiste principal, nom du spectacle), contrat explicite (prod-exé 15 % par défaut, co-prod 0 → aucun euro ne change).
- Contrat artiste à deux taux cumulables (prod-exé % du CA, puis co-prod % du bénéfice restant), hérité par toutes les dates ; option « Contrat résidences » (taux distincts) prête pour l'étape 2.
- Frais généraux lissés au prorata des représentations (dates annulées exclues), ligne « Frais généraux » sur la fiche date.
- `/shows` (Productions : prochaines dates 30 j, en cours, dates à rattacher, terminées ; onglet « Toutes les dates » = ex-liste Prod Exé), `/shows/production/[id]` (Suivi / Dates / Résultats / Frais généraux / Contrat), `/shows/[id]` (fiche date). Anciennes URL `/deals/prod-executive*` redirigées.
- Formulaire : suggestions de productions sur « Nom du spectacle », contrat hérité de la production.
- Tests : frais généraux / contrat (KN), base des management fees, absence des management fees dans les bilans / exports.

### Changed

- Calcul d'une date (`lib/finance/show-financials.ts`) : part Pangee = prod-exé + co-prod, frais généraux et cachets en charges ; recalcul de toute la production.
- Management fees : base = part Pangee de la date (`Deal.commissionAmount`), recalculées pour toutes les dates quand le contrat ou les frais généraux changent (lignes payées figées).
- Process de déploiement porté de KN : `DEPLOY.md`, `npm run predeploy`, `npm run predeploy:rehearsal`, `scripts/dev-recette.mjs`, `deploy.ps1` (contrôles + tag `deploy-*`).

---

## [Sprint 2 — Master data : kn-client + Artist + sidebar nav] — 2026-05-24

Annuaire (Contact / Venue / VenueRoom) consommé depuis KN via API REST + table Artist locale Youri (rosters distincts) + vraie nav latérale.

### Added — client API inter-app

- `lib/kn-client.ts` : client HTTP typé vers KN avec helper `knFetch<T>` (Bearer token, timeout 5s), 10 fonctions typées (list/get/create/update contacts/venues/rooms), erreurs typées (`KnApiUnavailableError`, `KnNotFoundError`, `KnValidationError`), types `KnContact/KnVenue/KnVenueRoom/KnList<T>`, types `ContactSnapshot/VenueSnapshot` préparés pour Sprint 3.

### Added — schéma & seed

- Model Prisma `Artist` (id, name unique, slug unique, color, notes, active, deletedAt). Migration `add_artist`.
- `lib/slug.ts` : `slugify()` (strip diacritiques, lowercase, tirets) + `uniqueSlug()` (suffixe -2/-3 si collision).
- Seed étendu : 3 artistes exemples (Artiste Test 1/2/3, couleurs pink/emerald/orange).

### Added — composants UI shadcn

- `components/ui/dialog.tsx`, `textarea.tsx`, `badge.tsx`, `separator.tsx`, `sheet.tsx` (primitives écrites à la main, Radix UI pour Dialog/Separator/Sheet).

### Added — nav sidebar + mobile

- `components/layout/nav-config.ts` : 5 groupes (Pilotage / Deals / Annuaire / Outils / Administration), flags `placeholder` (WIP) et `adminOnly`.
- `components/layout/sidebar-nav.tsx` : rendu nav réutilisé desktop + sheet, highlight item actif via `usePathname`, items WIP en opacity réduite + badge "WIP".
- `components/layout/sidebar.tsx` : sidebar desktop fixe (hidden md:flex, w-60).
- `components/layout/mobile-nav.tsx` : hamburger md:hidden ouvrant un Sheet.
- `app/(app)/layout.tsx` refondu : sidebar + topbar avec hamburger mobile, calcule `isAdmin` pour filtrer les items adminOnly.

### Added — pages /artistes (CRUD local Youri)

- `app/(app)/artistes/page.tsx` : liste cards (3 colonnes desktop, 1 mobile) avec puce couleur + badge Inactif + extrait notes. Bouton "Nouvel artiste".
- `app/(app)/artistes/[slug]/page.tsx` : fiche détail avec 3 cards (Notes / Métadonnées / Deals & tâches placeholder Sprint 3).
- `components/artists/` : `artist-form-dialog.tsx` (form name/color picker HTML5/notes/active), `new-artist-button.tsx`, `artist-edit-button.tsx`, `artist-delete-button.tsx` (suppression à 2 clics dans 4s, pattern KN).
- `lib/actions/artists.ts` : `createArtist` (auto-slug + unique suffix), `updateArtist` (recalcule slug si name change), `softDeleteArtist` (TODO Sprint 3 : check DealArtiste avant). Zod + safeAction.

### Added — pages /contacts (wrapper API KN)

- `app/(app)/contacts/page.tsx` : Suspense + appel `listContacts({ q })` côté server. Gère `KnApiUnavailableError` → card rouge "Annuaire indisponible" au lieu de 500.
- `components/contacts/` : `contacts-search.tsx` (debounce 300ms, `?q=`), `contacts-list.tsx` (cards avec type badge, société, ville, phone/email cliquables, notes), `contact-form-dialog.tsx` (firstName/lastName/company/city/type select/profession/phone/email/notes), `new-contact-button.tsx`.
- `lib/actions/contacts.ts` : `createContact` + `updateContact` proxy vers `lib/kn-client.ts`. Pas de table Contact locale.

### Added — pages /lieux (wrapper API KN + sous-salles)

- `app/(app)/lieux/page.tsx` : même pattern que /contacts.
- `components/venues/` : `venues-search.tsx`, `venues-list.tsx`, `new-venue-button.tsx`, `venue-form-dialog.tsx` avec section "Sous-salles" inline (visible en edit only — besoin de venueId).
- `lib/actions/venues.ts` : `createVenue`, `updateVenue`, `createVenueRoom` proxies vers kn-client.

### Added — tests

- `tests/slug.test.ts` : 10 tests (slugify diacritiques, ponctuation, edge cases / uniqueSlug suffix). **32/32 verts au total** (dates 17 + session 5 + slug 10).

### Fixed — bug détecté pendant le smoke test (côté KN)

- Next 16 levait "You cannot use different slug names for the same dynamic path ('venueId' !== 'id')" car KN avait `venues/[id]/route.ts` et `venues/[venueId]/rooms/route.ts` (slugs incohérents). Fix appliqué dans le commit KN `46d53f3` : renommage `[venueId]` → `[id]` + alias local `venueId` pour clarté dans le handler. Path API inchangé, zéro impact sur le kn-client Youri.

### Validated — smoke test e2e KN ↔ Youri

```
✅ KN /api/external/contacts (avec token)  → HTTP 200
✅ Youri /api/health                       → HTTP 200
✅ Login Stan sur Youri /api/auth/password → HTTP 200 + cookie
✅ /contacts (Youri → API KN)              → HTTP 200
✅ /lieux (Youri → API KN)                 → HTTP 200
✅ /artistes (Youri local)                 → HTTP 200
✅ KN renvoie bien la liste Contacts       → "total":1
```

### Connu / TODO

- `softDeleteArtist` : Sprint 3 ajoutera check `prisma.dealArtiste.count` pour bloquer la suppression si DealArtiste actifs référencent l'artiste (décision verrouillée cascade soft-delete).
- Page `/settings` parent toujours absente — `/settings/users` reste l'unique page settings pour l'instant.

---

## [Sprint 1 — Auth + 3 users] — 2026-05-24

Auth multi-user complète : 3 comptes seedés (Stan ADMIN, Certe MEMBER, Angath MEMBER), login Google OAuth + mot de passe de secours, middleware cookie, page ADMIN de gestion des users.

### Added — données & schéma

- Enum `UserRole` (ADMIN | MEMBER) + enum `AuthSource` (GOOGLE | PASSWORD) dans `prisma/schema.prisma`.
- Modèle `User` : id, email (unique), name, passwordHash (bcrypt), color, role, active, lastAuthSource, lastLoginAt, createdAt, updatedAt. **Pas de soft-delete** — on désactive via `active: false` au lieu de supprimer (préserve l'historique d'audit / completedBy futur).
- Migration `20260524*_add_user`.
- `prisma/seed.ts` étendu : 3 users seedés (Stan/violet, Certe/cyan, Angath/amber), `upsert` idempotent, mdp hashé bcrypt depuis `APP_PASSWORD` env var. Le hash n'est PAS réécrit si l'user existe déjà (préserve les changements de mdp post-seed).

### Added — auth

- `lib/auth/session.ts` : `getSession`, `createSession({userId, email, role, source})`, `destroySession`. JWT HS256 dans cookie `youri-session`, httpOnly + secure (prod) + sameSite=lax, 365 jours. Fail-closed si `SESSION_SECRET` < 32 chars.
- `lib/auth/users.ts` : `getCurrentUser` (cached par render React), `requireUser` (redirect /login si absent), `requireAdmin` (redirect /dashboard si pas ADMIN), `isAdmin` (boolean UI).
- `middleware.ts` racine : protège tout sauf PUBLIC_PATHS (/login, /api/auth/*, /api/health, assets statiques). Pages non-loggées → 307 vers /login?from=...&. API → 401 JSON. Edge runtime (jose, pas Prisma).

### Added — API routes

- `POST /api/auth/password` : login mdp. Body `{email, password}`. Bcrypt compare constant-time + dummy hash si user inexistant (anti-timing leak). Délai 250ms en cas d'échec (anti-bruteforce). Met à jour `lastLoginAt` + `lastAuthSource: PASSWORD` (fire & forget).
- `GET /api/auth/google` : init OAuth (redirect Google avec scope `openid email profile`, state = `from`). 503 si `GOOGLE_CLIENT_ID` absent.
- `GET /api/auth/google/callback` : échange code → token Google → parse id_token → vérif `email_verified` + whitelist `AUTH_ALLOWED_EMAILS` → trouve user en BDD (pas de création à la volée) → crée session + redirect `from`. Erreurs renvoyées sur `/login?error=...`.
- `POST /api/auth/logout` : destroy cookie session.

### Added — UI

- `components/ui/input.tsx` + `label.tsx` (primitives shadcn écrites à la main).
- `components/auth/login-form.tsx` : Client component. Bouton "Continuer avec Google" + section repliable "Mot de passe de secours" (form email + mdp). Affiche les erreurs OAuth depuis `?error=` query param. Préserve `?from=` pour ramener à la destination après login.
- `app/login/page.tsx` : page publique, redirige direct vers /dashboard si déjà loggué. `<Suspense>` autour du form (useSearchParams).
- `components/layout/logout-button.tsx` : POST /api/auth/logout puis push /login.
- `components/layout/user-menu.tsx` : avatar circulaire (initiales colorées via `user.color`) + dropdown maison (nom, email, rôle, logout). Close au click outside.
- `app/(app)/layout.tsx` mis à jour : `requireUser()` au top + UserMenu dans la topbar (force-dynamic).
- `app/(app)/error.tsx` : error boundary du segment protégé (avec boutons "Réessayer" + "Retour dashboard").

### Added — settings ADMIN

- `lib/actions/users.ts` : 2 server actions ADMIN-only — `resetUserPassword` (Zod, 8 chars min, bcrypt) et `toggleUserActive` (empêche l'admin de se désactiver lui-même). Chaque action démarre par `await requireAdmin()`.
- `app/(app)/settings/users/page.tsx` : table des 3 users avec rôle, statut active, dernier login. `requireAdmin()` au top — un MEMBER tombe sur /dashboard.
- `app/(app)/settings/users/users-table.tsx` : client component avec form inline "Réinit. mdp" (8 chars min, l'ADMIN saisit le mdp à transmettre à l'user) + bouton "Désactiver/Réactiver".

### Added — tests

- `tests/auth/session.test.ts` : 5 tests sur la mécanique JWT (signature valide, mauvais secret, token corrompu, token expiré, alg:none attempt). **22/22 verts** au total (dates + session).

### Validated — smoke test e2e (port 3001, contre la vraie DB SQLite)

```
✅ GET /dashboard sans cookie       → HTTP 307 → /login?from=/dashboard
✅ GET /api/health (public)         → HTTP 200 { ok:true, db:"up" }
✅ POST /api/auth/password (OK)     → HTTP 200 + cookie youri-session posé
✅ GET /dashboard avec cookie       → HTTP 200
✅ POST /api/auth/password (WRONG)  → HTTP 401 { error:"Identifiants invalides" }
✅ GET /settings/users (ADMIN)      → HTTP 200
```

### Known / TODO

- ⚠️ **Next 16 warning** : "The `middleware` file convention is deprecated. Please use `proxy` instead." À migrer vers `proxy.ts` (nouvelle convention Next 16). Fonctionne pour l'instant — fix prévu Sprint 11 (polish + mobile).
- ⚠️ **Google OAuth pas testé** : nécessite `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` dans `.env.local`. Stan doit créer un OAuth Client distinct dans Google Cloud Console (cf. `docs/process/vps-deploy.md § OAuth Google`). Le code est en place, fonctionnel dès que les credentials sont fournis.
- ⚠️ Page `/settings` (parent) n'existe pas encore (uniquement `/settings/users`). Sera ajoutée Sprint ultérieur quand on aura d'autres sections (profil org, templates de tâches, etc.).

### Mdp par défaut au login

`APP_PASSWORD` env var (cf. `.env.local`, actuellement `ChangeMeBeforeProd2026`). Identique pour les 3 users au seed initial. L'ADMIN peut le réinitialiser individuellement via `/settings/users` à tout moment.

---

## [Sprint 0 — Bootstrap] — 2026-05-24

Scaffold initial du projet Youri V2 avant le développement métier.

### Added — stack & configuration

- **Next.js 16.2.6** + React 19.2.4 + TypeScript 5 strict
- **Tailwind CSS v4** (@tailwindcss/postcss) avec variables OKLCH + thème navy/gold (identique KuroNeko)
- **Prisma 6.19.3** + `prisma.config.ts` (dotenv/config + seed tsx) — SQLite en dev, Postgres prévu en prod
- **Vitest 4** + happy-dom + alias `@` + stub `server-only` pour tests
- shadcn config (`components.json`)
- `next.config.ts` : `allowedDevOrigins: ['*.trycloudflare.com']` (HMR via tunnel iPhone) + `serverActions.bodySizeLimit: 5mb`
- ESLint flat config (`next/core-web-vitals` + `next/typescript`)
- `.env.example` documenté (DATABASE_URL, SESSION_SECRET, AUTH_ALLOWED_EMAILS, INTER_APP_TOKEN, KN_API_BASE_URL, etc.)

### Added — app router

- `app/layout.tsx` : Inter font + ThemeProvider (next-themes light/dark) + Eruda devtools mobile (dev only, désactivable `?noeruda=1`) + viewport mobile + PWA Apple meta
- `app/globals.css` : variables OKLCH navy `#1a2540` + gold `#d4a93a` + fix iOS (font-size 16px sur inputs anti-zoom, no spinners number)
- `app/page.tsx` : redirect → `/dashboard`
- `app/(app)/layout.tsx` : shell minimal (topbar logo + theme toggle), sera étendu Sprint 1+
- `app/(app)/dashboard/page.tsx` : placeholder Sprint 0 avec 3 cards (Mes tâches / Alertes / CA) — réécrit Sprint 7
- `app/error.tsx` : error boundary global FR (évite l'écran blanc en prod, important multi-user)
- `app/manifest.ts` : PWA installable iOS/Android (standalone, theme_color, 3 icons)
- `app/api/health/route.ts` : healthcheck public (ping `SELECT 1`), retourne `{ ok, db, version, timestamp }`

### Added — libs

- `lib/db.ts` : Prisma client singleton (globalThis hack pour HMR) + extension soft-delete noop (sera peuplée Sprint 1+ avec User/Artist/Deal/Task)
- `lib/errors.ts` : `safeAction<T>` wrapper + `humanizeError` (codes Prisma P2025/P2002/P2003/P2014) + `logError` + type `ActionResult<T>`
- `lib/utils.ts` : `cn(...classes)` helper standard shadcn
- `lib/dates.ts` : convention **UTC midi** (calendarDate, toUtcMidi, firstOfMonth, isSameCalendarDay, parseCalendarDate, formatFr, formatEur) — évite les bugs de timezone SSR/client (cf. `docs/process/code-conventions.md` § Dates)

### Added — Prisma

- `prisma/schema.prisma` minimal : datasource sqlite + generator client + 1 modèle `AppSetting` (key/value runtime) comme smoke test
- `prisma/seed.ts` : seed bootstrap (upsert `AppSetting "bootstrap-version" = "0.1.0"`)
- Migration `20260524*_init` appliquée

### Added — UI base

- `components/theme/theme-provider.tsx` + `theme-toggle.tsx` (next-themes light/dark, mount-safe pour éviter hydration mismatch)
- `components/ui/button.tsx` + `card.tsx` (shadcn primitives écrites à la main — les autres composants seront ajoutés via `npx shadcn add` au fil des sprints)
- `components/layout/logo.tsx` : logo texte placeholder ("YOURI v2") — sera remplacé par un SVG quand l'identité visuelle sera validée

### Added — outillage

- `scripts/backup-db.ts` : copie SQLite avant chaque `npm run dev` (hook `predev`), rotation FIFO 30 backups (le pg_dump VPS sera séparé via `scripts/vps-backup.sh` futur)
- `Lancer-Youri.bat` + `Arreter-Youri.bat` : scripts Windows pour lancer/arrêter le dev server sur **port 3001** (KN tourne sur 3000) + tunnel cloudflared pour test iPhone HTTPS
- `.claude/settings.json` : allow-list permissions (npm, npx, prisma, vitest, curl, git, tasklist, netstat) pour fluidifier Claude Code
- `.claude/launch.json` : config FleetView/Claude Code IDE (youri-dev sur port 3001)

### Added — tests

- `vitest.config.ts` + `tests/__mocks__/server-only.ts` (stub Vitest)
- `tests/dates.test.ts` : **17 tests verts** sur `lib/dates.ts` (calendarDate, toUtcMidi, firstOfMonth, isSameCalendarDay, parseCalendarDate, formatFr 5 patterns, formatEur)

### Fixed — bug timezone détecté pendant le smoke test

- `parseCalendarDate("2026-05-09")` retournait le 8 mai au lieu du 9 — `parseISO` de date-fns interprétait la string sans TZ comme local (Paris UTC+2 en mai). Fix : parse manuel `YYYY-MM-DD` puis `calendarDate(y, m-1, d)` qui force UTC midi. Test ajouté.

### Validated — smoke test final

- `npm install` ✅ (945 packages)
- `npx prisma generate` ✅
- `npx prisma migrate dev --name init` ✅ (DB créée, seed exécuté)
- `npx vitest run` ✅ (17/17 verts)
- `npx tsc --noEmit` ✅ (zero erreur)
- `npm run dev` + `curl /api/health` ✅ → `HTTP 200 { ok: true, db: "up", version: "0.1.0" }`

### Out of scope (à venir aux sprints suivants)

- ❌ Sprint 1 : auth + 3 users (JWT cookie, Google OAuth, mdp secours, `/login`, `/settings/users`) + middleware + `app/(app)/error.tsx`
- ❌ Sprint 2 : `lib/kn-client.ts` (client API vers KN pour Contact/Venue) + pages `/contacts` `/lieux` + table `Artist` + `/artistes` + `scripts/audit-orphan-snapshots.ts`
- ❌ Sprint 3+ : deals (Booking / Prod Exé / Cachets), tâches workflow, dashboard réel, notifications, etc.
