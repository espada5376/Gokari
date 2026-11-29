
Voici le registre consolidé des arbitrages. Il distingue les décisions validées pour la spécification cible et les simplifications propres à la première livraison en 24 heures.
GOKARI — Registre consolidé des arbitrages
Version de travail · 28 novembre 2026 · Référence : spécification v0.4
1. Architecture et stack technique
Domaine	Décision retenue
Architecture	Monolithe modulaire
Frontend	React 19, TypeScript, Vite
Backend	Node.js, TypeScript, Express
Base de données	PostgreSQL
API	REST versionnée /api/v1
Contrat API	OpenAPI 3.1
Validation	Zod frontend et backend
Accès PostgreSQL	Knex.js
Sessions	express-session avec stockage PostgreSQL
Authentification	Sessions serveur et cookies sécurisés
Formulaires	React Hook Form
Données serveur	TanStack Query
État frontend	Hooks React et Context
Sécurité HTTP	Helmet
Tests	Vitest, Supertest, Playwright
Migrations	Knex migrations versionnées
Documentation API	OpenAPI 3.1

1.1 Frontend et composants
- shadcn/ui basé sur Radix UI et Tailwind CSS.
- Recharts pour les graphiques.
- TanStack Table pour les tableaux.
- date-fns et date-fns-tz pour les dates.
- Sonner pour les notifications temporaires.
- Lucide React pour les icônes.
- Inter comme police principale.
- Thème clair exclusivement.
- Interface sobre, professionnelle, responsive et peu chargée.
1.2 Architecture du code
Monorepo organisé comme suit :
gokari/
├── apps/
│   ├── frontend/
│   └── backend/
├── packages/
│   └── shared/
├── docs/
│   ├── specification/
│   ├── api/
│   └── architecture/
├── infrastructure/
│   └── scripts/
├── .github/
│   └── workflows/
├── package.json
└── README.md


- Gestion des workspaces avec npm Workspaces.
- Un package-lock.json à la racine.
- packages/shared contient uniquement les éléments réellement partagés.
- ESLint et Prettier pour la qualité et la cohérence du code.
- .env.example documente les variables sans contenir de secrets.
- .env est exclu de Git.
- Zod valide les variables backend au démarrage.
- Le backend refuse de démarrer si une variable obligatoire est absente ou invalide.
2. API, données et conventions techniques
2.1 Format des réponses API
Succès :
{
  "success": true,
  "data": {},
  "meta": null
}


Erreur :
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Message en français",
    "details": []
  },
  "meta": null
}


- Codes HTTP adaptés.
- Codes applicatifs stables.
- Messages en français.
- Détails de validation associés aux champs concernés.
- Aucune exposition des détails techniques.
- Identifiant de corrélation pour les erreurs.
- Métadonnées de pagination dans meta.
2.2 Pagination
- Pagination page et limit.
- Page initiale : 1.
- Limite par défaut : 20.
- Limite maximale : 100.
- Métadonnées : currentPage, pageSize, totalItems, totalPages.
- Paramètres invalides rejetés.
- Tri déterministe avec identifiant unique.
2.3 Recherche, filtres et tri
- Traitement côté backend.
- Champs autorisés explicitement définis par ressource.
- Filtres combinés par AND.
- Validation Zod.
- Tri sur liste blanche de colonnes.
- Filtres et tri appliqués avant pagination.
- Critères conservés entre les pages.
2.4 Identifiants et suppression
- UUID v4 pour les identifiants techniques.
- Références lisibles distinctes si nécessaire.
- Suppression définitive uniquement lorsque les règles métier l'autorisent.
- Archivage des produits utilisés.
- Désactivation des comptes et catégories lorsque nécessaire.
- Conservation des références historiques.
- Clés étrangères sans suppression en cascade pour les données métier historiques.
3. Sécurité, transactions et qualité
3.1 Transactions et concurrence
- PostgreSQL comme source de vérité.
- Transactions pour toutes les mutations métier critiques.
- Verrouillage des ressources concernées.
- Ordre global des verrous : Inventory → InventoryItem triés par ID croissant → Product triés par ID croissant.
- Stock jamais négatif.
- Quantités exactes, sans calcul flottant imprécis.
- Idempotence des opérations critiques.
- Aucun enregistrement partiel.
3.2 Stratégie de tests
Type	Outil ou méthode
Tests unitaires	Vitest
Tests d'intégration	Vitest et Supertest
Tests HTTP	Supertest
Tests PostgreSQL	Base de test réelle
Tests de concurrence	Connexions PostgreSQL réelles
Tests E2E	Playwright
CI	GitHub Actions

