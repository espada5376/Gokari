# GOKARI
## Spécification fonctionnelle — Version 0.4

**Statut :** Version de travail consolidée — en cours de validation  
**Version :** 0.4  
**Date de rédaction :** 28 novembre 2026  
**Produit :** GOKARI  
**Périmètre :** MVP — Gestion professionnelle des stocks

---

# Historique du document

| Version | Description |
|---|---|
| 0.1 | Première définition fonctionnelle du produit |
| 0.2 | Enrichissement des règles métier et de la gestion des stocks |
| 0.3 | Consolidation fonctionnelle et ajout des alertes, tableaux de bord, rapports et paramètres |
| 0.4 | Consolidation des versions 0.1 à 0.3 et intégration des décisions validées pendant les revues de cohérence et de lacunes |

# Statut et portée normative

Cette version 0.4 constitue une consolidation de travail.

Elle n'est pas encore considérée comme la spécification normative définitive du MVP et ne constitue pas une autorisation de commencer le développement.

Une section devient validée uniquement après approbation explicite de l'utilisateur. Les points non résolus doivent rester identifiés comme ouverts et ne doivent pas être transformés en exigences implicites.

# Sources de référence

La rédaction de cette version repose exclusivement sur :

- GOKARI — Spécification v0.1 ;
- GOKARI — Spécification v0.2 ;
- GOKARI — Spécification v0.3 ;
- Le document d'exigences transversales ;
- Les amendements et décisions explicitement validés pendant les revues de cohérence et de lacunes.

Les documents v1.0, v1.1 de Codex et v1.2 sont exclus du corpus de référence.

Les décisions validées pendant les revues constituent des amendements à intégrer au corpus initial. Elles ne doivent pas être présentées comme faisant partie du contenu original des versions v0.1 à v0.3.

---

# 1. Présentation générale

## 1.1. Présentation du produit

GOKARI est une application de gestion de stock destinée aux commerces de détail, aux petites entreprises de distribution et aux petites structures disposant de stocks, de dépôts ou de réserves.

L'application permet de gérer les produits, de suivre les mouvements de stock, de contrôler les quantités disponibles, de réaliser des inventaires physiques et de consulter l'historique des opérations.

GOKARI vise à fournir des informations opérationnelles fiables et une traçabilité cohérente des opérations liées aux stocks.

## 1.2. Objectifs du produit

Les objectifs principaux de GOKARI sont les suivants :

- Centraliser les informations relatives aux produits et aux stocks.
- Enregistrer et suivre les entrées, les sorties et les ajustements de stock.
- Garantir la cohérence entre les mouvements enregistrés et les quantités disponibles.
- Préserver un historique fiable et consultable des opérations.
- Signaler les situations de stock faible et de rupture.
- Organiser les inventaires physiques et contrôler leur validation.
- Fournir des indicateurs et des rapports permettant de suivre l'activité.
- Assurer la traçabilité des opérations sensibles et des actions des utilisateurs.

## 1.3. Principes directeurs

GOKARI repose sur les principes suivants :

**Simplicité d'utilisation :** l'interface doit permettre aux utilisateurs d'effectuer les opérations courantes sans complexité inutile.

**Fiabilité métier :** les règles de gestion du stock doivent être appliquées de manière cohérente et systématique.

**Intégrité des données :** aucune opération ne doit laisser le système dans un état partiellement enregistré ou incohérent.

**Traçabilité :** les opérations métier et les événements de sécurité doivent être conservés et consultables selon les permissions applicables.

**Séparation des responsabilités :** certaines opérations, notamment la validation d'un inventaire, nécessitent l'intervention d'un utilisateur différent de son créateur.

**Sécurité :** les accès, les sessions, les opérations sensibles et les données doivent être protégés conformément aux exigences définies dans cette spécification.

## 1.4. Positionnement fonctionnel

GOKARI est un outil spécialisé dans la gestion des stocks.

Le MVP ne cherche pas à couvrir l'ensemble des fonctionnalités d'un ERP généraliste. Son périmètre est volontairement limité aux besoins essentiels de gestion, de contrôle et de suivi des stocks.

---

# 2. Périmètre fonctionnel du MVP

## 2.1. Public cible

La cible prioritaire comprend :

- Les commerces de détail ;
- Les petites entreprises de distribution.

La cible secondaire comprend :

- Les dépôts ;
- Les réserves ;
- Les petites structures de stockage.

L'application doit pouvoir être utilisée aussi bien individuellement qu'en équipe.

## 2.2. Fonctionnalités incluses

Le MVP couvre les domaines fonctionnels suivants :

1. Gestion des utilisateurs, des rôles et des comptes.
2. Authentification, sessions et sécurité des accès.
3. Gestion des produits.
4. Gestion des catégories.
5. Gestion des unités de mesure.
6. Gestion des mouvements de stock.
7. Gestion des inventaires physiques.
8. Gestion des alertes de stock.
9. Tableau de bord.
10. Consultation et exportation des rapports.
11. Gestion des paramètres de l'installation.
12. Traçabilité et journal d'audit.
13. Sauvegardes, restauration et exigences d'exploitation.
14. Protection et gestion des données personnelles.

## 2.3. Rôles utilisateurs

Le MVP comporte exactement deux rôles :

- **ADMIN** : responsable de l'administration et de la configuration de l'installation GOKARI.
- **GESTIONNAIRE** : utilisateur chargé des opérations courantes de gestion des stocks selon les permissions définies.

Un seul compte ADMIN est autorisé dans le MVP.

Seul l'ADMIN peut créer les comptes GESTIONNAIRE. Aucune inscription publique n'est prévue.

Les responsabilités et permissions détaillées de chaque rôle sont définies dans les sections consacrées aux utilisateurs et aux fonctionnalités métier.

## 2.4. Limites du MVP

GOKARI ne constitue pas un ERP généraliste.

Les fonctionnalités qui ne sont pas explicitement incluses dans le périmètre fonctionnel validé du MVP ne doivent pas être considérées comme acquises.

Toute extension fonctionnelle devra faire l'objet d'une décision distincte et d'une évolution documentée de la spécification.

# GOKARI
## Spécification fonctionnelle — Version 0.4

**Statut :** Version de travail consolidée — en cours de validation  
**Version :** 0.4  
**Date :** 28 novembre 2026  
**Périmètre :** MVP — Gestion professionnelle des stocks

---

# Historique du document

| Version | Description |
|---|---|
| 0.1 | Première définition fonctionnelle du produit |
| 0.2 | Enrichissement des règles métier et de la gestion des stocks |
| 0.3 | Consolidation fonctionnelle et ajout des alertes, tableaux de bord, rapports et paramètres |
| 0.4 | Consolidation des versions 0.1 à 0.3 et intégration des décisions validées pendant les revues de cohérence et de lacunes |

# Statut et portée normative

Cette version 0.4 constitue une consolidation de travail.

Elle n'est pas encore considérée comme la spécification normative définitive du MVP et ne constitue pas une autorisation de commencer le développement.

Une section devient validée uniquement après approbation explicite de l'utilisateur. Les points non résolus doivent rester identifiés comme ouverts.

# Sources de référence

La rédaction repose exclusivement sur :

- GOKARI — Spécification v0.1 ;
- GOKARI — Spécification v0.2 ;
- GOKARI — Spécification v0.3 ;
- Le document d'exigences transversales ;
- Les amendements et décisions explicitement validés pendant les revues de cohérence et de lacunes.

Les documents v1.0, v1.1 de Codex et v1.2 sont exclus du corpus de référence.

Les décisions validées pendant les revues constituent des amendements au corpus initial.

---

# 1. Présentation générale

## 1.1. Présentation du produit

GOKARI est une application de gestion de stock destinée aux commerces de détail, aux petites entreprises de distribution et aux petites structures disposant de stocks, de dépôts ou de réserves.

L'application permet de gérer les produits, de suivre les mouvements de stock, de contrôler les quantités disponibles, de réaliser des inventaires physiques et de consulter l'historique des opérations.

GOKARI vise à fournir des informations opérationnelles fiables et une traçabilité cohérente des opérations liées aux stocks.

## 1.2. Objectifs du produit

Les objectifs principaux de GOKARI sont les suivants :

- Centraliser les informations relatives aux produits et aux stocks.
- Enregistrer et suivre les entrées, les sorties et les ajustements de stock.
- Garantir la cohérence entre les mouvements enregistrés et les quantités disponibles.
- Préserver un historique fiable et consultable des opérations.
- Signaler les situations de stock faible et de rupture.
- Organiser les inventaires physiques et contrôler leur validation.
- Fournir des indicateurs et des rapports permettant de suivre l'activité.
- Assurer la traçabilité des opérations sensibles et des actions des utilisateurs.

## 1.3. Principes directeurs

**Simplicité d'utilisation :** l'interface doit permettre aux utilisateurs d'effectuer les opérations courantes sans complexité inutile.

**Fiabilité métier :** les règles de gestion du stock doivent être appliquées de manière cohérente et systématique.

**Intégrité des données :** aucune opération ne doit laisser le système dans un état partiellement enregistré ou incohérent.

**Traçabilité :** les opérations métier et les événements de sécurité doivent être conservés et consultables selon les permissions applicables.

**Séparation des responsabilités :** certaines opérations, notamment la validation d'un inventaire, nécessitent l'intervention d'un utilisateur différent de son créateur.

**Sécurité :** les accès, les sessions, les opérations sensibles et les données doivent être protégés conformément aux exigences définies dans cette spécification.

## 1.4. Positionnement fonctionnel

GOKARI est un outil spécialisé dans la gestion des stocks.

Le MVP ne cherche pas à couvrir l'ensemble des fonctionnalités d'un ERP généraliste. Son périmètre est volontairement limité aux besoins essentiels de gestion, de contrôle et de suivi des stocks.

---

# 2. Périmètre fonctionnel du MVP

## 2.1. Public cible

La cible prioritaire comprend :

- Les commerces de détail ;
- Les petites entreprises de distribution.

La cible secondaire comprend :

- Les dépôts ;
- Les réserves ;
- Les petites structures de stockage.

L'application doit pouvoir être utilisée aussi bien individuellement qu'en équipe.

## 2.2. Fonctionnalités incluses

Le MVP couvre les domaines fonctionnels suivants :

1. Gestion des utilisateurs, des rôles et des comptes.
2. Authentification, sessions et sécurité des accès.
3. Gestion des produits.
4. Gestion des catégories.
5. Gestion des unités de mesure.
6. Gestion des mouvements de stock.
7. Gestion des inventaires physiques.
8. Gestion des alertes de stock.
9. Tableau de bord.
10. Consultation et exportation des rapports.
11. Gestion des paramètres de l'installation.
12. Traçabilité et journal d'audit.
13. Sauvegardes, restauration et exigences d'exploitation.
14. Protection et gestion des données personnelles.

## 2.3. Rôles utilisateurs

Le MVP comporte exactement deux rôles :

- **ADMIN** : responsable de l'administration et de la configuration de l'installation GOKARI.
- **GESTIONNAIRE** : utilisateur chargé des opérations courantes de gestion des stocks selon les permissions définies.

Un seul compte ADMIN est autorisé dans le MVP.

Seul l'ADMIN peut créer les comptes GESTIONNAIRE. Aucune inscription publique n'est prévue.

## 2.4. Limites du MVP

GOKARI ne constitue pas un ERP généraliste.

Les fonctionnalités qui ne sont pas explicitement incluses dans le périmètre fonctionnel validé du MVP ne doivent pas être considérées comme acquises.

Toute extension fonctionnelle devra faire l'objet d'une décision distincte et d'une évolution documentée de la spécification.

---

# 3. Utilisateurs, rôles et sécurité des comptes

## 3.1. Rôles et principes d'administration

GOKARI comporte exactement deux rôles utilisateurs :

- ADMIN ;
- GESTIONNAIRE.

Un seul compte ADMIN est autorisé pendant toute la durée de fonctionnement normale du MVP.

L'ADMIN est le seul utilisateur habilité à créer les comptes GESTIONNAIRE.

Aucune inscription publique et aucune création d'un deuxième compte ADMIN ne sont autorisées.

Le premier compte ADMIN est initialisé par une procédure technique sécurisée, conformément aux exigences d'initialisation du système.

L'ADMIN ne peut pas désactiver son propre compte depuis l'application.

Le système doit empêcher toute opération susceptible de désactiver ou de supprimer l'unique compte ADMIN actif.

## 3.2. Gestion des comptes GESTIONNAIRE

### 3.2.1. Création

Seul l'ADMIN peut créer un compte GESTIONNAIRE.

La création d'un compte comprend :

- Un nom complet obligatoire ;
- Un username obligatoire et unique ;
- Un email facultatif ;
- Un numéro de téléphone facultatif ;
- Un mot de passe temporaire généré par le système.

Le compte est initialement créé avec le statut ACTIVE et l'indicateur `must_change_password` activé.

Le changement du mot de passe temporaire est obligatoire avant l'accès normal aux fonctionnalités de l'application.

### 3.2.2. Statut des comptes

Chaque compte possède un statut :

- `ACTIVE` ;
- `DISABLED`.

L'ADMIN peut désactiver ou réactiver un compte GESTIONNAIRE.

La désactivation :

- Empêche toute nouvelle authentification ;
- Révoque toutes les sessions actives du compte ;
- Préserve le compte et son historique ;
- Préserve les mouvements, inventaires et opérations associés.

La désactivation ne supprime aucune donnée métier ou historique.

Un compte désactivé peut être réactivé par l'ADMIN.

### 3.2.3. Suppression des comptes

La suppression définitive d'un compte GESTIONNAIRE est interdite dans le MVP.

Le compte doit être désactivé plutôt que supprimé.

L'unique compte ADMIN ne peut être ni supprimé ni désactivé depuis l'application.

## 3.3. Initialisation du premier ADMIN

Le premier compte ADMIN est créé par une commande technique sécurisée.

La procédure doit :

1. Vérifier qu'aucun compte ADMIN n'existe déjà.
2. Garantir une création atomique du compte.
3. Générer un mot de passe temporaire sécurisé.
4. Initialiser les exigences de changement du mot de passe.
5. Imposer la configuration du MFA TOTP.
6. Enregistrer les événements d'initialisation dans le journal d'audit sans y exposer de secret.

Une seconde exécution de l'initialisation ne doit pas créer un autre compte ADMIN ni réinitialiser silencieusement les données existantes.

Les exigences détaillées d'initialisation sont également définies dans la section consacrée aux paramètres et à l'exploitation.

## 3.4. Mots de passe

### 3.4.1. Politique de sécurité

Les mots de passe doivent respecter les règles suivantes :

- Longueur minimale de 12 caractères.
- Vérification contre une liste de mots de passe courants ou compromis.
- Les phrases de passe et les espaces sont autorisés.
- Aucune règle artificielle de composition obligatoire n'est imposée.
- Aucune troncature du mot de passe n'est autorisée.
- Le mot de passe courant ne peut pas être réutilisé lors de son changement.
- La validation est effectuée côté backend.

Les mots de passe sont stockés exclusivement sous forme de condensats cryptographiques produits avec Argon2id.

Ils ne sont jamais stockés en clair.

Les paramètres d'Argon2id doivent être ajustés pour garantir une résistance adaptée aux capacités matérielles de l'environnement d'exploitation.

### 3.4.2. Mots de passe temporaires

Les mots de passe temporaires :

- Sont générés de manière cryptographiquement aléatoire.
- Expirent après 24 heures.
- Pour un compte GESTIONNAIRE créé ou réinitialisé par l'ADMIN, ne peuvent être utilisés qu'une seule fois.
- Pour le mot de passe initial de l'ADMIN, peuvent être utilisés lors de trois connexions réussies au maximum ; ils expirent après la troisième.
- Ne sont jamais stockés en clair.
- Doivent être remplacés obligatoirement à la première connexion.

Le mot de passe temporaire initial de l'ADMIN est présenté une seule fois immédiatement après son initialisation. Son remplacement par un mot de passe définitif l'invalide immédiatement, même si les trois connexions n'ont pas été utilisées.

Sa transmission à l'utilisateur concerné s'effectue par un canal externe sécurisé.

Aucun service intégré d'envoi d'email ou de SMS n'est prévu dans le MVP.

Si le mot de passe temporaire est perdu après son affichage, l'ADMIN doit en générer un nouveau. L'ancien devient immédiatement invalide.

Le nouveau mot de passe temporaire est affiché une seule fois et expire après 24 heures ; il reste à usage unique pour les comptes GESTIONNAIRE.

Si un mot de passe temporaire expire, l'utilisateur doit contacter l'ADMIN pour en obtenir un nouveau.

### 3.4.3. Changement et réinitialisation

L'utilisateur peut changer son propre mot de passe.

L'ADMIN peut réinitialiser le mot de passe d'un GESTIONNAIRE.

Après une réinitialisation :

- Un nouveau mot de passe temporaire est généré.
- Le mot de passe précédent devient inutilisable.
- Toutes les sessions antérieures du compte sont révoquées.
- Le changement du mot de passe est obligatoire à la prochaine connexion.
- L'opération est enregistrée dans le journal d'audit.

### 3.4.4. Protection contre les tentatives de connexion

Le système applique une limitation des tentatives de connexion.

La limite est fixée à 30 tentatives échouées par adresse IP sur une fenêtre glissante de 15 minutes.

Au-delà de cette limite, l'adresse IP fait l'objet d'une limitation temporaire.

Le système ne verrouille pas automatiquement un compte utilisateur en raison des tentatives échouées.

Les messages d'erreur d'authentification restent génériques et ne révèlent pas si un username existe.

Les tentatives échouées et les mesures de limitation sont journalisées.

## 3.5. Authentification multifacteur (MFA)

### 3.5.1. Exigences générales

Le MFA repose sur TOTP.

Il est :

- Obligatoire pour l'ADMIN ;
- Facultatif pour les GESTIONNAIRES.

L'ADMIN doit configurer et activer son MFA avant d'accéder normalement à l'application.

Le système doit être compatible avec les applications d'authentification courantes, notamment Google Authenticator et Aegis.

### 3.5.2. Configuration TOTP

La configuration comprend :

1. La génération d'un secret TOTP.
2. La présentation d'un QR code permettant son enregistrement.
3. La vérification d'un premier code valide.
4. L'activation du MFA uniquement après validation du code.

La tolérance temporelle est limitée à ±30 secondes.

Le système doit limiter les tentatives de vérification et interdire la réutilisation d'un même code TOTP déjà accepté.

Le secret TOTP est chiffré au repos et ne doit jamais apparaître dans les journaux.

### 3.5.3. Codes de récupération

Lors de la configuration du MFA, le système génère 10 codes de récupération.

Chaque code possède au moins 128 bits d'entropie.

Les règles suivantes s'appliquent :

- Les codes sont affichés une seule fois.
- Ils doivent être conservés par l'utilisateur dans un emplacement sécurisé.
- Seules leurs empreintes cryptographiques sont stockées.
- Chaque code ne peut être utilisé qu'une seule fois.
- L'utilisation d'un code doit être enregistrée dans le journal d'audit.
- La régénération d'une série invalide immédiatement tous les anciens codes.
- La régénération exige une authentification MFA valide.

### 3.5.4. Perte totale des moyens MFA de l'ADMIN

Si l'ADMIN perd son dispositif TOTP et tous ses codes de récupération, la récupération suit une procédure technique sécurisée extérieure à l'interface GOKARI.

Cette procédure exige :

- Une authentification de l'opérateur technique ;
- Une autorisation explicite ;
- Une intervention documentée ;
- Une journalisation sécurisée de l'opération.

Aucun ADMIN secondaire ne peut être créé pour contourner cette procédure.

Aucune désactivation automatique du MFA n'est autorisée.

## 3.6. Gestion des sessions

### 3.6.1. Durée de validité

Chaque session possède deux limites d'expiration indépendantes :

- Une expiration absolue de 12 heures à partir de sa création ;
- Une expiration après 30 minutes d'inactivité.

L'activité de l'utilisateur réinitialise uniquement le délai d'inactivité.

Elle ne prolonge jamais la durée absolue de 12 heures.

Après expiration, l'utilisateur doit s'authentifier de nouveau pour créer une nouvelle session.

### 3.6.2. Protection des sessions

Les sessions sont protégées par un cookie respectant les caractéristiques suivantes :

- `HttpOnly` ;
- `Secure` en production ;
- Protection contre les attaques CSRF.

Les sessions sont indépendantes.

Plusieurs sessions simultanées par utilisateur sont autorisées sans limite spécifique dans le MVP.

### 3.6.3. Révocation

Les sessions sont automatiquement révoquées dans les cas suivants :

- Désactivation du compte ;
- Réinitialisation du mot de passe.

L'ADMIN peut consulter les sessions actives des GESTIONNAIRES et révoquer individuellement celles qu'il juge suspectes.

Il peut consulter :

- L'utilisateur concerné ;
- La date de connexion ;
- La date de dernière activité ;
- L'adresse IP ;
- Le navigateur utilisé.

Chaque utilisateur peut consulter et révoquer ses propres sessions.

L'ADMIN peut également consulter ses propres sessions et révoquer celles qu'il ne reconnaît pas, à l'exception de la session actuellement utilisée.

La révocation de toutes les sessions ADMIN est possible lors d'une réinitialisation de mot de passe ou d'une intervention technique sécurisée.

Les métadonnées des sessions expirées ou révoquées sont conservées pendant 90 jours.

### 3.6.4. Expiration d'une session

Lorsqu'une session expire, l'utilisateur est redirigé vers l'authentification lors de sa prochaine action nécessitant une session valide.

Un message explicite signale l'expiration.

Toute opération qui n'a pas été confirmée comme enregistrée doit être signalée à l'utilisateur comme non enregistrée.

## 3.7. Profil utilisateur

### 3.7.1. Informations du profil

Chaque utilisateur possède les informations suivantes :

- Nom complet : obligatoire ;
- Username : obligatoire ;
- Email : facultatif ;
- Numéro de téléphone : facultatif ;
- Rôle : défini par le système ;
- Statut du compte : défini par le système.

### 3.7.2. Modifications autorisées

Chaque utilisateur peut modifier :

- Son nom complet ;
- Son adresse email ;
- Son numéro de téléphone.

Le username est immuable après création.

Le rôle et le statut du compte ne peuvent pas être modifiés directement par l'utilisateur.

La modification du nom complet ne nécessite pas de vérification supplémentaire.

La modification de l'email ou du numéro de téléphone exige la saisie du mot de passe courant.

Pour l'ADMIN, cette opération exige également une validation TOTP.

Les coordonnées email et téléphone ne font pas l'objet d'une vérification de propriété dans le MVP.

L'ADMIN peut consulter les informations de profil des GESTIONNAIRES dans le cadre de l'administration des comptes.

Les GESTIONNAIRES peuvent consulter et modifier uniquement leur propre profil. Ils ne peuvent pas consulter les informations privées des autres utilisateurs.

## 3.8. Règles de validation des usernames

Le username doit respecter les règles suivantes :

- Longueur comprise entre 3 et 30 caractères.
- Lettres ASCII, chiffres, points, tirets et underscores uniquement.
- Aucun espace interne.
- Ne commence pas et ne se termine pas par un point, un tiret ou un underscore.
- Les espaces périphériques sont supprimés avant validation.
- Les accents et caractères spéciaux sont interdits.
- L'authentification est insensible à la casse.
- La forme originale du username est conservée pour son affichage.

Le username doit être unique.

Les usernames suivants sont réservés aux comptes GESTIONNAIRE :

- admin ;
- administrator ;
- root ;
- system ;
- support ;
- help ;
- security ;
- null ;
- undefined ;
- api.

Le premier ADMIN peut utiliser un username réservé si la procédure technique sécurisée d'initialisation le prévoit.

Toute correction exceptionnelle d'un username doit être documentée et enregistrée dans un journal technique sécurisé.

## 3.9. Journal d'audit et traçabilité des comptes

Toutes les opérations sensibles liées aux comptes et à la sécurité doivent être journalisées.

Cela comprend notamment :

- Création de compte ;
- Désactivation et réactivation ;
- Connexions réussies et échouées ;
- Déconnexions ;
- Verrouillages et limitations de tentatives ;
- Révocation de sessions ;
- Changement et réinitialisation de mots de passe ;
- Configuration et activation du MFA ;
- Désactivation du MFA lorsqu'elle est autorisée ;
- Utilisation et régénération des codes de récupération ;
- Modification du profil ;
- Refus liés aux permissions ou aux contrôles de sécurité.

Chaque événement contient au minimum :

- L'acteur, lorsqu'il est identifiable ;
- Le type d'opération ;
- La ressource concernée ;
- Le résultat de l'opération ;
- La date et l'heure UTC ;
- Les données pertinentes permettant de comprendre l'événement.

Les tentatives refusées doivent également être journalisées, même lorsqu'aucune transaction métier n'est validée.

Les événements sont conservés dans un journal d'audit append-only.

Le rôle applicatif ne dispose d'aucun privilège de modification ou de suppression des événements d'audit au niveau PostgreSQL.

Aucune purge automatique des événements d'audit n'est autorisée pendant la durée de vie de l'installation.

Les journaux techniques restent distincts du journal d'audit.

Les opérations métier et leurs événements d'audit associés doivent être atomiques : si l'enregistrement obligatoire de l'audit échoue, la mutation métier correspondante doit être annulée.

## 3.10. Protection des informations sensibles

Les éléments suivants ne doivent jamais être enregistrés en clair dans les journaux applicatifs ou d'audit :

