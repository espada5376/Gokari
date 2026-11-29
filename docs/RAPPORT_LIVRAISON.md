# Rapport de livraison : GOKARI 0.1.0

Date : 28 novembre 2026. Référence : spécification v0.4 et registre consolidé des arbitrages.

## 1. Contexte d'exécution (à lire en premier)

Le code a été produit dans un environnement **sans accès au registre npm**. Conséquences :

- `npm install` n'a pas pu être exécuté : aucune dépendance (Express, Knex, React, Vite, Vitest…) n'était disponible ;
- les tests Vitest/Supertest/Playwright, le build et le déploiement **n'ont pas été exécutés** ;
- ce qui a pu être réellement vérifié l'a été avec les outils présents : PostgreSQL 16, Node 22, TypeScript, Zod, Prettier.

Conformément à la règle 10.4 (« aucune fonctionnalité déclarée terminée sans preuve suffisante »), toute fonctionnalité dont le parcours n'a pas été exécuté est classée **PARTIELLEMENT IMPLÉMENTÉE**, même si son code et ses tests sont écrits.

## 2. Preuves de qualité réellement obtenues

| Vérification                                                                                                                                             | Moyen                                                                  | Résultat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Migration SQL initiale (up, down, up)                                                                                                                    | `psql` sur PostgreSQL 16                                               | OK                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Invariants de la base (`apps/backend/tests/sql/invariants.sql`, ~60 assertions)                                                                          | `psql`                                                                 | **OK** : ADMIN unique, compte non supprimable, audit append-only (UPDATE/DELETE/TRUNCATE refusés), stock initial nul, écriture directe du stock refusée, calcul ENTRY/EXIT/ADJUSTMENT, stock négatif refusé sans effet, `stock_before` incohérent refusé, mouvements immuables, unité immuable après mouvement, SKU immuable et réservé après suppression, unités prédéfinies protégées, unicités insensibles à la casse, catégorie/unité utilisée non supprimable, cycle complet des alertes (création, non-doublon, résolution, nouvel épisode, seuil 0, archivage), paramètres uniques |
| Concurrence en base                                                                                                                                      | 3 sessions `psql` simultanées : sorties de 4 sur un stock de 6         | **OK** : 1 succès, 2 refus, stock final 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Requêtes du tableau de bord (fuseau `Africa/Lome`, 7 jours avec zéros)                                                                                   | `psql`                                                                 | OK                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Rôle applicatif restreint (`infrastructure/scripts/db-app-role.sql`)                                                                                     | `psql`                                                                 | OK : UPDATE de l'audit et désactivation des triggers refusés                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Package `shared` (décimales exactes, validation, formatage)                                                                                              | 44 tests au format Vitest, exécutés via `node:test` (adaptateur local) | **44/44**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Utilitaires backend (TOTP vecteurs RFC 6238, AES-256-GCM, CSV et injection de formules, étapes de session, idempotence, expurgation, erreurs PostgreSQL) | 41 tests, même méthode                                                 | **41/41**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Cohérence interne TypeScript backend et frontend                                                                                                         | `tsc` avec déclarations simplifiées des bibliothèques externes         | aucune erreur interne (les erreurs de typage liées aux vraies bibliothèques restent à vérifier)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Mise en forme                                                                                                                                            | Prettier 3                                                             | conforme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

Couverture : **non mesurée** (Vitest indisponible). Les objectifs 90 % / 80 % / 70 % ne sont pas déclarés atteints.

## 3. État des fonctionnalités

### TERMINÉE ET TESTÉE

| Fonctionnalité                                                                              | Preuve                               |
| ------------------------------------------------------------------------------------------- | ------------------------------------ |
| Schéma PostgreSQL et invariants métier garantis en base                                     | invariants SQL + test de concurrence |
| Règles partagées : quantités décimales exactes, validation des saisies, formatage français  | 44 tests                             |
| TOTP (RFC 6238, ±30 s, anti-rejeu), chiffrement des secrets, codes de récupération 128 bits | tests unitaires                      |
| Génération CSV sûre (BOM, `;`, échappement, neutralisation des formules)                    | tests unitaires                      |

### PARTIELLEMENT IMPLÉMENTÉE (code et tests écrits, non exécutés)