Objectifs de couverture :
- Services métier critiques : 90 %.
- Backend global : 80 %.
- Frontend global : 70 %.
- Sécurité et permissions : 100 % des scénarios identifiés.
- Transactions et concurrence : 100 % des scénarios critiques identifiés.
La couverture ne constitue pas, à elle seule, une preuve de qualité.
3.3 Qualité et sécurité du code
- GitHub Actions pour les contrôles automatisés.
- Dependabot pour les dépendances.
- GitHub CodeQL pour l'analyse statique de sécurité.
- ESLint et Prettier.
- Revue indépendante par Copilot CLI.
- Codex comme agent principal d'implémentation.
- Copilot CLI ne modifie pas les fichiers.
- Le développeur reste responsable de la décision de fusion.
4. Git, versionnement et releases
4.1 GitHub Flow
- main protégée.
- Branches feature/* et fix/*.
- Pull Request obligatoire.
- Interdiction des push directs sur main.
- GitHub Actions doit réussir avant fusion.
- Revue indépendante obligatoire.
- Conversations de revue résolues avant fusion.
- Historique protégé contre les réécritures forcées.
- Fusion par Squash ou Merge.
- Aucun déploiement de production sans validation humaine.
4.2 Versionnement
Semantic Versioning :
- MAJOR : rupture de compatibilité.
- MINOR : nouvelles fonctionnalités compatibles.
- PATCH : corrections compatibles.
Exemples : 0.1.0, 0.2.0, 0.2.1.
- Versions 0.x.y pendant le développement.
- Passage à 1.0.0 après décision explicite.
- Tags Git pour les releases.
- Release notes associées.
4.3 Gestion des releases
Trois catégories :
1. Développement : 0.x.y.
2. Release candidate : 0.x.y-rc.1.
3. Production : version officiellement approuvée.
Chaque release est liée à un tag, un changelog et au commit exact déployé.
4.4 Changelog
Convention Keep a Changelog, fichier CHANGELOG.md, rédigé en français :
- Added
- Changed
- Deprecated
- Removed
- Fixed
- Security
4.5 Suivi du projet
- GitHub Issues pour les tâches, anomalies et dette technique.
- GitHub Projects pour les priorités, statuts et progression.
- Labels par domaine.
- Milestones par version ou objectif.
- Pull Requests liées aux Issues.
5. Environnements et déploiement
5.1 Environnements
Quatre environnements distincts :
1. Local : PostgreSQL 16 installé sur le poste ou fourni par un service PostgreSQL externe.
2. Test : GitHub Actions.
3. Préproduction : Render et Cloudflare, avec données fictives.
4. Production : environnement réel.
Les bases et secrets sont séparés. Les données de production ne sont jamais copiées en préproduction.
5.2 Hébergement
Composant	Hébergement
Frontend	Cloudflare Pages
Backend	Render
PostgreSQL	Render
Code source	GitHub
CI/CD	GitHub Actions

Le VPS Linux est écarté.
5.3 Sécurité de déploiement
- CORS strict.
- Cookies cross-site SameSite=None et Secure.
- Protection CSRF.
- Connexion PostgreSQL sécurisée.
- Secrets backend conservés dans Render.
- Variables frontend limitées aux valeurs publiques.
- Aucun secret dans le frontend ou le build.
5.4 Processus de déploiement
1. Pull Request : tests et contrôles automatiques, aperçu frontend.
2. Fusion dans main : déploiement automatique en préproduction.
3. Smoke tests et validation humaine.
4. Déploiement explicite en production.
5. Health checks après déploiement.
6. Suspension ou rollback en cas d'anomalie.
5.5 Migrations de base de données
- Migrations Knex versionnées dans Git.
- Tests sur une base temporaire en CI.
- Exécution explicite au déploiement avant la nouvelle application.
- Pas de migration à chaque démarrage.
- Backup préalable et rollback documenté pour migration destructive.
- Échec de migration : déploiement interrompu.
6. Observabilité et maintenance
- Sentry pour le suivi des erreurs.
- Outils natifs Render et Cloudflare pour l'observabilité de l'infrastructure.
- Expurgation des données sensibles avant transmission à Sentry.
- Dependabot et CodeQL pour la sécurité.
- Logs structurés avec correlation ID.
- Documentation d'exploitation.
- Variables d'environnement validées au démarrage.
7. Interface et expérience utilisateur
- Interface professionnelle et sobre.
- Thème clair uniquement.
- Responsive desktop, tablette et mobile.
- Toutes les fonctionnalités métier essentielles accessibles sur mobile.
- Tableaux adaptés ou avec défilement horizontal maîtrisé.
- Confirmations contextuelles pour les opérations sensibles.
- Notifications temporaires avec Sonner.
- Alertes métier persistantes dans leur rubrique et sur le tableau de bord.
- Aucun centre de notifications général dans le MVP.
- Pas de notifications push navigateur.
- Pas de notifications métier par e-mail ou SMS dans le MVP.
- Les notifications techniques restent gérées par les exigences d'exploitation.
8. Gestion des erreurs et exports
8.1 Gestion des erreurs réseau
- Distinguer erreurs réseau, métier et validation.
- Préserver les formulaires après échec.
- Ne jamais afficher un succès sans confirmation backend.
- Pas de nouvelle tentative automatique pour les mutations sensibles.
- En cas de réponse perdue, vérifier l'opération via son mécanisme d'idempotence.
8.2 Exports CSV
- Génération côté backend.
- Vérification des permissions et filtres côté backend.
- Snapshot cohérent de la base.
- Limite de 10 000 lignes.
- Aucun export partiel au-delà de la limite.
- UTF-8 avec BOM.
- Séparateur ;.
- Neutralisation des cellules dangereuses pour éviter les formules CSV.
- Téléchargement direct, sans conservation durable sur le serveur.
- Audit de chaque export.
8.3 Formatage numérique
- Module partagé pour le formatage frontend.
- Virgule décimale.
- Espace comme séparateur de milliers.
- Suppression des zéros décimaux non significatifs.
- Aucune perte de précision.
- Valeur métier originale séparée de la valeur affichée.
- XOF comme devise fixe.
9. Documentation et décisions architecturales
Documentation obligatoire :
1. README.
2. Architecture.
3. Contrat API OpenAPI 3.1.
4. Exploitation : Render, Cloudflare, environnements et sauvegardes.
5. Développement : conventions, tests, migrations, GitHub Flow et Concord MCP.
Les décisions architecturales importantes sont documentées dans des ADR contenant contexte, options, décision et justification.

10. Organisation de la première livraison en 24 heures
Objectif de livraison — Validé
10.1 Objectif
Produire en 24 heures une première version de GOKARI :
- Présentable.
- Installable et exécutable.
- Accessible pour des tests fonctionnels.
- Déployée en ligne en préproduction, puis publiée après validation humaine.
- Potentiellement proche du MVP complet si le temps et la qualité le permettent.
Le MVP complet reste un objectif souhaité, pas une obligation au détriment de la fiabilité.
10.2 Périmètre prioritaire
Les fonctionnalités prioritaires sont :
1. Authentification ADMIN et GESTIONNAIRE.
2. Gestion des catégories.
3. Gestion des unités.
4. Création et consultation des produits.
5. Entrées, sorties et ajustements de stock.
6. Historique des mouvements.
7. Tableau de bord avec indicateurs essentiels.
8. Déploiement accessible en ligne.
Les inventaires, alertes avancées, rapports CSV et fonctionnalités avancées d'exploitation seront intégrés si le temps le permet. Sinon, ils seront reportés.
10.3 Ordre d'implémentation
Codex développera par tranches verticales :
Ordre	Tranche
1	Monorepo, configuration et PostgreSQL
2	Authentification et rôles
3	Catégories et unités
4	Produits
5	Mouvements et calcul transactionnel du stock
6	Historique et tableau de bord
7	Tests, corrections et déploiement

Chaque tranche doit être testée avant de commencer la suivante.
10.4 Qualité non négociable
Une fonctionnalité ne peut pas être déclarée terminée si son parcours essentiel n'est pas fonctionnel et testé.

En particulier :
- Une sortie ne doit jamais rendre le stock négatif.
- Deux opérations concurrentes ne doivent pas corrompre le stock.
- Les mouvements doivent être conservés.
- Les permissions doivent être appliquées côté backend.
- Les opérations critiques doivent être transactionnelles.
- Une fonctionnalité insuffisamment testée doit être reportée.
La qualité prime sur le nombre de fonctionnalités livrées.
11. Délégation à Codex et contrôle par Copilot
11.1 Codex — Agent principal d'implémentation
Codex reçoit une autonomie d'implémentation encadrée.

Il est autorisé à :
- Créer et modifier les fichiers nécessaires dans le workspace GOKARI.
- Installer les dépendances validées.
- Créer les migrations de base de données.
- Développer le frontend et le backend.
- Implémenter les fonctionnalités.
- Exécuter les tests.
- Corriger les anomalies détectées.
- Préparer la documentation technique.
Ses limites :
- Respect strict de la spécification v0.4 et des décisions validées.
- Aucune décision métier improvisée.
- Toute ambiguïté doit être signalée.
- Aucune modification de .concord ou concord.db.
- Aucune fusion autonome dans main.
- Aucun déploiement en production sans validation humaine.
11.2 Copilot CLI — Relecteur indépendant
Copilot CLI est chargé de :
- Examiner les changements réalisés par Codex.
- Vérifier leur conformité à la spécification.
- Rechercher les erreurs métier et techniques.
- Examiner la sécurité, les permissions et les transactions.
- Vérifier les tests et signaler les scénarios manquants.
- Produire des observations indépendantes.
Copilot CLI ne dispose d'aucun droit de modification des fichiers.

Le développeur reste responsable de la décision finale de fusion.
11.3 GitHub Actions
GitHub Actions exécute automatiquement les contrôles définis :
- Vérification TypeScript.
- Lint.
- Tests unitaires.
- Tests d'intégration.
- Tests de sécurité et contrôles CodeQL.
- Vérifications de build.
Une Pull Request ne peut être fusionnée si les contrôles obligatoires échouent.
12. Livrables obligatoires de Codex
Codex devra remettre quatre éléments.

12.1 Application
- Frontend fonctionnel.
- Backend fonctionnel.
- PostgreSQL intégré.
- Authentification et autorisations opérationnelles.
- Parcours métier prioritaire utilisable.
12.2 Preuves de qualité
- Tests exécutés.
- Résultats réels.
- Couverture obtenue.
- Anomalies restantes.
- Limites connues.
- Fonctionnalités non terminées.
12.3 Documentation
- Installation locale.
- Configuration des variables d'environnement.
- Démarrage du projet.
- Initialisation du compte ADMIN.
- Exécution des tests.
- Procédure de déploiement.
- Parcours de démonstration.
12.4 Rapport final

Chaque fonctionnalité devra être classée dans l'une des catégories suivantes :
- TERMINÉE ET TESTÉE.
- PARTIELLEMENT IMPLÉMENTÉE.
- NON IMPLÉMENTÉE.
- BLOQUÉE.
Aucune fonctionnalité ne devra être présentée comme terminée sans preuve suffisante.
13. Démonstration de GOKARI
13.1 Scénario officiel
La démonstration devra permettre d'effectuer le parcours suivant :
1. Connexion ADMIN.
2. Création d'un compte GESTIONNAIRE.
3. Création d'une catégorie.
4. Création d'une unité personnalisée.
5. Création d'un produit.
6. Enregistrement d'une entrée de stock.
7. Enregistrement d'une sortie.
8. Vérification de la quantité restante.
9. Consultation de l'historique des mouvements.
10. Connexion avec le GESTIONNAIRE.
11. Vérification de ses permissions.
12. Consultation du tableau de bord.
13.2 Données de démonstration
Un mécanisme de seed est retenu pour les environnements :
- Local.
- Test.
- Préproduction.
Il devra :
- Créer des données fictives reproductibles.
- Pouvoir être exécuté plusieurs fois sans créer de doublons.
- Refuser explicitement son exécution en production.
- Ne jamais créer un compte ADMIN de production avec un mot de passe prédéfini.
- Maintenir une séparation stricte entre les données fictives et les données réelles.
Le premier ADMIN de production sera créé par la procédure technique sécurisée définie dans la section 3.
14. Simplifications spécifiques à la première livraison
Ces décisions réduisent le temps et les coûts de la première version. Elles ne suppriment pas les exigences correspondantes de la spécification cible.
Élément	Décision pour la première livraison
Hébergement	Render et Cloudflare
Sauvegardes	Utiliser uniquement les sauvegardes PostgreSQL natives de Render si disponibles dans le forfait
Sauvegardes externes	Aucun service externe payant
pg_dump automatisé	Non développé pour cette livraison
Restauration	Procédure et limites documentées
Stockage de fichiers	Exclu
Images produits	Exclues
Cloudflare R2	Non intégré
Notifications push	Exclues
Notifications métier e-mail/SMS	Exclues
Centre général de notifications	Exclu
Thème sombre	Exclu
Fonctionnalités décoratives	Non prioritaires

Les exigences complètes de sauvegarde, de restauration et d'exploitation de la v0.4 restent applicables à la version cible.

Les objectifs RPO 24 heures et RTO 8 heures ne seront pas déclarés atteints sans vérification effective.
15. Décisions de validation et de publication
Le processus de livraison est le suivant :
1. Codex implémente.
2. Codex exécute les tests.
3. Copilot CLI réalise une revue indépendante.
4. Les anomalies bloquantes sont corrigées.
5. GitHub Actions vérifie les changements.
6. Le développeur décide de la fusion.
7. Le projet est déployé en préproduction.
8. Les smoke tests sont exécutés.
9. Le scénario officiel de démonstration est vérifié.
10. Le développeur autorise ou refuse la publication en production.
La production ne sert jamais d'environnement de test.

16. État consolidé des décisions
Bilan des arbitrages
Architecture et stack
Validées


API, données et sécurité
Validées


Git, releases et CI/CD
Validés


Tests et contrôle qualité
Validés


Hébergement et déploiement
Validés


Délégation à Codex
Validée


Revue indépendante Copilot
Validée


Livraison en 24 heures
Validée


Scénario de démonstration
Validé


Réduction des coûts initiaux
Validée


Conclusion : les arbitrages techniques et organisationnels nécessaires à la préparation du développement sont consolidés. La référence fonctionnelle demeure la spécification v0.4, avec ses décisions métier et ses exigences de sécurité.

Le périmètre de 24 heures constitue une première livraison accélérée, et non une autorisation de contourner les exigences métier.