- Mots de passe ;
- Mots de passe temporaires ;
- Codes OTP ;
- Secrets TOTP ;
- Codes de récupération MFA ;
- Jetons et cookies de session ;
- Clés API et secrets de configuration ;
- Requêtes complètes contenant des informations d'authentification.

Les données sensibles doivent être exclues ou expurgées des traces techniques.

Aucun utilisateur, y compris l'ADMIN, ne peut consulter directement les mots de passe, secrets TOTP, codes de récupération ou jetons de session en clair.

## 3.11. Conservation des données personnelles

Les comptes désactivés conservent leur identité et leur historique métier.

Les données personnelles nécessaires à la traçabilité des mouvements, des inventaires et des opérations sensibles sont conservées tant que l'installation GOKARI existe.

Les données facultatives, notamment l'email et le numéro de téléphone, peuvent être modifiées dans le cadre des procédures administratives autorisées, sans altérer les événements historiques.

Les adresses IP et informations de navigateur des sessions expirées ou révoquées sont conservées pendant 90 jours.

Les données techniques de sécurité suivent une politique de conservation distincte, documentée et limitée à leur finalité.

Aucune suppression automatique ne doit détruire les éléments nécessaires à l'audit ou à la traçabilité métier.

Les obligations légales applicables de conservation ou de suppression doivent être prises en compte.

## 3.12. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Créer un compte GESTIONNAIRE | Autorisé | Interdit |
| Créer un compte ADMIN | Interdit depuis l'application | Interdit |
| Désactiver un GESTIONNAIRE | Autorisé | Interdit |
| Réactiver un GESTIONNAIRE | Autorisé | Interdit |
| Supprimer définitivement un compte | Interdit | Interdit |
| Modifier son propre profil | Autorisé | Autorisé |
| Modifier le profil d'un GESTIONNAIRE | Autorisé dans le cadre administratif | Interdit |
| Consulter les profils GESTIONNAIRES | Autorisé | Interdit |
| Consulter ses propres sessions | Autorisé | Autorisé |
| Révoquer ses propres sessions | Autorisé | Autorisé |
| Consulter les sessions des GESTIONNAIRES | Autorisé | Interdit |
| Révoquer une session GESTIONNAIRE | Autorisé | Interdit |
| Consulter le journal global d'audit | Autorisé | Interdit |
| Modifier ou supprimer le journal d'audit | Interdit | Interdit |

**Principe de sécurité :** les permissions sont toujours contrôlées côté backend. Une restriction de l'interface ne constitue jamais une protection suffisante.

---

# Fin de la section 3

# 4. Gestion des produits

## 4.1. Présentation générale

Le module de gestion des produits permet aux utilisateurs autorisés de créer, consulter, modifier, archiver et réactiver les produits suivis dans GOKARI.

Chaque produit représente un article dont le stock est suivi individuellement.

La gestion des produits repose sur les principes suivants :

- Chaque produit possède un identifiant technique unique.
- Chaque produit possède un SKU unique et immuable.
- Chaque produit appartient à une catégorie.
- Chaque produit utilise une unité de mesure.
- La quantité disponible est gérée exclusivement par les mouvements de stock et les ajustements d'inventaire validés.
- Les informations historiques doivent rester consultables même lorsque le produit est archivé.

## 4.2. Informations d'un produit

Chaque produit possède les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant technique UUID généré automatiquement |
| Nom | Oui | Nom descriptif du produit |
| SKU | Oui | Référence unique et immuable du produit |
| Description | Non | Description complémentaire |
| Catégorie | Oui | Catégorie active associée au produit |
| Unité | Oui | Unité de mesure associée au produit |
| Seuil minimal | Non | Quantité minimale déclenchant une alerte de stock faible |
| Quantité disponible | Oui | Quantité résultant des mouvements et ajustements validés |
| Statut | Oui | ACTIVE ou ARCHIVED |
| Date de création | Oui | Date et heure de création en UTC |
| Date de dernière modification | Oui | Date et heure de dernière modification en UTC |
| Créateur | Oui | Utilisateur ayant créé le produit |

Les identifiants techniques sont générés automatiquement et ne sont pas modifiables par les utilisateurs.

## 4.3. Création d'un produit

### 4.3.1. Permissions

Les rôles ADMIN et GESTIONNAIRE peuvent créer un produit.

### 4.3.2. Conditions préalables

La création d'un produit exige :

- Un nom valide ;
- Un SKU valide et disponible ;
- Une catégorie existante avec le statut ACTIVE ;
- Une unité de mesure existante avec le statut ACTIVE.

Le backend doit vérifier ces conditions avant l'enregistrement.

La catégorie et l'unité doivent rester actives au moment où leur association au produit est validée. Les opérations concurrentes de création, d'affectation et de désactivation doivent respecter les règles de verrouillage définies dans les sections correspondantes.

### 4.3.3. Stock initial

La création d'un produit ne permet pas de définir directement une quantité initiale.

Tout nouveau produit commence avec une quantité disponible égale à zéro.

Pour constituer son stock initial, l'utilisateur doit enregistrer un mouvement de type ENTRY.

Aucune modification directe de la quantité disponible depuis la fiche produit n'est autorisée.

## 4.4. Règles de validation des champs

### 4.4.1. Identifiant technique

L'identifiant du produit est un UUID généré automatiquement.

Il est distinct du SKU et sert à identifier techniquement le produit dans le système.

Il ne peut pas être modifié par l'utilisateur.

### 4.4.2. SKU

Le SKU respecte les règles suivantes :

- Longueur comprise entre 2 et 50 caractères.
- Lettres, chiffres, tirets et underscores uniquement.
- Suppression des espaces périphériques avant validation.
- Unicité insensible à la casse.
- Saisie manuelle par l'utilisateur.
- Immutabilité après création.

Le SKU ne peut jamais être réutilisé après la suppression définitive ou l'archivage du produit.

Le système doit donc conserver un mécanisme garantissant cette réservation, même lorsqu'un produit est définitivement supprimé.

La vérification d'unicité doit être appliquée côté backend et protégée par une contrainte appropriée au niveau de la base de données.

### 4.4.3. Nom du produit

Le nom respecte les règles suivantes :

- Longueur comprise entre 2 et 150 caractères après suppression des espaces périphériques.
- Les espaces multiples successifs sont normalisés.
- Les lettres, chiffres, espaces et signes de ponctuation usuels sont autorisés.
- Le nom n'a pas besoin d'être unique.

### 4.4.4. Description

La description est facultative.

Lorsqu'elle est renseignée :

- Elle ne dépasse pas 1 000 caractères.
- Les espaces périphériques sont supprimés.
- Une description vide après normalisation est enregistrée comme NULL.
- Le texte libre Unicode est accepté.
- Le HTML et le Markdown ne sont pas interprétés comme du contenu formaté.

### 4.4.5. Seuil minimal

Le seuil minimal est facultatif.

Lorsqu'il est renseigné :

- Sa valeur doit être supérieure ou égale à zéro.
- Il accepte au maximum trois décimales significatives.
- Il utilise la même unité de mesure que le produit.
- Une valeur égale à zéro est autorisée.

L'absence de seuil signifie que le produit ne génère aucune alerte de stock faible.

La valeur du seuil peut être modifiée ultérieurement par un ADMIN ou un GESTIONNAIRE, sous réserve des restrictions liées aux inventaires en cours.

Toute modification du seuil est auditée avec l'ancienne valeur, la nouvelle valeur, l'auteur et la date UTC.

Le recalcul des alertes est effectué immédiatement après la modification ou la suppression du seuil.

### 4.4.6. Précision des quantités

Les quantités sont représentées avec une précision maximale de trois décimales.

La base de données utilise le type NUMERIC(12,3), permettant neuf chiffres avant la virgule et trois chiffres après la virgule.

Les zéros décimaux non significatifs peuvent être normalisés.

Exemple : 12,5000 devient 12,500.

Aucune valeur ne doit être arrondie automatiquement pour être acceptée.

Les calculs sont effectués avec une représentation décimale exacte, sans dépendre des imprécisions des nombres flottants binaires.

## 4.5. Consultation des produits

Les ADMIN et GESTIONNAIRES peuvent consulter les produits.

La consultation permet notamment d'accéder aux informations suivantes :

- Nom ;
- SKU ;
- Description ;
- Catégorie ;
- Unité ;
- Seuil minimal ;
- Quantité disponible ;
- Statut du produit.

Les produits actifs et archivés doivent pouvoir être consultés.

Les informations descriptives actuelles d'un produit ne doivent pas modifier rétroactivement les snapshots conservés dans les mouvements et les inventaires.

## 4.6. Modification d'un produit

### 4.6.1. Permissions

Les ADMIN et GESTIONNAIRES peuvent modifier les informations autorisées d'un produit actif.

### 4.6.2. Champs modifiables

Les champs suivants peuvent être modifiés :

- Nom ;
- Description ;
- Catégorie ;
- Seuil minimal.

Le SKU reste immuable.

L'unité de mesure devient immuable dès que le produit possède au moins un mouvement de stock.

Avant son premier mouvement, l'unité peut être modifiée, sous réserve que la nouvelle unité soit active.

Toute modification autorisée est auditée avec les valeurs précédentes et nouvelles, l'auteur et la date UTC.

### 4.6.3. Catégorie

La catégorie peut être modifiée si :

- Le produit n'est pas concerné par un inventaire IN_PROGRESS ;
- La nouvelle catégorie existe ;
- La nouvelle catégorie possède le statut ACTIVE.

Le changement de catégorie ne modifie pas la quantité disponible.

Il est enregistré dans le journal d'audit.

Les changements ultérieurs du nom ou de la description d'une catégorie ne modifient pas les snapshots historiques déjà enregistrés.

### 4.6.4. Unité de mesure

L'unité peut être modifiée uniquement avant le premier mouvement du produit.

La nouvelle unité doit être ACTIVE.

Dès qu'un mouvement existe, l'unité devient immuable afin de préserver la cohérence des quantités et de l'historique.

Une unité désactivée peut rester associée aux produits existants, mais ne peut pas être sélectionnée pour une nouvelle affectation.

### 4.6.5. Quantité disponible

La quantité disponible ne peut jamais être modifiée directement depuis la fiche produit.

Toute variation de stock doit résulter :

- D'un mouvement ENTRY ;
- D'un mouvement EXIT ;
- D'un mouvement ADJUSTMENT ;
- D'un ajustement produit lors de la validation d'un inventaire.

Ces opérations sont soumises aux règles de gestion des mouvements et des inventaires.

## 4.7. Archivage d'un produit

### 4.7.1. Permissions

Seul l'ADMIN peut archiver un produit.

### 4.7.2. Conditions et effets

Un produit peut être archivé même si sa quantité disponible est supérieure à zéro.

L'archivage :

- Change le statut du produit de ACTIVE à ARCHIVED.
- Préserve ses informations.
- Préserve sa quantité disponible.
- Préserve tous ses mouvements et historiques.
- Interdit les opérations ordinaires de stock sur ce produit.
- Empêche la génération de nouvelles alertes.
- Résout automatiquement toute alerte active associée au produit.

L'archivage ne crée aucun mouvement de stock et ne modifie pas la quantité disponible.

### 4.7.3. Archivage pendant un inventaire

Un produit inclus dans un inventaire IN_PROGRESS peut être archivé par l'ADMIN.

Cette opération ne retire pas le produit de l'inventaire.

Le produit reste dans la liste figée de l'inventaire et doit être compté normalement.

Son archivage ne libère pas le produit et ne permet pas de contourner le blocage des opérations ordinaires de stock.

Après validation ou annulation de l'inventaire, le produit conserve son statut ARCHIVED.

## 4.8. Réactivation d'un produit

### 4.8.1. Permissions

Seul l'ADMIN peut réactiver un produit archivé.

### 4.8.2. Conditions et effets

La réactivation :

- Change le statut du produit de ARCHIVED à ACTIVE.
- Conserve son SKU.
- Conserve son unité de mesure.
- Conserve sa quantité disponible.
- Conserve son seuil minimal.
- Ne génère aucun mouvement artificiel.
- Ne modifie aucun historique.

La catégorie associée doit être ACTIVE.

Si la catégorie précédente est désactivée, l'ADMIN doit sélectionner une autre catégorie ACTIVE avant de pouvoir réactiver le produit.

La réactivation est auditée.

Le système reprend la surveillance du seuil minimal existant et recalcule immédiatement l'état des alertes.

## 4.9. Suppression définitive d'un produit

### 4.9.1. Permissions

Seul l'ADMIN peut effectuer une suppression définitive.

Les GESTIONNAIRES ne disposent d'aucune permission de suppression définitive.

### 4.9.2. Conditions d'éligibilité

La suppression définitive est autorisée uniquement si le produit :

- Ne possède aucun mouvement de stock ;
- N'a jamais été référencé dans aucun inventaire, quel que soit le statut de celui-ci.

Un produit référencé dans un inventaire IN_PROGRESS, VALIDATED ou CANCELLED ne peut jamais être supprimé définitivement.

Un produit ayant au moins un mouvement ne peut jamais être supprimé définitivement.

Dans ces situations, l'archivage constitue la seule solution autorisée pour retirer le produit des opérations courantes.

### 4.9.3. Protection des références historiques

Les références historiques doivent être protégées.

Les relations suivantes ne doivent pas utiliser de suppression en cascade :

- Mouvements vers produits ;
- Inventaires vers produits comptés ;
- Compensations vers mouvements initiaux ;
- Ajustements d'inventaire vers inventaires.

La base de données doit empêcher toute suppression qui compromettrait ces références.

Les contraintes de clés étrangères doivent renforcer les contrôles effectués par le backend.

### 4.9.4. Synchronisation avec les opérations concurrentes

La suppression définitive doit être réalisée dans une transaction.

Le produit concerné est verrouillé avant les vérifications finales.

La création d'un inventaire et la suppression définitive d'un produit doivent être synchronisées par le verrouillage du produit.

La première opération qui obtient le verrou et satisfait ses conditions peut terminer.

L'autre opération doit réévaluer les conditions après obtention du verrou et être refusée si une référence incompatible existe.

Cette règle empêche la suppression d'un produit pendant qu'un inventaire est en train de le référencer.

La suppression et l'enregistrement de son événement d'audit doivent être atomiques.

L'événement d'audit conserve les informations pertinentes du produit supprimé, notamment son UUID, son nom et son SKU.

Le SKU supprimé reste réservé et ne peut pas être réutilisé.

## 4.10. Restrictions liées aux inventaires en cours

Lorsqu'un produit est inclus dans un inventaire IN_PROGRESS :

- Les mouvements ordinaires ENTRY, EXIT et ADJUSTMENT sont interdits sur ce produit.
- Les modifications des informations du produit sont interdites.
- Les modifications de catégorie et d'unité sont interdites.
- La modification du seuil minimal est interdite.
- La suppression définitive est interdite.
- Le produit doit rester présent dans l'inventaire jusqu'à sa clôture.

L'ADMIN peut consulter le produit et l'archiver conformément aux règles d'archivage.

Le produit archivé reste inclus dans l'inventaire et doit être compté.

Les restrictions sont levées après validation ou annulation de l'inventaire, sous réserve du statut final du produit.

## 4.11. Gestion de la concurrence et intégrité transactionnelle

Toutes les mutations portant sur un produit doivent respecter les règles de concurrence définies pour GOKARI.

Les opérations concernées comprennent notamment :

- Création d'un produit ;
- Modification d'un produit ;
- Changement de catégorie ;
- Changement d'unité ;
- Modification du seuil minimal ;
- Archivage ;
- Réactivation ;
- Suppression définitive ;
- Création d'un inventaire incluant le produit ;
- Enregistrement d'un mouvement de stock.

Les opérations qui nécessitent une lecture et une modification cohérentes du produit doivent verrouiller la ligne du produit concerné avant de prendre leur décision métier.

Le protocole global de verrouillage des ressources est :

1. Inventory ;
2. InventoryItem, triés par identifiant croissant ;
3. Product, triés par identifiant croissant.

Les ressources non utilisées par une opération sont ignorées.

Aucune opération ne doit inverser cet ordre lorsqu'elle utilise plusieurs de ces ressources.

Les modifications de produit et les opérations d'inventaire doivent respecter les règles de synchronisation STO-003 et STO-004.

Les affectations et désactivations de catégories ou d'unités doivent également respecter les mécanismes de verrouillage définis dans STO-007, STO-008 et STO-010.

Aucune opération ne doit laisser une modification partielle.

En cas d'échec d'une opération transactionnelle, toutes les modifications associées doivent être annulées.

## 4.12. Traçabilité des opérations sur les produits

Les opérations suivantes doivent être enregistrées dans le journal d'audit :

- Création d'un produit ;
- Modification de ses informations ;
- Modification de son seuil minimal ;
- Changement de catégorie ;
- Changement d'unité ;
- Archivage ;
- Réactivation ;
- Suppression définitive ;
- Tentatives refusées pour des raisons de permissions ou de règles métier sensibles.

Chaque événement doit permettre d'identifier :

- L'acteur ;
- L'opération ;
- Le produit concerné ;
- Les valeurs précédentes et nouvelles lorsqu'elles sont pertinentes ;
- Le résultat ;
- La date et l'heure UTC.

Les événements d'audit respectent les règles d'immutabilité, de conservation et de protection définies dans la section 3.

## 4.13. Images des produits

La gestion des images des produits est exclue du MVP.

Aucune fonctionnalité d'ajout, de modification ou de suppression d'images de produits n'est prévue dans cette version.

---

# Fin de la section 4

# 5. Gestion des catégories

## 5.1. Présentation générale

Le module de gestion des catégories permet d'organiser les produits en groupes cohérents afin de faciliter leur identification, leur classement et leur consultation.

Chaque produit doit être associé à une catégorie.

Les catégories permettent de structurer le catalogue des produits sans modifier les quantités disponibles ni les mouvements de stock.

La gestion des catégories repose sur les principes suivants :

- Chaque catégorie possède un identifiant technique unique.
- Le nom d'une catégorie est unique, sans distinction de casse.
- Une catégorie possède un statut ACTIVE ou DISABLED.
- Une catégorie désactivée reste associée aux produits qui l'utilisent déjà.
- Une catégorie désactivée ne peut pas être attribuée à un nouveau produit ni lors d'un changement de catégorie.
- Une catégorie déjà associée à un produit ne peut pas être supprimée définitivement.
- Les changements de catégorie ne modifient pas rétroactivement les historiques des mouvements et des inventaires.

## 5.2. Informations d'une catégorie

Chaque catégorie possède les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant technique UUID généré automatiquement |
| Nom | Oui | Nom de la catégorie |
| Description | Non | Description complémentaire |
| Statut | Oui | ACTIVE ou DISABLED |
| Date de création | Oui | Date et heure de création en UTC |
| Date de dernière modification | Oui | Date et heure de dernière modification en UTC |
| Créateur | Oui | Utilisateur ayant créé la catégorie |

Le statut initial d'une catégorie est ACTIVE.

L'identifiant technique est généré automatiquement et ne peut pas être modifié par un utilisateur.

## 5.3. Création d'une catégorie

### 5.3.1. Permissions

Seul l'ADMIN peut créer une catégorie.

Les GESTIONNAIRES ne disposent pas de cette permission.

### 5.3.2. Règles de validation

Le nom de la catégorie est obligatoire et doit respecter les règles suivantes :

- Longueur comprise entre 2 et 100 caractères après suppression des espaces périphériques.
- Les espaces multiples successifs sont normalisés.
- Le nom doit être unique sans distinction de casse.
- Les espaces périphériques sont supprimés avant validation.

La description est facultative.

Lorsqu'elle est renseignée :

- Elle ne dépasse pas 500 caractères.
- Les espaces périphériques sont supprimés.
- Une description vide après normalisation est enregistrée comme NULL.

### 5.3.3. Unicité du nom

L'unicité du nom est contrôlée côté backend et protégée par une contrainte appropriée au niveau de la base de données.

La comparaison est insensible à la casse.

Deux catégories ne peuvent donc pas posséder des noms identiques uniquement différenciés par des majuscules ou des minuscules.

Le nom d'une catégorie désactivée reste réservé.

Il ne peut pas être réutilisé par une autre catégorie tant que la catégorie existante est conservée.

## 5.4. Consultation des catégories

Les ADMIN et GESTIONNAIRES peuvent consulter les catégories.

La consultation doit permettre d'identifier :

- Le nom ;
- La description ;
- Le statut ;
- Les produits associés, lorsque cette information est présentée dans l'interface.

Les catégories ACTIVE et DISABLED doivent rester consultables.

Une catégorie désactivée reste visible afin de préserver la compréhension des produits existants et des données historiques.

## 5.5. Modification d'une catégorie

### 5.5.1. Permissions

Seul l'ADMIN peut modifier une catégorie.

### 5.5.2. Champs modifiables

L'ADMIN peut modifier :

- Le nom ;
- La description.

Le nom doit respecter les règles de validation et d'unicité définies dans cette section.

La modification d'une catégorie, même lorsqu'elle est déjà associée à des produits, est autorisée.

### 5.5.3. Effets sur les produits existants

La modification du nom ou de la description d'une catégorie est répercutée sur l'affichage actuel des produits qui lui sont associés.

Cette modification ne change pas l'identifiant technique de la catégorie.

Elle ne modifie pas rétroactivement les snapshots historiques enregistrés dans les mouvements et les inventaires.

Les données historiques conservent donc les informations de catégorie telles qu'elles existaient au moment de l'opération concernée.

### 5.5.4. Traçabilité

Toute modification doit être enregistrée dans le journal d'audit avec :

- L'identifiant de la catégorie ;
- Les anciennes valeurs ;
- Les nouvelles valeurs ;
- L'auteur ;
- La date et l'heure UTC ;
- Le résultat de l'opération.

## 5.6. Désactivation d'une catégorie

### 5.6.1. Permissions

Seul l'ADMIN peut désactiver une catégorie.

### 5.6.2. Conditions et effets

Une catégorie peut être désactivée même lorsqu'elle est déjà associée à un ou plusieurs produits.

La désactivation :

- Change son statut de ACTIVE à DISABLED.
- Préserve son identifiant technique.
- Préserve son nom et sa description.
- Préserve les associations avec les produits existants.
- N'entraîne aucune modification des quantités de stock.
- N'entraîne aucune modification des mouvements ou inventaires historiques.
- Interdit son attribution à de nouveaux produits.
- Interdit son utilisation lors d'un changement de catégorie.

Les produits déjà associés à cette catégorie conservent leur association.

La désactivation d'une catégorie ne désactive pas automatiquement les produits associés.

### 5.6.3. Synchronisation avec les affectations concurrentes

La désactivation d'une catégorie et son affectation à un produit doivent être synchronisées.

Toute affectation ou désactivation doit verrouiller la catégorie concernée avant de vérifier ou de modifier son statut.

La vérification du statut ACTIVE doit être effectuée sous verrou.

La règle de concurrence est la suivante :

- Si l'affectation obtient le verrou en premier, vérifie que la catégorie est ACTIVE et termine correctement, la désactivation intervient ensuite.
- Si la désactivation obtient le verrou en premier et termine correctement, l'affectation ultérieure est refusée.

Cette règle garantit qu'aucun nouveau produit ne peut être associé à une catégorie déjà désactivée.

Les opérations doivent respecter le protocole global de verrouillage défini dans STO-001.

## 5.7. Réactivation d'une catégorie

### 5.7.1. Permissions

Seul l'ADMIN peut réactiver une catégorie.

### 5.7.2. Conditions et effets

La réactivation :

- Change le statut de DISABLED à ACTIVE.
- Conserve l'identifiant technique.
- Conserve le nom et la description.
- Préserve les associations avec les produits existants.
- Rend à nouveau la catégorie sélectionnable pour les nouvelles associations et modifications de produits.

La réactivation ne modifie aucune quantité de stock et ne crée aucun mouvement.

Elle doit être enregistrée dans le journal d'audit avec l'auteur et la date UTC.

## 5.8. Suppression définitive d'une catégorie

### 5.8.1. Permissions

Seul l'ADMIN peut effectuer une suppression définitive.

### 5.8.2. Conditions d'éligibilité

Une catégorie peut être supprimée définitivement uniquement si elle n'a jamais été associée à aucun produit.

Cette règle s'applique même si le produit précédemment associé a été archivé ou supprimé définitivement.

Une catégorie qui a été utilisée par au moins un produit ne peut plus être supprimée définitivement.

Dans ce cas, la désactivation constitue la seule solution autorisée pour la retirer des choix disponibles.

### 5.8.3. Protection des références

La suppression définitive ne doit jamais compromettre les références métier ou historiques.

La base de données doit empêcher toute suppression qui laisserait des références invalides.

Les relations concernées ne doivent pas utiliser de suppression en cascade.

La vérification des références doit inclure les produits actifs, archivés et les références historiques conservées.

### 5.8.4. Synchronisation avec les affectations concurrentes

La suppression définitive d'une catégorie et son affectation à un produit doivent être synchronisées par le verrouillage de la catégorie concernée.

La transaction de suppression doit :

1. Verrouiller la catégorie.
2. Vérifier son éligibilité à la suppression.
3. Vérifier qu'aucune association ou référence historique interdite n'existe.
4. Effectuer la suppression uniquement si toutes les conditions sont satisfaites.
5. Enregistrer l'événement d'audit dans la même transaction.

L'affectation d'une catégorie à un produit doit également verrouiller cette catégorie et vérifier son statut ACTIVE.

