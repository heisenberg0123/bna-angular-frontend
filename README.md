# BNA Angular Frontend

Ce projet est le frontend de l'application de gestion bancaire pour la banque BNA, développé avec Angular. 
Il fournit une interface utilisateur réactive pour les opérations bancaires, avec des permissions basées sur les rôles.

## Fonctionnalités
- Interface pour la gestion des utilisateurs et des tables (`employees`, `transactions`, etc.).
- Authentification avec stockage local pour le token JWT et le rôle utilisateur.
- Permissions UI basées sur les rôles (ex. : bouton "Ajouter Employé" masqué pour Clerk/Financiere).
- Tableaux de bord spécifiques pour Admin, Financiere, OperationsManager, et Clerk.
- Exportation CSV, filtres, et rapports interactifs.
- Intégration avec le chatbot Rasa pour les requêtes dynamiques.

## Prérequis
- Node.js 18+
- Angular CLI 16+
- Backend Spring Boot en cours d'exécution sur `http://localhost:8091`.

## Installation
1. Clonez le dépôt :
   ```bash
   git clone git@github.com:votre-utilisateur/bna-angular-frontend.git
   cd bna-angular-frontend