| Fonctionnalité                                                                                                                                                                                      | Reste à faire                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Authentification : login, limitation 30 échecs/IP/15 min, messages génériques, mots de passe temporaires (24 h ; ADMIN initial : 3 connexions, gestionnaires : 1), changement obligatoire, Argon2id | exécuter `tests/integration/auth.test.ts`                                                     |
| MFA TOTP (obligatoire ADMIN, facultatif GESTIONNAIRE), QR code, 10 codes de récupération, régénération                                                                                              | idem                                                                                          |
| Sessions PostgreSQL (12 h absolu, 30 min d'inactivité), révocation, liste ADMIN, purge 90 jours, CSRF                                                                                               | idem                                                                                          |
| Comptes GESTIONNAIRE : création, désactivation/réactivation, réinitialisation, profil                                                                                                               | idem                                                                                          |
| Catégories, unités, produits (création, modification, archivage, réactivation, suppression contrôlée)                                                                                               | exécuter `tests/integration/stock.test.ts`                                                    |
| Mouvements ENTRY/EXIT/ADJUSTMENT transactionnels, idempotents, avec snapshots                                                                                                                       | idem (dont test de 8 sorties concurrentes)                                                    |
| Historique des mouvements, alertes, tableau de bord                                                                                                                                                 | idem                                                                                          |
| Exports CSV produits et mouvements (snapshot REPEATABLE READ, limite 10 000)                                                                                                                        | idem                                                                                          |
| Paramètres (nom, fuseau, séparateurs, version de configuration)                                                                                                                                     | idem ; formats de date/heure non modifiables (voir §4)                                        |
| Journal d'audit (écriture atomique, refus audités, consultation ADMIN)                                                                                                                              | idem                                                                                          |
| Initialisation sécurisée `admin:init`, seed idempotent refusé en production                                                                                                                         | exécution réelle                                                                              |
| Frontend React complet (13 écrans, responsive, français)                                                                                                                                            | `npm run typecheck`, `npm run build`, vérification visuelle, tests unitaires frontend absents |
| E2E Playwright du scénario officiel                                                                                                                                                                 | exécution avec un ADMIN de test                                                               |
| CI GitHub Actions, CodeQL, Dependabot, blueprint Render, Cloudflare Pages                                                                                                                           | premier passage réel                                                                          |

### NON IMPLÉMENTÉE

| Fonctionnalité                                                                           | Motif                                                                                              |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Inventaires physiques (section 8) et blocage des produits en inventaire                  | hors périmètre prioritaire 24 h (registre 10.2)                                                    |
| Mouvements compensatoires (7.7)                                                          | règles explicitement ouvertes (7.7.5) : aucune règle implicite introduite                          |
| Rapport et export des inventaires                                                        | dépend des inventaires                                                                             |
| Sauvegardes automatisées, surveillance indépendante, tests mensuels de restauration (15) | simplification registre 14 : sauvegardes natives Render uniquement ; RPO/RTO non déclarés atteints |
| Monitoring, registre des incidents, notifications e-mail/SMS (16)                        | hors première livraison ; seuls health check, logs structurés et Sentry sont livrés                |
| Désactivation du MFA d'un GESTIONNAIRE                                                   | règle non définie par la spécification                                                             |
| Tests unitaires frontend                                                                 | non écrits (objectif 70 % non atteint)                                                             |

### BLOQUÉE

| Élément                                                                                             | Blocage                                                                             |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `npm install`, exécution des tests Vitest/Supertest/Playwright, build, déploiement en préproduction | aucun accès au registre npm ni au réseau dans l'environnement de production du code |

## 4. Décisions d'interprétation et ambiguïtés à valider

Aucune n'a été tranchée comme exigence définitive : elles sont proposées et signalées.

1. **Routage frontend** : `react-router` ajouté (absent du registre, nécessaire à la navigation).
2. **Graphique du tableau de bord** : séries en **nombre de mouvements** par jour, les quantités d'unités différentes n'étant pas additionnables (10.3.2).
3. **Alerte à la création** : un produit créé avec un seuil part d'un stock nul ; l'alerte est créée immédiatement pour rester cohérente avec l'indicateur « stock faible » (9.6 ne cite pas la création).
4. **Alertes après suppression d'un produit** : l'alerte est résolue (`PRODUCT_DELETED`) et conservée avec ses snapshots ; sa référence produit devient nulle.
5. **Mot de passe temporaire** : celui de l'ADMIN initial expire après trois connexions réussies ou 24 h ; ceux des GESTIONNAIRES restent à usage unique.
6. **Compte désactivé** : message de connexion générique (pas de mention « compte désactivé ») pour ne pas révéler l'existence du compte ; le refus est audité avec son motif réel.
7. **Session courante** : sa révocation depuis la liste est refusée pour tous les rôles (« Se déconnecter » à la place).
8. **Mot de passe ADMIN** : pas de réinitialisation par l'application (changement depuis le profil ou procédure technique).
9. **Usernames réservés** : interdits pour les GESTIONNAIRES, autorisés pour le premier ADMIN via `admin:init`.
10. **Unité** : modification interdite si au moins un produit l'utilise actuellement (6.6.2) ; suppression interdite si elle a été utilisée un jour (6.9.2).
11. **Formats de date et d'heure** : fixes (`JJ/MM/AAAA`, `HH:mm`) ; la matrice 12.14 autorise leur modification par l'ADMIN mais aucun format alternatif n'est défini.
12. **Limite d'échecs MFA** : 5 codes invalides par session avant destruction de la session (nombre non fixé par la spécification).
13. **Liste de mots de passe compromis** : liste embarquée réduite ; une liste de référence ou une vérification k-anonyme est à arbitrer.
14. **Cookies cross-site** (Cloudflare Pages + Render) : fonctionnels avec `SameSite=None; Secure`, mais exposés au blocage des cookies tiers par certains navigateurs. Recommandation : domaine commun (`app.` / `api.`).
15. **CSV** : nombres formatés selon les paramètres (séparateur des milliers compris), ce qui peut gêner certains tableurs ; date affichée et horodatage UTC ISO exportés tous les deux.
16. **Spécification v0.4** : le fichier fourni contient deux fois l'en-tête et les sections 1 et 2 (lignes 1 à 148 et 149 à 290).

## 5. Limites connues

- Sur Render, sans rôle applicatif restreint, le compte applicatif est propriétaire des tables et pourrait désactiver les triggers ; procédure fournie (`docs/exploitation.md` §4).
- Composants d'interface écrits dans le style shadcn/ui (Radix + Tailwind), sans passage par le CLI shadcn.
- Pas de mode hors ligne (conforme 16.11).

## 6. Prochaines étapes recommandées

1. Sur un poste avec Internet : installer PostgreSQL 16 et créer les bases locales, puis `npm install`, `npm run typecheck`, `npm test`, corriger les éventuelles erreurs de typage révélées par les vraies bibliothèques.
2. `npm run dev:backend` + `npm run dev:frontend`, dérouler le scénario officiel.
3. Première Pull Request, revue Copilot CLI, CI verte, déploiement en préproduction.
4. Arbitrer les points du §4, puis la tranche Inventaires.