La première opération qui obtient le verrou détermine l'ordre d'exécution.

Si une catégorie est affectée à un produit avant la suppression, la suppression est refusée après vérification des références.

Si la suppression est effectuée en premier, toute affectation ultérieure échoue puisque la catégorie n'existe plus.

Les contraintes de clés étrangères PostgreSQL constituent une protection complémentaire.

### 5.8.5. Traçabilité

L'événement d'audit de suppression doit conserver les informations nécessaires pour identifier la catégorie supprimée, notamment :

- Son UUID ;
- Son nom ;
- Sa description ;
- L'auteur de la suppression ;
- La date et l'heure UTC ;
- Le résultat de l'opération.

L'événement d'audit est conservé même après la suppression définitive de la catégorie.

## 5.9. Affectation d'une catégorie à un produit

### 5.9.1. Permissions

Les ADMIN et GESTIONNAIRES peuvent modifier la catégorie d'un produit.

### 5.9.2. Conditions

L'affectation d'une catégorie à un produit est autorisée uniquement si :

- Le produit n'est pas inclus dans un inventaire IN_PROGRESS.
- La catégorie existe.
- La catégorie possède le statut ACTIVE.

Le backend doit vérifier ces conditions au moment de l'opération.

La vérification du statut ACTIVE doit être effectuée sous verrou sur la catégorie concernée.

La modification de catégorie doit également respecter le verrouillage du produit et l'ordre global de verrouillage des ressources.

### 5.9.3. Effets

Le changement de catégorie :

- Modifie uniquement l'association entre le produit et la catégorie.
- Ne modifie pas la quantité disponible.
- Ne crée aucun mouvement de stock.
- Ne modifie pas les mouvements historiques.
- Ne modifie pas les snapshots des inventaires existants.

La nouvelle association est enregistrée dans le journal d'audit avec l'ancienne catégorie, la nouvelle catégorie, l'auteur et la date UTC.

## 5.10. Gestion de la concurrence et intégrité transactionnelle

Toutes les opérations de création, modification, désactivation, réactivation, suppression et affectation doivent respecter les règles de concurrence.

Les opérations doivent notamment protéger :

- L'unicité des noms de catégories.
- Le statut ACTIVE lors d'une affectation.
- L'absence de référence métier avant une suppression définitive.
- La cohérence des associations entre produits et catégories.

Les opérations concurrentes sur une même catégorie doivent être sérialisées par le verrouillage de la catégorie concernée.

Les opérations doivent respecter l'ordre global de verrouillage défini dans STO-001 lorsqu'elles utilisent plusieurs ressources.

Les mutations et leurs événements d'audit doivent être atomiques.

En cas d'échec, aucune modification partielle ne doit être conservée.

## 5.11. Traçabilité des opérations

Les opérations suivantes doivent être enregistrées dans le journal d'audit :

- Création d'une catégorie ;
- Modification du nom ou de la description ;
- Désactivation ;
- Réactivation ;
- Suppression définitive ;
- Affectation d'une catégorie à un produit ;
- Tentatives refusées pour des raisons de permissions ou de règles métier sensibles.

Chaque événement doit permettre d'identifier :

- L'acteur ;
- L'opération ;
- La catégorie concernée ;
- Le produit concerné lorsque l'opération implique une association ;
- Les valeurs précédentes et nouvelles lorsque cela est pertinent ;
- Le résultat ;
- La date et l'heure UTC.

Les règles d'immutabilité et de conservation du journal d'audit définies dans la section 3 s'appliquent.

## 5.12. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les catégories | Autorisé | Autorisé |
| Créer une catégorie | Autorisé | Interdit |
| Modifier une catégorie | Autorisé | Interdit |
| Désactiver une catégorie | Autorisé | Interdit |
| Réactiver une catégorie | Autorisé | Interdit |
| Supprimer définitivement une catégorie éligible | Autorisé | Interdit |
| Affecter une catégorie à un produit | Autorisé | Autorisé |

---

# Fin de la section 5

# 6. Gestion des unités de mesure

## 6.1. Présentation générale

Le module de gestion des unités de mesure permet de définir les unités utilisées pour exprimer les quantités des produits suivis dans GOKARI.

Chaque produit doit être associé à une unité de mesure.

L'unité détermine la manière dont les quantités sont exprimées dans les fiches produits, les mouvements de stock, les inventaires, les alertes et les rapports.

GOKARI ne réalise aucune conversion automatique entre unités différentes dans le MVP.

La gestion des unités repose sur les principes suivants :

- Chaque unité possède un identifiant technique unique.
- Chaque unité possède un nom et un symbole.
- Les noms et symboles sont uniques sans distinction de casse.
- Les unités peuvent être prédéfinies ou personnalisées.
- Les unités prédéfinies sont protégées contre toute modification ou suppression.
- Les unités personnalisées sont administrées exclusivement par l'ADMIN.
- Une unité déjà utilisée par un produit ne peut pas être modifiée ni supprimée définitivement.
- Une unité désactivée reste associée aux produits qui l'utilisent déjà.
- Une unité désactivée ne peut pas être affectée à un nouveau produit ni lors d'une modification d'unité.

## 6.2. Informations d'une unité

Chaque unité de mesure possède les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant technique UUID généré automatiquement |
| Nom | Oui | Nom complet de l'unité |
| Symbole | Oui | Représentation abrégée de l'unité |
| Type | Oui | PREDEFINED ou CUSTOM |
| Statut | Oui | ACTIVE ou DISABLED |
| Date de création | Oui | Date et heure de création en UTC |
| Date de dernière modification | Oui | Date et heure de dernière modification en UTC |
| Créateur | Selon origine | Utilisateur ou processus d'initialisation |

L'identifiant technique est généré automatiquement et ne peut pas être modifié.

Le type permet de distinguer les unités prédéfinies des unités personnalisées.

Le statut initial de toute unité est ACTIVE.

## 6.3. Unités prédéfinies

### 6.3.1. Liste des unités initiales

GOKARI fournit les unités prédéfinies suivantes :

| Nom | Symbole |
|---|---|
| Pièce | pcs |
| Kilogramme | kg |
| Gramme | g |
| Litre | L |
| Millilitre | mL |
| Mètre | m |
| Centimètre | cm |
| Carton | ctn |
| Paquet | pkt |
| Sac | sac |

Ces unités sont installées lors de l'initialisation du système.

### 6.3.2. Protection des unités prédéfinies

Les unités prédéfinies possèdent le même modèle technique que les unités personnalisées, mais bénéficient de protections particulières.

Elles ne peuvent pas être :

- Renommées ;
- Modifiées ;
- Supprimées définitivement ;
- Désactivées.

Leurs identifiants, noms et symboles doivent être protégés contre toute modification non autorisée.

L'initialisation du système doit garantir que les unités prédéfinies sont disponibles sans créer de doublons lors d'une nouvelle tentative autorisée de l'initialisation.

## 6.4. Création d'une unité personnalisée

### 6.4.1. Permissions

Seul l'ADMIN peut créer une unité personnalisée.

Les GESTIONNAIRES peuvent consulter les unités, mais ne peuvent pas en créer.

### 6.4.2. Règles de validation

La création d'une unité personnalisée exige :

- Un nom obligatoire ;
- Un symbole obligatoire.

Le nom respecte les règles suivantes :

- Longueur comprise entre 2 et 50 caractères.
- Suppression des espaces périphériques avant validation.

Le symbole respecte les règles suivantes :

- Longueur comprise entre 1 et 10 caractères.
- Suppression des espaces périphériques avant validation.

Le nom et le symbole doivent être uniques sans distinction de casse.

La comparaison est effectuée après normalisation des espaces périphériques.

### 6.4.3. Contrôle d'unicité

L'unicité du nom et du symbole est contrôlée côté backend et protégée au niveau de la base de données.

Une unité personnalisée ne peut pas utiliser :

- Un nom déjà attribué à une autre unité ;
- Un symbole déjà attribué à une autre unité.

Les noms et symboles des unités désactivées restent réservés.

Ils ne peuvent pas être réutilisés par de nouvelles unités.

### 6.4.4. État initial

Une unité personnalisée nouvellement créée possède le statut ACTIVE.

Elle devient immédiatement sélectionnable pour les nouveaux produits et les modifications autorisées.

La création est enregistrée dans le journal d'audit.

## 6.5. Consultation des unités

Les ADMIN et GESTIONNAIRES peuvent consulter les unités de mesure.

La consultation doit permettre d'identifier :

- Le nom ;
- Le symbole ;
- Le type ;
- Le statut.

Les unités ACTIVE et DISABLED restent consultables.

Une unité désactivée doit rester identifiable dans les fiches des produits existants et dans les données historiques.

La consultation d'une unité désactivée ne signifie pas qu'elle est disponible pour une nouvelle affectation.

## 6.6. Modification d'une unité personnalisée

### 6.6.1. Permissions

Seul l'ADMIN peut modifier une unité personnalisée.

Les GESTIONNAIRES ne disposent d'aucune permission de modification.

### 6.6.2. Conditions de modification

Une unité personnalisée peut être modifiée uniquement si elle n'est associée à aucun produit.

Dès qu'au moins un produit utilise une unité, celle-ci devient immuable.

Cette interdiction s'applique même si le produit concerné est archivé.

Une unité utilisée ne peut donc plus être renommée ni recevoir un nouveau symbole.

### 6.6.3. Champs modifiables

Pour une unité personnalisée éligible à la modification, l'ADMIN peut modifier :

- Le nom ;
- Le symbole.

Les nouvelles valeurs doivent respecter les règles de validation et d'unicité.

La modification doit être effectuée de manière transactionnelle.

### 6.6.4. Traçabilité

Toute modification est enregistrée dans le journal d'audit avec :

- L'identifiant de l'unité ;
- L'ancien nom ;
- Le nouveau nom ;
- L'ancien symbole ;
- Le nouveau symbole ;
- L'auteur ;
- La date et l'heure UTC.

## 6.7. Désactivation d'une unité personnalisée

### 6.7.1. Permissions

Seul l'ADMIN peut désactiver une unité personnalisée.

Les unités prédéfinies ne peuvent pas être désactivées.

### 6.7.2. Conditions et effets

Une unité personnalisée peut être désactivée même lorsqu'elle est utilisée par un ou plusieurs produits.

La désactivation :

- Change son statut de ACTIVE à DISABLED.
- Conserve son identifiant technique.
- Conserve son nom et son symbole.
- Préserve les associations avec les produits existants.
- Ne modifie aucune quantité disponible.
- Ne crée aucun mouvement de stock.
- Ne modifie aucun historique.

Une unité désactivée reste visible dans les fiches des produits qui l'utilisent.

Elle ne peut plus être sélectionnée pour :

- La création d'un produit ;
- La modification de l'unité d'un produit ;
- Toute nouvelle affectation d'unité.

Le nom et le symbole restent réservés et ne peuvent pas être réutilisés.

### 6.7.3. Synchronisation avec les affectations concurrentes

La désactivation d'une unité et son affectation à un produit doivent être synchronisées.

Toute affectation ou désactivation doit verrouiller l'unité concernée avant de vérifier ou de modifier son statut.

La vérification du statut ACTIVE doit être effectuée sous verrou.

La règle de concurrence est la suivante :

- Si l'affectation obtient le verrou en premier, vérifie que l'unité est ACTIVE et termine correctement, la désactivation intervient ensuite.
- Si la désactivation obtient le verrou en premier et termine correctement, l'affectation ultérieure est refusée.

Cette règle garantit qu'aucun nouveau produit ne peut être associé à une unité déjà désactivée.

Les opérations doivent respecter le protocole global de verrouillage défini dans STO-001.

## 6.8. Réactivation d'une unité personnalisée

### 6.8.1. Permissions

Seul l'ADMIN peut réactiver une unité personnalisée.

Les unités prédéfinies restent toujours actives.

### 6.8.2. Conditions et effets

La réactivation :

- Change le statut de DISABLED à ACTIVE.
- Conserve l'identifiant technique.
- Conserve le nom et le symbole.
- Préserve les associations avec les produits existants.
- Rend à nouveau l'unité disponible pour les nouvelles affectations.

La réactivation ne modifie aucune quantité disponible et ne crée aucun mouvement de stock.

Elle doit être enregistrée dans le journal d'audit avec l'auteur et la date UTC.

## 6.9. Suppression définitive d'une unité personnalisée

### 6.9.1. Permissions

Seul l'ADMIN peut effectuer une suppression définitive d'une unité personnalisée.

Les unités prédéfinies ne peuvent jamais être supprimées définitivement.

### 6.9.2. Conditions d'éligibilité

Une unité personnalisée peut être supprimée définitivement uniquement si elle n'a jamais été associée à aucun produit.

Une unité utilisée par au moins un produit ne peut jamais être supprimée définitivement.

Cette règle reste applicable même si le produit concerné est archivé ou supprimé définitivement.

Dans cette situation, la désactivation constitue la seule solution autorisée pour retirer l'unité des choix disponibles.

### 6.9.3. Protection des références

La suppression définitive ne doit jamais compromettre les références métier ou historiques.

La base de données doit empêcher toute suppression qui laisserait des références invalides.

Les relations concernées ne doivent pas utiliser de suppression en cascade.

Les contraintes de clés étrangères doivent compléter les contrôles réalisés par le backend.

### 6.9.4. Traçabilité

La suppression définitive est réalisée dans une transaction.

L'événement d'audit conserve au minimum :

- L'UUID de l'unité ;
- Son nom ;
- Son symbole ;
- Son type ;
- L'auteur de la suppression ;
- La date et l'heure UTC ;
- Le résultat de l'opération.

L'événement d'audit doit rester consultable après la suppression de l'unité.

## 6.10. Affectation d'une unité à un produit

### 6.10.1. Permissions

Les ADMIN et GESTIONNAIRES peuvent affecter une unité à un produit dans les conditions autorisées.

### 6.10.2. Conditions

L'affectation d'une unité à un produit est autorisée uniquement si :

- Le produit n'est pas inclus dans un inventaire IN_PROGRESS ;
- L'unité existe ;
- L'unité possède le statut ACTIVE ;
- Le produit n'a encore aucun mouvement de stock lorsque l'opération consiste à modifier son unité existante.

La modification d'unité après le premier mouvement est interdite.

### 6.10.3. Effets

L'affectation d'une unité :

- Modifie l'unité associée au produit.
- Ne modifie pas la quantité disponible.
- Ne crée aucun mouvement de stock.
- Ne modifie pas les historiques existants.

L'affectation doit être auditée avec l'ancienne unité, la nouvelle unité, l'auteur et la date UTC.

### 6.10.4. Absence de conversion automatique

GOKARI ne réalise aucune conversion automatique entre unités différentes dans le MVP.

Une modification d'unité autorisée avant le premier mouvement ne déclenche aucune conversion de quantité.

La quantité initiale du produit reste égale à zéro tant qu'aucun mouvement n'a été enregistré.

## 6.11. Gestion de la concurrence et intégrité transactionnelle

Les opérations suivantes doivent respecter les règles de concurrence :

- Création d'une unité personnalisée ;
- Modification d'une unité personnalisée ;
- Désactivation ;
- Réactivation ;
- Suppression définitive ;
- Affectation d'une unité à un produit.

Les opérations d'affectation et de désactivation doivent être synchronisées par verrouillage de l'unité concernée.

Les opérations d'affectation et de suppression doivent également être synchronisées.

La vérification de l'absence de références doit être effectuée dans la même transaction que la suppression.

Les opérations impliquant plusieurs ressources doivent respecter l'ordre global de verrouillage défini dans STO-001.

Aucune opération ne doit laisser une modification partielle.

En cas d'échec, les modifications associées doivent être annulées.

Les contraintes de la base de données doivent garantir l'unicité des noms et symboles et protéger les références historiques.

## 6.12. Traçabilité des opérations

Les opérations suivantes doivent être enregistrées dans le journal d'audit :

- Création d'une unité personnalisée ;
- Modification d'une unité personnalisée ;
- Désactivation ;
- Réactivation ;
- Suppression définitive ;
- Affectation d'une unité à un produit ;
- Tentatives refusées pour des raisons de permissions ou de règles métier sensibles.

Chaque événement doit permettre d'identifier :

- L'acteur ;
- L'opération ;
- L'unité concernée ;
- Le produit concerné lorsqu'une association est modifiée ;
- Les valeurs précédentes et nouvelles lorsque cela est pertinent ;
- Le résultat ;
- La date et l'heure UTC.

Les règles d'immutabilité et de conservation du journal d'audit définies dans la section 3 s'appliquent.

## 6.13. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les unités | Autorisé | Autorisé |
| Créer une unité personnalisée | Autorisé | Interdit |
| Modifier une unité personnalisée éligible | Autorisé | Interdit |
| Désactiver une unité personnalisée | Autorisé | Interdit |
| Réactiver une unité personnalisée | Autorisé | Interdit |
| Supprimer une unité personnalisée éligible | Autorisé | Interdit |
| Modifier une unité prédéfinie | Interdit | Interdit |
| Désactiver une unité prédéfinie | Interdit | Interdit |
| Supprimer une unité prédéfinie | Interdit | Interdit |
| Affecter une unité à un produit | Autorisé | Autorisé |

---

# Fin de la section 6

# 7. Gestion des mouvements de stock

## 7.1. Présentation générale

Le module de gestion des mouvements permet d'enregistrer toutes les opérations qui entraînent une variation de la quantité disponible d'un produit.

Un mouvement constitue un événement métier immuable qui contribue à l'historique du stock.

GOKARI distingue trois types de mouvements ordinaires :

- ENTRY : entrée de stock ;
- EXIT : sortie de stock ;
- ADJUSTMENT : ajustement manuel du stock.

Les ajustements générés automatiquement lors de la validation d'un inventaire sont également enregistrés dans l'historique des mouvements.

Toute variation de stock doit être justifiée par un mouvement validé.

La quantité disponible ne peut jamais être modifiée directement depuis la fiche produit.

## 7.2. Principes fondamentaux

La gestion des mouvements repose sur les principes suivants :

- Toute variation de stock doit être enregistrée.
- Un mouvement validé est immuable.
- Un mouvement validé ne peut pas être supprimé.
- Une correction s'effectue par un mouvement compensatoire.
- Chaque mouvement conserve les informations nécessaires à sa traçabilité.
- La quantité disponible ne peut jamais devenir négative.
- Toutes les mutations de stock sont transactionnelles.
- Les opérations concurrentes sur un même produit doivent être synchronisées.
- Aucun mouvement ordinaire ne peut être enregistré sur un produit inclus dans un inventaire IN_PROGRESS.
- Les mouvements et leurs mises à jour de stock doivent être enregistrés atomiquement.

## 7.3. Informations d'un mouvement

Chaque mouvement possède au minimum les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant technique UUID généré automatiquement |
| Produit | Oui | Produit concerné par le mouvement |
| Type | Oui | ENTRY, EXIT ou ADJUSTMENT |
| Quantité | Oui | Quantité associée au mouvement |
| Stock avant | Oui | Quantité disponible avant le mouvement |
| Stock après | Oui | Quantité disponible après le mouvement |
| Motif | Selon type | Justification de l'opération |
| Auteur | Oui | Utilisateur à l'origine du mouvement |
| Date et heure | Oui | Horodatage UTC de validation |
| Mouvement initial référencé | Selon opération | Référence du mouvement corrigé |
| Inventaire référencé | Selon opération | Référence de l'inventaire ayant généré l'ajustement |

Les mouvements doivent également conserver les snapshots descriptifs nécessaires à leur consultation historique, conformément à INC-006.

Ces snapshots comprennent notamment :

- Nom du produit ;
- SKU ;
- Nom de la catégorie ;
- Nom et symbole de l'unité.

Les informations historiques ne doivent pas être modifiées par les changements ultérieurs apportés aux produits, catégories ou unités.

## 7.4. Mouvement de type ENTRY

### 7.4.1. Définition

Un mouvement ENTRY correspond à une entrée de marchandises ou à une augmentation de la quantité disponible d'un produit.

Il augmente le stock du produit concerné.

### 7.4.2. Règles de validation

La quantité d'un mouvement ENTRY doit être strictement positive.

La valeur zéro et les quantités négatives sont interdites.

La quantité doit respecter la précision maximale de trois décimales significatives définie dans les règles transversales de gestion des quantités.

### 7.4.3. Calcul du stock

Le calcul est effectué comme suit :

**Stock après = Stock avant + Quantité entrée**

Exemple :

- Stock avant : 10 unités ;
- Quantité entrée : 5 unités ;
- Stock après : 15 unités.

Le calcul doit être effectué avec une représentation décimale exacte.

### 7.4.4. Motif

Le motif d'une entrée est facultatif.

Lorsqu'il est renseigné :

- Il ne dépasse pas 500 caractères après suppression des espaces périphériques.
- Une valeur vide après normalisation est considérée comme absente.

## 7.5. Mouvement de type EXIT

### 7.5.1. Définition

Un mouvement EXIT correspond à une sortie de marchandises ou à une diminution de la quantité disponible d'un produit.

Il diminue le stock du produit concerné.

### 7.5.2. Règles de validation

La quantité d'un mouvement EXIT doit être strictement positive.

La valeur zéro et les quantités négatives sont interdites.

La quantité doit respecter la précision maximale de trois décimales significatives.

### 7.5.3. Disponibilité du stock

Avant de valider une sortie, le système doit vérifier que la quantité disponible est suffisante.

La sortie est refusée si elle entraîne un stock négatif.

La vérification est effectuée côté backend après verrouillage du produit concerné.

### 7.5.4. Calcul du stock

Le calcul est effectué comme suit :

**Stock après = Stock avant − Quantité sortie**

Exemple :

- Stock avant : 15 unités ;
- Quantité sortie : 4 unités ;
- Stock après : 11 unités.

### 7.5.5. Motif

Le motif d'une sortie est facultatif.

Lorsqu'il est renseigné :

- Il ne dépasse pas 500 caractères après suppression des espaces périphériques.
- Une valeur vide après normalisation est considérée comme absente.

## 7.6. Mouvement de type ADJUSTMENT

### 7.6.1. Définition

Un mouvement ADJUSTMENT correspond à une correction manuelle de la quantité disponible d'un produit.

Il permet d'augmenter ou de diminuer le stock pour corriger une différence constatée ou une erreur opérationnelle.

### 7.6.2. Permissions

Les ADMIN et GESTIONNAIRES peuvent effectuer des ajustements manuels.

### 7.6.3. Règles de validation

La quantité d'un ajustement manuel est signée :

- Une valeur positive augmente le stock.
- Une valeur négative diminue le stock.
- Une valeur nulle est interdite.

La quantité doit respecter la précision maximale de trois décimales significatives.

### 7.6.4. Disponibilité du stock

Un ajustement négatif est autorisé uniquement si la quantité disponible reste supérieure ou égale à zéro après l'opération.

Un ajustement qui entraînerait un stock négatif est refusé.

La vérification est effectuée côté backend après verrouillage du produit.

### 7.6.5. Calcul du stock

Le calcul est effectué comme suit :

**Stock après = Stock avant + Quantité d'ajustement**

Exemples :

- Stock avant : 10 unités ; ajustement : +3 unités ; stock après : 13 unités.
- Stock avant : 10 unités ; ajustement : -4 unités ; stock après : 6 unités.

### 7.6.6. Motif obligatoire

Le motif d'un ajustement manuel est obligatoire.

Il doit respecter les règles suivantes :

- Maximum 500 caractères après suppression des espaces périphériques.
- Une valeur vide après normalisation est refusée.

Le motif doit permettre de comprendre la justification de l'ajustement.

Il est conservé dans l'historique du mouvement.

## 7.7. Mouvements compensatoires

### 7.7.1. Principe

Un mouvement validé ne peut jamais être modifié ou supprimé directement.

Lorsqu'une erreur doit être corrigée, le système utilise un mouvement compensatoire.

Chaque mouvement compensatoire référence explicitement le mouvement initial qu'il corrige.

Le mouvement initial reste inchangé et consultable.

Le mouvement compensatoire constitue un nouvel événement métier immuable.

### 7.7.2. Compensations partielles et multiples

Un mouvement initial peut faire l'objet de plusieurs compensations.

Chaque compensation peut corriger une partie ou la totalité de la quantité restant à compenser.

Le cumul des quantités compensées ne peut jamais dépasser la quantité initiale.

Exemple :

Un mouvement initial de 10 unités peut être corrigé par :

- Une première compensation de 3 unités ;
- Une deuxième compensation de 2 unités ;
- Une troisième compensation portant sur les 5 unités restantes.

Une compensation supplémentaire au-delà du cumul autorisé est refusée.

### 7.7.3. Référence et traçabilité

Chaque compensation doit conserver :

- L'identifiant du mouvement initial ;
- L'identifiant de la compensation ;
- Le produit concerné ;
- La quantité compensée ;
- L'auteur ;
- La date et l'heure UTC ;
- Le motif obligatoire ;
- Les informations de stock avant et après.

Les mouvements initiaux et compensatoires restent consultables indépendamment.

Une compensation ne modifie jamais le contenu du mouvement initial.

### 7.7.4. Disponibilité du stock

Toute compensation doit respecter la disponibilité réelle du stock.

Une compensation qui entraînerait un stock négatif est refusée.

Les contrôles de disponibilité et de cumul des compensations doivent être réalisés de manière transactionnelle et protégés contre les opérations concurrentes.

### 7.7.5. Règles complémentaires à préciser

