# GOKARI

GOKARI est une application web de gestion de stock. Ce guide explique comment l’installer et la lancer sous Linux ou Windows après avoir cloné le dépôt. Les commandes npm sont les mêmes sur les deux systèmes. L’application n’utilise pas Docker : PostgreSQL doit être installé sur la machine ou accessible sur le réseau.

Une installation ne possède pas de compte par défaut ni de formulaire d’inscription. La première mise en route crée un compte **ADMIN** unique ; il est ensuite possible de créer d’autres comptes depuis l’application.

## Prérequis

- Node.js 22.12 ou plus récent et npm 10 ([téléchargement officiel](https://nodejs.org/en/download/))
- PostgreSQL 16, installé et démarré localement ou accessible sur le réseau

## Installer l’application

### 1. Installer les dépendances

Depuis la racine du dépôt cloné, dans un terminal Linux ou PowerShell :

```bash
npm install
```

### 2. Installer et préparer PostgreSQL

#### Linux (Debian ou Ubuntu)

Le dépôt de la distribution ne fournit pas toujours PostgreSQL 16. Le dépôt APT officiel PostgreSQL permet d’installer précisément cette version ([instructions PostgreSQL](https://www.postgresql.org/download/linux/ubuntu/)) :

```bash
sudo apt-get update
sudo apt-get install --yes postgresql-common ca-certificates
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y
sudo apt-get install --yes postgresql-16
sudo systemctl enable --now postgresql
sudo -u postgres createuser --login --pwprompt gokari
sudo -u postgres createdb --owner=gokari gokari
```

`createuser` te demandera un mot de passe pour le rôle `gokari`. Choisis-en un que tu peux saisir dans l’URL de base de données à l’étape suivante. Sur une autre distribution Linux, installe PostgreSQL 16 avec le gestionnaire de paquets de cette distribution ou suis les [instructions PostgreSQL pour Linux](https://www.postgresql.org/download/linux/).

#### Windows 10 ou 11

1. Télécharge l’installateur PostgreSQL depuis la [page officielle PostgreSQL pour Windows](https://www.postgresql.org/download/windows/) et sélectionne la version 16. L’installateur communautaire est fourni par EDB.
2. Installe PostgreSQL Server et les outils en ligne de commande. Définis un mot de passe pour le compte PostgreSQL `postgres` et laisse le service PostgreSQL démarrer.
3. Ouvre PowerShell à la racine du dépôt. Si `createuser` et `createdb` ne sont pas reconnus, ajoute le dossier des outils à la session PowerShell :

   ```powershell
   $env:Path += ";$env:ProgramFiles\PostgreSQL\16\bin"
   ```

4. Crée le rôle et la base. La première commande demande le mot de passe du compte `postgres`, puis celui du nouveau rôle `gokari` :

   ```powershell
   createuser -U postgres --login --pwprompt gokari
   createdb -U postgres --owner=gokari gokari
   ```

Si PostgreSQL est déjà installé ou hébergé sur un autre serveur, assure-toi que la version 16, le rôle et la base `gokari` sont disponibles, puis passe à la configuration.

### 3. Configurer le backend

Crée ton fichier de configuration local depuis la racine du dépôt.

Sous Linux :

```bash
cp .env.example apps/backend/.env
```

Sous Windows, dans PowerShell :

```powershell
Copy-Item .env.example apps/backend/.env
```

Dans `apps/backend/.env`, remplace `change-me-locally` dans `DATABASE_URL` par le mot de passe PostgreSQL choisi. L’URL doit pointer vers la base `gokari`, par exemple :

```text
postgres://gokari:<mot-de-passe>@localhost:5432/gokari
```

Génère ensuite les deux secrets requis dans le terminal Linux ou PowerShell et remplace leurs valeurs d’exemple dans le fichier :

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

La première commande produit `SESSION_SECRET`, la seconde `MFA_ENCRYPTION_KEY`. Garde ces valeurs privées et ne les régénère pas après la mise en route : la clé MFA sert à déchiffrer les secrets TOTP enregistrés.

### 4. Créer le schéma et le compte ADMIN

Applique les migrations de base de données :

```bash
npm run db:migrate
```

Crée ensuite le premier compte ADMIN. Remplace le nom de l’entreprise et le nom de la personne par tes valeurs :

```bash
npm run admin:init -- --company "Ma Boutique" --username admin --full-name "Prénom Nom"
```

La commande affiche le mot de passe temporaire **une seule fois**. Pour l’ADMIN initial, il est valable 24 heures et autorise au maximum trois connexions réussies ; il est invalidé dès qu’il est remplacé par le mot de passe définitif. Note-le dans un endroit sûr. Cette initialisation ne peut être exécutée qu’une fois sur une même base.

En environnement local (`APP_ENV=local`), le premier mot de passe temporaire généré crée le fichier `.temporary-credentials.jsonl` à la racine du projet. Il conserve ensuite les mots de passe temporaires créés par `admin:init`, lors de la création d’un compte gestionnaire ou d’une réinitialisation. Le fichier est ignoré par Git. Sous Linux, il est créé avec les permissions `600`. Sous Windows, il hérite des autorisations NTFS du dossier du projet : garde le projet dans un dossier privé de ton compte Windows. Pour consulter son contenu depuis la racine du dépôt, ouvre-le dans un éditeur, exécute `less .temporary-credentials.jsonl` sous Linux ou `Get-Content .temporary-credentials.jsonl` dans PowerShell. Il contient les mots de passe en clair : protège ta session système et ne partage pas ce fichier.

Les mots de passe temporaires des comptes gestionnaires expirent après 24 heures et deviennent inutilisables dès leur première connexion réussie. Le mot de passe temporaire de l’ADMIN initial autorise jusqu’à trois connexions réussies dans ce délai. Le fichier conserve leur entrée pour consultation, mais il ne contient jamais les mots de passe définitifs. Dans les autres environnements, aucun fichier d’identifiants n’est créé automatiquement.

## Lancer GOKARI

Ouvre deux terminaux Linux ou deux fenêtres PowerShell à la racine du dépôt.

Dans le premier, lance l’API :

```bash
npm run dev:backend
```

Dans le second, lance l’interface :

```bash
npm run dev:frontend
```

Ouvre ensuite <http://localhost:5173> dans ton navigateur.

## Première connexion et Google Authenticator

1. Sur l’écran de connexion, entre le nom d’utilisateur et le mot de passe temporaire affiché par `admin:init`.
2. Choisis un nouveau mot de passe d’au moins 12 caractères et confirme-le.
3. Sur l’écran **Authentification à deux facteurs**, clique sur **Commencer la configuration**.
4. Sur ton téléphone, installe et ouvre **Google Authenticator**. Ajoute un compte, puis choisis **Scanner un code QR**. Scanne le QR code affiché par GOKARI dans le navigateur.
5. Google Authenticator affiche un code à 6 chiffres qui change régulièrement. Saisis le code courant dans GOKARI, puis clique sur **Activer le MFA**.
6. GOKARI affiche 10 codes de récupération. Enregistre-les dans un endroit sûr : ils ne seront plus affichés ensuite. Clique sur **J’ai conservé mes codes** pour terminer.

Tu arrives alors sur le tableau de bord. Aux prochaines connexions, après le nom d’utilisateur et le mot de passe, saisis le code à 6 chiffres affiché par Google Authenticator. Ce code est généré par l’application sur ton téléphone ; il n’est pas envoyé par SMS.

Si tu ne peux pas scanner le QR code (par exemple si GOKARI et Google Authenticator sont ouverts sur le même téléphone), l’écran GOKARI affiche aussi une **clé de configuration manuelle**. Dans Google Authenticator, choisis l’ajout par clé de configuration, saisis cette clé et sélectionne un code temporel.

## Utilisation et aide

- Le script `admin:init` refuse de réinitialiser une installation déjà initialisée. Il ne crée aucun compte supplémentaire.
- Pour ajouter un gestionnaire, connecte-toi avec le compte ADMIN et ouvre **Utilisateurs**.
- Pour ajouter des données fictives de démonstration en local, exécute `npm run db:seed` après l’initialisation. Cette commande ne crée aucun compte.
- Pour les tests d’intégration, crée une base PostgreSQL séparée nommée `gokari_test` (sous Linux : `sudo -u postgres createdb --owner=gokari gokari_test`; sous Windows : `createdb -U postgres --owner=gokari gokari_test`) et renseigne `TEST_DATABASE_URL` dans `apps/backend/.env`. Les tests réinitialisent le schéma de cette base.
- Les scripts de développement, la procédure de déploiement et la documentation technique sont décrits dans [`docs/developpement.md`](docs/developpement.md), [`docs/exploitation.md`](docs/exploitation.md) et [`docs/architecture/README.md`](docs/architecture/README.md).

## Liens du projet

- [Spécification fonctionnelle](docs/specification/GOKARI-specification-v0.4.md)
- [Arbitrages techniques](docs/specification/GOKARI-registre-arbitrages.md)
- [Rapport de livraison](docs/RAPPORT_LIVRAISON.md)
