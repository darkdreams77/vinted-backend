# Vinted Backend

API backend Express/MongoDB pour une application de type Vinted.

## Fonctionnalités

- Inscription et connexion utilisateur
- Publication d'annonces avec image
- Modification d'annonces
- Suppression d'annonces
- Listing d'annonces avec filtres (recherche, prix min/max, tri) et pagination
- Consultation d'une annonce par son identifiant
- Gestion des images avec Cloudinary

## Stack

- Node.js
- Express
- MongoDB via Mongoose
- Cloudinary
- express-fileupload
- dotenv
- cors
- crypto-js

## Installation

1. Cloner le projet

```bash
git clone <repo-url>
cd vinted
```

2. Installer les dépendances

```bash
npm install
```

3. Créer un fichier `.env` à la racine avec les variables suivantes :

```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

4. Lancer l'application en développement

```bash
npm run dev
```

ou en production

```bash
npm start
```

## Routes disponibles

### Route de base

- `GET /`
  - Renvoie un message de bienvenue

### Utilisateur

- `POST /user/signup`
  - Inscription
  - Body JSON : `username`, `email`, `password`, `newsletter`

- `POST /user/login`
  - Connexion
  - Body JSON : `email`, `password`

### Annonces

- `GET /offers`
  - Liste les annonces
  - Query params optionnels : `title`, `priceMin`, `priceMax`, `sort`, `page`

- `GET /offers/:id`
  - Détails d'une annonce

- `POST /offer/publish`
  - Publie une annonce protégée
  - Nécessite authentification
  - Formulaire multipart avec champs : `title`, `description`, `price`, `condition`, `city`, `brand`, `size`, `color`, `picture`

- `PUT /offer/edit/:id`
  - Modifie une annonce protégée
  - Nécessite authentification
  - Champs optionnels pour mise à jour et image facultative

- `DELETE /offer/delete/:id`
  - Supprime une annonce protégée
  - Nécessite authentification

## Authentification

Le projet utilise un token stocké dans la collection utilisateur. Le middleware `middlewares/isAuthenticated.js` vérifie la validité du token et autorise l'accès aux routes privées.

## Structure du projet

- `index.js` : point d'entrée de l'application
- `routes/` : routes API
- `models/` : modèles Mongoose
- `middlewares/` : middleware d'authentification
- `utils/` : utilitaires (conversion d'image)
- `data/` : données JSON statiques
- `images/` : stockage d'images local (non utilisé pour Cloudinary)

## Notes

- Les informations Cloudinary sont déjà configurées dans `index.js`.
- Aucun test automatique n'est présent pour le moment.
- L'API retourne `404` pour une route non trouvée.