Les règles exactes de compensation selon le type du mouvement initial restent à formaliser.

En particulier, les modalités de compensation des mouvements EXIT et ADJUSTMENT ainsi que le sens de variation associé doivent être précisés avant l'implémentation.

La présente spécification ne doit pas introduire de règle implicite sur ces cas.

## 7.8. Motifs des mouvements

Les règles de justification sont les suivantes :

| Type de mouvement | Motif |
|---|---|
| ENTRY | Facultatif |
| EXIT | Facultatif |
| ADJUSTMENT manuel | Obligatoire |
| Compensation | Obligatoire |
| Ajustement d'inventaire | Généré automatiquement |

Lorsqu'un motif manuel est autorisé :

- Sa longueur maximale est de 500 caractères.
- Les espaces périphériques sont supprimés.
- Une valeur vide après normalisation est traitée comme absente.
- Le texte est conservé dans l'historique.

Les ajustements générés par un inventaire ne nécessitent pas de motif manuel par produit.

Ils utilisent un motif standardisé généré automatiquement :

**« Écart constaté lors de l'inventaire physique n° INV-XXXX »**

La référence INV-XXXX correspond à l'identifiant fonctionnel de l'inventaire concerné.

## 7.9. Blocage des mouvements pendant un inventaire

Lorsqu'un produit est inclus dans un inventaire IN_PROGRESS, les mouvements ordinaires suivants sont interdits :

- ENTRY ;
- EXIT ;
- ADJUSTMENT manuel.

Cette restriction s'applique uniquement aux produits concernés par l'inventaire.

Les autres produits restent disponibles pour les opérations ordinaires.

Les ajustements issus de l'inventaire constituent une exception : ils sont générés exclusivement lors de sa validation, dans la transaction de validation.

Un produit archivé pendant un inventaire reste soumis aux mêmes restrictions.

## 7.10. Validation et immutabilité des mouvements

Un mouvement validé est définitif.

Il ne peut pas être :

- Modifié ;
- Supprimé ;
- Remplacé par une modification directe de ses valeurs.

Une erreur doit être corrigée par une compensation respectant les règles définies dans cette section.

Les mouvements sont conservés pendant toute la durée de vie de l'installation GOKARI.

Leur historique doit rester consultable même si le produit concerné est archivé.

Les références historiques vers les produits ne doivent pas être supprimées en cascade.

## 7.11. Gestion transactionnelle et concurrence

### 7.11.1. Principe général

Toute création ou validation d'un mouvement doit être réalisée dans une transaction de base de données.

L'enregistrement du mouvement et la mise à jour de la quantité disponible doivent être atomiques.

Aucune opération partielle n'est autorisée.

Si une étape échoue, l'ensemble de la transaction doit être annulé.

### 7.11.2. Verrouillage du produit

Chaque opération modifiant le stock doit verrouiller le produit concerné avant de lire la quantité disponible.

Après obtention du verrou, le backend doit :

1. Vérifier que le produit existe.
2. Vérifier son statut.
3. Vérifier qu'il n'est pas bloqué par un inventaire IN_PROGRESS.
4. Lire la quantité disponible actuelle.
5. Vérifier la validité de la quantité demandée.
6. Vérifier que le stock après opération ne sera pas négatif.
7. Enregistrer le mouvement.
8. Mettre à jour la quantité disponible.
9. Effectuer les opérations complémentaires nécessaires, notamment le recalcul des alertes.
10. Enregistrer l'événement d'audit.

### 7.11.3. Opérations concurrentes

Lorsque plusieurs utilisateurs tentent simultanément de modifier le stock d'un même produit, les opérations doivent être sérialisées.

Chaque opération vérifie la quantité disponible après obtention du verrou.

Une opération incompatible avec l'état réel du stock est refusée.

Deux opérations concurrentes ne doivent jamais permettre de rendre le stock négatif.

Les mouvements validés doivent être enregistrés dans un ordre cohérent avec les quantités avant et après.

### 7.11.4. Ordre global des verrous

Les opérations impliquant plusieurs ressources doivent respecter l'ordre global défini dans STO-001 :

1. Inventory ;
2. InventoryItem, triés par identifiant croissant ;
3. Product, triés par identifiant croissant.

Les ressources non utilisées sont ignorées.

Aucune opération ne doit inverser cet ordre lorsqu'elle utilise plusieurs de ces ressources.

### 7.11.5. Cohérence du stock

La quantité disponible enregistrée pour un produit doit correspondre au stock après son dernier mouvement validé.

Pour le premier mouvement, le stock initial est égal à zéro.

Chaque mouvement doit conserver :

- Le stock avant ;
- La variation enregistrée ;
- Le stock après.

La relation suivante doit toujours être vérifiée :

**Stock après = Stock avant + Variation du mouvement**

Cette relation s'applique aux mouvements ENTRY, EXIT, ADJUSTMENT et aux mouvements compensatoires selon leurs règles respectives.

Toute anomalie de cohérence doit empêcher la validation de l'opération concernée.

## 7.12. Idempotence des opérations

Les opérations critiques de création de mouvements et de compensations doivent être idempotentes conformément à MISS-002.

Chaque opération utilise une clé d'idempotence associée à l'utilisateur et au type d'opération.

Les règles sont les suivantes :

- Même clé et mêmes données : le résultat initial est retourné sans nouvelle mutation.
- Même clé et données différentes : l'opération est refusée.
- Nouvelle opération volontaire : une nouvelle clé doit être utilisée.
- Une opération échouée sans mutation ne bloque pas une nouvelle tentative.
- Les clés des opérations réussies sont conservées aussi longtemps que les opérations métier correspondantes.

La base de données doit garantir l'unicité nécessaire pour empêcher la création de mouvements en double.

## 7.13. Traçabilité des mouvements

Chaque mouvement doit être enregistré dans l'historique métier.

L'historique permet de consulter :

- Le produit concerné ;
- Le type de mouvement ;
- La quantité ;
- Le stock avant ;
- Le stock après ;
- Le motif lorsqu'il existe ;
- L'auteur ;
- La date et l'heure UTC ;
- Le mouvement initial lorsqu'il s'agit d'une compensation ;
- L'inventaire associé lorsqu'il s'agit d'un ajustement d'inventaire.

Les mouvements et les compensations sont immuables.

Les événements d'audit correspondants sont enregistrés conformément aux règles de la section 3.

Les tentatives refusées pour des raisons de permissions ou de sécurité sont également journalisées.

## 7.14. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les mouvements | Autorisé | Autorisé |
| Créer une entrée ENTRY | Autorisé | Autorisé |
| Créer une sortie EXIT | Autorisé | Autorisé |
| Créer un ajustement manuel | Autorisé | Autorisé |
| Créer une compensation | Autorisé | Autorisé |
| Modifier un mouvement validé | Interdit | Interdit |
| Supprimer un mouvement validé | Interdit | Interdit |
| Valider les ajustements d'un inventaire | Selon les règles d'inventaire | Selon les règles d'inventaire |

Les permissions relatives à la validation des inventaires sont définies dans la section consacrée aux inventaires.

---

# Fin de la section 7

# 8. Gestion des inventaires

## 8.1. Présentation générale

Le module de gestion des inventaires permet de comparer les quantités théoriques enregistrées dans GOKARI aux quantités réellement constatées lors d'un comptage physique.

Il permet notamment de :

- Organiser des inventaires complets ou partiels ;
- Définir les produits concernés ;
- Enregistrer les quantités physiques comptées ;
- Comparer les quantités comptées aux quantités théoriques ;
- Identifier les écarts ;
- Faire valider les résultats par un autre utilisateur ;
- Générer automatiquement les mouvements d'ajustement nécessaires ;
- Conserver un historique complet et consultable.

Un inventaire constitue une opération métier structurée et traçable.

Sa validation entraîne, lorsque cela est nécessaire, des mouvements d'ajustement du stock.

## 8.2. Types d'inventaires

GOKARI propose deux types d'inventaires.

### 8.2.1. Inventaire complet — COMPLETE

Un inventaire complet comprend tous les produits actifs au moment de sa création.

La liste des produits est constituée et figée pendant la création de l'inventaire.

Les produits créés après cette opération ne sont pas ajoutés automatiquement à l'inventaire.

### 8.2.2. Inventaire partiel — PARTIAL

Un inventaire partiel comprend uniquement les produits explicitement sélectionnés par son créateur.

La liste des produits sélectionnés est figée au moment de la création.

Les produits non sélectionnés ne sont pas concernés par cet inventaire et restent disponibles pour les opérations ordinaires.

### 8.2.3. Permissions de création

Les deux rôles, ADMIN et GESTIONNAIRE, peuvent créer des inventaires COMPLETE et PARTIAL.

La création d'un inventaire doit respecter les conditions de disponibilité d'un autre utilisateur actif définies dans cette section.

## 8.3. Statuts d'un inventaire

Un inventaire peut posséder l'un des trois statuts suivants :

| Statut | Description |
|---|---|
| IN_PROGRESS | Inventaire créé, comptage ou validation en cours |
| VALIDATED | Inventaire validé, ajustements éventuels enregistrés |
| CANCELLED | Inventaire annulé avant validation |

Les transitions autorisées sont :

- IN_PROGRESS vers VALIDATED ;
- IN_PROGRESS vers CANCELLED.

Un inventaire VALIDATED ne peut pas être annulé ni supprimé.

Un inventaire CANCELLED reste consultable et son historique est conservé.

## 8.4. Informations d'un inventaire

Chaque inventaire conserve au minimum les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant technique UUID |
| Référence | Oui | Référence fonctionnelle unique de l'inventaire |
| Type | Oui | COMPLETE ou PARTIAL |
| Statut | Oui | IN_PROGRESS, VALIDATED ou CANCELLED |
| Créateur | Oui | Utilisateur ayant créé l'inventaire |
| Date de création | Oui | Horodatage UTC |
| Produits concernés | Oui | Liste figée des produits inclus |
| Quantités théoriques | Oui | Quantités de référence enregistrées à la création |
| Quantités comptées | Selon état | Quantités physiques saisies |
| Écarts | Après comptage | Différences entre quantités comptées et théoriques |
| Validateur | Après validation | Utilisateur ayant validé l'inventaire |
| Date de validation | Après validation | Horodatage UTC |
| Auteur de l'annulation | Après annulation | Utilisateur ayant annulé l'inventaire |
| Date d'annulation | Après annulation | Horodatage UTC |
| Motif d'annulation | Facultatif | Justification éventuelle de l'annulation |

Les informations descriptives historiques des produits doivent être conservées sous forme de snapshots, conformément à INC-006.

Elles comprennent notamment :

- Nom du produit ;
- SKU ;
- Nom de la catégorie ;
- Nom et symbole de l'unité.

Les changements ultérieurs apportés aux produits, catégories ou unités ne doivent pas modifier les informations historiques de l'inventaire.

## 8.5. Conditions préalables à la création

### 8.5.1. Disponibilité d'un autre utilisateur actif

Avant toute création d'inventaire, GOKARI doit vérifier qu'il existe au moins un autre compte ACTIVE, distinct du créateur.

Cet autre compte doit posséder l'un des rôles suivants :

- ADMIN ;
- GESTIONNAIRE.

Cette condition est obligatoire parce que le créateur ne peut jamais valider son propre inventaire.

Si aucun autre utilisateur actif n'est disponible, la création est refusée.

Le système affiche un message explicite indiquant qu'un autre utilisateur actif est nécessaire pour permettre la validation de l'inventaire.

### 8.5.2. Vérification côté backend

La vérification est effectuée côté backend et ne doit pas dépendre uniquement de l'interface utilisateur.

La disponibilité d'un autre utilisateur actif doit également être revérifiée au moment de la validation.

### 8.5.3. Création transactionnelle

La création de l'inventaire et de ses lignes doit être effectuée dans une transaction.

Si une étape échoue, aucune création partielle ne doit subsister.

## 8.6. Constitution et gel de la liste des produits

### 8.6.1. Liste figée

Lors de la création, GOKARI constitue la liste définitive des produits concernés.

Pour chaque produit, le système enregistre :

- Son identifiant ;
- Ses informations descriptives historiques ;
- Sa quantité théorique de référence ;
- Son unité de mesure.

La liste et les quantités théoriques sont figées à la création.

Les produits ajoutés ultérieurement ne sont pas intégrés automatiquement.

### 8.6.2. Produits archivés

Les produits déjà archivés avant la création sont exclus de la sélection d'un inventaire.

Un produit archivé après la création de l'inventaire reste inclus dans celui-ci.

Il doit être compté et suit les mêmes règles de validation que les autres produits concernés.

Son archivage ne libère pas le produit et ne permet pas de contourner le blocage des mouvements ordinaires.

### 8.6.3. Un produit dans un seul inventaire en cours

Un même produit ne peut pas appartenir simultanément à plusieurs inventaires IN_PROGRESS.

Si un produit est déjà concerné par un inventaire en cours, sa sélection dans un autre inventaire est refusée.

En revanche, plusieurs inventaires peuvent être en cours simultanément lorsque leurs listes de produits sont disjointes.

## 8.7. Gel des produits concernés

Dès la création de l'inventaire, tous les produits inclus sont bloqués pour les opérations ordinaires de stock.

Pendant toute la durée de l'état IN_PROGRESS, les opérations suivantes sont interdites sur ces produits :

- Entrée de stock ;
- Sortie de stock ;
- Ajustement manuel ;
- Modification des informations du produit incompatibles avec les règles de gel.

La consultation reste autorisée.

Les produits qui ne sont pas inclus dans l'inventaire restent disponibles.

Le blocage s'applique également aux produits archivés pendant l'inventaire.

Il est levé uniquement lorsque l'inventaire passe à l'état VALIDATED ou CANCELLED.

## 8.8. Quantités théoriques de référence

Pour chaque produit, GOKARI enregistre la quantité disponible au moment de la création de l'inventaire.

Cette quantité constitue le snapshot théorique de référence.

Elle est immuable pendant toute la durée de vie de l'inventaire.

Elle ne doit pas être recalculée ou remplacée par une quantité ultérieure.

Les quantités théoriques doivent correspondre à l'état du stock au moment de la création.

Si une opération de stock concurrente intervient pendant la création, le système doit garantir la cohérence entre la quantité théorique enregistrée et l'état réel du stock.

Toute anomalie de cohérence détectée avant validation doit empêcher la validation de l'inventaire.

## 8.9. Saisie des quantités comptées

### 8.9.1. Règles générales

Le créateur de l'inventaire est responsable de la saisie des quantités physiques comptées.

Pour chaque produit, la quantité comptée doit :

- Être supérieure ou égale à zéro ;
- Respecter une précision maximale de trois décimales significatives ;
- Être exprimée dans l'unité associée au produit ;
- Être validée côté backend.

Aucune quantité négative n'est autorisée.

Aucun arrondi automatique n'est appliqué.

### 8.9.2. Permissions de modification

Seul le créateur de l'inventaire peut modifier les quantités comptées pendant l'état IN_PROGRESS.

L'ADMIN peut consulter et superviser l'inventaire, mais ne peut pas modifier les saisies effectuées par son créateur.

Le validateur ne peut pas modifier les quantités comptées.

### 8.9.3. Historique des modifications

Chaque modification d'une quantité comptée doit être conservée dans un historique immuable.

Chaque événement de modification conserve :

- L'identifiant de l'inventaire ;
- L'identifiant du produit ;
- L'ancienne quantité ;
- La nouvelle quantité ;
- L'utilisateur ayant effectué la modification ;
- La date et l'heure UTC.

L'historique doit permettre de reconstituer chronologiquement les modifications effectuées.

Il reste consultable après validation ou annulation de l'inventaire.

## 8.10. Calcul des écarts

Pour chaque produit, l'écart est calculé comme suit :

**Écart = Quantité comptée − Quantité théorique**

Les résultats sont interprétés de la manière suivante :

| Résultat | Interprétation |
|---|---|
| Écart positif | Surplus de stock |
| Écart négatif | Manque de stock |
| Écart nul | Quantité conforme |

Exemple :

| Donnée | Quantité |
|---|---:|
| Quantité théorique | 20 |
| Quantité comptée | 17 |
| Écart | -3 |

Dans cet exemple, le stock présente un manque de trois unités.

Les écarts sont calculés à partir des snapshots théoriques et des quantités comptées.

Ils ne doivent pas être recalculés à partir d'une quantité théorique modifiée ultérieurement.

## 8.11. Conditions de validation

Un inventaire ne peut être validé que si toutes les conditions suivantes sont respectées :

1. Son statut est IN_PROGRESS.
2. Le validateur possède un compte ACTIVE.
3. Le validateur possède le rôle ADMIN ou GESTIONNAIRE.
4. Le validateur est différent du créateur.
5. Toutes les quantités comptées ont été renseignées.
6. Toutes les quantités comptées sont valides.
7. Les produits concernés sont toujours correctement associés à l'inventaire.
8. Les snapshots théoriques sont cohérents.
9. Les contrôles de concurrence et d'intégrité sont satisfaits.

La disponibilité d'un autre utilisateur actif doit être vérifiée au moment de la validation.

Si le créateur tente de valider son propre inventaire, l'opération est refusée.

Si le validateur n'est plus actif, l'opération est refusée.

## 8.12. Validation et génération des ajustements

### 8.12.1. Principe

La validation est effectuée par un utilisateur différent du créateur.

GOKARI calcule automatiquement les écarts entre les quantités théoriques et les quantités comptées.

Pour chaque produit :

- Si l'écart est positif, un ajustement positif est généré.
- Si l'écart est négatif, un ajustement négatif est généré.
- Si l'écart est nul, aucun mouvement d'ajustement n'est généré.

Le validateur ne peut pas modifier manuellement les écarts calculés.

### 8.12.2. Motif des ajustements

Chaque mouvement d'ajustement généré automatiquement utilise le motif standardisé suivant :

« Écart constaté lors de l'inventaire physique n° INV-XXXX »

Le motif est généré automatiquement à partir de la référence de l'inventaire.

Aucun motif manuel individuel n'est demandé pour chaque produit.

Chaque mouvement d'ajustement conserve une référence explicite vers l'inventaire qui l'a généré.

### 8.12.3. Transaction atomique de validation

La validation complète doit être réalisée dans une seule transaction de base de données.

Cette transaction comprend :

1. Le verrouillage de l'inventaire.
2. La vérification des permissions du validateur.
3. La vérification du statut IN_PROGRESS.
4. La vérification que le validateur est différent du créateur.
5. La vérification de la disponibilité d'un utilisateur actif distinct du créateur.
6. La vérification de la complétude des comptages.
7. La vérification de la cohérence des snapshots théoriques.
8. Le calcul des écarts.
9. La génération des mouvements d'ajustement pour les écarts non nuls.
10. La mise à jour des quantités disponibles.
11. Le recalcul des alertes concernées.
12. L'enregistrement du validateur et de la date de validation.
13. Le passage de l'inventaire au statut VALIDATED.
14. L'enregistrement des événements d'audit.

Toutes ces opérations doivent réussir pour que la validation soit considérée comme réussie.

### 8.12.4. Échec de validation

Si une seule étape échoue :

- La transaction entière est annulée.
- Aucun mouvement d'ajustement partiel ne subsiste.
- Aucune quantité de stock ne reste partiellement modifiée.
- Aucun changement de statut VALIDATED ne subsiste.
- L'inventaire reste IN_PROGRESS.
- Les produits restent bloqués.

Le système doit retourner une erreur exploitable sans exposer de détails techniques sensibles.

## 8.13. Annulation d'un inventaire

### 8.13.1. Conditions d'annulation

Un inventaire peut être annulé uniquement lorsqu'il est IN_PROGRESS.

Les permissions sont les suivantes :

- Le créateur peut annuler son propre inventaire.
- L'ADMIN peut annuler tout inventaire en cours.

Un GESTIONNAIRE ne peut pas annuler l'inventaire d'un autre utilisateur.

Un inventaire VALIDATED ne peut pas être annulé.

### 8.13.2. Conséquences de l'annulation

L'annulation entraîne :

- Le passage au statut CANCELLED ;
- La libération des produits concernés ;
- La conservation de la liste des produits ;
- La conservation des quantités théoriques ;
- La conservation des quantités comptées déjà saisies ;
- La conservation de l'historique des modifications ;
- La conservation de l'auteur et de la date d'annulation ;
- L'enregistrement de l'événement d'audit.

L'annulation ne modifie aucune quantité disponible.

Aucun mouvement d'ajustement n'est généré.

Elle ne déclenche pas de recalcul des alertes de stock puisqu'aucune quantité de stock n'a été modifiée.

### 8.13.3. Transaction d'annulation

L'annulation doit être effectuée dans une transaction atomique.

Elle doit respecter l'ordre global de verrouillage :

1. Inventory ;
2. InventoryItem, triés par identifiant croissant ;
3. Product, triés par identifiant croissant.

La libération des produits et le changement de statut doivent être atomiques.

Si la transaction échoue, l'inventaire reste IN_PROGRESS et les produits restent bloqués.

## 8.14. Gestion des utilisateurs indisponibles

Si le créateur ou un utilisateur susceptible de valider l'inventaire devient DISABLED pendant que l'inventaire est IN_PROGRESS :

- L'inventaire reste IN_PROGRESS.
- Les produits restent bloqués.
- Le créateur et le validateur initial ne sont pas remplacés automatiquement.
- Aucune validation automatique n'est effectuée.
- Aucun contournement de la séparation des responsabilités n'est autorisé.

Si le créateur devient DISABLED, il ne peut plus effectuer de nouvelles saisies.

Si le validateur initial devient DISABLED, un autre utilisateur ACTIVE, différent du créateur, doit effectuer la validation.

Le créateur peut continuer à saisir les quantités tant que son compte est ACTIVE et que l'inventaire reste IN_PROGRESS.

Si aucun utilisateur autorisé ne peut valider l'inventaire, celui-ci reste en cours jusqu'à ce qu'un utilisateur autorisé intervienne ou qu'il soit annulé conformément aux règles de cette section.

## 8.15. Gestion des produits archivés pendant un inventaire

L'ADMIN peut archiver un produit inclus dans un inventaire IN_PROGRESS.

Cependant :

- Le produit reste dans l'inventaire.
- Il doit toujours être compté.
- Son archivage ne libère pas le produit.
- Les mouvements ordinaires restent interdits.
- Les règles de validation restent applicables.

Si l'inventaire est validé, les éventuels ajustements sont générés normalement.

Après validation ou annulation, le produit conserve son statut ARCHIVED.

Il ne devient pas automatiquement actif.

## 8.16. Gestion des inventaires simultanés

Plusieurs inventaires peuvent être en cours simultanément si leurs listes de produits ne se chevauchent pas.

La création d'un inventaire doit verrouiller les produits sélectionnés avant de finaliser leur inclusion.

Le système vérifie qu'aucun des produits n'appartient déjà à un inventaire IN_PROGRESS.

En cas de concurrence :

- Si deux créations concurrentes sélectionnent le même produit, une seule peut réussir.
- Si les créations concernent des produits disjoints, elles peuvent réussir simultanément.
- La base de données doit garantir l'intégrité de cette règle.

La création des lignes d'inventaire et le gel des produits doivent être atomiques.

## 8.17. Gestion transactionnelle et concurrence

### 8.17.1. Verrouillage de l'inventaire

La validation, l'annulation et la modification des quantités comptées doivent être protégées par un verrouillage transactionnel de l'inventaire.

La validation doit vérifier le statut après obtention du verrou.

Une seule validation peut être acceptée.

### 8.17.2. Concurrence entre validation et annulation

La validation et l'annulation doivent toutes deux verrouiller le même inventaire.

La première transaction autorisée à effectuer sa transition détermine l'état final.

L'opération concurrente perdante est refusée sans mutation métier.

Les transitions réussies et les tentatives refusées doivent être traçables.

### 8.17.3. Concurrence entre comptage et validation

Toute modification de quantité comptée doit verrouiller l'inventaire avant de vérifier son statut.

La validation doit également verrouiller l'inventaire avant de vérifier la complétude des comptages.

Ainsi, une modification et une validation concurrentes ne peuvent pas produire un état incohérent.

Si la validation obtient le verrou en premier et réussit, une modification ultérieure est refusée.

Si la modification obtient le verrou en premier, elle doit terminer avant que la validation puisse vérifier les comptages.

### 8.17.4. Ordre global des verrous

Toutes les opérations impliquant plusieurs ressources doivent respecter l'ordre défini dans STO-001 :

1. Inventory ;
2. InventoryItem, triés par identifiant croissant ;
3. Product, triés par identifiant croissant.

Aucune inversion de cet ordre n'est autorisée.

## 8.18. Idempotence de la validation et de l'annulation

La validation et l'annulation doivent respecter les exigences d'idempotence définies dans MISS-002 et INV-010.

Chaque opération critique utilise une clé d'idempotence liée à l'utilisateur et au type d'opération.

Les règles sont les suivantes :

- Même clé et mêmes données : le résultat initial est retourné sans nouvelle mutation.
- Même clé et données différentes : l'opération est refusée.
- Nouvelle opération volontaire : une nouvelle clé doit être utilisée.
- Une opération échouée sans mutation ne bloque pas une nouvelle tentative.

Pour la validation :

- Une même clé ne doit jamais générer plusieurs ensembles de mouvements d'ajustement.
- La base de données doit garantir l'unicité nécessaire.
- Chaque ajustement généré doit être identifié de manière unique par rapport à l'inventaire et au produit concernés.
- Les mouvements d'ajustement et le passage à VALIDATED doivent être enregistrés dans la même transaction.

