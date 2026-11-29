# Guide de développement

## Conventions

- TypeScript strict partout ; ESLint + Prettier (`npm run lint`, `npm run format`).
- Langue : interface, messages d'erreur, documentation et commentaires métier en français ; identifiants de code en anglais.
- Réponses API : `{ success, data, meta }` / `{ success: false, error: { code, message, details, correlationId } }`. Codes d'erreur dans `packages/shared/src/errors.ts` : ne jamais renommer un code existant.
- Quantités : chaînes décimales (`"12.5"`), calculs en BigInt mis à l'échelle (`packages/shared/src/decimal.ts`), jamais de `number` flottant.
- Dates : stockage UTC, affichage et filtres dans le fuseau de l'entreprise.
- Toute mutation métier : transaction Knex, verrou des ressources dans l'ordre global, audit dans la même transaction, refus audités hors transaction (`req.auditTarget`).
- Aucune règle métier uniquement côté frontend.

## Ajouter une route mutante

1. Schéma Zod dans `packages/shared/src/validation.ts` (réutilisé par le frontend).
2. Route dans le module : `req.auditTarget = {…}`, `parse(schema, req.body)`, `db().transaction(...)`.
3. Verrou (`forUpdate` / `forShare`) avant toute décision métier.
4. `writeAudit(trx, req.ctx, …)` dans la transaction.
5. Tests d'intégration (cas nominal, permissions, refus, concurrence si stock).
6. Contrat `docs/api/openapi.json` mis à jour.

## Migrations

- Fichier `apps/backend/migrations/AAAAMMJJHHMMSS_description.ts` ; SQL dans `migrations/sql/`.
- Jamais de modification d'une migration déjà déployée : en ajouter une nouvelle.
- Toute migration doit laisser passer `tests/sql/invariants.sql`.
- Migration destructive : sauvegarde valide préalable et rollback documenté.

## Tests

| Type                                                       | Emplacement                             | Exécution                                     |
| ---------------------------------------------------------- | --------------------------------------- | --------------------------------------------- |
| Unitaires shared                                           | `packages/shared/tests`                 | `npm test -w @gokari/shared`                  |
| Unitaires backend                                          | `apps/backend/tests/unit`               | `npm run test:unit -w @gokari/backend`        |
| Intégration (PostgreSQL réel, HTTP Supertest, concurrence) | `apps/backend/tests/integration`        | `npm run test:integration -w @gokari/backend` |
| Invariants SQL                                             | `apps/backend/tests/sql/invariants.sql` | inclus dans l'intégration, ou `psql -f`       |
| E2E Playwright                                             | `apps/frontend/e2e`                     | `npm run test:e2e`                            |

## GitHub Flow

- `main` protégée ; branches `feature/*` et `fix/*` ; Pull Request obligatoire, CI verte, revue indépendante (Copilot CLI, sans droit d'écriture), conversations résolues.
- Fusion par Squash ou Merge, décidée par le développeur. Aucun déploiement de production sans validation humaine.
- Versions SemVer `0.x.y`, tags Git, `CHANGELOG.md` (Keep a Changelog, en français).

## Concord MCP

Les fichiers `.concord/` et `concord.db` sont exclus de Git et ne doivent jamais être modifiés par les agents d'implémentation.
