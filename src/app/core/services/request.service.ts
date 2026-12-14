// Service d'accès à la ressource REST /requests et /request-types.
// Il retourne des Observable : l'abonné (composant) décide quand consommer le résultat.
import {Injectable,inject} from '@angular/core'; import {HttpClient} from '@angular/common/http'; import {Observable} from 'rxjs';
import {environment} from '../../../environments/environment'; import {UniversityRequest,RequestType,RequestComment,RequestStatus} from '../models';
@Injectable({providedIn:'root'}) export class RequestService {
 private http=inject(HttpClient); private base=environment.apiUrl;
 mine():Observable<UniversityRequest[]>{return this.http.get<UniversityRequest[]>(this.base+'/requests/mine');}
 all():Observable<UniversityRequest[]>{return this.http.get<UniversityRequest[]>(this.base+'/requests');}
 assigned():Observable<UniversityRequest[]>{return this.http.get<UniversityRequest[]>(this.base+'/requests/assigned');}
 get(id:number):Observable<UniversityRequest>{return this.http.get<UniversityRequest>(`${this.base}/requests/${id}`);}
 create(v:{subject:string;description:string;typeId:number}){return this.http.post<UniversityRequest>(this.base+'/requests',v);}
 changeStatus(id:number,status:RequestStatus){return this.http.patch<UniversityRequest>(`${this.base}/requests/${id}/status`,{status});}
 comments(id:number){return this.http.get<RequestComment[]>(`${this.base}/requests/${id}/comments`);}
 addComment(id:number,content:string){return this.http.post<RequestComment>(`${this.base}/requests/${id}/comments`,{content});}
 types(){return this.http.get<RequestType[]>(this.base+'/request-types');}
 createType(v:{name:string;description:string}){return this.http.post<RequestType>(this.base+'/request-types',v);}
 deleteType(id:number){return this.http.delete<void>(`${this.base}/request-types/${id}`);}
}
