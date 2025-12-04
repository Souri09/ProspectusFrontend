import { Component, OnInit } from '@angular/core';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { CalendarOptions } from '@fullcalendar/core';
import { Prospectservice } from '../prospectservice';
import timeGridPlugin from '@fullcalendar/timegrid';
declare var bootstrap: any;


@Component({
  selector: 'app-calendar',
  imports: [FullCalendarModule],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css'
})
export class Calendar implements OnInit{
calendarOptions: CalendarOptions = {
  plugins: [dayGridPlugin, interactionPlugin, timeGridPlugin],
  initialView: 'dayGridMonth',
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },
  slotMinTime: '7:00:00',
  slotMaxTime: '18:00:00',
  weekends: true,
  height: 'auto',
  events: [],
dayHeaderDidMount: (info) => {
  // Sélectionner le <a> généré automatiquement
  const link = info.el.querySelector('a');
  if (link) {
    link.style.textDecoration = 'none';  // supprime le soulignement
    link.style.borderBottom = 'none';    // supprime toute bordure
    link.style.color = '#2f2c27ff';      // couleur des jours
    link.style.fontWeight = '600';       // gras
  }
}
,

  // Modifier le style de chaque cellule de jour
  dayCellDidMount: (info) => {
  info.el.style.color = '#2f2c27ff'; // couleur des numéros
  info.el.style.fontWeight = '600';
  const link = info.el.querySelector('a');
  if (link) {
    link.style.textDecoration = 'none'; // supprime le soulignement
    link.style.color = 'inherit';       // utilise la couleur définie
  }
}
,

  eventDidMount: (info) => {
    new bootstrap.Tooltip(info.el, {
      title: info.event.title,
      placement: 'top',
      trigger: 'hover',
      container: 'body'
    });

    const typeKey = info.event.title.split(' - ')[0];
    info.el.style.backgroundColor = this.getColorByType(typeKey);
    info.el.style.borderColor = this.getColorByType(typeKey);
  },

  eventMouseEnter: (info) => {
    info.el.style.cursor = 'pointer';
  },

  eventContent: (arg) => {
  const parts = arg.event.title.split(' - ');
  const typeKey = parts[0];
  const visitType = this.mapTypeVisit(typeKey);
  let collaboratorName = '';
  let company = '';

  if (parts.length === 3) {
    collaboratorName = parts[1];
    company = parts[2];
  } else if (parts.length === 2) {
    company = parts[1];
  }

  const html = `
    <div class="fc-event-card">
      <div class="fc-event-type">${visitType}</div>
      ${collaboratorName ? `<div class="fc-event-collaborator">${collaboratorName}</div>` : ''}
      <div class="fc-event-company">${company}</div>
    </div>
  `;
  return { html };
}

};





  constructor(private prospectservice: Prospectservice) {}
ngOnInit() {
  this.loadVisitsIntoCalendar();
}

loadVisitsIntoCalendar() {
  const email = this.getCollaboratorEmailFromToken();
  if (!email) return;

  this.prospectservice.getCollabByEmail(email).subscribe({
    next: collab => {
      if (!collab?.matricule) return;

      // Vérifier le rôle
      if (collab.fonction === 'GENERAL_DIRECTOR' || collab.fonction === 'COMMERCIAL_DIRECTOR') {
        // DG ou directeur commercial → toutes les visites
        this.prospectservice.getAllVisits().subscribe({
        next: visits => {
  this.calendarOptions.events = visits.map(v => ({
    title: `${this.mapTypeVisit(v.typeVisit)} - ${v.collaborator.firstName} ${v.collaborator.lastName} - ${v.companies[0]?.denomination ?? ''}`,
    date: v.date.split('T')[0],
    backgroundColor: this.getColorByType(v.typeVisit),
    borderColor: this.getColorByType(v.typeVisit),
    textColor: '#fff'
  
            }));
          },
          error: err => console.error('Erreur getAllVisits :', err)
        });
      } else if (collab.fonction === 'COMMERCIAL') {
        // Commercial → ses visites seulement
        this.prospectservice.getVisitsByCollab(collab.matricule).subscribe({
          next: visits => {
            this.calendarOptions.events = visits.map(v => ({
              title: `${this.mapTypeVisit(v.typeVisit)} - ${v.companies[0]?.denomination ?? ''}`,
              date: v.date.split('T')[0],
              backgroundColor: this.getColorByType(v.typeVisit),
              borderColor: this.getColorByType(v.typeVisit),
              textColor: '#fff'
            }));
          },
          error: err => console.error('Erreur getVisitsByCollab :', err)
        });
      }
    },
    error: err => console.error('Erreur getCollabByEmail :', err)
  });
}

// Méthode pour décoder l'email du collaborateur depuis le token
getCollaboratorEmailFromToken(): string | null {
const token = localStorage.getItem('accessToken');
if (!token) return null;

try {
  const payload = JSON.parse(atob(token.split('.')[1]));
  return payload.sub ?? null; // subject correspond à l'email
} catch (e) {
  console.error('Erreur décodage token', e);
  return null;
}

}

mapTypeVisit(type: string): string {
  switch (type) {
    case 'PORTEAPORTE': return 'Porte à porte';
    case 'CLIENTVISIT': return 'Visite client';
    case 'RECLAMATION': return 'Réclamation';
    default: return type;
  }
}

  getColorByType(type: string) {
  switch (type) {
    case 'Porte à porte': return '#0d6efd'; // bleu
    case 'Visite client': return '#198754'; // vert
    case 'Réclamation': return '#dc3545'; // rouge
    default: return '#0d6efd';
  }
}


}
