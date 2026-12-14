# UniTask Angular — Frontend pédagogique Master II

Application Angular standalone qui consomme l'API Spring Boot UniTask fournie séparément. Le backend n'est pas développé ici : le travail des étudiants porte sur Angular et l'intégration REST.

## Prérequis et démarrage
- Node.js 20.19+ ou 22.12+, npm.
- API Spring Boot accessible sur `http://localhost:8080`.

```bash
npm install
npm start
```
Ouvrir http://localhost:4200. Compilation : `npm run build`.

## Comptes de démonstration
- ADMIN : `admin@unitask.ml` / `Admin123!`
- AGENT : `agent@unitask.ml` / `Agent123!`
- STUDENT : créer un compte depuis Inscription.

## Architecture Angular du cours

```text
src/app/
├── core/
│   ├── guards/
│   ├── interceptors/
│   ├── services/
│   └── models/
├── shared/
│   ├── components/
│   ├── directives/
│   └── pipes/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── requests/
│   └── administration/
├── layout/
│   ├── header/
│   └── sidebar/
├── app.component.ts
├── app.config.ts
└── app.routes.ts
```

- `core` : services, modèles, guards et intercepteurs transversaux.
- `shared` : composants, directives et pipes réutilisables.
- `features` : écrans regroupés par fonctionnalité métier.
- `layout` : structure commune des pages privées, en-tête et barre latérale.

## Configuration API
Modifier `src/environments/environment.ts` si l'URL change. Le backend doit autoriser CORS depuis `http://localhost:4200`.

## Parcours disponibles
Inscription/connexion, tableau de bord, liste avec recherche et filtre, création de demande, détail, commentaires, mise à jour du statut par agent/admin et administration des types par admin.

## À discuter / renforcer avant production
- `localStorage` est utilisé pour simplifier l'exercice. Étudier BFF + cookie HttpOnly/Secure/SameSite pour une application sensible.
- Un guard Angular ne remplace jamais les autorisations backend.
- Le backend pédagogique doit appliquer les contrôles d'accès par propriétaire : un étudiant ne doit consulter/modifier que ses demandes. Même remarque pour les commentaires.
- Ajouter tests unitaires, tests d'intégration, tests end-to-end, pagination serveur, filtres et gestion des pièces jointes.
- Les opérations d'administration et de traitement sont aussi protégées par Spring Security ; ne pas se fier uniquement à l'interface.

Les extraits de code contiennent des commentaires pédagogiques pour expliquer les choix d'architecture et les notions du cours. Exécuter `npm install` puis `npm run build` et tester avec l'API réelle avant toute utilisation.


## Architecture Angular du cours

Le code suit l’architecture enseignée :

```text
src/app/
├── core/
│   ├── guards/
│   ├── interceptors/
│   ├── services/
│   └── models/
├── shared/
│   ├── components/
│   ├── directives/
│   └── pipes/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── requests/
│   └── administration/
├── layout/
│   ├── header/
│   └── sidebar/
├── app.component.ts
├── app.config.ts
└── app.routes.ts
```

- `core` : services métier, modèles, guards et intercepteurs transversaux.
- `shared` : futurs composants, directives et pipes communs.
- `features` : écrans regroupés par fonctionnalité.
- `layout` : structure privée commune, en-tête et navigation latérale.

