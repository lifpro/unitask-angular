// Service d'accès à la ressource REST /requests et /request-types.
// Il retourne des Observable : l'abonné (composant ou store) décide quand consommer le résultat.
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, shareReplay, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RequestComment, RequestStatus, RequestType, UniversityRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class RequestService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // ---------- Demandes ----------
  mine(): Observable<UniversityRequest[]> {
    return this.http.get<UniversityRequest[]>(this.base + '/requests/mine');
  }
  all(): Observable<UniversityRequest[]> {
    return this.http.get<UniversityRequest[]>(this.base + '/requests');
  }
  assigned(): Observable<UniversityRequest[]> {
    return this.http.get<UniversityRequest[]>(this.base + '/requests/assigned');
  }
  get(id: number): Observable<UniversityRequest> {
    return this.http.get<UniversityRequest>(`${this.base}/requests/${id}`);
  }
  create(v: { subject: string; description: string; typeId: number }): Observable<UniversityRequest> {
    return this.http.post<UniversityRequest>(this.base + '/requests', v);
  }
  changeStatus(id: number, status: RequestStatus): Observable<UniversityRequest> {
    return this.http.patch<UniversityRequest>(`${this.base}/requests/${id}/status`, { status });
  }
  comments(id: number): Observable<RequestComment[]> {
    return this.http.get<RequestComment[]>(`${this.base}/requests/${id}/comments`);
  }
  addComment(id: number, content: string): Observable<RequestComment> {
    return this.http.post<RequestComment>(`${this.base}/requests/${id}/comments`, { content });
  }

  // ---------- Types de demandes ----------
  types(): Observable<RequestType[]> {
    return this.http.get<RequestType[]>(this.base + '/request-types');
  }
  createType(v: { name: string; description: string }): Observable<RequestType> {
    return this.http.post<RequestType>(this.base + '/request-types', v);
  }
  deleteType(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/request-types/${id}`);
  }

  /**
   * CAS D'UTILISATION OBSERVABLE : un cache HTTP partagé.
   * - refresh$ est un « interrupteur » : chaque next() relance l'appel HTTP (switchMap).
   * - shareReplay(1) garde la dernière réponse : tous les formulaires qui s'abonnent
   *   reçoivent la liste sans refaire d'appel réseau.
   * Analogie : le menu du jour affiché à l'entrée de la cantine. On l'imprime une fois,
   * tout le monde le lit ; on le réimprime seulement quand le chef change le menu.
   */
  private readonly refreshTypes$ = new BehaviorSubject<void>(undefined);
  readonly activeTypes$: Observable<RequestType[]> = this.refreshTypes$.pipe(
    switchMap(() => this.types()),
    map(types => types.filter(t => t.active)),
    shareReplay({ bufferSize: 1, refCount: false })
  );

  /** À appeler après une création ou suppression de type pour invalider le cache. */
  invalidateTypes(): void {
    this.refreshTypes$.next();
  }
}