Les contraintes de la base de données doivent empêcher la duplication des ajustements, même en présence de requêtes concurrentes ou de répétitions de requêtes.

## 8.19. Références historiques et conservation

Les références entre inventaires, produits et mouvements ne doivent pas être supprimées en cascade.

En particulier :

- Une ligne d'inventaire conserve sa référence vers le produit compté.
- Un mouvement d'ajustement conserve sa référence vers l'inventaire.
- Les snapshots descriptifs restent consultables après archivage du produit.
- Les historiques restent accessibles après annulation ou validation.

La suppression définitive d'un produit référencé dans un inventaire est interdite, quel que soit le statut de cet inventaire.

Les inventaires VALIDATED et CANCELLED ne peuvent pas être supprimés.

Les données d'inventaire et leurs historiques sont conservés pendant toute la durée de vie de l'installation GOKARI.

## 8.20. Traçabilité et audit

Les événements suivants doivent être journalisés :

- Création d'un inventaire ;
- Ajout des produits à l'inventaire ;
- Modification d'une quantité comptée ;
- Tentative de modification refusée ;
- Validation réussie ;
- Validation refusée ;
- Annulation réussie ;
- Annulation refusée ;
- Génération des mouvements d'ajustement ;
- Échec d'une opération critique.

Les événements doivent conserver les informations nécessaires :

- Acteur ;
- Opération ;
- Ressource concernée ;
- Résultat ;
- Date et heure UTC ;
- Données pertinentes avant et après lorsque cela s'applique.

Les événements d'audit doivent respecter les règles d'immutabilité et de conservation définies dans la section 3.

## 8.21. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les inventaires | Autorisé | Autorisé |
| Créer un inventaire COMPLETE | Autorisé | Autorisé |
| Créer un inventaire PARTIAL | Autorisé | Autorisé |
| Saisir les quantités de son inventaire | Autorisé si créateur | Autorisé si créateur |
| Modifier les saisies d'un autre utilisateur | Interdit | Interdit |
| Valider son propre inventaire | Interdit | Interdit |
| Valider l'inventaire d'un autre utilisateur | Autorisé si ACTIVE | Autorisé si ACTIVE |
| Annuler son propre inventaire | Autorisé si créateur | Autorisé si créateur |
| Annuler l'inventaire d'un autre utilisateur | Autorisé | Interdit |
| Modifier un inventaire VALIDATED | Interdit | Interdit |
| Supprimer un inventaire | Interdit | Interdit |

La validation reste soumise à la condition que le validateur soit différent du créateur.

---

# Fin de la section 8

# 9. Gestion des alertes de stock

## 9.1. Présentation générale

Le module d'alertes permet de détecter automatiquement les produits dont la quantité disponible atteint ou passe sous leur seuil minimal configuré.

Une alerte informe les utilisateurs qu'un produit nécessite une attention particulière afin de prévenir les ruptures de stock ou de faciliter le réapprovisionnement.

Les alertes sont générées automatiquement par GOKARI à partir de l'état réel du stock et du seuil minimal défini sur chaque produit.

Elles ne nécessitent aucune intervention manuelle pour leur création, leur actualisation ou leur résolution.

Les alertes constituent des événements métier distincts des mouvements de stock et des événements du journal d'audit.

## 9.2. Conditions de déclenchement

Une alerte de stock faible est déclenchée lorsque les deux conditions suivantes sont réunies :

- Le produit possède un seuil minimal configuré ;
- La quantité disponible est inférieure ou égale à ce seuil.

La règle de déclenchement est :

**Quantité disponible ≤ Seuil minimal**

Les cas suivants s'appliquent :

| Situation | Résultat |
|---|---|
| Aucun seuil minimal configuré | Aucune alerte |
| Quantité disponible supérieure au seuil | Aucune alerte active |
| Quantité disponible égale au seuil | Alerte active |
| Quantité disponible inférieure au seuil | Alerte active |
| Seuil égal à zéro et stock égal à zéro | Alerte active |
| Seuil égal à zéro et stock positif | Aucune alerte |

Seuls les produits au statut ACTIVE peuvent générer des alertes.

Les produits ARCHIVED sont exclus de la surveillance et ne génèrent pas de nouvelles alertes.

## 9.3. Informations d'une alerte

Chaque alerte conserve au minimum les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant unique de l'alerte |
| Produit | Oui | Produit concerné |
| Quantité disponible | Oui | Quantité constatée au déclenchement |
| Seuil minimal | Oui | Seuil ayant provoqué le déclenchement |
| Date de détection | Oui | Date et heure UTC du début de l'épisode |
| Statut | Oui | ACTIVE ou RESOLVED |
| Date de résolution | Après résolution | Date et heure UTC de résolution |

L'alerte conserve également les informations nécessaires à son identification et à sa consultation historique.

Les données descriptives nécessaires à la consultation de l'alerte doivent rester exploitables même si le produit est ultérieurement archivé ou modifié.

## 9.4. Cycle de vie d'une alerte

Une alerte possède deux statuts :

- **ACTIVE** : la condition de stock faible est actuellement satisfaite.
- **RESOLVED** : la condition de stock faible n'est plus satisfaite ou le produit a été archivé.

Une alerte ACTIVE reste active tant que :

- Le produit est actif ;
- Le seuil minimal est configuré ;
- La quantité disponible est inférieure ou égale au seuil.

Une alerte est automatiquement résolue lorsque :

- La quantité disponible devient supérieure au seuil ;
- Le seuil minimal est supprimé ;
- Le produit est archivé.

La résolution conserve l'historique de l'alerte.

Une alerte RESOLVED ne peut jamais être réactivée.

Si le même produit repasse ultérieurement sous son seuil, GOKARI crée une nouvelle alerte correspondant à un nouvel épisode.

## 9.5. Unicité des alertes actives

GOKARI doit garantir qu'un produit ne possède jamais plus d'une alerte ACTIVE à la fois.

Cette règle doit être protégée par :

- Les contrôles backend ;
- Les transactions de base de données ;
- Les contraintes d'unicité appropriées.

Une nouvelle alerte ne peut être créée que si aucune alerte ACTIVE n'existe déjà pour le produit.

Les anciennes alertes RESOLVED restent conservées.

Chaque nouvel épisode possède son propre identifiant et sa propre date de détection.

## 9.6. Déclenchement et recalcul automatique

Le recalcul des alertes doit être effectué immédiatement après toute opération susceptible de modifier la quantité disponible ou le seuil minimal.

Les événements concernés sont notamment :

1. Validation d'une entrée ENTRY ;
2. Validation d'une sortie EXIT ;
3. Validation d'un ajustement manuel ADJUSTMENT ;
4. Validation d'une compensation ;
5. Validation d'un inventaire entraînant des ajustements ;
6. Modification du seuil minimal ;
7. Suppression du seuil minimal ;
8. Réactivation d'un produit archivé.

Le recalcul est effectué à partir des valeurs réellement enregistrées en base de données après l'opération.

L'annulation d'un inventaire ne déclenche aucun recalcul d'alerte, puisqu'elle ne modifie pas les quantités disponibles.

L'archivage d'un produit résout automatiquement son éventuelle alerte ACTIVE et arrête la génération de nouvelles alertes.

La réactivation d'un produit reprend la surveillance à partir du seuil minimal conservé.

## 9.7. Cohérence transactionnelle et concurrence

### 9.7.1. Principe général

Le recalcul des alertes doit être cohérent avec l'état réel du stock.

Lorsqu'une opération modifie la quantité disponible, la mise à jour du stock et le recalcul de l'alerte correspondante doivent être effectués dans la même transaction.

Si le recalcul échoue, l'opération de stock doit être entièrement annulée.

Une opération ne doit jamais laisser une quantité disponible modifiée avec une alerte incohérente.

### 9.7.2. Synchronisation des opérations

Les mouvements de stock, les modifications de seuil et les changements de statut du produit doivent respecter les règles de verrouillage définies dans les sections précédentes.

Le produit concerné est verrouillé avant toute lecture des valeurs nécessaires au recalcul.

Les opérations concurrentes doivent être sérialisées de manière à garantir que l'état final de l'alerte correspond à l'état final du produit.

### 9.7.3. Protection contre les doublons

Les opérations concurrentes ne doivent jamais produire plusieurs alertes ACTIVE pour un même produit.

La création et la résolution d'une alerte doivent être transactionnelles.

Les contraintes de la base de données constituent une protection supplémentaire contre les doublons.

Un nouvel épisode ne peut être créé qu'après résolution de l'épisode précédent.

## 9.8. Consultation des alertes

Les utilisateurs ADMIN et GESTIONNAIRE peuvent consulter les alertes.

Une rubrique dédiée permet de consulter les alertes ACTIVE et l'historique des alertes RESOLVED.

Chaque alerte présente au minimum :

- Le nom du produit ;
- Le SKU ;
- La quantité disponible ;
- Le seuil minimal ;
- La date de détection ;
- Le statut de l'alerte.

Les alertes ACTIVE doivent être facilement identifiables.

Les alertes RESOLVED restent consultables afin de conserver l'historique des épisodes de stock faible.

Les produits archivés ne génèrent plus de nouvelles alertes. Leurs anciennes alertes restent consultables dans l'historique.

## 9.9. Affichage sur le tableau de bord

Les alertes ACTIVE sont également accessibles depuis le tableau de bord.

Le tableau de bord permet aux utilisateurs de repérer rapidement les produits nécessitant une attention particulière.

Les règles de calcul des indicateurs du tableau de bord sont définies dans la section 10.

Une alerte ne doit pas être considérée comme un mouvement de stock ni comme une opération de correction.

## 9.10. Absence de gestion manuelle des alertes

Dans le MVP, les utilisateurs ne peuvent pas :

- Créer manuellement une alerte de stock ;
- Résoudre manuellement une alerte ACTIVE ;
- Réactiver une alerte RESOLVED ;
- Supprimer définitivement une alerte ;
- Modifier manuellement les quantités ou seuils enregistrés dans une alerte historique.

La création, l'actualisation et la résolution des alertes sont exclusivement pilotées par les règles métier de GOKARI.

Les utilisateurs peuvent modifier le seuil minimal du produit dans les limites de leurs permissions. Cette modification entraîne automatiquement le recalcul de l'alerte.

## 9.11. Conservation et traçabilité

Les alertes ACTIVE et RESOLVED sont conservées pendant toute la durée de vie de l'installation GOKARI.

Aucune suppression automatique d'une alerte historique n'est autorisée.

Les événements de création et de résolution sont également enregistrés dans le journal d'audit.

Les événements d'audit doivent permettre de retrouver :

- Le produit concerné ;
- L'opération réalisée ;
- L'état précédent et le nouvel état de l'alerte ;
- La date et l'heure UTC ;
- L'opération métier à l'origine du changement, lorsqu'elle existe.

Les alertes restent consultables indépendamment des changements descriptifs ultérieurs apportés aux produits.

## 9.12. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les alertes ACTIVE | Autorisé | Autorisé |
| Consulter les alertes RESOLVED | Autorisé | Autorisé |
| Créer une alerte manuellement | Interdit | Interdit |
| Résoudre une alerte manuellement | Interdit | Interdit |
| Réactiver une alerte RESOLVED | Interdit | Interdit |
| Supprimer une alerte | Interdit | Interdit |
| Modifier le seuil minimal d'un produit | Autorisé | Autorisé |

---

# Fin de la section 9

# 10. Tableau de bord

## 10.1. Présentation générale

Le tableau de bord constitue l'écran principal de suivi de l'activité de gestion de stock dans GOKARI.

Il permet aux utilisateurs de visualiser rapidement l'état actuel du stock et l'évolution récente des mouvements.

Il présente des indicateurs synthétiques et un graphique d'activité permettant d'identifier les tendances et les situations nécessitant une attention particulière.

Le tableau de bord est accessible aux deux rôles :

- ADMIN ;
- GESTIONNAIRE.

Les deux rôles disposent des mêmes indicateurs et des mêmes graphiques.

Les données affichées sont calculées à partir des informations réellement enregistrées dans la base de données.

## 10.2. Indicateurs principaux

Le tableau de bord présente quatre indicateurs.

### 10.2.1. Nombre de produits actifs

Cet indicateur correspond au nombre total de produits dont le statut est ACTIVE.

Les produits archivés sont exclus du calcul.

La valeur représente l'état actuel des produits au moment du calcul.

### 10.2.2. Nombre de produits en stock faible

Cet indicateur correspond au nombre de produits actifs qui possèdent un seuil minimal configuré et dont la quantité disponible est inférieure ou égale à ce seuil.

La règle de calcul est :

**Nombre de produits en stock faible = Nombre de produits ACTIVE avec seuil configuré et quantité disponible ≤ seuil minimal**

Les produits sans seuil minimal sont exclus.

Les produits archivés sont exclus.

Un produit dont le seuil est égal à zéro et dont la quantité disponible est nulle est comptabilisé.

### 10.2.3. Nombre de produits en rupture

Cet indicateur correspond au nombre de produits actifs dont la quantité disponible est exactement égale à zéro.

La règle de calcul est :

**Nombre de produits en rupture = Nombre de produits ACTIVE avec quantité disponible = 0**

Les produits archivés sont exclus.

Cet indicateur est indépendant de la configuration du seuil minimal.

### 10.2.4. Nombre de mouvements aujourd'hui

Cet indicateur correspond au nombre de mouvements de stock validés pendant la journée calendaire actuelle, selon le fuseau horaire configuré dans GOKARI.

Il inclut les mouvements :

- ENTRY ;
- EXIT ;
- ADJUSTMENT manuel ;
- Compensations ;
- Ajustements générés lors de la validation des inventaires.

Seuls les mouvements validés sont comptabilisés.

Les mouvements annulés ou les opérations qui n'ont pas été validées ne sont pas comptabilisés.

## 10.3. Graphique d'évolution des mouvements

Le tableau de bord présente un graphique d'activité couvrant les sept derniers jours calendaires, avec la journée actuelle incluse.

Le graphique distingue trois séries :

1. Entrées ;
2. Sorties ;
3. Ajustements.

Les données sont regroupées par journée calendaire selon le fuseau horaire configuré dans GOKARI.

Les séries sont calculées à partir des mouvements validés.

### 10.3.1. Catégorisation des mouvements

Les mouvements sont répartis comme suit :

- Les mouvements ENTRY alimentent la série des entrées.
- Les mouvements EXIT alimentent la série des sorties.
- Les mouvements ADJUSTMENT alimentent la série des ajustements.

Les compensations et les ajustements générés par les inventaires sont inclus dans la série des ajustements.

### 10.3.2. Présentation des données

Le graphique doit afficher les sept journées concernées, même lorsqu'aucun mouvement n'a été enregistré pendant certaines journées.

Dans ce cas, la valeur affichée pour la série correspondante est zéro.

Les trois séries doivent rester distinctes afin de permettre une lecture claire de l'activité.

Les quantités sont exprimées dans les unités propres aux produits. Le graphique doit donc représenter les volumes de mouvements sans supposer qu'ils sont directement convertibles entre unités différentes.

## 10.4. Règles de calcul temporel

### 10.4.1. Stockage des dates

Tous les horodatages des mouvements sont enregistrés en UTC.

Le fuseau horaire de référence pour les journées calendaires est celui configuré dans les paramètres de l'entreprise.

Le fuseau initial de GOKARI est :

`Africa/Lome`

### 10.4.2. Calcul des périodes

Les limites des journées sont déterminées dans le fuseau horaire configuré, puis converties en UTC pour interroger les données.

Les indicateurs et graphiques doivent utiliser les mêmes règles temporelles.

### 10.4.3. Changement de fuseau horaire

Lorsqu'un ADMIN modifie le fuseau horaire de l'entreprise :

- Les événements historiques restent enregistrés en UTC ;
- Aucun horodatage historique n'est réécrit ;
- Les agrégations du tableau de bord sont recalculées selon le nouveau fuseau ;
- Les journées et périodes affichées utilisent immédiatement le nouveau fuseau ;
- Les mouvements historiques sont interprétés dans le nouveau fuseau pour les agrégations.

Le changement de fuseau ne doit jamais modifier les événements métier d'origine.

## 10.5. Cohérence des données affichées

Les indicateurs de stock faible et de rupture doivent refléter l'état actuel des produits et de leurs quantités disponibles.

Le nombre de mouvements du jour et le graphique doivent refléter les mouvements effectivement validés.

Les calculs sont réalisés côté backend à partir des données enregistrées.

Les résultats ne doivent pas dépendre uniquement de calculs effectués dans le navigateur.

Les données présentées doivent être cohérentes avec les règles métier des modules Produits, Mouvements, Inventaires et Alertes.

## 10.6. Actualisation du tableau de bord

Le tableau de bord doit présenter des données actualisées à partir de l'état enregistré dans GOKARI.

Après une opération qui modifie le stock ou les mouvements, les indicateurs concernés doivent refléter le nouvel état lors de leur prochain chargement ou actualisation.

Le MVP ne définit pas de mécanisme obligatoire de mise à jour en temps réel par WebSocket ou par abonnement événementiel.

Aucune donnée temporaire non confirmée ne doit être présentée comme une opération validée.

## 10.7. Permissions

Les utilisateurs ADMIN et GESTIONNAIRE disposent des mêmes droits de consultation du tableau de bord.

Aucun des deux rôles ne peut modifier manuellement les indicateurs ou les données agrégées.

Les indicateurs sont générés automatiquement à partir des données métier.

## 10.8. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter les indicateurs | Autorisé | Autorisé |
| Consulter le graphique des mouvements | Autorisé | Autorisé |
| Consulter les alertes affichées | Autorisé | Autorisé |
| Modifier les indicateurs | Interdit | Interdit |
| Modifier les agrégations | Interdit | Interdit |

---

# Fin de la section 10

# 11. Rapports et exports

## 11.1. Présentation générale

Le module de rapports et d'exports permet aux utilisateurs de consulter et d'extraire les données opérationnelles de GOKARI sous forme de fichiers CSV.

Il fournit une représentation exploitable des informations relatives :

- Aux produits ;
- Aux mouvements de stock ;
- Aux inventaires.

Les rapports doivent respecter les règles de traçabilité, de cohérence historique et de sécurité définies dans les autres sections de la spécification.

Les exports sont générés côté backend à partir des données enregistrées dans la base de données.

## 11.2. Permissions

Les utilisateurs ADMIN et GESTIONNAIRE disposent des mêmes droits pour consulter et exporter les trois catégories de rapports.

Les données personnelles et techniques éventuellement présentes dans les rapports doivent respecter les règles de protection définies dans la section 3.

Aucun export ne doit révéler des mots de passe, secrets MFA, codes de récupération, jetons de session ou autres données sensibles.

## 11.3. Rapport des produits

### 11.3.1. Contenu

Le rapport des produits présente une ligne par produit.

Il contient au minimum les colonnes suivantes :

| Colonne | Description |
|---|---|
| Nom | Nom actuel du produit |
| SKU | Référence unique du produit |
| Catégorie | Nom actuel de la catégorie associée |
| Unité | Nom et symbole de l'unité |
| Quantité disponible | Stock actuellement enregistré |
| Seuil minimal | Seuil minimal configuré, lorsqu'il existe |

### 11.3.2. Données incluses

Le rapport présente les informations actuelles des produits au moment de la génération.

Les produits actifs et archivés peuvent être consultés et exportés.

Les filtres permettent notamment de sélectionner le statut des produits.

Les changements descriptifs ultérieurs ne modifient pas les données historiques des mouvements ou inventaires.

## 11.4. Rapport des mouvements

### 11.4.1. Contenu

Le rapport des mouvements présente une ligne par mouvement validé.

Il contient au minimum :

- Identifiant du mouvement ;
- Produit concerné ;
- Nom du produit au moment du mouvement ;
- SKU au moment du mouvement ;
- Catégorie au moment du mouvement ;
- Unité au moment du mouvement ;
- Type de mouvement ;
- Quantité ;
- Stock avant ;
- Stock après ;
- Motif, lorsqu'il existe ;
- Auteur ;
- Date et heure UTC ;
- Référence du mouvement initial, lorsqu'il s'agit d'une compensation ;
- Référence de l'inventaire, lorsqu'il s'agit d'un ajustement d'inventaire.

### 11.4.2. Données historiques

Le rapport utilise les snapshots enregistrés au moment de chaque mouvement.

Les changements ultérieurs apportés au nom, au SKU, à la catégorie ou à l'unité d'un produit ne doivent pas modifier les informations historiques exportées.

Les produits archivés restent présents dans l'historique des mouvements.

Les mouvements validés restent consultables même si le produit concerné n'est plus actif.

## 11.5. Rapport des inventaires

### 11.5.1. Contenu

Le rapport des inventaires présente une ligne par produit compté dans un inventaire.

Chaque ligne comprend les données du produit et celles de l'inventaire auquel il appartient.

Il contient au minimum :

- Identifiant et référence de l'inventaire ;
- Type d'inventaire ;
- Statut de l'inventaire ;
- Date de création ;
- Créateur ;
- Date de validation, lorsqu'elle existe ;
- Validateur, lorsqu'il existe ;
- Identifiant du produit ;
- Nom du produit au moment de l'inventaire ;
- SKU au moment de l'inventaire ;
- Catégorie au moment de l'inventaire ;
- Unité au moment de l'inventaire ;
- Quantité théorique ;
- Quantité comptée ;
- Écart ;
- Référence du mouvement d'ajustement éventuel.

### 11.5.2. Données historiques

Le rapport utilise les snapshots enregistrés au moment de l'inventaire.

Les informations historiques ne doivent pas être remplacées par les informations descriptives actuelles du produit.

Les inventaires IN_PROGRESS, VALIDATED et CANCELLED restent consultables et exportables.

Les inventaires annulés conservent les informations disponibles au moment de leur annulation.

## 11.6. Filtres des rapports

Chaque catégorie de rapport propose des filtres adaptés à ses données.

### 11.6.1. Filtres du rapport des produits

Les filtres disponibles sont :

- Nom du produit ;
- SKU ;
- Catégorie ;
- Statut du produit.

Les filtres doivent pouvoir être combinés.

### 11.6.2. Filtres du rapport des mouvements

Les filtres disponibles sont :

- Période ;
- Type de mouvement ;
- Produit ;
- Auteur.

Les filtres doivent pouvoir être combinés.

La période est interprétée selon le fuseau horaire configuré dans GOKARI, puis convertie en UTC côté backend.

### 11.6.3. Filtres du rapport des inventaires

Les filtres disponibles sont :

- Période ;
- Statut ;
- Type d'inventaire ;
- Créateur.

Les filtres doivent pouvoir être combinés.

La période est interprétée selon le fuseau horaire configuré dans GOKARI, puis convertie en UTC côté backend.

### 11.6.4. Comportement par défaut

Aucun filtre de période ou de statut n'est appliqué automatiquement.

En l'absence de filtres, tous les résultats correspondant au type de rapport demandé sont accessibles, sous réserve de la limite maximale d'export.

Les mêmes filtres doivent être appliqués à la consultation et à l'export du rapport.

## 11.7. Cohérence des données exportées

Chaque export doit utiliser un snapshot cohérent de la base de données correspondant au début de la génération.

Les données validées après la prise de ce snapshot ne doivent pas apparaître dans l'export en cours.

Les filtres et les données exportées doivent être évalués sur le même snapshot.

Les règles suivantes s'appliquent :

- Le rapport des produits présente les informations actuelles au moment du snapshot.
- Le rapport des mouvements présente les snapshots historiques de chaque mouvement.
- Le rapport des inventaires présente les snapshots historiques de chaque ligne d'inventaire.

Un export ne doit jamais mélanger des données provenant d'états incohérents de la base de données.

## 11.8. Limite du nombre de lignes

Le nombre maximal de lignes autorisées pour un export est de **10 000**.

La limite est évaluée après application de tous les filtres.

Les règles sont les suivantes :

- Jusqu'à 10 000 lignes incluses : export autorisé.
- À partir de 10 001 lignes : export refusé.

En cas de dépassement :

- Aucun fichier partiel ne doit être généré ;
- Le système indique que le nombre de résultats dépasse la limite ;
- Le nombre de lignes trouvées est communiqué ;
- L'utilisateur est invité à réduire ses filtres.

La limite concerne les lignes de données, sans compter la ligne d'en-tête.

## 11.9. Format CSV

Les trois rapports sont exportés au format CSV.

Les règles de formatage sont les suivantes :

- Encodage UTF-8 ;
- BOM UTF-8 en début de fichier ;
- Séparateur de colonnes point-virgule (`;`) ;
- Première ligne contenant les en-têtes ;
- Échappement correct des séparateurs, guillemets et retours à la ligne ;
- Format de date et d'heure conforme aux paramètres de l'entreprise ;
- Format des nombres conforme aux paramètres de GOKARI.

Les fichiers doivent pouvoir être ouverts dans les tableurs courants.

## 11.10. Protection contre les injections CSV

Les valeurs textuelles provenant des données métier doivent être neutralisées avant leur insertion dans un fichier CSV.

GOKARI doit notamment empêcher qu'une valeur textuelle soit interprétée comme une formule par un tableur.

Les valeurs textuelles commençant notamment par les caractères suivants doivent être traitées :

- `=`
- `+`
- `-`
- `@`

Les caractères de contrôle et les variantes dangereuses doivent également être pris en compte.

La neutralisation doit préserver les valeurs numériques légitimes.

