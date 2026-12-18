# Contrat API consommé par Angular
Base URL : `http://localhost:8080/api`
- `POST /auth/login` et `POST /auth/register` : réponse `AuthResult` avec `token`, `userId`, `email`, `firstName`, `lastName`, `role`.
- `GET /request-types` : `[{id,name,description,active}]`.
- `GET /requests/mine`, `GET /requests/assigned` : tableau de demandes.
- `POST /requests` : `{subject,description,typeId}`.
- `GET /requests/{id}`, `GET /requests/{id}/comments`, `POST /requests/{id}/comments`.
- `PATCH /requests/{id}/status` : `{status}`.
- `POST /request-types`, `DELETE /request-types/{id}`.
Les appels privés transmettent `Authorization: Bearer <token>` via l'intercepteur. Les modèles TypeScript sont dans `src/app/core/models/index.ts`.
