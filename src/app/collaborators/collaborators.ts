import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { Prospectservice } from '../prospectservice';

declare var bootstrap: any;
@Component({
  selector: 'app-collaborators',
  imports: [FormsModule, CommonModule, ReactiveFormsModule,ButtonModule,TableModule,SelectButtonModule],
  templateUrl: './collaborators.html',
  styleUrl: './collaborators.css'
})
export class Collaborators {


   sizes = [
  { name: 'Compact', value: 'small' },
  { name: 'Normal', value: undefined },
  { name: 'Large', value: 'large' }
];

selectedSize: 'small' | 'large' | undefined = undefined;

months: string[] = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];
  collaborators: any[] = [];
  newCollabForm: FormGroup;
  objectiveForm: FormGroup;
  fonctions: string[] = ['ASSISTANT', 'COMMERCIAL', 'COMMERCIAL_DIRECTOR', 'GENERAL_DIRECTOR'];
  selectedCollaboratorCompanies: any[] = [];
  selectedCollaborator: any; // <-- tout l'objet collaborateur
  selectedCollaboratorContacts: any[] = [];
  selectedCollaboratorObjectifs: any[] = [];
showPassword: boolean = false;
showConfirmPassword: boolean = false;

  constructor(
    private prospectservice: Prospectservice,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
   this.newCollabForm = this.fb.group({
  firstName: ['', Validators.required],
  lastName: ['', Validators.required],
  abbreviation: ['', Validators.required],
  email: ['', [Validators.required, Validators.email]],
  fonction: ['', Validators.required],
  matricule: ['', Validators.required],
  integrationdate: ['', Validators.required],
  password: ['', [Validators.required, Validators.minLength(6)]],
  confirmPassword: ['', Validators.required]
}, { validators: this.passwordMatchValidator });


this.objectiveForm = this.fb.group({
  month: [null, Validators.required],
  year: [null, Validators.required],
  contact: [  0, [Validators.required, Validators.min(0)]],
  visit: [0, [Validators.required, Validators.min(0)]],
  client: [0, [Validators.required, Validators.min(0)]]
});
  }

  ngOnInit() {
    this.loadCollaborators();
  }
  translateStatus(code: string): string {
  switch (code) {
    case 'CHECK': return 'à vérifier';
    case 'CONTACTED': return 'contacté';
    case 'NON_QUALIFIED': return 'non qualifié';
    case 'VISITED': return 'visité';
    case 'SUCCEEDED': return 'client';
    default: return code || '';
  }
}
translateFunction(code: string): string {
  switch (code) {
    case 'ASSISTANT': return 'Assistant';
    case 'COMMERCIAL': return 'Commercial';
    case 'COMMERCIAL_DIRECTOR': return 'Directeur Commercial';
    case 'GENERAL_DIRECTOR': return 'Directeur Général';
    default: return code || '';
  }
}


  loadCollaborators() {
    this.prospectservice.getAllCollabs().subscribe({
      next: data => this.collaborators = data,
      error: err => console.error('Erreur récupération collaborateurs', err)
    });
  }
