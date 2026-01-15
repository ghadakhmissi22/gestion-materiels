# Application de gestion de matériels (Full‑Stack) avec code‑barres

## Description

Cette application est une solution full‑stack moderne de **gestion de matériels**, conçue pour faciliter le **suivi**, l’**inventaire** et l’**exploitation** des équipements au sein d’une organisation (entreprise, établissement public, école, hôpital, etc.).

Elle offre une gestion **centralisée** et **en temps réel** du cycle de vie des matériels — depuis leur acquisition jusqu’à leur affectation, maintenance et mise hors service — en s’appuyant sur un système de **codes‑barres** pour une identification rapide et fiable.

## Fonctionnalités principales

### Gestion des matériels

- Ajout, modification et suppression des équipements
- Classification par catégorie, état, localisation et responsable
- Historique complet des mouvements et opérations

### Système de code‑barres

- Génération automatique de codes‑barres uniques pour chaque matériel
- Scan via caméra ou lecteur de code‑barres
- Accès instantané aux informations du matériel scanné

### Gestion des utilisateurs et des rôles

- Authentification sécurisée
- Rôles (administrateur, gestionnaire, utilisateur)
- Contrôle des accès selon les permissions

### Suivi et traçabilité

- Historique des affectations
- Journal des maintenances et réparations
- Alertes pour maintenance ou matériel indisponible

### Tableaux de bord

- Statistiques en temps réel
- État du parc matériel
- Visualisation claire des données clés

## Architecture technique

### Frontend

- Interface moderne, responsive et intuitive
- Développée avec Next.js / React
- Expérience utilisateur fluide et rapide

### Backend

- API REST sécurisée
- Gestion des règles métiers et des accès
- Traitement des données en temps réel

### Base de données

- Stockage structuré et sécurisé des informations
- Relations entre matériels, utilisateurs et historiques

### Sécurité

- Authentification par tokens (JWT)
- Protection des routes sensibles
- Validation des données côté serveur

## Objectifs

- Réduire les erreurs d’inventaire
- Améliorer la traçabilité des équipements
- Optimiser la gestion des ressources matérielles
- Faciliter le travail des gestionnaires grâce au scan rapide des codes‑barres
- Offrir une solution fiable, évolutive et facile à utiliser

## Structure du projet

Ce dépôt est organisé en deux applications :

- `frontend/` : application web (interface utilisateur)
- `backend/` : API REST (authentification, règles métiers, accès aux données)

## Prérequis

- Node.js (version LTS recommandée)
- npm (ou yarn/pnpm)
- WampServer (MySQL) + phpMyAdmin (optionnel)

## Installation & lancement (développement)

### 1) API (backend)

Depuis `backend/` :

1) Configurer MySQL (WAMP)

- Démarrer WampServer (icône verte)
- Créer une base de données (ex: `gestion_materiels`) via phpMyAdmin

Exemple SQL (optionnel) :

```sql
CREATE DATABASE gestion_materiels CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2) Configurer l’URL de connexion dans `backend/.env` :

```env
DATABASE_URL="mysql://root:@localhost:3306/gestion_materiels"
```

3) Installer et lancer l’API

```bash
npm install
npx prisma migrate dev
npm run dev
```

L’API démarre par défaut sur `http://localhost:4000`.

Identifiants de démonstration (seed) : **admin@local.test / Admin123!**

### 2) Frontend

Depuis `frontend/` :

```bash
npm install
npm run dev
```

Le frontend démarre par défaut sur `http://localhost:3000`.

## Configuration (.env)

Selon l’implémentation retenue, vous trouverez généralement :

- **Backend** : `backend/.env`
	- `PORT=4000`
	- `JWT_SECRET=dev-secret-change-me`
	- `DATABASE_URL=mysql://user:password@localhost:3306/gestion_materiels`
	- `SEED_ADMIN_EMAIL=admin@local.test`
	- `SEED_ADMIN_PASSWORD=Admin123!`
- **Frontend** : `frontend/.env.local`
	- `NEXT_PUBLIC_API_URL=http://localhost:4000`

## API (aperçu)

L’API expose typiquement :

- Authentification et rôles : connexion/inscription, gestion des permissions
- Matériels : CRUD, recherche, consultation via code‑barres
- Traçabilité : historique des affectations, mouvements, maintenances
- Dashboard : indicateurs (état du parc, statistiques)

## Démo rapide

1. Démarrer le backend puis le frontend (sections ci‑dessus)
2. Ouvrir `http://localhost:3000` → se connecter
3. Tester le scan via saisie manuelle avec le code‑barres seed : **MAT-DEMO-0001**

## Notes sur le code‑barres

- Chaque matériel possède un identifiant unique encodé en code‑barres.
- Le scan (caméra/lecteur) permet d’ouvrir immédiatement la fiche du matériel.

## Licence

À définir.