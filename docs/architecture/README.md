# Architecture GOKARI

## Vue d'ensemble

```
Navigateur (React 19, Cloudflare Pages)
   │  HTTPS, cookie de session HttpOnly/Secure/SameSite=None, en-têtes CSRF
   ▼
API Express 5 /api/v1 (Render)  ──  monolithe modulaire
   │  Knex (transactions, verrous FOR UPDATE / FOR SHARE)
   ▼
PostgreSQL 16 (Render)  ──  contraintes, triggers, fonctions = dernier rempart des invariants
```

## Modules backend (`apps/backend/src/modules`)

| Module                            | Responsabilité                                                                            |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| `auth`                            | Connexion, étapes de session, MFA TOTP, codes de récupération, changement de mot de passe |
| `users`                           | Comptes GESTIONNAIRE (ADMIN), profil personnel (`/me`)                                    |
| `sessions`                        | Consultation et révocation des sessions                                                   |
| `categories`, `units`, `products` | Catalogue et cycles de vie                                                                |
| `movements`                       | Mouvements ENTRY, EXIT, ADJUSTMENT, idempotence                                           |
| `alerts`                          | Recalcul transactionnel et consultation des alertes                                       |
| `dashboard`                       | Indicateurs et graphique sur sept jours                                                   |
| `exports`                         | CSV produits et mouvements                                                                |
| `settings`                        | Paramètres de l'installation (version de configuration)                                   |
| `audit`                           | Consultation du journal d'audit                                                           |
| `health`                          | Contrôle de santé                                                                         |

Bibliothèques transverses (`src/lib`) : erreurs normalisées, audit, idempotence, TOTP, chiffrement, CSV, journalisation expurgée, fuseaux horaires.

## Défense en profondeur des règles critiques

| Règle                                    | Backend                             | PostgreSQL                                                                   |
| ---------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| Stock jamais négatif                     | contrôle sous verrou du produit     | `CHECK (quantity >= 0)`, `CHECK (stock_after >= 0)`                          |
| Stock modifié uniquement par mouvement   | aucune route d'écriture directe     | trigger `gokari_products_guard` + `gokari_movements_apply`                   |
| Cohérence avant/après                    | calcul BigInt exact                 | `CHECK (stock_after = stock_before + delta)`, vérification de `stock_before` |
| Mouvements immuables                     | aucune route PATCH/DELETE           | triggers `UPDATE/DELETE/TRUNCATE` refusés                                    |
| Audit append-only                        | écriture dans la transaction métier | triggers refusant `UPDATE/DELETE/TRUNCATE` (+ script de privilèges)          |
| ADMIN unique                             | aucune route de création            | index unique partiel `users_single_admin`                                    |
| Alerte active unique                     | recalcul sous verrou                | index unique partiel `stock_alerts_one_active`                               |
| SKU réservé à vie                        | contrôle d'unicité                  | table `sku_registry` append-only                                             |
| Catégorie/unité utilisée non supprimable | contrôle d'usage                    | tables `*_usages` + clés étrangères `RESTRICT`                               |

## Concurrence

Ordre global des verrous : `Inventory` → `InventoryItem` (id croissant) → `Product` (id croissant). Les modules inventaire ne sont pas encore livrés ; les opérations actuelles ne verrouillent qu'un produit à la fois.

- Mouvement : `SELECT … FOR UPDATE` sur le produit, puis lecture du stock, contrôles, insertion.
- Affectation catégorie/unité : `FOR SHARE` sur la catégorie/unité (bloque désactivation et suppression concurrentes, autorise les affectations parallèles).
- Désactivation/suppression catégorie/unité : `FOR UPDATE`.
- Idempotence : la réservation de clé (`INSERT … ON CONFLICT DO NOTHING`) fait attendre une requête jumelle jusqu'à la fin de la première.

## Sessions et sécurité

Voir [ADR 0003](adr/0003-sessions-postgresql-csrf.md). Étapes : `MFA_REQUIRED` → `PASSWORD_CHANGE_REQUIRED` → `MFA_SETUP_REQUIRED` (ADMIN) → `FULL`.

## Décisions

Les ADR sont dans [`adr/`](adr/).