La protection doit être appliquée côté backend à toutes les colonnes textuelles exportées, y compris les noms, SKU, motifs, descriptions et autres champs susceptibles de contenir du texte contrôlé par un utilisateur.

L'échappement CSV et la neutralisation des formules sont deux protections complémentaires : l'une ne remplace pas l'autre.

## 11.11. Nom des fichiers

Chaque export utilise le format de nommage suivant :

`GOKARI_<type_rapport>_<date_heure>.csv`

Les types de rapport sont identifiés de manière cohérente :

- `produits` ;
- `mouvements` ;
- `inventaires`.

La date et l'heure du nom de fichier sont générées selon le fuseau horaire configuré dans GOKARI.

## 11.12. Gestion des erreurs

Si un export échoue :

- Aucun fichier incomplet ne doit être présenté comme valide ;
- Le système retourne un message d'erreur compréhensible en français ;
- Les détails techniques restent dans les logs techniques ;
- Un identifiant de corrélation est disponible pour faciliter le diagnostic.

Si le nombre de lignes dépasse la limite autorisée, le refus est explicite et aucun export partiel n'est produit.

## 11.13. Traçabilité et protection des données

Les opérations d'export doivent respecter les règles générales de journalisation et de protection des données.

Les événements pertinents doivent être traçables conformément à la politique d'audit.

Les rapports ne doivent contenir que les informations nécessaires à leur finalité.

Aucun secret d'authentification, jeton de session ou donnée technique confidentielle ne doit être exporté.

---

# Fin de la section 11

# 12. Paramètres système et configuration

## 12.1. Présentation générale

Le module des paramètres système permet de configurer les informations générales de l'installation GOKARI et les préférences utilisées dans l'ensemble de l'application.

Il centralise les paramètres nécessaires à l'affichage, aux calculs temporels, à la gestion des unités et à la cohérence des données.

Les paramètres sont communs à toute l'installation GOKARI.

Ils ne sont pas configurables individuellement par utilisateur dans le MVP.

## 12.2. Permissions

L'ADMIN est le seul utilisateur autorisé à consulter et modifier l'ensemble des paramètres système.

Le GESTIONNAIRE peut consulter uniquement les paramètres nécessaires à l'utilisation normale de GOKARI.

Le GESTIONNAIRE ne peut modifier aucun paramètre système.

Les modifications sont validées côté backend, indépendamment des contrôles de l'interface.

## 12.3. Informations de l'entreprise

### 12.3.1. Nom de l'entreprise

Le nom de l'entreprise est obligatoire lors de l'initialisation de GOKARI.

Il est utilisé dans l'interface et dans les documents et rapports générés par l'application.

Le nom doit respecter les règles suivantes :

- Valeur non vide après suppression des espaces périphériques ;
- Longueur maximale de 150 caractères ;
- Normalisation des espaces multiples ;
- Conservation d'une valeur cohérente dans toute l'application.

Seul l'ADMIN peut modifier le nom de l'entreprise.

Toute modification doit être auditée avec :

- L'ancienne valeur ;
- La nouvelle valeur ;
- L'identifiant de l'ADMIN ;
- La date et l'heure UTC.

Les nouveaux affichages et exports utilisent le nom actualisé.

La modification ne change aucune donnée métier historique.

## 12.4. Fuseau horaire de l'entreprise

### 12.4.1. Valeur initiale

Le fuseau horaire initial est :

`Africa/Lome`

### 12.4.2. Modification

Seul l'ADMIN peut modifier le fuseau horaire.

La nouvelle valeur doit correspondre à un identifiant de fuseau horaire IANA valide.

Toute modification doit être effectuée dans une transaction et enregistrer :

- L'ancien fuseau ;
- Le nouveau fuseau ;
- L'identifiant de l'ADMIN ;
- La date et l'heure UTC.

### 12.4.3. Conséquences du changement

Après modification :

- Les horodatages stockés restent en UTC ;
- Les affichages utilisent immédiatement le nouveau fuseau ;
- Les agrégations du tableau de bord sont recalculées selon le nouveau fuseau ;
- Les filtres de période utilisent le nouveau fuseau ;
- Les exports générés ensuite utilisent le nouveau fuseau ;
- Les historiques sont affichés selon le nouveau fuseau.

Aucun événement métier historique ne doit être réécrit ou antidaté.

## 12.5. Paramètres de formatage des dates et heures

Le format de date par défaut est :

`JJ/MM/AAAA`

Le format d'heure par défaut est :

`HH:mm`

L'heure utilise le format 24 heures.

Ces formats sont appliqués de manière uniforme dans :

- Les écrans de consultation ;
- Les tableaux ;
- Les historiques ;
- Les détails des mouvements ;
- Les inventaires ;
- Les alertes ;
- Les rapports ;
- Les exports CSV.

Les dates et heures affichées sont interprétées selon le fuseau horaire de l'entreprise.

Les paramètres de formatage ne doivent jamais modifier les valeurs UTC stockées.

## 12.6. Paramètres de formatage des nombres

Les règles de formatage par défaut sont :

- Virgule comme séparateur décimal ;
- Espace comme séparateur des milliers ;
- Suppression des zéros décimaux non significatifs ;
- Conservation de la précision réellement enregistrée ;
- Aucun arrondi destiné uniquement à simplifier l'affichage.

Exemple :

- Valeur stockée : `1250.500`
- Affichage : `1 250,5`

La valeur numérique réelle reste inchangée.

Les paramètres de formatage sont appliqués uniformément dans l'interface, les historiques et les exports.

## 12.7. Paramètres des séparateurs

Les séparateurs numériques utilisés pour l'affichage peuvent être configurés par l'ADMIN dans les limites prévues par GOKARI.

Le système doit empêcher toute configuration incohérente entre les séparateurs décimaux et les séparateurs de milliers.

La modification des séparateurs ne doit pas altérer les valeurs numériques stockées.

Les exports CSV doivent respecter les règles de formatage actives, tout en conservant le séparateur de colonnes `;` défini dans la section 11.

## 12.8. Devise

La devise du MVP est fixée à :

`XOF`

Elle est utilisée de manière uniforme dans les affichages et documents concernés.

La devise est fixe et ne peut pas être modifiée depuis l'interface, y compris par l'ADMIN.

Le MVP ne prend pas en charge :

- La gestion de plusieurs devises ;
- La conversion de devises ;
- Les taux de change ;
- Les opérations de change.

Toute évolution vers une prise en charge multidevise nécessitera une décision fonctionnelle et une migration technique explicite.

## 12.9. Gestion des unités prédéfinies et personnalisées

Les unités de mesure sont gérées conformément à la section 6.

L'initialisation de GOKARI doit créer les unités prédéfinies suivantes :

| Nom | Symbole |
|---|---|
| Pièce | pcs |
| Kilogramme | kg |
| Gramme | g |
| Litre | L |
| Millilitre | mL |
| Mètre | m |
| Centimètre | cm |
| Carton | ctn |
| Paquet | pkt |
| Sac | sac |

Les unités prédéfinies sont protégées contre la modification, la suppression et la désactivation.

L'ADMIN peut créer, modifier, désactiver et réactiver des unités personnalisées conformément aux règles de la section 6.

Les règles suivantes s'appliquent :

- Une unité associée à un produit ne peut pas être supprimée définitivement.
- Une unité désactivée reste visible sur les produits et dans les historiques.
- Une unité désactivée ne peut pas être sélectionnée pour une nouvelle affectation ou une modification.
- Une unité réactivée conserve son identité et ses associations historiques.
- Les noms et symboles restent uniques sans distinction de casse, y compris pour les unités désactivées.
- Les noms et symboles désactivés ne peuvent pas être réutilisés par une autre unité.

## 12.10. Validation et atomicité des paramètres

Toute modification des paramètres doit être validée côté backend.

Les règles suivantes s'appliquent :

- Les valeurs doivent respecter les contraintes définies pour chaque paramètre.
- Une modification de plusieurs paramètres doit être atomique.
- Une configuration partiellement valide ne doit pas être enregistrée.
- Une erreur doit annuler l'ensemble de la transaction.
- Les modifications doivent être auditées avec les anciennes et nouvelles valeurs.
- Les paramètres non concernés par une modification doivent rester inchangés.

Les conflits entre modifications concurrentes doivent être détectés.

## 12.11. Contrôle de concurrence des configurations

GOKARI utilise un mécanisme de version de configuration afin de détecter les modifications concurrentes.

Chaque configuration possède une version.

Lorsqu'un ADMIN demande une modification, il transmet la version qu'il a consultée.

Le backend compare cette version à la version actuellement enregistrée.

Deux cas sont possibles :

- Si les versions correspondent, la modification est acceptée et la version est incrémentée.
- Si les versions diffèrent, la modification est refusée et l'ADMIN doit recharger la configuration avant de réessayer.

Ce mécanisme évite qu'une modification écrase silencieusement une configuration plus récente.

## 12.12. Initialisation de GOKARI

### 12.12.1. Principe

L'initialisation est une opération technique contrôlée, destinée à préparer une installation GOKARI avant son utilisation.

Elle n'est pas accessible depuis l'interface normale de l'application.

Elle ne constitue pas un mécanisme d'inscription publique.

### 12.12.2. Éléments initialisés

L'initialisation comprend notamment :

1. Vérification que l'installation n'est pas déjà initialisée ;
2. Configuration du nom de l'entreprise ;
3. Configuration du fuseau horaire initial `Africa/Lome` ;
4. Configuration de la devise fixe `XOF` ;
5. Création des unités prédéfinies ;
6. Initialisation du premier compte ADMIN selon les règles de la section 3 ;
7. Vérification de la cohérence des données initiales ;
8. Marquage de l'installation comme initialisée.

Le nom de l'entreprise et les informations nécessaires à l'initialisation du premier ADMIN doivent être fournis par la procédure technique sécurisée.

### 12.12.3. Atomicité et idempotence

L'initialisation doit être contrôlée et idempotente.

Elle ne peut être exécutée que si l'installation n'a pas encore été initialisée.

Le système doit empêcher les doublons et les initialisations concurrentes.

Le marquage comme installation initialisée ne doit intervenir qu'après la réussite complète des opérations.

Si une étape échoue :

- L'initialisation complète est annulée ;
- L'installation ne doit pas être considérée comme opérationnelle ;
- Une nouvelle tentative doit être possible sans créer de doublons ni compromettre les données.

### 12.12.4. Protection après initialisation

Une fois l'installation initialisée, toute nouvelle tentative d'initialisation est refusée par défaut.

Le contrôle doit être assuré côté backend et par la base de données.

Le compte applicatif ne doit pas pouvoir réinitialiser l'installation ou effacer les données existantes.

Aucune réinitialisation automatique des comptes, paramètres ou données métier n'est autorisée.

Toute intervention exceptionnelle doit suivre une procédure technique sécurisée, être autorisée par un opérateur compétent et laisser une trace dans les journaux techniques sécurisés.

Une restauration après sinistre suit les procédures de sauvegarde et de restauration définies dans la section 15, et non la procédure d'initialisation.

## 12.13. Audit et traçabilité des paramètres

Les modifications de paramètres doivent être enregistrées dans le journal d'audit.

L'événement conserve au minimum :

- L'utilisateur responsable ;
- Le paramètre modifié ;
- L'ancienne valeur ;
- La nouvelle valeur ;
- La date et l'heure UTC ;
- Le résultat de l'opération.

Les secrets et informations sensibles ne doivent jamais apparaître dans les événements d'audit ou les logs techniques.

## 12.14. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter l'ensemble des paramètres | Autorisé | Interdit |
| Consulter les paramètres nécessaires à l'utilisation | Autorisé | Autorisé |
| Modifier le nom de l'entreprise | Autorisé | Interdit |
| Modifier le fuseau horaire | Autorisé | Interdit |
| Modifier les formats d'affichage | Autorisé | Interdit |
| Modifier les séparateurs | Autorisé | Interdit |
| Modifier la devise | Interdit | Interdit |
| Consulter les unités | Autorisé | Autorisé |
| Créer des unités personnalisées | Autorisé | Interdit |
| Modifier les unités personnalisées | Autorisé | Interdit |
| Désactiver ou réactiver une unité personnalisée | Autorisé | Interdit |
| Initialiser l'installation | Procédure technique sécurisée uniquement | Interdit |
| Réinitialiser l'installation depuis l'application | Interdit | Interdit |

---

# Fin de la section 12

# 13. Journal d'audit et traçabilité

## 13.1. Présentation générale

Le journal d'audit constitue le mécanisme central de traçabilité des opérations réalisées dans GOKARI.

Il permet de conserver une trace fiable des actions importantes effectuées par les utilisateurs et par le système.

Il contribue à :

- Reconstituer les opérations métier ;
- Identifier les utilisateurs responsables ;
- Comprendre les modifications apportées aux données ;
- Détecter les tentatives d'accès non autorisées ;
- Analyser les incidents ;
- Vérifier l'intégrité des opérations ;
- Faciliter les contrôles et investigations.

Le journal d'audit est distinct :

- De l'historique des mouvements de stock ;
- De l'historique des modifications des quantités comptées ;
- Des logs techniques applicatifs ;
- Des journaux d'exploitation et de sécurité de l'infrastructure.

Ces mécanismes sont complémentaires et ne doivent pas être confondus.

## 13.2. Principes fondamentaux

Le journal d'audit repose sur les principes suivants :

- Les événements d'audit sont append-only.
- Un événement enregistré ne peut jamais être modifié ou supprimé par le compte applicatif.
- Les événements ne sont pas supprimés automatiquement pendant la durée de vie de l'installation.
- Les opérations sensibles réussies sont journalisées.
- Les tentatives refusées pour des raisons de sécurité ou de permissions sont également journalisées.
- Les événements sont horodatés en UTC.
- Les événements doivent identifier l'acteur, l'opération, la ressource et le résultat.
- Les données sensibles d'authentification ne doivent jamais être enregistrées.
- Le journal d'audit doit être inclus dans les sauvegardes GOKARI.

## 13.3. Informations d'un événement d'audit

Chaque événement d'audit conserve au minimum les informations suivantes :

| Champ | Obligatoire | Description |
|---|---|---|
| ID | Oui | Identifiant unique de l'événement |
| Acteur | Oui | Utilisateur, système ou acteur anonyme |
| Opération | Oui | Action réalisée ou tentée |
| Ressource | Oui | Objet métier ou technique concerné |
| Résultat | Oui | Succès ou refus |
| Date et heure | Oui | Horodatage UTC |
| Données pertinentes | Selon opération | Informations nécessaires à la compréhension de l'événement |

Lorsque cela est pertinent, l'événement conserve les valeurs avant et après l'opération.

Les événements doivent permettre de comprendre précisément quelle action a été effectuée, sur quelle ressource, par quel acteur et avec quel résultat.

Les événements automatiques peuvent identifier le système comme acteur.

Les tentatives effectuées sans authentification valide doivent pouvoir être enregistrées avec un acteur anonyme.

## 13.4. Événements obligatoirement journalisés

Les événements suivants doivent notamment être enregistrés.

### 13.4.1. Gestion des comptes

- Création d'un compte GESTIONNAIRE ;
- Désactivation et réactivation d'un compte ;
- Génération d'un mot de passe temporaire ;
- Réinitialisation d'un mot de passe ;
- Changement de mot de passe ;
- Modification des informations personnelles ;
- Révocation d'une session ;
- Tentatives d'authentification réussies ou échouées ;
- Refus d'accès pour compte désactivé ;
- Événements de configuration, activation ou désactivation MFA ;
- Utilisation ou renouvellement des codes de récupération MFA ;
- Tentatives de récupération ou d'accès refusées.

### 13.4.2. Gestion des produits, catégories et unités

- Création et modification d'un produit ;
- Archivage et réactivation d'un produit ;
- Suppression définitive autorisée d'un produit ;
- Création, modification, désactivation et réactivation d'une catégorie ;
- Suppression définitive autorisée d'une catégorie ;
- Création, modification, désactivation et réactivation d'une unité personnalisée ;
- Suppression définitive autorisée d'une unité personnalisée ;
- Refus des opérations interdites.

### 13.4.3. Gestion des mouvements

- Création d'une entrée ;
- Création d'une sortie ;
- Création d'un ajustement manuel ;
- Création d'une compensation ;
- Refus d'un mouvement ;
- Refus d'une compensation ;
- Échec d'une opération de stock nécessitant une traçabilité de sécurité ou d'intégrité.

Les mouvements validés possèdent également leur propre historique métier.

### 13.4.4. Gestion des inventaires

- Création d'un inventaire ;
- Modification d'une quantité comptée ;
- Validation d'un inventaire ;
- Annulation d'un inventaire ;
- Refus de validation ;
- Refus d'annulation ;
- Tentative de modification interdite ;
- Échec de contrôle de cohérence.

### 13.4.5. Alertes

- Création automatique d'une alerte ;
- Résolution automatique d'une alerte ;
- Échec de traitement ayant un impact sur la cohérence des alertes.

### 13.4.6. Paramètres système

- Modification du nom de l'entreprise ;
- Modification du fuseau horaire ;
- Modification des formats ;
- Modification des séparateurs ;
- Modification des paramètres globaux ;
- Tentative de modification interdite ;
- Échec d'une modification de configuration.

### 13.4.7. Exports

Les opérations d'export doivent être traçables.

Les événements pertinents comprennent notamment :

- Génération réussie d'un rapport ;
- Refus d'un export en raison de la limite de lignes ;
- Refus d'accès à un rapport ;
- Échec d'une génération.

Les informations enregistrées doivent permettre d'identifier le type de rapport, l'utilisateur, la date et le résultat, sans conserver inutilement le contenu complet du fichier exporté.

## 13.5. Journalisation des opérations refusées

Les tentatives refusées pour des raisons de sécurité ou de permissions doivent être journalisées, même si aucune mutation métier n'a été effectuée.

Cela comprend notamment :

- Tentative d'accès à une ressource interdite ;
- Tentative de modification d'une donnée immuable ;
- Tentative d'opération sur un produit bloqué par un inventaire ;
- Tentative de validation de son propre inventaire ;
- Tentative de suppression définitive interdite ;
- Tentative de modification des paramètres par un GESTIONNAIRE ;
- Tentative d'accès avec un compte désactivé ;
- Tentative d'initialisation d'une installation déjà initialisée.

L'événement doit indiquer le résultat REFUSED ou un statut équivalent.

La journalisation d'un refus ne doit pas dépendre de la réussite d'une transaction métier qui a été volontairement annulée.

Le mécanisme d'audit des refus doit permettre de conserver l'événement sans enregistrer de mutation métier interdite.

## 13.6. Atomicité des opérations et audit

Pour toute opération métier sensible réussie, l'écriture de l'événement d'audit doit faire partie de la même transaction que l'opération concernée.

Exemples :

- Création d'un mouvement et mise à jour du stock ;
- Validation d'un inventaire et génération des ajustements ;
- Modification d'un paramètre système ;
- Modification d'une catégorie ou d'une unité ;
- Désactivation d'un compte.

Si l'écriture de l'événement d'audit échoue, l'opération métier correspondante doit être entièrement annulée.

Aucune opération sensible réussie ne doit être conservée sans son événement d'audit obligatoire.

Les tentatives refusées sont traitées séparément lorsqu'aucune transaction métier réussie n'existe.

## 13.7. Immutabilité et protection du journal

Le journal d'audit doit être protégé au niveau de PostgreSQL.

Le rôle applicatif utilisé par GOKARI ne doit posséder aucun privilège permettant de :

- Modifier un événement existant ;
- Supprimer un événement existant ;
- Vider le journal ;
- Réécrire l'historique ;
- Contourner les protections append-only.

Les permissions de la base de données doivent garantir que le compte applicatif peut uniquement ajouter de nouveaux événements et consulter ceux autorisés.

Toute intervention exceptionnelle sur le stockage du journal relève d'une procédure technique sécurisée, effectuée par un opérateur autorisé et tracée hors du journal applicatif.

Aucune intervention ne doit permettre de présenter un historique modifié comme un historique intact.

## 13.8. Consultation du journal d'audit

L'ADMIN est le seul rôle autorisé à consulter le journal d'audit global.

Le GESTIONNAIRE ne peut pas consulter le journal d'audit.

L'ADMIN doit pouvoir consulter les événements selon les informations disponibles, notamment :

- Acteur ;
- Type d'opération ;
- Ressource concernée ;
- Résultat ;
- Période ;
- Date et heure.

La consultation ne donne aucun droit de modification ou de suppression.

Les utilisateurs ne peuvent jamais consulter les secrets d'authentification contenus dans les mécanismes internes de sécurité.

## 13.9. Séparation entre audit et logs techniques

Le journal d'audit ne remplace pas les logs techniques.

Les logs techniques servent au diagnostic des erreurs, au suivi des performances et à l'analyse du fonctionnement de l'application.

Ils doivent être structurés et comporter notamment :

- Date et heure UTC ;
- Niveau de gravité ;
- Service ou composant ;
- Type d'événement ;
- Identifiant de corrélation ;
- Informations techniques nécessaires au diagnostic.

Les logs techniques sont soumis aux règles de sécurité définies dans la section 16.

Ils ne doivent pas contenir de secrets ou de données d'authentification.

## 13.10. Données interdites dans le journal et les logs

Les informations suivantes ne doivent jamais être enregistrées en clair dans le journal d'audit ou les logs applicatifs :

- Mots de passe ;
- Mots de passe temporaires ;
- Codes OTP ;
- Secrets TOTP ;
- Codes de récupération MFA ;
- Jetons de session ;
- Cookies de session ;
- Clés API ;
- Secrets de configuration ;
- Données complètes de requêtes contenant des informations d'authentification.

Les données techniques ou personnelles non nécessaires doivent être exclues ou expurgées.

Les événements doivent contenir uniquement les informations utiles à la traçabilité et à la sécurité.

## 13.11. Conservation et sauvegarde

Les événements d'audit sont conservés pendant toute la durée de vie de l'installation GOKARI.

Aucune purge automatique n'est autorisée pour libérer de l'espace disque.

Le journal d'audit doit être inclus dans les sauvegardes quotidiennes.

Après restauration, son intégrité, ses relations et son exploitabilité doivent être vérifiées.

Les sauvegardes et restaurations sont régies par la section 15.

Toute intervention exceptionnelle sur les données d'audit doit être documentée et effectuée par un opérateur technique autorisé.

## 13.12. Matrice synthétique des permissions

| Opération | ADMIN | GESTIONNAIRE |
|---|---|---|
| Consulter le journal d'audit global | Autorisé | Interdit |
| Filtrer les événements | Autorisé | Interdit |
| Ajouter manuellement un événement d'audit | Interdit depuis l'interface | Interdit |
| Modifier un événement existant | Interdit | Interdit |
| Supprimer un événement existant | Interdit | Interdit |
| Exporter ou consulter des secrets d'authentification | Interdit | Interdit |

---

# Fin de la section 13

# 14. Exigences transversales de qualité et de sécurité

## 14.1. Présentation générale

Les exigences transversales définissent les règles techniques, fonctionnelles et qualitatives applicables à l'ensemble de GOKARI.

Elles garantissent un fonctionnement cohérent, sécurisé, prévisible et maintenable de l'application.

Elles s'appliquent à tous les modules, notamment :

- Gestion des utilisateurs ;
- Gestion des produits ;
- Gestion des catégories et unités ;
- Gestion des mouvements ;
- Gestion des inventaires ;
- Gestion des alertes ;
- Tableau de bord ;
- Rapports et exports ;
- Paramètres système ;
- Journal d'audit.

## 14.2. Langue et formats généraux

### 14.2.1. Langue de l'application

Le français est l'unique langue de l'interface dans le MVP.

Les données saisies par les utilisateurs peuvent contenir d'autres langues et caractères Unicode.

Les messages d'erreur, confirmations, libellés et informations système sont présentés en français.

### 14.2.2. Dates et heures

Tous les horodatages sont stockés en UTC.

L'affichage utilise le fuseau horaire configuré pour l'entreprise.

Les formats par défaut sont :

- Date : `JJ/MM/AAAA` ;
- Heure : `HH:mm`.

Les périodes saisies par les utilisateurs sont interprétées dans le fuseau de l'entreprise, puis converties en UTC côté backend.

Les dates invalides ou ambiguës doivent être refusées.

Aucun changement de format ou de fuseau ne doit modifier les horodatages enregistrés.

### 14.2.3. Nombres et quantités

Les quantités sont stockées et calculées avec une précision décimale exacte.

Les valeurs numériques doivent respecter les contraintes de chaque donnée métier.

Pour les quantités de stock :

- Maximum trois décimales significatives ;
- Aucun arrondi automatique ;
- Zéros décimaux non significatifs normalisés ;
- Limites compatibles avec `NUMERIC(12,3)`.

Les calculs métier doivent être effectués côté backend sans conversion imprécise en nombres flottants.

L'affichage des nombres respecte les paramètres de l'entreprise.

## 14.3. Validation des données

Toute donnée reçue par le backend doit être validée indépendamment des contrôles effectués dans l'interface.

Les validations comprennent notamment :

- Présence des champs obligatoires ;
- Formats attendus ;
- Longueurs minimales et maximales ;
- Valeurs numériques et limites ;
- Statuts autorisés ;
- Cohérence entre les ressources liées ;
- Permissions de l'utilisateur ;
- Contraintes métier ;
- Unicité des données concernées.

Les données invalides doivent être refusées avant toute mutation métier.

Les erreurs de validation doivent identifier les champs concernés et expliquer clairement la correction attendue.

