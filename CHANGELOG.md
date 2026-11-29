# Journal des modifications

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Versionnement : [SemVer](https://semver.org/lang/fr/).

## [Non publié]

## [0.1.0] - 2026-11-28

### Added

- Monorepo npm Workspaces (backend, frontend, shared), configuration ESLint, Prettier, TypeScript strict.
- Schéma PostgreSQL initial avec invariants garantis en base : stock jamais négatif, mouvements immuables, journal d'audit append-only, ADMIN unique, alerte active unique par produit, réservation définitive des SKU, protections des unités prédéfinies et des catégories ou unités déjà utilisées.
- Authentification par sessions serveur PostgreSQL (expiration absolue 12 h, inactivité 30 min), mots de passe Argon2id, mots de passe temporaires à usage unique, limitation des tentatives par IP, MFA TOTP obligatoire pour l'ADMIN avec codes de récupération, protection CSRF.
- Gestion des comptes GESTIONNAIRE, des sessions, du profil.
- Catégories, unités (10 prédéfinies), produits (création, modification, archivage, réactivation, suppression contrôlée).
- Mouvements ENTRY, EXIT, ADJUSTMENT transactionnels et idempotents, avec snapshots historiques.
- Alertes de stock automatiques, tableau de bord, exports CSV produits et mouvements, journal d'audit consultable.
- Paramètres de l'installation avec contrôle de version.
- Interface React responsive en français.
- CI GitHub Actions, CodeQL, Dependabot, blueprint Render de préproduction, documentation.

### Security

- Aucun secret dans les journaux, l'audit, les exports ou les réponses API ; secrets TOTP chiffrés AES-256-GCM.
