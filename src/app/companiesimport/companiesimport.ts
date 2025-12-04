import { Component } from '@angular/core';
import { Prospectservice } from '../prospectservice';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-companiesimport',
  imports: [CommonModule],
  templateUrl: './companiesimport.html',
  styleUrls: ['./companiesimport.css']
})
export class Companiesimport {
  companies: any[] = [];
  fileToUpload: File | null = null;

  constructor(private prospectservice: Prospectservice) {}

  handleFileInput(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.fileToUpload = input.files[0];
    }
  }

  submitImportCsv() {
    if (!this.fileToUpload) return;

    this.prospectservice.importCompanies(this.fileToUpload).subscribe({
      next: () => {
        this.fileToUpload = null;

        // Recharger la liste depuis le backend
        this.prospectservice.getAllCompanies().subscribe({
          next: (data: any[]) => {
            this.companies = data;
          },
          error: err => console.error('Erreur récupération companies', err)
        });
      },
      error: err => console.error('Erreur import CSV', err)
    });
  }
}
