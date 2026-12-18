// Contrats TypeScript alignés sur les DTO JSON de l'API Spring Boot.
export type Role = 'ADMIN' | 'AGENT' | 'STUDENT';
export type RequestStatus = 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export interface AuthResult {
  token: string;
  tokenType: string;
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

export interface RequestType {
  id: number;
  name: string;
  description?: string | null;
  active: boolean;
}

export interface UniversityRequest {
  id: number;
  reference: string;
  subject: string;
  description: string;
  status: RequestStatus;
  requesterId: number;
  requesterName: string;
  typeId: number;
  typeName: string;
  assignedAgentId: number | null;
  assignedAgentName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestComment {
  id: number;
  authorId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

/**
 * Libellés affichés pour chaque statut.
 * Une seule source de vérité : le pipe statusLabel, les filtres et le select
 * de changement de statut lisent tous cette constante (fini les copier-coller).
 */
export const STATUS_LABELS: Record<RequestStatus, string> = {
  SUBMITTED: 'Soumise',
  IN_REVIEW: 'En traitement',
  APPROVED: 'Approuvée',
  REJECTED: 'Rejetée',
  COMPLETED: 'Terminée',
};

/** Liste ordonnée des statuts, pratique pour un @for dans un <select>. */
export const STATUSES = Object.keys(STATUS_LABELS) as RequestStatus[];

/** Statuts considérés comme « en cours » ou « terminés » par le tableau de bord. */
export const PENDING_STATUSES: RequestStatus[] = ['SUBMITTED', 'IN_REVIEW'];
export const DONE_STATUSES: RequestStatus[] = ['APPROVED', 'COMPLETED'];
