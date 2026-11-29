# ADR 0004 : Idempotence des mouvements

- Statut : proposé (MISS-002, 7.12)
- Date : 2026-11-28

## Décision

En-tête `Idempotency-Key` obligatoire sur `POST /movements`. La clé est réservée dans la transaction métier (`idempotency_keys`, clé primaire utilisateur + opération + clé) et l'empreinte SHA-256 de la requête normalisée est comparée :

- même clé, mêmes données : réponse initiale rejouée (`Idempotent-Replayed: true`) ;
- même clé, données différentes : `422 IDEMPOTENCY_KEY_REUSED` ;
- transaction échouée : réservation annulée, nouvelle tentative possible.

Index unique `(author_id, idempotency_key)` sur `stock_movements` en seconde barrière. Le frontend génère une clé à l'ouverture du formulaire et la conserve tant que le résultat n'est pas confirmé (réponse perdue).
