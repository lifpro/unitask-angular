// Centralise l'accès au stockage du token. localStorage est choisi pour l'exercice;
// en production, discuter BFF + cookie HttpOnly/Secure/SameSite pour réduire le risque XSS.
import {Injectable} from '@angular/core'; import {AuthResult} from '../models';
const KEY='unitask.session';
@Injectable({providedIn:'root'}) export class TokenService {
 save(v:AuthResult){localStorage.setItem(KEY,JSON.stringify(v));}
 read():AuthResult|null{const raw=localStorage.getItem(KEY);if(!raw)return null;try{return JSON.parse(raw) as AuthResult;}catch{this.clear();return null;}}
 token(){return this.read()?.token??null;} clear(){localStorage.removeItem(KEY);}
}