passwordMatchValidator(form: FormGroup) {
  const password = form.get('password')?.value;
  const confirmPassword = form.get('confirmPassword');

  if (!confirmPassword) return null;

  if (password && confirmPassword.value !== password) {
    confirmPassword.setErrors({ ...confirmPassword.errors, mismatch: true });
  } else {
    if (confirmPassword.errors) {
      delete confirmPassword.errors['mismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
  }

  return null;
}

  loadObjectifs(matricule: string) {
    this.prospectservice.getObjectifsByCollaborator(matricule).subscribe({
      next: data => {
        this.selectedCollaboratorObjectifs = data;
        this.cdr.detectChanges();
      },
      error: err => console.error('Erreur récupération objectifs', err)
    });
  }

  loadCollaboratorContacts(matricule: string) {
    this.prospectservice.getContactsByCollaborator(matricule).subscribe({
      next: data => {
        this.selectedCollaboratorContacts = data;
        this.cdr.detectChanges();
      },
      error: err => console.error('Erreur récupération contacts', err)
    });
  }

  openAddModal() {
    const modalEl = document.getElementById('multiPageModal');
    new bootstrap.Modal(modalEl).show();
  }
  getMonthNumber(monthName: string): string {
  const index = this.months.indexOf(monthName);
  if (index === -1) return '01'; // fallback janvier
  return (index + 1).toString().padStart(2, '0'); // 1 → "01", 8 → "08"
}

  openInfoModal(collab: any) {
    this.selectedCollaborator = collab;
    this.loadObjectifs(collab.matricule);
    this.loadCollaboratorContacts(collab.matricule);
    this.prospectservice.getAffectationsByMatricule(collab.matricule)
    .subscribe({
      next: (companies) => this.selectedCollaboratorCompanies = companies,
      error: (err) => {
        console.error("Erreur lors du chargement des entreprises", err);
        this.selectedCollaboratorCompanies = [];
      }
    });

    const modalEl = document.getElementById('infoCollaboratorModal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
  }
togglePasswordVisibility(): void {
  this.showPassword = !this.showPassword;
}

toggleConfirmPasswordVisibility(): void {
  this.showConfirmPassword = !this.showConfirmPassword;
}

  openAddObjectiveModal(collab: any) {
    this.selectedCollaborator = collab; // tout l'objet
 this.objectiveForm = this.fb.group({
 month: [null, Validators.required],
  year: [null, Validators.required],
      contact: [0, [Validators.required, Validators.min(0)]],
    visit: [0, [Validators.required, Validators.min(0)]],
    client: [0, [Validators.required, Validators.min(0)]]
  });
      const modalEl = document.getElementById('addObjectiveModal');
    new bootstrap.Modal(modalEl).show();
  }

submitAddCollab() {
  if (this.newCollabForm.invalid) {
    // Vérifier la confirmation du mot de passe
    if (this.newCollabForm.get('confirmPassword')?.errors?.['mismatch']) {
      const errorModalEl = document.getElementById('errorModal');
      if (errorModalEl) {
        const errorModal = new bootstrap.Modal(errorModalEl);
        errorModal.show();
      }
    }
    return;
  }

  const { firstName, lastName, abbreviation, email, fonction, matricule, integrationdate, password } =
    this.newCollabForm.value;

  const collabData = { firstName, lastName, abbreviation, email, fonction, matricule, integrationdate, password };

  this.prospectservice.addCollab(collabData).subscribe({
    next: res => {
      console.log('Collaborateur ajouté', res);
            this.loadCollaborators(); 


      // Réinitialiser le formulaire
      this.newCollabForm.reset();

      // Fermer le modal d'ajout
      const modalEl = document.getElementById('addCollabModal');
      if (modalEl) {
        const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.hide();
      }

      // Attendre un petit délai pour s'assurer que le modal d'ajout est fermé
      setTimeout(() => {
        const successModalEl = document.getElementById('successModal');
        if (successModalEl) {
          const successModal = new bootstrap.Modal(successModalEl);
          successModal.show();

          // Masquer automatiquement après 1 seconde
          setTimeout(() => successModal.hide(), 3000);
        }
      }, 300); // délai de 300ms pour laisser le modal d'ajout se fermer
    },
    error: err => {
      console.error('Erreur ajout collaborateur', err);
    }
  });
}




submitAddObjective() {
  if (!this.selectedCollaborator || this.objectiveForm.invalid) return;

  // Transformation du mois en numéro à 2 chiffres
  const monthName: string = this.objectiveForm.value.month;
  const monthNumber: string = this.getMonthNumber(monthName); // ex: "Août" → "08"

  const objectiveToCreate = {
    month: monthNumber,
    year: this.objectiveForm.value.year,
    values: {
      CONTACT: this.objectiveForm.value.contact,
      VISIT: this.objectiveForm.value.visit,
      CLIENT: this.objectiveForm.value.client
    }
  };

  this.prospectservice.addObjectiveToCollaborator(
    this.selectedCollaborator.matricule,
    objectiveToCreate
  ).subscribe({
    next: res => {
      alert('Objectif ajouté avec succès');
      this.objectiveForm.reset();
      this.cdr.detectChanges();
    },
    error: err => console.error('Erreur ajout objectif', err)
  });
}
  submitAll() {
    if (this.newCollabForm.invalid || this.objectiveForm.invalid) return;

    const newCollab = this.newCollabForm.value;

    this.prospectservice.addCollab(newCollab).subscribe({
      next: collab => {
        const objectiveToCreate = {
          month: this.objectiveForm.value.month,
          year: this.objectiveForm.value.year,
          values: {
            CONTACT: this.objectiveForm.value.contact,
            VISIT: this.objectiveForm.value.visit,
            CLIENT: this.objectiveForm.value.client
          }
        };

        this.prospectservice.addObjectiveToCollaborator(collab.matricule, objectiveToCreate).subscribe({
          next: () => {
            alert('Collaborateur et objectif ajoutés avec succès');
            this.closeModal();
            this.loadCollaborators();
          },
          error: err => {
            console.error(err);
            alert('Erreur lors de l’ajout de l’objectif');
          }
        });

      },
      error: err => {
        console.error(err);
        alert('Erreur lors de l’ajout du collaborateur');
      }
    });
  }

  closeModal() {
    const modalEl = document.getElementById('multiPageModal');
    if (modalEl) {
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal?.hide();
    }
  }

  deleteCollab(collab: any): void {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce collaborateur ?')) {
    this.prospectservice.deleteCollab(collab).subscribe({
      next: () => {
        alert('Collaborateur supprimé avec succès');
        this.loadCollaborators(); // rafraîchir la liste
      },
      error: (err) => {
        console.error('Erreur lors de la suppression', err);
      }
    });
  }
}

}
