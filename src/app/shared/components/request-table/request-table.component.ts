// COMPOSANT PARTAGÉ « MÉTIER » : le tableau des demandes.
// Le tableau de bord et la liste affichaient le même tableau, copié-collé.
// Désormais : un seul composant, deux utilisations. Une correction = un seul fichier.
//
// Il combine les briques partagées : StatusBadge (composant), truncate (pipe),
// date (pipe Angular) et RouterLink.
//
// <app-request-table [requests]="store.filtered()" />
import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UniversityRequest } from '../../../core/models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { TruncatePipe } from '../../pipes/truncate.pipe';

@Component({
  selector: 'app-request-table',
  imports: [DatePipe, RouterLink, StatusBadgeComponent, TruncatePipe],
  template: `
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Référence</th>
            <th scope="col">Objet</th>
            <th scope="col">Type</th>
            <th scope="col">Date</th>
            <th scope="col">Statut</th>
            <th scope="col"><span class="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody>
          <!-- track r.id : Angular ne redessine que les lignes qui changent -->
          @for (r of requests(); track r.id) {
            <tr>
              <td>{{ r.reference }}</td>
              <td [title]="r.subject">{{ r.subject | truncate: 45 }}</td>
              <td>{{ r.typeName }}</td>
              <td>{{ r.createdAt | date: 'dd/MM/yyyy' }}</td>
              <td><app-status-badge [status]="r.status" /></td>
              <td><a [routerLink]="['/requests', r.id]">{{ linkLabel() }}</a></td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class RequestTableComponent {
  readonly requests = input.required<UniversityRequest[]>();
  readonly linkLabel = input('Détails →');
}