Les contraintes essentielles doivent également être garanties au niveau de la base de données lorsque cela est possible.

## 14.4. Gestion des erreurs

### 14.4.1. Messages utilisateur

Les erreurs présentées aux utilisateurs doivent être rédigées en français.

Elles doivent être compréhensibles et indiquer, lorsque cela est possible, l'action nécessaire pour résoudre le problème.

Les erreurs de validation doivent être associées aux champs concernés.

Les erreurs inattendues ne doivent jamais exposer :

- Des traces d'exécution ;
- Des requêtes SQL ;
- Des chemins internes ;
- Des secrets ;
- Des informations sensibles ;
- Des détails d'infrastructure.

### 14.4.2. Codes d'erreur

Les réponses API doivent utiliser des codes d'erreur stables.

Un même type d'erreur métier doit conserver une identification cohérente entre les différentes versions compatibles de l'API.

Les codes permettent au frontend de distinguer les erreurs de validation, permissions, authentification, conflit et erreurs techniques.

### 14.4.3. Diagnostic technique

Les erreurs inattendues doivent être enregistrées dans les logs techniques structurés.

Chaque requête doit disposer d'un identifiant de corrélation permettant de relier les informations techniques correspondantes.

L'identifiant peut être communiqué à l'utilisateur lorsqu'une erreur inattendue nécessite un diagnostic.

## 14.5. Transactions et intégrité des opérations

Toute mutation métier doit respecter les règles transactionnelles définies dans les sections correspondantes.

Les principes suivants s'appliquent :

- Aucune mutation partielle n'est autorisée ;
- Les opérations liées doivent être atomiques ;
- Les contraintes métier doivent être vérifiées côté backend ;
- Les opérations concurrentes incompatibles doivent être synchronisées ;
- Les contraintes d'intégrité de la base de données doivent être exploitées ;
- Une erreur doit entraîner le rollback de l'ensemble de l'opération concernée.

Une opération considérée comme réussie doit correspondre à un état effectivement enregistré en base de données.

## 14.6. Protection contre les doubles soumissions

GOKARI doit empêcher qu'une même action utilisateur soit exécutée plusieurs fois involontairement.

La protection repose sur deux niveaux complémentaires.

### 14.6.1. Frontend

Lorsqu'une opération est en cours :

- Le contrôle de validation doit être désactivé ;
- Un indicateur de traitement doit être affiché ;
- L'utilisateur ne doit pas pouvoir déclencher plusieurs fois la même soumission involontairement.

### 14.6.2. Backend

Le backend doit rester la source de vérité.

Il doit protéger les opérations contre les répétitions et les requêtes concurrentes.

Les opérations critiques utilisent les mécanismes d'idempotence définis dans les sections correspondantes, notamment :

- Création des mouvements ;
- Création des compensations ;
- Validation des inventaires ;
- Annulation des inventaires.

La protection frontend ne remplace jamais les contrôles backend.

## 14.7. Sécurité des échanges et des sessions

Les échanges entre le navigateur et le backend doivent être protégés.

En production :

- L'application utilise HTTPS ;
- Les cookies de session sont `HttpOnly` et `Secure` ;
- La protection CSRF est appliquée ;
- Les secrets ne sont jamais transmis dans des URL ;
- Les données sensibles ne sont pas exposées dans les réponses API ;
- Les permissions sont vérifiées côté backend pour chaque opération protégée.

Les règles complètes de gestion des sessions et de l'authentification sont définies dans la section 3.

## 14.8. Conservation et suppression des données

Aucune suppression automatique des données métier essentielles n'est autorisée pendant la durée de vie de l'installation GOKARI, sauf règle métier explicitement définie.

Cette exigence concerne notamment :

- Les produits archivés ;
- Les mouvements validés ;
- Les compensations ;
- Les inventaires validés ou annulés ;
- Les alertes résolues ;
- Les comptes désactivés ;
- Les événements d'audit ;
- Les historiques nécessaires à la traçabilité.

Les règles spécifiques de conservation des données personnelles et techniques sont définies dans la section 17.

Les règles de sauvegarde et de restauration sont définies dans la section 15.

## 14.9. Compatibilité des navigateurs

GOKARI doit être compatible avec les versions majeures courantes des deux dernières générations des navigateurs suivants :

- Google Chrome ;
- Microsoft Edge ;
- Mozilla Firefox ;
- Apple Safari.

Les versions obsolètes et les navigateurs qui ne respectent pas les fonctionnalités nécessaires au fonctionnement de l'application ne sont pas pris en charge.

## 14.10. Adaptation aux écrans

L'interface doit être responsive et exploitable sur :

- Ordinateurs de bureau ;
- Tablettes ;
- Téléphones mobiles.

Les fonctionnalités essentielles doivent rester accessibles sur les différentes tailles d'écran.

Les tableaux et contenus volumineux doivent disposer de mécanismes d'affichage adaptés aux petits écrans.

La navigation doit rester cohérente et utilisable sans perte des fonctions métier essentielles.

## 14.11. Accessibilité

GOKARI vise le niveau WCAG 2.1 AA.

Les exigences comprennent notamment :

- Navigation complète au clavier ;
- Indication visible du focus ;
- Contrastes suffisants ;
- Libellés explicites pour les champs ;
- Association des messages d'erreur aux champs concernés ;
- Structure sémantique cohérente ;
- Alternatives textuelles pour les contenus visuels informatifs ;
- Identification des statuts sans dépendre uniquement de la couleur.

Les confirmations, alertes et messages importants doivent être présentés de manière accessible.

## 14.12. Confirmations des opérations sensibles

Une confirmation explicite doit être demandée avant les opérations suivantes :

- Suppression définitive d'un produit ;
- Suppression définitive d'une catégorie ;
- Désactivation d'un compte ;
- Réinitialisation d'un mot de passe ;
- Validation d'un inventaire ;
- Annulation d'un inventaire ;
- Archivage d'un produit.

La confirmation doit permettre à l'utilisateur de comprendre l'opération qu'il s'apprête à effectuer.

Elle ne remplace pas les contrôles de permissions, de cohérence et de sécurité réalisés côté backend.

Le backend doit refuser toute opération qui ne respecte pas les règles métier, même si l'utilisateur a confirmé depuis l'interface.

## 14.13. Journalisation et protection des informations sensibles

Les opérations sensibles doivent respecter les règles de journalisation de la section 13.

Les logs techniques doivent rester distincts du journal d'audit.

Les informations suivantes ne doivent jamais être enregistrées en clair dans les logs applicatifs :

- Mots de passe ;
- Mots de passe temporaires ;
- Codes OTP ;
- Secrets TOTP ;
- Codes de récupération MFA ;
- Jetons et cookies de session ;
- Clés API ;
- Secrets de configuration ;
- Requêtes complètes contenant des informations d'authentification.

Les identifiants techniques et les valeurs expurgées doivent être privilégiés pour les diagnostics.

## 14.14. Exigences de qualité et de maintenabilité

Le système doit être conçu de manière à garantir :

- Une séparation claire des responsabilités ;
- Une validation centralisée des règles métier côté backend ;
- Une gestion cohérente des erreurs ;
- Une traçabilité des opérations importantes ;
- Une protection des données ;
- Une maintenabilité du code ;
- Une capacité à tester les règles métier ;
- Une cohérence entre frontend, backend et base de données.

Les règles métier ne doivent pas dépendre uniquement de comportements ou de contrôles visuels du frontend.

Les évolutions doivent préserver les contraintes d'intégrité et les garanties de sécurité existantes.

---

# Fin de la section 14

# 15. Sauvegardes et restauration

## 15.1. Objectifs

GOKARI doit disposer d'un mécanisme fiable de sauvegarde et de restauration permettant de protéger les données contre :

- Une défaillance matérielle ;
- Une corruption de la base de données ;
- Une erreur technique ;
- Une suppression accidentelle ;
- Un incident de sécurité ;
- Une indisponibilité majeure de l'infrastructure.

Le dispositif doit permettre de restaurer un état cohérent et exploitable de l'installation.

Les sauvegardes et restaurations relèvent de l'exploitation technique et ne sont pas accessibles depuis les comptes ADMIN ou GESTIONNAIRE de GOKARI.

## 15.2. Périmètre des sauvegardes

Chaque sauvegarde complète doit couvrir un état cohérent des données nécessaires au fonctionnement de GOKARI.

Elle comprend notamment :

- Les comptes utilisateurs et leurs rôles ;
- Les informations des comptes ;
- Les paramètres système ;
- Les produits et leurs états ;
- Les catégories et unités ;
- Les stocks et mouvements ;
- Les compensations ;
- Les inventaires et leurs lignes ;
- Les snapshots historiques ;
- Les alertes actives et résolues ;
- Le journal d'audit ;
- Les relations et contraintes nécessaires à l'intégrité des données.

Les sauvegardes doivent préserver les relations entre les ressources et permettre de retrouver un état cohérent après restauration.

## 15.3. Fréquence et rétention

Une sauvegarde complète doit être réalisée automatiquement au minimum une fois par jour.

La politique de rétention doit conserver les 30 dernières sauvegardes quotidiennes valides.

Une sauvegarde invalide ou incomplète ne peut pas remplacer une sauvegarde valide.

La suppression d'une sauvegarde arrivée à expiration n'est autorisée que si un nombre suffisant de sauvegardes quotidiennes valides reste accessible.

Le système doit éviter toute situation dans laquelle la rotation des sauvegardes supprimerait les dernières copies valides disponibles.

## 15.4. Cohérence et vérification des sauvegardes

Les sauvegardes doivent représenter un état cohérent de la base de données.

Après chaque création, le dispositif doit vérifier au minimum :

- La réussite de l'opération ;
- La présence du fichier ;
- L'intégrité du fichier ;
- La taille du fichier ;
- La date et l'heure de création ;
- Le statut de validation.

Une sauvegarde dont l'intégrité ne peut pas être vérifiée est considérée comme invalide.

Une sauvegarde invalide doit être signalée et ne doit pas remplacer la dernière sauvegarde valide.

Les résultats des vérifications doivent être enregistrés dans les journaux techniques d'exploitation.

## 15.5. Chiffrement et protection

Les sauvegardes doivent être chiffrées avant leur stockage.

Un mécanisme de chiffrement authentifié approprié doit être utilisé, par exemple AES-256-GCM.

Les clés de chiffrement doivent être séparées des fichiers de sauvegarde.

Elles doivent être conservées dans un dispositif de gestion des secrets accessible uniquement aux opérateurs techniques autorisés.

Les clés ne doivent jamais être :

- Stockées dans le code source ;
- Exposées au frontend ;
- Enregistrées dans les logs ;
- Accessibles aux comptes applicatifs GOKARI ;
- Stockées uniquement à côté des sauvegardes qu'elles protègent.

Le dispositif doit prévoir une procédure sécurisée de récupération et de rotation des clés.

L'intégrité et la possibilité de déchiffrement des sauvegardes doivent être vérifiables.

## 15.6. Stockage et accès

Les sauvegardes doivent être stockées sur un emplacement distinct du serveur principal hébergeant l'application.

L'accès est limité aux opérateurs techniques autorisés.

Les comptes ADMIN et GESTIONNAIRE ne disposent d'aucun accès direct aux sauvegardes.

Le compte applicatif GOKARI ne doit pas pouvoir :

- Lire librement les fichiers de sauvegarde ;
- Modifier une sauvegarde existante ;
- Supprimer une sauvegarde ;
- Modifier la politique de rétention ;
- Accéder aux clés de chiffrement.

Les opérations de création, vérification, conservation et suppression des sauvegardes doivent être traçables.

Une surveillance de l'espace disque doit prévenir les risques de saturation.

## 15.7. Surveillance indépendante des sauvegardes

Un mécanisme de surveillance indépendant de l'application doit vérifier quotidiennement :

- Que la sauvegarde attendue a été exécutée ;
- Que son statut est valide ;
- Que son intégrité a été vérifiée ;
- Qu'elle est disponible ;
- Que la dernière sauvegarde valide reste accessible.

Cette surveillance doit continuer à fonctionner même lorsque l'application GOKARI ou son API est indisponible.

En cas d'échec, d'absence de sauvegarde dans la fenêtre prévue ou d'intégrité invalide, une notification doit être envoyée à l'équipe technique par e-mail.

Le système doit suivre la date de la dernière sauvegarde valide.

Une absence prolongée de sauvegarde valide doit déclencher une escalade technique.

## 15.8. Procédure de restauration

La restauration est une opération technique réservée à un opérateur autorisé.

Elle doit suivre les étapes suivantes :

1. Authentification de l'opérateur et vérification de ses autorisations.
2. Sélection de la dernière sauvegarde valide adaptée à la situation.
3. Vérification de la disponibilité des clés de déchiffrement.
4. Déchiffrement et contrôle d'intégrité de la sauvegarde.
5. Restauration dans un environnement maîtrisé.
6. Vérification de la structure de la base de données.
7. Vérification des contraintes et relations.
8. Vérification des mouvements, inventaires, stocks et snapshots historiques.
9. Vérification de l'intégrité du journal d'audit.
10. Vérification de la cohérence et de l'exploitabilité des données.
11. Autorisation de remise en production après validation des contrôles.

Une sauvegarde ne doit jamais être considérée comme restaurable sur la seule base de son existence ou de sa taille.

La restauration ne doit pas écraser immédiatement la production avant les contrôles nécessaires.

## 15.9. Contrôle de la restauration

Avant toute remise en production, les vérifications doivent notamment porter sur :

- La cohérence des comptes et rôles ;
- Les relations entre produits, catégories et unités ;
- La cohérence des mouvements ;
- La cohérence des stocks ;
- Les références entre mouvements initiaux et compensations ;
- La cohérence des inventaires ;
- Les références entre inventaires et ajustements ;
- La cohérence des alertes ;
- L'intégrité du journal d'audit ;
- La possibilité d'utiliser normalement les données restaurées.

Toute anomalie susceptible de compromettre l'intégrité métier doit empêcher la remise en production jusqu'à sa résolution.

La restauration ne doit pas réécrire artificiellement les dates historiques des opérations métier.

## 15.10. Gestion des opérations de restauration

Une seule opération de restauration peut être active à la fois.

Chaque restauration suit un état parmi :

- `WAIT` : en attente ;
- `IN_PROGRESS` : en cours ;
- `SUCCESS` : terminée avec succès ;
- `FAILED` : échouée.

L'accès à la restauration nécessite une authentification technique forte et une autorisation explicite.

Un verrouillage de maintenance doit empêcher les opérations incompatibles pendant la procédure.

Une restauration échouée ne doit jamais être considérée comme réussie.

L'échec ne doit pas entraîner une remise automatique en production.

Les tentatives refusées, interruptions et échecs doivent être tracés dans les journaux techniques sécurisés.

La réouverture de l'application ne peut avoir lieu qu'après validation des contrôles d'intégrité.

## 15.11. Test périodique de restauration

Un test automatique de restauration doit être réalisé au minimum une fois par mois.

Le test utilise une sauvegarde récente représentative et valide.

Il doit être exécuté dans un environnement isolé, sans écriture sur la production.

Le test doit notamment vérifier :

- La possibilité de déchiffrer la sauvegarde ;
- La restauration de la base ;
- L'intégrité des contraintes ;
- L'intégrité des relations ;
- La cohérence des mouvements ;
- La cohérence des inventaires ;
- La cohérence des stocks ;
- L'intégrité du journal d'audit ;
- L'exploitabilité des données restaurées.

Pour chaque test, les informations suivantes doivent être enregistrées :

- Date et heure ;
- Durée ;
- Résultat ;
- Sauvegarde utilisée ;
- Anomalies éventuelles.

Un échec doit déclencher une alerte à l'équipe technique.

## 15.12. Isolation de l'environnement de test

L'environnement utilisé pour les tests de restauration doit être strictement isolé de la production.

Il doit respecter les règles suivantes :

- Aucun accès en écriture à la base de production ;
- Aucun accès en écriture aux sauvegardes originales ;
- Secrets techniques séparés ;
- Notifications externes et intégrations neutralisées ;
- Aucun déclenchement d'opérations métier réelles ;
- Destruction ou réinitialisation contrôlée de l'environnement après le test.

Une tentative d'accès à la production depuis cet environnement doit être considérée comme une anomalie de sécurité et déclencher une alerte.

## 15.13. Objectifs de reprise

Les objectifs de continuité suivants sont retenus :

| Indicateur | Objectif |
|---|---|
| RPO | 24 heures maximum |
| RTO | 8 heures maximum |

Le RPO représente la perte maximale de données acceptable en cas de sinistre.

Le RTO représente le délai maximal visé pour rétablir le service.

Ces objectifs doivent guider les procédures de sauvegarde, de restauration et d'exploitation.

## 15.14. Traçabilité des interventions

Chaque intervention de restauration doit faire l'objet d'une trace technique sécurisée contenant au minimum :

- L'identité de l'opérateur ;
- La date et l'heure UTC ;
- La sauvegarde utilisée ;
- Le motif de l'intervention ;
- La durée ;
- Le résultat ;
- Les anomalies rencontrées.

Les interventions exceptionnelles sur les sauvegardes, les clés ou les données restaurées doivent être documentées.

Ces traces relèvent des journaux d'exploitation et ne doivent pas être confondues avec les événements d'audit métier.

## 15.15. Responsabilités et restrictions

Les sauvegardes et restaurations sont exclusivement sous la responsabilité de l'exploitation technique autorisée.

Aucun compte GOKARI ne peut :

- Déclencher une restauration ;
- Supprimer une sauvegarde ;
- Modifier la rétention ;
- Accéder aux clés ;
- Modifier les données de sauvegarde ;
- Désactiver les contrôles d'intégrité.

L'ADMIN GOKARI conserve ses responsabilités fonctionnelles sans disposer de privilèges d'exploitation sur l'infrastructure.

---

# Fin de la section 15

# 16. Monitoring, gestion des incidents et exploitation

## 16.1. Objectifs

GOKARI doit disposer d'un dispositif de surveillance et d'exploitation permettant de garantir :

- La disponibilité du service ;
- La détection rapide des anomalies ;
- La surveillance des ressources techniques ;
- La gestion structurée des incidents ;
- La protection de l'infrastructure ;
- La continuité des opérations ;
- La sécurité des interventions techniques ;
- La reprise contrôlée après une indisponibilité.

Le monitoring et les opérations d'exploitation sont indépendants des fonctionnalités métier de GOKARI.

Ils ne sont pas accessibles depuis les comptes ADMIN ou GESTIONNAIRE.

## 16.2. Surveillance technique permanente

Un mécanisme de monitoring indépendant doit surveiller en continu les composants essentiels de l'installation.

La surveillance doit couvrir au minimum :

### 16.2.1. Disponibilité des services

- Disponibilité de l'API ;
- Réponse de l'endpoint de santé ;
- État des processus applicatifs ;
- État des services nécessaires au fonctionnement de GOKARI.

### 16.2.2. Base de données

- Disponibilité de PostgreSQL ;
- Possibilité de connexion ;
- Temps de réponse ;
- Erreurs de connexion ;
- État général du service de base de données.

### 16.2.3. Performances

- Temps de réponse des requêtes ;
- Taux d'erreurs HTTP 5xx ;
- Utilisation du processeur ;
- Utilisation de la mémoire ;
- Espace disque disponible ;
- Ressources nécessaires au fonctionnement des services.

### 16.2.4. Sauvegardes et restauration

- Dernière sauvegarde valide ;
- État des sauvegardes quotidiennes ;
- Résultats des vérifications d'intégrité ;
- Résultats des tests mensuels de restauration.

Les contrôles doivent être automatisés et associés à des seuils de déclenchement d'alertes.

Le dispositif doit pouvoir notifier l'équipe technique même lorsque l'API ou l'application GOKARI est indisponible.

## 16.3. Classification des incidents

Chaque incident technique doit être identifié par un identifiant unique et classé selon l'un des niveaux suivants :

| Gravité | Signification | Exemples |
|---|---|---|
| `CRITICAL` | Indisponibilité majeure ou risque immédiat sur les données ou la sécurité | Perte d'accès à la base de données, corruption critique, compromission majeure |
| `HIGH` | Dégradation importante nécessitant une intervention rapide | API fortement dégradée, échec persistant des sauvegardes, espace disque critique |
| `MEDIUM` | Anomalie significative sans interruption générale du service | Dégradation partielle, erreurs répétées sur un composant secondaire |
| `LOW` | Anomalie mineure ou événement nécessitant une surveillance | Avertissement de capacité, anomalie ponctuelle non bloquante |

La gravité doit pouvoir évoluer en fonction de la situation réelle.

Chaque incident doit conserver au minimum :

- Un identifiant unique ;
- Sa gravité ;
- Sa source ;
- Sa date et heure de détection ;
- Son état actuel ;
- Son historique ;
- Les informations nécessaires à son analyse.

Un incident ne peut être considéré comme résolu qu'après vérification du retour à un fonctionnement normal.

Les alertes techniques sont distinctes des alertes métier de stock.

## 16.4. Notifications et escalade

Les notifications techniques sont envoyées aux responsables configurés dans l'environnement d'exploitation.

Les coordonnées des destinataires ne sont pas gérées dans l'interface GOKARI.

Les canaux retenus sont l'e-mail et le SMS selon la gravité.

### 16.4.1. Incidents CRITICAL

- E-mail immédiat ;
- SMS immédiat ;
- Répétition des notifications jusqu'à la prise en charge ;
- Escalade si l'incident n'est pas pris en charge.

### 16.4.2. Incidents HIGH

- E-mail immédiat ;
- SMS immédiat ;
- E-mail d'escalade si l'incident n'est pas pris en charge.

### 16.4.3. Incidents MEDIUM

- Notification par e-mail ;
- Escalade si l'incident persiste sans prise en charge.

### 16.4.4. Incidents LOW

- Notification par e-mail ou intégration dans un rapport périodique ;
- Pas d'escalade immédiate obligatoire.

### 16.4.5. Protection des notifications

Les notifications doivent contenir uniquement les informations nécessaires à la compréhension de l'incident.

Elles ne doivent jamais exposer :

- Des mots de passe ;
- Des secrets techniques ;
- Des jetons ;
- Des clés API ;
- Des données personnelles non nécessaires ;
- Des informations sensibles issues des requêtes.

Les échecs d'envoi des notifications doivent être surveillés.

Des mécanismes de limitation et de regroupement doivent éviter les notifications excessives lors d'un incident générant de nombreux événements similaires.

## 16.5. Cycle de vie des incidents

Un incident technique suit les états suivants :

| État | Signification |
|---|---|
| `DETECTED` | Incident détecté |
| `ACKNOWLEDGED` | Incident pris en charge |
| `INVESTIGATING` | Incident en cours d'analyse |
| `RESOLVED` | Cause traitée et fonctionnement normal vérifié |
| `CLOSED` | Incident clôturé |

Chaque transition doit conserver :

- L'auteur de la transition ;
- La date et l'heure UTC ;
- L'état précédent ;
- Le nouvel état ;
- Un commentaire lorsque cela est nécessaire.

Un incident résolu peut être rouvert si le même problème réapparaît.

L'historique des transitions ne doit jamais être supprimé.

Les notifications et escalades doivent tenir compte de l'état de prise en charge de l'incident.

Les transitions concurrentes doivent être protégées pour préserver la cohérence de son état.

## 16.6. Logs techniques

Les composants techniques doivent produire des logs structurés adaptés au diagnostic et à la surveillance.

Chaque événement technique doit comporter, lorsque cela est pertinent :

- Date et heure UTC ;
- Niveau de gravité ;
- Service ou composant concerné ;
- Type d'événement ;
- Identifiant de corrélation ;
- Informations techniques nécessaires au diagnostic.

Chaque requête doit disposer d'un identifiant de corrélation unique.

Cet identifiant doit être propagé entre les composants concernés afin de relier les événements techniques associés à une même requête.

Les erreurs inattendues doivent pouvoir être retrouvées à partir de cet identifiant.

Les logs techniques sont distincts :

- Du journal d'audit métier ;
- Des historiques de mouvements ;
- Des historiques d'inventaires ;
- Du registre des incidents.

Les logs doivent respecter les règles de protection des secrets et des données personnelles.

## 16.7. Accès à l'exploitation technique

L'accès à l'infrastructure et aux outils d'exploitation est réservé aux opérateurs techniques autorisés.

Les règles suivantes s'appliquent :

- Comptes nominatifs ;
- Authentification forte pour les accès administratifs ou sensibles ;
- Principe du moindre privilège ;
- Révocation des accès devenus inutiles ;
- Traçabilité des connexions et opérations privilégiées ;
- Protection des secrets dans un gestionnaire adapté ;
- Séparation des responsabilités entre utilisateurs métier et opérateurs techniques.

Les comptes GOKARI ADMIN et GESTIONNAIRE ne doivent disposer d'aucun accès direct :

- À l'infrastructure ;
- À la base de données ;
- Aux sauvegardes ;
- Aux outils de monitoring ;
- Aux secrets techniques ;
- Aux mécanismes d'exploitation.

## 16.8. Gestion des changements en production

Toute modification de l'environnement de production doit suivre une procédure contrôlée.

Chaque changement doit être identifié par :

- Un identifiant ;
- Un auteur ;
- Une description ;
- Une date et heure ;
- Un périmètre ;
- Une référence à la version concernée.

Avant déploiement :

