# Voloo — Plateforme E-Commerce Marketplace

**Voloo** est une application e-commerce complète pensée pour l'international, réunissant une application mobile client/vendeur/livreur, un tableau de bord web d'administration et une API REST modulaire.

> **Statut :** Projet en cours de développement actif.

---

## Architecture du projet

Le dépôt est structuré en monorepo autour de trois briques principales :

* **`/mobile`** — Application mobile cross-platform développée avec **React Native** et **Expo (Expo Router, Development Build / EAS)** (parcours acheteur, catalogue, panier, suivi de commande, espace vendeur et interface livreur avec scan/code de livraison).
* **`/dashboard`** — Interface web d'administration et de gestion vendeur développée avec **React** et **Vite** (gestion des produits, variantes, catégories, boutiques, commandes et livreurs).
* **`/server`** — API backend **Node.js / Express** connectée à **MongoDB** (Mongoose), avec authentification **JWT**, gestion des médias via **Cloudinary**, validation des données et tâches planifiées d'expiration de commandes.

---

## Stack technique

| Couche | Technologies |
| :--- | :--- |
| **Mobile** | React Native, Expo, Expo Router, Context API |
| **Web / Dashboard** | React, Vite, JavaScript (ES6+) |
| **Backend** | Node.js, Express, MongoDB, Mongoose, JWT |
| **Services & Outils** | Cloudinary (upload médias), Git / GitHub |

---

## Installation et lancement en local

### 1. Cloner le dépôt
```bash
git clone [https://github.com/Ahamada45/voloo.git](https://github.com/Ahamada45/voloo.git)
cd voloo