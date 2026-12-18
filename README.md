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
│   ├── models/
│   ├── services/
│   └── stores/          # état partagé (RequestStore)
├── shared/
│   ├── components/      # page-header, status-badge, stat-card, empty-state,
│   │                    # request-table, confirm-dialog
│   ├── directives/      # appAutofocus, appCopy, *appHasRole
│   └── pipes/           # statusLabel, timeAgo, truncate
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

- `core` : services, modèles, guards, intercepteurs et stores transversaux.
- `shared` : composants, directives et pipes réutilisables.
- `features` : écrans regroupés par fonctionnalité métier.
- `layout` : structure commune des pages privées, en-tête et barre latérale.

## Cas d'utilisation pédagogiques

Le projet illustre les notions du cours dans du code réel. Le détail, fichier par fichier, est dans [docs/CAS_UTILISATION.md](docs/CAS_UTILISATION.md).

| Notion | Exemple principal |
|---|---|
| Store | `core/stores/request.store.ts` : état partagé par le tableau de bord, la liste, le détail et le formulaire |
| Signal | `signal`, `computed`, `effect`, `input()`/`output()`, `toSignal`/`toObservable` |
| Observable | cache `shareReplay`, `switchMap` + `forkJoin` sur le détail, recherche `debounceTime` |
| Promise | `ConfirmService.ask()`, copie dans le presse-papiers, `firstValueFrom` dans l'administration |
| Pipes | `statusLabel`, `timeAgo`, `truncate` |
| Directives | `appAutofocus` (attribut), `appCopy` (attribut + Promise), `*appHasRole` (structurelle) |
| Composants partagés | `app-page-header`, `app-status-badge`, `app-stat-card`, `app-empty-state`, `app-request-table`, `app-confirm-dialog` |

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

