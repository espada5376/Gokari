# ADR 0002 : Invariants critiques garantis par PostgreSQL

- Statut : proposé (mise en œuvre de 18.3.3 « les contraintes critiques ne doivent pas reposer uniquement sur le code applicatif »)
- Date : 2026-11-28

## Contexte

Le stock ne doit jamais devenir négatif, les mouvements et l'audit sont immuables, plusieurs règles d'unicité sont absolues.

## Décision

- Le stock courant (`products.quantity`) n'est modifiable que par le trigger d'insertion d'un mouvement, qui vérifie `stock_before` sous verrou.
- Contraintes `CHECK`, index uniques partiels, triggers d'immutabilité, tables d'usage append-only.
- Le backend vérifie tout avant écriture pour produire des messages clairs ; la base reste le dernier rempart en cas de concurrence ou de bug.

## Conséquences

- Un nouveau type de mouvement (compensation, ajustement d'inventaire) exige une migration de la contrainte `movement_type`.
- Les tests d'invariants SQL (`apps/backend/tests/sql/invariants.sql`) doivent passer à chaque migration.
- Le propriétaire de la base peut désactiver les triggers : en production, utiliser un rôle applicatif non propriétaire (script `infrastructure/scripts/db-app-role.sql`).