- Le code doit être versionné ;
- Les tests nécessaires doivent être exécutés ;
- Les contrôles qualité doivent être réalisés ;
- Les migrations doivent être examinées ;
- Les risques doivent être évalués.

Les migrations destructives doivent être précédées d'une sauvegarde valide et disposer d'une stratégie de retour arrière adaptée.

Les changements doivent être testés dans un environnement séparé avant leur mise en production.

La mise en production doit être réalisée par un opérateur autorisé.

Après déploiement, des contrôles de santé doivent vérifier le fonctionnement des services.

En cas d'échec, un retour vers une version stable doit être possible sans perte injustifiée de données métier.

## 16.9. Gestion des dépendances et vulnérabilités

Les dépendances logicielles doivent être inventoriées.

L'inventaire couvre :

- Les dépendances directes ;
- Les dépendances transitives ;
- Les composants d'exécution ;
- Le système d'exploitation ;
- PostgreSQL ;
- Les autres composants techniques nécessaires à l'installation.

Le dispositif de sécurité doit surveiller les avis de vulnérabilité et les mises à jour de sécurité.

Des analyses automatisées doivent être intégrées au processus de validation du code.

Les vulnérabilités doivent être classées selon leur gravité et leur exploitabilité.

Les vulnérabilités critiques et élevées sont prioritaires.

Une dépendance présentant une vulnérabilité critique connue ne doit pas être déployée sans décision de sécurité formellement justifiée, documentant notamment :

- Le risque identifié ;
- Les raisons de l'acceptation ;
- Les mesures compensatoires ;
- La date limite de réévaluation.

Toute mise à jour doit être testée dans un environnement séparé avant son déploiement en production.

## 16.10. Gestion des incidents de sécurité

Les incidents de sécurité doivent être distingués des incidents techniques ordinaires.

Ils comprennent notamment :

- Une compromission de compte ;
- Un accès non autorisé ;
- Une fuite de données ;
- Une compromission de secret ;
- Une modification non autorisée ;
- Une attaque affectant la disponibilité ;
- Une altération suspectée des données.

La procédure de traitement doit comprendre :

1. Détection et qualification de l'incident.
2. Évaluation initiale de sa gravité.
3. Mesures de confinement.
4. Préservation des preuves techniques.
5. Évaluation de l'étendue et des données potentiellement affectées.
6. Identification des causes.
7. Éradication de la menace.
8. Vérification de l'intégrité des données et services.
9. Rétablissement contrôlé.
10. Documentation et retour d'expérience.

Les mesures de confinement peuvent notamment inclure :

- Isolation d'un service ;
- Révocation d'une session ;
- Révocation d'un accès ;
- Rotation d'une clé compromise ;
- Désactivation temporaire d'un composant.

Les preuves doivent être conservées de manière sécurisée et horodatées en UTC.

Le rétablissement ne doit avoir lieu qu'après maîtrise de la menace et vérification de l'intégrité.

Un rapport doit documenter au minimum :

- La date de détection ;
- L'impact ;
- Les systèmes concernés ;
- Les mesures prises ;
- Les causes identifiées ;
- Le résultat de la résolution.

Les obligations légales de notification doivent être évaluées par les responsables compétents.

## 16.11. Continuité de service et indisponibilité

GOKARI ne propose aucun mode hors ligne permettant d'enregistrer des opérations métier.

En cas d'indisponibilité du service :

- L'utilisateur doit être informé que le service est indisponible ;
- Une opération non confirmée ne doit jamais être considérée comme enregistrée ;
- Les opérations dont le résultat est incertain doivent être vérifiées avant toute nouvelle saisie ;
- Aucune opération ne doit être antidatée artificiellement.

Si des opérations sont réalisées manuellement pendant l'indisponibilité, elles doivent être réintroduites après le rétablissement par les mécanismes métier normaux, notamment les mouvements de stock, avec les motifs et références nécessaires.

Avant la reprise normale, l'équipe technique doit vérifier :

- La disponibilité de l'API ;
- La disponibilité de la base de données ;
- L'intégrité des données ;
- La cohérence des stocks ;
- Le fonctionnement des opérations essentielles.

La reprise normale ne peut être confirmée qu'après validation du fonctionnement des composants concernés.

Les utilisateurs doivent être informés lorsque le service est de nouveau opérationnel.

## 16.12. Responsabilités et séparation des fonctions

La surveillance, les incidents, les sauvegardes et les changements en production relèvent de l'exploitation technique.

L'ADMIN GOKARI conserve les responsabilités de gestion métier définies dans les sections fonctionnelles.

Le rôle ADMIN ne donne aucun privilège automatique sur l'infrastructure.

Les opérateurs techniques ne doivent pas utiliser les comptes métier pour réaliser des interventions d'exploitation.

Les opérations techniques doivent être réalisées avec des accès distincts, nominatifs et contrôlés.

---

# Fin de la section 16

# 17. Données personnelles et conformité

## 17.1. Objectifs

GOKARI doit traiter les données personnelles de manière contrôlée, proportionnée et sécurisée.

Les règles de cette section visent à :

- Limiter les données personnelles collectées aux besoins de fonctionnement ;
- Encadrer leur consultation et leur modification ;
- Préserver la traçabilité des opérations métier ;
- Protéger les informations confidentielles ;
- Éviter les suppressions qui compromettraient l'intégrité des historiques ;
- Permettre une gestion cohérente des données pendant toute la durée de vie de l'installation.

Ces règles s'appliquent aux données des utilisateurs, aux informations techniques de session et aux données personnelles susceptibles d'apparaître dans les historiques et rapports.

## 17.2. Données personnelles collectées

Les données personnelles associées aux comptes GOKARI comprennent notamment :

- Nom complet ;
- Nom d'utilisateur ;
- Adresse e-mail facultative ;
- Numéro de téléphone facultatif ;
- Rôle ;
- Statut du compte ;
- Dates de création et de modification ;
- Informations nécessaires à l'authentification et à la sécurité.

Les données techniques liées aux sessions peuvent comprendre :

- Adresse IP ;
- Navigateur ;
- Date de connexion ;
- Date de dernière activité ;
- Date d'expiration ;
- Date de révocation.

Les informations sensibles d'authentification, notamment les mots de passe, secrets TOTP, codes de récupération et jetons de session, sont soumises aux protections spécifiques de la section 3.

## 17.3. Limitation des données collectées

GOKARI ne doit collecter que les données nécessaires à ses fonctionnalités et à ses obligations de sécurité.

L'adresse e-mail et le numéro de téléphone restent facultatifs.

Les données personnelles ne doivent pas être utilisées à des fins étrangères au fonctionnement de GOKARI sans cadre approprié.

Les données techniques de sécurité doivent être limitées à ce qui est nécessaire pour :

- Protéger les comptes ;
- Détecter les accès suspects ;
- Assurer la sécurité des sessions ;
- Diagnostiquer les incidents ;
- Préserver la traçabilité.

## 17.4. Conservation des comptes désactivés

La désactivation d'un compte ne provoque pas sa suppression définitive.

Le compte désactivé est conservé avec les informations nécessaires à l'identification de son utilisateur et à la traçabilité de ses opérations.

Ses historiques métier doivent rester consultables selon les permissions applicables.

La désactivation ne doit pas modifier rétroactivement :

- Les mouvements effectués ;
- Les inventaires créés ou validés ;
- Les opérations sensibles ;
- Les événements d'audit ;
- Les références historiques associées au compte.

Les sessions du compte désactivé sont révoquées conformément aux règles de la section 3.

## 17.5. Conservation des données nécessaires à la traçabilité

Les données personnelles nécessaires à la compréhension et à la traçabilité des mouvements, inventaires et opérations sensibles sont conservées pendant toute la durée de vie de l'installation GOKARI.

Cette conservation vise à préserver :

- L'identification des auteurs ;
- L'historique des opérations ;
- La responsabilité des actions ;
- La cohérence des données métier ;
- L'intégrité du journal d'audit.

Aucune suppression automatique ne doit détruire ces informations ou rendre les historiques incompréhensibles.

Les règles de conservation doivent également prendre en compte les obligations légales applicables.

## 17.6. Modification des informations personnelles

Les utilisateurs peuvent modifier les informations personnelles autorisées selon les permissions définies dans la section 3.

Les règles suivantes s'appliquent :

- Le nom complet peut être modifié ;
- L'adresse e-mail peut être modifiée ;
- Le numéro de téléphone peut être modifié ;
- Le nom d'utilisateur reste immuable ;
- Le rôle et le statut du compte ne peuvent pas être modifiés par l'utilisateur lui-même.

Les modifications d'adresse e-mail ou de numéro de téléphone nécessitent une authentification supplémentaire conformément aux règles de sécurité des comptes.

Les modifications sensibles doivent être journalisées.

Une modification des coordonnées actuelles ne doit jamais réécrire les informations historiques déjà enregistrées dans les snapshots métier.

## 17.7. Accès aux données personnelles

### 17.7.1. ADMIN

L'ADMIN peut consulter les informations de profil des GESTIONNAIRES dans la mesure nécessaire à l'administration des comptes.

Il peut notamment consulter les informations nécessaires à :

- L'identification des comptes ;
- La gestion des statuts ;
- La réinitialisation des accès ;
- La gestion des sessions ;
- La sécurité des comptes.

L'accès aux informations privées non nécessaires à l'administration doit être évité.

### 17.7.2. GESTIONNAIRE

Le GESTIONNAIRE peut consulter et modifier uniquement son propre profil, dans les limites définies dans la section 3.

Il ne peut pas consulter les informations privées des autres utilisateurs.

Il ne peut pas accéder au journal d'audit global.

### 17.7.3. Informations secrètes

Aucun utilisateur, y compris l'ADMIN, ne peut consulter en clair :

- Les mots de passe ;
- Les mots de passe temporaires déjà générés ;
- Les secrets TOTP ;
- Les codes de récupération MFA ;
- Les jetons de session ;
- Les cookies de session.

Les mécanismes techniques doivent empêcher l'exposition de ces informations dans les interfaces et les réponses API.

## 17.8. Données personnelles dans les sessions

Les métadonnées de sessions expirées ou révoquées, notamment l'adresse IP et les informations relatives au navigateur, sont conservées pendant 90 jours.

Cette conservation sert notamment à :

- Examiner les connexions suspectes ;
- Analyser les incidents de sécurité ;
- Identifier les sessions non reconnues ;
- Assurer le suivi des révocations.

À l'expiration de cette période, ces métadonnées doivent être supprimées ou rendues anonymes de manière appropriée.

Les autres données de sécurité peuvent être soumises à une politique de conservation distincte, documentée et limitée à leur finalité.

Cette règle ne doit pas entraîner la suppression des historiques métier ou des événements d'audit nécessaires à la traçabilité.

## 17.9. Données personnelles dans les rapports et exports

Les rapports et exports doivent contenir uniquement les informations personnelles nécessaires à leur finalité.

Les exports de mouvements et d'inventaires peuvent inclure les informations d'auteur nécessaires à la traçabilité.

Ils ne doivent pas exposer inutilement :

- Les coordonnées personnelles ;
- Les métadonnées privées des sessions ;
- Les secrets d'authentification ;
- Les informations techniques internes ;
- Les données personnelles sans lien avec le rapport demandé.

Les permissions d'accès aux rapports et exports restent celles définies dans la section 11.

## 17.10. Journalisation des consultations et modifications sensibles

Les consultations et modifications sensibles doivent être journalisées conformément à la section 13.

Cela comprend notamment les opérations d'administration des comptes et les modifications d'informations personnelles nécessitant une traçabilité.

La journalisation doit permettre d'identifier :

- L'acteur ;
- L'opération ;
- La ressource concernée ;
- Le résultat ;
- La date et l'heure UTC.

Le contenu des événements doit rester proportionné et ne doit jamais exposer les secrets d'authentification.

## 17.11. Sécurité des données personnelles

Les données personnelles doivent bénéficier des mêmes protections générales que les autres données de GOKARI.

Les mesures comprennent notamment :

- Contrôle d'accès par rôle ;
- Vérification des permissions côté backend ;
- Protection des sessions ;
- Chiffrement des échanges ;
- Protection des sauvegardes ;
- Limitation des données exposées dans les API ;
- Protection contre les accès non autorisés ;
- Journalisation des opérations sensibles ;
- Expurgation des données sensibles dans les logs.

Les accès techniques à l'infrastructure restent réservés aux opérateurs autorisés conformément à la section 16.

## 17.12. Obligations légales et conformité

Le traitement des données doit respecter les obligations légales applicables à l'installation et à son exploitation.

Les responsables compétents doivent notamment évaluer :

- Les obligations de conservation ;
- Les obligations de confidentialité ;
- Les demandes relatives aux données personnelles ;
- Les obligations de notification en cas d'incident ;
- Les conditions de suppression ou d'anonymisation lorsqu'elles sont légalement applicables.

Les exigences de traçabilité métier ne doivent pas être supprimées arbitrairement.

Toute demande légale nécessitant une modification exceptionnelle des données doit être examinée par les responsables compétents et exécutée selon une procédure sécurisée et documentée.

## 17.13. Limites du MVP

Le MVP ne prévoit pas de mécanisme automatisé complet de gestion des demandes réglementaires relatives aux données personnelles.

Il ne prévoit pas non plus de suppression automatique générale des historiques métier.

Les procédures exceptionnelles doivent être prises en charge par les responsables autorisés selon les obligations applicables, sans compromettre l'intégrité des données et des journaux.

---

# Fin de la section 17

# 18. Architecture technique et contraintes d'implémentation

## 18.1. Objectifs architecturaux

L'architecture technique de GOKARI doit permettre de satisfaire les exigences fonctionnelles, de sécurité, de cohérence et de maintenabilité définies dans cette spécification.

Elle doit notamment garantir :

- Une séparation claire entre interface utilisateur, logique métier et persistance ;
- Une centralisation des règles métier côté backend ;
- Une intégrité forte des données ;
- Une gestion fiable des opérations concurrentes ;
- Une traçabilité des opérations sensibles ;
- Une architecture suffisamment simple pour le MVP ;
- Une capacité d'évolution sans réécriture complète du système.

L'architecture doit privilégier la simplicité opérationnelle et la robustesse métier.

## 18.2. Style architectural recommandé

L'architecture recommandée pour le MVP est un monolithe modulaire.

Le frontend et le backend constituent deux applications distinctes communiquant par une API HTTP.

Le backend est organisé en modules métier indépendants au niveau logique, mais déployés au sein d'une même application serveur.

Les modules doivent limiter les dépendances directes entre domaines et exposer des interfaces internes explicites.

Aucun microservice n'est nécessaire dans le périmètre initial.

Une évolution vers une architecture distribuée ne pourra être envisagée qu'en présence d'un besoin technique ou métier démontré.

## 18.3. Architecture logique

L'architecture comprend les composants suivants :

### 18.3.1. Frontend

Le frontend est responsable de :

- L'affichage des interfaces ;
- La navigation ;
- La gestion des formulaires ;
- La validation ergonomique des saisies ;
- La présentation des données retournées par l'API ;
- La gestion des états de chargement et d'erreur ;
- La transmission des actions utilisateur au backend.

Le frontend ne doit pas être considéré comme une source de vérité pour les règles métier.

Il ne doit jamais pouvoir contourner une permission ou une contrainte métier par une simple modification de son état local.

### 18.3.2. Backend

Le backend est responsable de :

- L'authentification ;
- L'autorisation ;
- La validation des données ;
- L'exécution des règles métier ;
- La gestion des transactions ;
- La synchronisation des opérations concurrentes ;
- La gestion des sessions ;
- La journalisation d'audit ;
- La génération des rapports ;
- La communication avec la base de données.

Toute opération métier doit être validée côté backend avant son enregistrement.

### 18.3.3. Base de données

La base de données est responsable de la persistance des données et de la garantie des contraintes d'intégrité.

Elle doit notamment assurer :

- L'unicité des identifiants et données concernées ;
- L'intégrité référentielle ;
- Les contraintes de cohérence ;
- La protection contre les suppressions historiques interdites ;
- Les contraintes de stock ;
- La gestion transactionnelle ;
- Les mécanismes nécessaires à l'immutabilité du journal d'audit.

Les contraintes critiques ne doivent pas reposer uniquement sur le code applicatif.

## 18.4. Organisation des domaines métier

Le backend doit être organisé autour de modules métier cohérents.

Les modules fonctionnels recommandés sont :

| Module | Responsabilité principale |
|---|---|
| Identity | Utilisateurs, authentification, MFA et sessions |
| Products | Produits et règles de cycle de vie |
| Categories | Catégories |
| Units | Unités de mesure |
| Stock | Mouvements, stock disponible et compensations |
| Inventories | Inventaires, comptages et validations |
| Alerts | Alertes de stock |
| Dashboard | Indicateurs et agrégations |
| Reports | Rapports et exports CSV |
| Settings | Paramètres de l'installation |
| Audit | Journal d'audit |
| Operations | Fonctions techniques nécessaires à l'exploitation applicative |

Chaque module doit être responsable de ses règles métier.

Les opérations impliquant plusieurs modules doivent utiliser des interfaces internes explicites et respecter les transactions et verrouillages définis dans les sections précédentes.

## 18.5. Communication entre frontend et backend

Le frontend et le backend communiquent par une API HTTP.

Une API REST versionnée est recommandée pour le MVP.

Le préfixe recommandé est :

`/api/v1`

Les ressources doivent utiliser des conventions de nommage cohérentes.

Les méthodes HTTP doivent respecter leur sémantique :

- `GET` pour consulter ;
- `POST` pour créer ou déclencher une opération ;
- `PATCH` pour modifier partiellement une ressource ;
- `DELETE` uniquement lorsque la suppression est autorisée par les règles métier.

Les réponses doivent utiliser des structures cohérentes pour :

- Les résultats ;
- Les erreurs ;
- Les messages ;
- Les données paginées ;
- Les informations nécessaires au diagnostic.

Les codes HTTP doivent être utilisés conformément à leur signification.

## 18.6. Authentification et autorisation

L'authentification et la gestion des sessions doivent respecter intégralement la section 3.

Le backend doit vérifier les permissions à chaque opération protégée.

Le rôle transmis ou affiché par le frontend ne constitue jamais une preuve d'autorisation.

Les contrôles doivent prendre en compte :

- L'identité authentifiée ;
- Le rôle ;
- Le statut du compte ;
- L'état de la session ;
- Les conditions métier de l'opération ;
- Les éventuelles exigences supplémentaires d'authentification.

Les sessions doivent être gérées côté serveur conformément aux règles définies dans la section 3.

## 18.7. Gestion des transactions et concurrence

Les opérations métier doivent utiliser les transactions PostgreSQL.

Les règles de verrouillage validées dans les sections 7, 8 et 9 doivent être appliquées de manière uniforme.

L'ordre global des verrous est :

1. `Inventory`, lorsque nécessaire ;
2. `InventoryItem`, triés par identifiant croissant ;
3. `Product`, triés par identifiant croissant.

Les ressources non concernées sont ignorées.

Aucune opération ne doit inverser cet ordre.

Les quantités doivent être calculées avec une précision décimale exacte.

Les opérations de stock doivent garantir que le mouvement, le stock courant, les alertes et les événements d'audit concernés restent cohérents.

## 18.8. Base de données et gestion du schéma

PostgreSQL est proposé comme système de gestion de base de données relationnelle.

Le schéma doit être versionné à l'aide de migrations.

Les migrations doivent être :

- Contrôlées ;
- Versionnées ;
- Testées ;
- Traçables ;
- Exécutées dans un ordre déterministe.

Une migration ne doit pas supprimer ou modifier implicitement des données historiques protégées.

Les migrations destructives nécessitent une sauvegarde valide et une stratégie de retour arrière adaptée.

Les identifiants internes des ressources métier doivent être stables et indépendants des identifiants fonctionnels comme le SKU.

## 18.9. Gestion des erreurs et validation

La validation métier doit être centralisée côté backend.

Les erreurs doivent respecter les règles de la section 14.

Les réponses API ne doivent jamais exposer les détails internes de l'application ou de la base de données.

Les erreurs inattendues doivent être associées à un identifiant de corrélation.

Les opérations critiques doivent être protégées contre les doubles soumissions et respecter les règles d'idempotence validées.

## 18.10. Sécurité applicative

L'application doit appliquer les principes suivants :

- Validation stricte des entrées ;
- Contrôle d'autorisation côté backend ;
- Protection CSRF ;
- Protection des cookies de session ;
- HTTPS en production ;
- Gestion sécurisée des secrets ;
- Protection contre les injections SQL ;
- Échappement des contenus affichés ;
- Limitation des tentatives abusives ;
- Journalisation des événements de sécurité ;
- Absence de secrets dans les réponses et journaux.

Les mesures détaillées sont définies dans les sections 3, 13, 14 et 16.

## 18.11. Tests et qualité logicielle

Le développement doit être accompagné de tests adaptés aux risques métier.

Les niveaux de tests recommandés sont :

### 18.11.1. Tests unitaires

Ils vérifient notamment :

- Les calculs de stock ;
- Les règles de validation ;
- Les compensations ;
- Les calculs d'écarts d'inventaire ;
- Les règles de seuils et d'alertes ;
- Les permissions ;
- Les conversions de dates et quantités.

### 18.11.2. Tests d'intégration

Ils vérifient notamment :

- Les interactions entre modules ;
- Les transactions ;
- Les contraintes PostgreSQL ;
- Les opérations d'audit ;
- Les sessions ;
- Les API ;
- Les sauvegardes et restaurations lorsque leur environnement de test est disponible.

### 18.11.3. Tests de concurrence

Des tests spécifiques doivent couvrir :

- Les mouvements simultanés sur un même produit ;
- La création d'un inventaire en concurrence avec un mouvement ;
- La modification d'un produit en concurrence avec sa sélection dans un inventaire ;
- Les validations et annulations concurrentes ;
- Les changements de seuil en concurrence avec les mouvements ;
- Les tentatives de création de plusieurs alertes actives pour un même produit.

### 18.11.4. Tests de sécurité

Les tests doivent notamment vérifier :

- Les permissions par rôle ;
- Les protections d'authentification ;
- Les sessions ;
- La protection CSRF ;
- Les restrictions sur les opérations sensibles ;
- L'immutabilité du journal d'audit ;
- L'absence d'exposition de secrets.

## 18.12. Configuration et gestion des environnements

Les environnements de développement, de test et de production doivent être séparés.

Chaque environnement doit disposer de sa propre configuration.

Les secrets doivent être fournis par un mécanisme de gestion sécurisé et ne doivent jamais être intégrés au code source.

Les paramètres spécifiques à l'environnement ne doivent pas être confondus avec les paramètres métier configurables dans GOKARI.

Les comptes, bases de données, clés et accès de production doivent rester séparés des environnements de développement et de test.

## 18.13. Déploiement et exploitation

Le déploiement doit respecter les procédures de la section 16.

Les composants applicatifs doivent pouvoir être redémarrés et surveillés indépendamment de l'interface utilisateur.

Les migrations doivent être exécutées de manière contrôlée.

Après chaque déploiement, les contrôles de santé doivent confirmer :

- La disponibilité de l'API ;
- La connectivité PostgreSQL ;
- Le bon fonctionnement des services essentiels ;
- L'absence d'erreurs critiques ;
- La compatibilité du schéma avec la version déployée.

Les sauvegardes et mécanismes de restauration doivent rester opérationnels après chaque évolution.

## 18.14. Évolutivité

L'architecture doit permettre l'ajout futur de fonctionnalités sans remettre en cause les garanties métier existantes.

Les évolutions possibles comprennent notamment :

- De nouveaux rapports ;
- Des fonctionnalités avancées d'analyse de stock ;
- Des notifications supplémentaires ;
- Des mécanismes d'intégration externes ;
- Une évolution des capacités d'exploitation.

Toute évolution doit préserver les historiques, les permissions, les contraintes d'intégrité et les garanties de sécurité.

Une séparation en services indépendants ne doit être envisagée que lorsque les besoins de charge, de disponibilité, d'organisation ou d'intégration la justifient.

## 18.15. Proposition de stack technique

La stack suivante est proposée pour le MVP :

| Couche | Technologie proposée |
|---|---|
| Frontend | React avec TypeScript |
| Outil de build frontend | Vite |
| Backend | Node.js avec TypeScript |
| Framework HTTP | Express |
| Base de données | PostgreSQL |
| API | REST versionnée |
| Gestion du schéma | Migrations versionnées |
| Authentification | Sessions serveur et cookies sécurisés |
| Tests | Tests unitaires, intégration et concurrence |

Cette proposition privilégie des technologies adaptées à une application web métier transactionnelle.

La validation de cette stack doit intervenir avant de la considérer comme une contrainte technique normative.

## 18.16. Points techniques restant à arbitrer

Les éléments suivants nécessitent une décision explicite avant la finalisation de l'architecture :

- Versions minimales et stratégie de mise à jour des technologies ;
- Bibliothèque de validation des données ;
- Bibliothèque de gestion des formulaires et de l'état frontend ;
- Outil de migrations et stratégie de gestion du schéma ;
- Mécanisme précis de gestion des sessions serveur ;
- Stratégie de documentation et de validation du contrat API ;
- Hébergement et infrastructure de production ;
- Mécanisme de déploiement ;
- Solution de gestion des secrets ;
- Outils de monitoring et d'alerting ;
- Stratégie de livraison continue.

Ces choix ne doivent pas être considérés comme validés tant qu'ils n'ont pas fait l'objet d'un arbitrage explicite.

---

# Fin de la section 18

