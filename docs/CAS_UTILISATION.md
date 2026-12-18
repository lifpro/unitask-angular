# Cas d'utilisation Angular dans UniTask

Ce document relie chaque notion du cours au code du projet. Chaque fichier cité contient des commentaires pédagogiques qui expliquent le choix.

## 1. Store (état partagé)

| Où | Quoi |
|---|---|
| `core/stores/request.store.ts` | `RequestStore` : liste des demandes, chargement, erreur, filtres et statistiques |
| `features/dashboard/dashboard.component.ts` | lit `total()`, `pending()`, `done()`, `recent()` |
| `features/requests/requests.component.ts` | lit `filtered()`, écrit `query` et `status` |
| `features/requests/request-detail.component.ts` | `store.upsert()` après un changement de statut |
| `features/requests/request-form.component.ts` | `store.upsert()` après une création |

**Pourquoi :** avant, le tableau de bord et la liste chargeaient chacun les demandes et recalculaient les mêmes valeurs. Avec le store, il n'y a qu'une source de vérité : un changement de statut sur le détail met à jour la liste et les statistiques sans nouvel appel HTTP.

**Règles appliquées :** état privé en écriture, exposé avec `asReadonly()` ; valeurs dérivées avec `computed()` ; effets de bord dans des méthodes explicites (`load`, `upsert`, `reset`) ; le store est vidé quand l'utilisateur change.

> Analogie : le tableau d'affichage de la scolarité. Une seule feuille à jour au lieu de dix photocopies.

## 2. Signal

| Cas | Où |
|---|---|
| État d'un écran (`saving`, `error`, `item`) | tous les composants de `features/` |
| Valeur dérivée (`computed`) | `RequestStore.filtered`, `total`, `pending`, `done` ; `SidebarComponent.name` |
| Réagir à un changement (`effect`) | `RequestStore` (reset au changement d'utilisateur), `HasRoleDirective` |
| Entrées de composants (`input()`, `output()`) | `shared/components/*`, `CopyToClipboardDirective` |
| Pont Signal ↔ Observable | `toObservable` + `toSignal` dans `RequestStore` (recherche debouncée) ; `toSignal` dans `RequestFormComponent` |

## 3. Observable (RxJS)

| Cas | Opérateurs | Où |
|---|---|---|
| Appels HTTP | `HttpClient` | `core/services/request.service.ts` |
| Cache HTTP partagé et rafraîchissable | `BehaviorSubject`, `switchMap`, `shareReplay` | `RequestService.activeTypes$` / `invalidateTypes()` |
| Paramètre de route qui change + annulation | `paramMap`, `switchMap` | `RequestDetailComponent` |
| Deux appels en parallèle | `forkJoin` | `RequestDetailComponent` (demande + commentaires) |
| Recherche temporisée | `debounceTime`, `distinctUntilChanged` | `RequestStore` |
| Erreur sans casser le flux | `catchError` + `EMPTY` / `of([])` | détail, formulaire |
| Fin de chargement garantie | `finalize` | store, détail, formulaire |
| Désabonnement automatique | `takeUntilDestroyed` | `RequestDetailComponent` |
| Traitement transversal | intercepteurs | `core/interceptors/` |

## 4. Promise

| Cas | Où |
|---|---|
| Créer sa propre Promise : une question, une réponse | `shared/components/confirm-dialog/confirm.service.ts` (`ask()`) |
| Consommer une Promise du navigateur avec `async/await` | `shared/directives/copy-to-clipboard.directive.ts` (`navigator.clipboard.writeText`) |
| Convertir un Observable en Promise | `firstValueFrom` dans `AdminTypesComponent` (`create`, `remove`) |
| API Angular qui renvoie une Promise | `router.navigate()` dans `SidebarComponent.logout()` |

**Règle simple :** une seule valeur, une seule fois → Promise. Plusieurs valeurs dans le temps, annulation, composition → Observable. État courant affiché → Signal.

## 5. Pipes (`shared/pipes/`)

| Pipe | Usage | Notion |
|---|---|---|
| `statusLabel` | `{{ r.status \| statusLabel }}` → « En traitement » | pipe pur, une seule source de libellés (`STATUS_LABELS`) |
| `timeAgo` | `{{ c.createdAt \| timeAgo }}` → « il y a 3 heures » | API `Intl`, limite d'un pipe pur dans le temps |
| `truncate` | `{{ r.subject \| truncate: 45 }}` | pipe avec arguments |

Les pipes Angular `date` restent utilisés pour les dates absolues (infobulles, tableau).

## 6. Directives (`shared/directives/`)

| Directive | Type | Usage |
|---|---|---|
| `appAutofocus` | attribut | premier champ des formulaires, bouton « Annuler » de la confirmation |
| `appCopy` | attribut + `input`/`output` + Promise | bouton « copier la référence » du détail |
| `*appHasRole` | structurelle (`TemplateRef`, `ViewContainerRef`, `effect`) | lien d'administration, changement de statut |

> `*appHasRole` améliore l'affichage, il ne protège rien : Spring Security doit refuser l'action (403) quoi qu'affiche l'interface.

## 7. Composants partagés (`shared/components/`)

| Composant | Notion | Utilisé par |
|---|---|---|
| `app-page-header` | `input()` + projection `<ng-content>` | tous les écrans privés |
| `app-status-badge` | composant de présentation + pipe | tableau, détail |
| `app-stat-card` | composant de présentation, `host` | tableau de bord |
| `app-empty-state` | projection de contenu pour une action | tableau de bord, liste, détail, administration |
| `app-request-table` | composant métier réutilisé (tableau de bord + liste) | tableau de bord, liste |
| `app-confirm-dialog` + `ConfirmService` | composant global piloté par un service, accessibilité | layout, administration, déconnexion |

## Exercices proposés

1. Ajouter un pipe `initials` (« Awa Diarra » → « AD ») et l'utiliser dans la barre latérale.
2. Ajouter une directive `appHighlight` qui colore une ligne du tableau au survol.
3. Ajouter au `RequestStore` un computed `byType` (nombre de demandes par type) et l'afficher sur le tableau de bord.
4. Transformer le chargement des commentaires en rafraîchissement automatique toutes les 30 secondes (`timer` + `switchMap`), arrêté à la destruction du composant.
5. Écrire les tests unitaires de `StatusLabelPipe`, `TruncatePipe` et `RequestStore.filtered`.
