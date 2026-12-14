// Service d'authentification : les composants délèguent ici les appels HTTP.
// Signal = état réactif partagé; computed = valeur dérivée sans abonnement manuel.
import {Injectable,signal,computed,inject} from '@angular/core'; import {HttpClient} from '@angular/common/http'; import {Observable,tap} from 'rxjs';
import {environment} from '../../../environments/environment'; import {AuthResult,Role} from '../models'; import {TokenService} from './token.service';
@Injectable({providedIn:'root'}) export class AuthService {
 private http=inject(HttpClient); private store=inject(TokenService); private state=signal<AuthResult|null>(this.store.read());
 readonly user=this.state.asReadonly(); readonly authenticated=computed(()=>!!this.state()?.token);
 login(email:string,password:string):Observable<AuthResult>{return this.http.post<AuthResult>(environment.apiUrl+'/auth/login',{email,password}).pipe(tap(v=>this.save(v)));}
 register(data:{email:string;password:string;firstName:string;lastName:string}):Observable<AuthResult>{return this.http.post<AuthResult>(environment.apiUrl+'/auth/register',data).pipe(tap(v=>this.save(v)));}
 hasRole(roles:string[]){return roles.includes(this.state()?.role??'');}
 logout(){this.store.clear();this.state.set(null);}
 private save(v:AuthResult){this.store.save(v);this.state.set(v);}
}
