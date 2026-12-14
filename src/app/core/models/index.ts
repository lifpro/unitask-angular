// Contrats TypeScript alignés sur les DTO JSON de l'API Spring Boot.
export type Role='ADMIN'|'AGENT'|'STUDENT';
export type RequestStatus='SUBMITTED'|'IN_REVIEW'|'APPROVED'|'REJECTED'|'COMPLETED';
export interface AuthResult {token:string;tokenType:string;userId:number;email:string;firstName:string;lastName:string;role:Role}
export interface RequestType {id:number;name:string;description?:string|null;active:boolean}
export interface UniversityRequest {id:number;reference:string;subject:string;description:string;status:RequestStatus;requesterId:number;requesterName:string;typeId:number;typeName:string;assignedAgentId:number|null;assignedAgentName:string|null;createdAt:string;updatedAt:string}
export interface RequestComment {id:number;authorId:number;authorName:string;content:string;createdAt:string}
