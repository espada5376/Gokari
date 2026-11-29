# ADR 0003 : Sessions serveur PostgreSQL et protection CSRF

- Statut : accepté pour les sessions (registre) ; mécanisme CSRF proposé
- Date : 2026-11-28

## Contexte

Frontend sur Cloudflare Pages et API sur Render : origines différentes, cookies `SameSite=None; Secure`. Exigences 3.6 : expiration absolue 12 h, inactivité 30 min, révocation, consultation des sessions.

## Décision

- `express-session` avec un stockage PostgreSQL spécifique (`user_sessions`) : expirations vérifiées à chaque lecture, révocation par `ended_at`, identifiant public distinct du `sid` (jamais exposé), métadonnées conservées 90 jours.
- CSRF : toute mutation exige l'en-tête `X-Requested-With: GOKARI` (non envoyable cross-origin sans pré-requête CORS, refusée hors origines autorisées) et, une fois authentifié, le jeton synchroniseur de session `X-CSRF-Token`.
- CORS strict sur la liste `FRONTEND_ORIGINS`.

## Alternatives écartées

`connect-pg-simple` : ne permet ni la liste des sessions par utilisateur, ni l'identifiant public, ni l'expiration absolue indépendante.
