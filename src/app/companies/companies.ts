import {  ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { Table, TableModule } from 'primeng/table';
import { SelectButtonModule } from 'primeng/selectbutton';
import { InputTextModule } from 'primeng/inputtext';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { Prospectservice } from '../prospectservice';
import { SelectModule } from 'primeng/select';
import { Router } from '@angular/router';

declare var bootstrap: any;
@Component({
  selector: 'app-companies',
imports: [CommonModule,FormsModule,TableModule,ToolbarModule,ButtonModule,InputTextModule,ConfirmDialogModule,DialogModule,
  InputNumberModule,RadioButtonModule,
    TagModule,
    RatingModule,SelectModule
  ],  templateUrl: './companies.html',
  styleUrl: './companies.css'
})
export class Companies {

 @ViewChild('addContactForm') addContactFormRef!: ElementRef;
  @ViewChild('addVisitForm') addVisitFormRef!: ElementRef;



   @ViewChild('dt1') dt1!: Table; // référence à ton p-table
    loading: boolean = false;
  companies: any[] = [];
  newCompany: any = {};
  fileToUpload: File | null = null;
  selectedCompany: any = null;
collaborators: any[] = [];
selectedCollaborator: string = '';
assignmentDate: string = '';
allProducts: any[] = [];
  productRanges: any[] = [];
  products: any[] = [];
hasProducts: boolean | null = null;
  // Pour les select (si tu as des enums pour Branche, Regime, Status)
  // Angular component
branches: string[] = [
  'Industries agro-alimentaires',
  'Industries chimiques',
  'Industries des matériaux de contruction céramique et verre',
  'Industries diverses',
  "Industries du bois, du liége et de l'ameublement",
  "Industries du cuir et de la chaussure",
  "Industires mécaniques et métallurgiques",
  "Industires textiles et habillement",
  "Industires électriques, électroniques et de l'électroménager"
];
certificates: string[] = [
  'HACCP - ISO-9000',
  'ISO-14001',
  'ISO-16949',
  'ISO-16949 - ISO-14000 - ISO-9001',
  "ISO-16949 - ISO-9000",
  "ISO-16949 - ISO-9001",
  "ISO-9000",
  "ISO-9001 - ISO-14001",
  "ISO-9001 - ISO-16949",
  "NT.CE - OHSAS - ISO-9000 - ISO-14001"
];
brancheMapInverse: { [key: string]: string } = {
  'Industries agro-alimentaires': 'IND_AGROALIMENT',
  'Industries chimiques': 'IND_CHIMIQUES',
  'Industries des matériaux de contruction céramique et verre': 'IND_MATERIAL_CONSTRUCTION_CERAMIQUE',
  'Industries diverses': 'IND_DIVERSE',
  "Industries du bois, du liége et de l'ameublement": 'IND_BOIS_LIEGE',
  "Industries du cuir et de la chaussure": 'IND_CUIR_CHAUSSURE',
  "Industires mécaniques et métallurgiques": 'IND_MECANIC_METAL',
  "Industires textiles et habillement": 'IND_TEXTILE',
  "Industires électriques, électroniques et de l'électroménager": 'IND_ELECTRIC_ELECTRO'
};

regimes: string[] = [
  'Totalement exportatrice',
  'Non totalement exportatrice'
];
activities: string[] = [
  'Industries textiles n.c.a',
  'Matériel de distribution et commande électrique - Composants électroniques',
  'Confection de vêtements de dessous - Confection de vêtements et accessoires',
  'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus',
  'Conditionnement et entreposage frigorifique de fruits et de légumes',
  'Confection de vêtements de dessous',
  'Constructions métalliques - Ouvrages divers en métaux',
  'Composants électroniques',
  'Fabrication de linges domestiques divers - Confection de vêtements de dessus - Confection de vêtements de dessous',
  'Fabrication de non-tissés',
  'Confection de vêtements de dessus',
  'Fabrication d\'articles de voyage et de maroquinerie',
  'Matériel médicochirurgical et orthopédie',
  'Réparation de matériels électriques',
  'Confection de vêtements de dessus - Confection de vêtements de dessous',
  'Fabrication de fils à coudre',
  'Fils, câbles isolés et faisceaux de câbles',
  'Fils, câbles isolés et faisceaux de câbles - Composants électroniques',
  'Instruments de mesure et de contrôle',
  'Équipements automobiles',
  'Confection de vêtements de travail - Confection de vêtements de dessus',
  'Matériel de distribution et commande électrique',
  'Fabrication de pull-overs et articles similaires en mailles',
  'Confection de vêtements de travail',
  'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements de dessous',
  'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements et accessoires',
  'Chaussures industrielles en toutes matières'
];
subbranches: string[] = [
  'Industries des fruits et légumes - Autres industries alimentaires',
  'Industries automobiles',
  'Matériel de distribution et commande électrique - Composants électroniques',
  'Fils, câbles isolés et faisceaux de câbles',
  'Articles de voyage et de maroquinerie',
  'Confection chaîne & trame et maille',
  'Industries du plastique',
  'Matériel de distribution et commande électrique',
  'Composants électroniques',
  'Confection chaîne & trame et maille - Autres industries textiles',
  'Fils, câbles isolés et faisceaux de câbles - Composants électroniques',
  'Divers',
  'Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Appareils d\'émission et de transmission',
  'Industries Pharmaceutiques',
  'Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Divers',
  'Fils, câbles isolés et faisceaux de câbles - Matériel de distribution et commande électrique',
  'Autres industries textiles',
  'Bonneterie - Confection chaîne & trame et maille',
  'Entreposage frigorifique',
  'Construction métallique et quincaillerie - Ouvrages en métaux',
  'Moteurs, génératrices et transformateurs électriques',
  'Filature',
  'Bonneterie',
  'Chaussures et tiges',
  'Articles en papier ou en carton - Imprimerie',
  'Industries du poisson',
  'Industries chimiques de base',
  'Tissage',
  'Composants électroniques - Appareils d\'émission et de transmission',
  'Autres industries alimentaires'
];

statuses: string[] = [
  'à vérifier',
  'contacté',
  'non qualifié',
  'visité',
  'client'
];
hoveredRow: number | null = null;

// Valeurs sélectionnées pour le filtre
selectedBranche: string = 'Toutes';
selectedGovernorate: string = 'Toutes';
filteredCompanies: any[] = [];
searchDenomination: string = '';
governoratesOptions: { label: string, value: string }[] = [];
selectedCollaboratorName: string = '';
hasAssignedCollaborator: boolean = false;
governorates: string[] = [
  'à vérifier',
  'contacté',
  'non qualifié',
  'visité',
  'client'
];
  company: any = {}; // objet entreprise
  originalCompany: any = {};
  constructor(
    private prospectservice: Prospectservice ,
    private cdr: ChangeDetectorRef, private router:Router
  ) {}

  ngOnInit() {
    
    this.governoratesOptions = this.governorates.map(g => ({ label: g, value: g }));
    this.loadCompanies();
      this.prospectservice.getAllCollabs().subscribe(data => {
    this.collaborators = data.map(c => ({
      ...c,
      fullName: `${c.firstName} ${c.lastName}`
    }));
  });
  this.getAllProducts();
      this.loadVisits();
  
  }
   navigateToImportCsv() {
    this.router.navigate(['/companiesimport']);
  }
    getAllProducts(): void {
    this.prospectservice.getAllProducts().subscribe({
      next: (data) => {
        this.allProducts = data;
        this.productRanges = data.filter(p => p.type === 'GAMME');
        this.products = data.filter(p => p.type === 'PRODUCT');
      },
      error: (err) => {
        console.error('Erreur lors du chargement des produits', err);
      }
    });
  }
  
  getUniqueGovernorates(): string[] {
  return [...new Set(this.companies.map(c => c.governorate).filter(g => g))];
}
selectCollaborator(col: any) {
  this.selectedCollaborator = col.matricule;
  this.selectedCollaboratorName = `${col.firstName} ${col.lastName}`;
}
 filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    this.dt1.filterGlobal(input.value, 'contains');
  }
applyFilters() {
  this.filteredCompanies = this.companies.filter(c => {
    const matchBranche = this.selectedBranche === 'Toutes' || c.branche === this.selectedBranche;
    const matchGovernorate = this.selectedGovernorate === 'Toutes' || c.governorate === this.selectedGovernorate;
    const matchDenomination = !this.searchDenomination || c.denomination.toLowerCase().includes(this.searchDenomination.toLowerCase());
    return matchBranche && matchGovernorate && matchDenomination;
  });
}
resetFilters() {
  this.selectedBranche = 'Toutes';
  this.selectedGovernorate = 'Toutes';
  this.searchDenomination = '';
  this.applyFilters();
}

getStatusClass(status: string): string {
  switch (status.toLowerCase()) {
    case 'à vérifier':
      return 'status-danger';
    case 'contacté':
      return 'status-warning';
    case 'non qualifié':
      return 'status-secondary';
    case 'visité':
      return 'status-info';
    case 'client':
      return 'status-success';
    default:
      return 'status-default';
  }}
loadCompanies() {
  this.prospectservice.getAllCompanies().subscribe({
    next: data => {
      this.companies = data;
      this.applyFilters(); // ⚡ applique le filtre dès le chargement
    },
    error: err => console.error('Erreur récupération companies', err)
  });
}

  openAddModal() {
    const modalEl = document.getElementById('companyModal');
    new bootstrap.Modal(modalEl).show();
  }

  submitAddCompany(form: NgForm) {
  if (form.invalid) return;

  const companyToSend = {
    ...this.newCompany,
    branche: this.mapBrancheForBackend(this.newCompany.branche),
    regime: this.mapRegimeForBackend(this.newCompany.regime),
    status: this.mapStatusForBackend(this.newCompany.status)
  };

  this.prospectservice.addCompany(companyToSend).subscribe({
    next: (addedCompany) => {
      // Ajouter la company à la liste locale
      this.companies.push(addedCompany);

      // Réinitialiser le formulaire
      this.newCompany = {};
      form.resetForm();

      // Fermer le modal
      const modalEl = document.getElementById('companyModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal?.hide();

      // Forcer Angular à détecter le changement
      this.cdr.detectChanges();
    },
    error: err => console.error('Erreur ajout company', err)
  });
}


 


displayBranche(code: string): string {
  switch(code) {
    case 'IND_AGROALIMENT': return 'Industries agro-alimentaires';
    case 'IND_CHIMIQUES': return 'Industries chimiques';
    case 'IND_MATERIAL_CONSTRUCTION_CERAMIQUE': return 'Industries des matériaux de contruction céramique et verre';
    case 'IND_DIVERSE': return 'Industries diverses';
    case 'IND_BOIS_LIEGE': return "Industries du bois, du liége et de l'ameublement";
    case 'IND_CUIR_CHAUSSURE': return "Industries du cuir et de la chaussure";
    case 'IND_MECANIC_METAL': return "Industires mécaniques et métallurgiques";
    case 'IND_TEXTILE': return "Industires textiles et habillement";
    case 'IND_ELECTRIC_ELECTRO': return "Industires électriques, électroniques et de l'électroménager";
    default: return code || '';
  }
}
// Pour Activity
displayActivity(code: string): string {
  switch(code) {
    case 'IND_TEXTILE_NCA': return "Industries textiles n.c.a.";
    case 'MATERIEL_ELECTRO_COMPOSANTS': return "Matériel de distribution et commande électrique - Composants électroniques";
    case 'CONFECTION_DESSOUS_ACCESSOIRES': return "Confection de vêtements de dessous - Confection de vêtements et accessoires";
    case 'PULL_OVER_CONFECTION_DESSUS': return "Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus";
    case 'CONDITIONNEMENT_FRUITS_LEGUMES': return "Conditionnement et entreposage frigorifique de fruits et de légumes";
    case 'CONFECTION_DESSOUS': return "Confection de vêtements de dessous";
    case 'CONSTRUCTIONS_METALLIQUES': return "Constructions métalliques - Ouvrages divers en métaux";
    case 'COMPOSANTS_ELECTRONIQUES': return "Composants électroniques";
    case 'LINGES_DOMESTIQUES_CONFECTION': return "Fabrication de linges domestiques divers - Confection de vêtements de dessus - Confection de vêtements de dessous";
    case 'FAB_NON_TISSES': return "Fabrication de non-tissés";
    case 'CONFECTION_DESSUS': return "Confection de vêtements de dessus";
    case 'ARTICLES_VOYAGE_MAROQUINERIE': return "Fabrication d'articles de voyage et de maroquinerie";
    case 'MATERIEL_MEDICOCHIRURGICAL': return "Matériel médicochirurgical et orthopédie";
    case 'REPARATION_MATERIEL_ELECTRIQUE': return "Réparation de matériels électriques";
    case 'CONFECTION_DESSUS_DESSOUS': return "Confection de vêtements de dessus - Confection de vêtements de dessous";
    case 'FILS_A_CLOUDRE': return "Fabrication de fils à coudre";
    case 'FILS_CABLES': return "Fils, câbles isolés et faisceaux de câbles";
    case 'FILS_CABLES_COMPOSANTS': return "Fils, câbles isolés et faisceaux de câbles - Composants électroniques";
    case 'INSTRUMENTS_MESURE_CONTROLE': return "Instruments de mesure et de contrôle";
    case 'EQUIPEMENTS_AUTOMOBILES': return "Équipements automobiles";
    case 'CONFECTION_TRAVAIL_DESSUS': return "Confection de vêtements de travail - Confection de vêtements de dessus";
    case 'MATERIEL_DISTRIBUTION_ELECTRIQUE': return "Matériel de distribution et commande électrique";
    case 'FAB_PULL_OVER': return "Fabrication de pull-overs et articles similaires en mailles";
    case 'CONFECTION_TRAVAIL': return "Confection de vêtements de travail";
    case 'PULL_OVER_DESSUS_DESSOUS': return "Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements de dessous";
    case 'PULL_OVER_DESSUS_ACCESSOIRES': return "Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements et accessoires";
    case 'CHAUSSURES_INDUSTRIELLES': return "Chaussures industrielles en toutes matières";
    default: return code || '';
  }
}

// Pour SubBranch
displaySubBranch(code: string): string {
  switch(code) {
    case 'INDUSTRIES_FRUITS_LEGUMES_AUTRES_ALIMENTAIRES': return "Industries des fruits et légumes - Autres industries alimentaires";
    case 'INDUSTRIES_AUTOMOBILES': return "Industries automobiles";
    case 'MATERIEL_ELECTRO_COMPOSANTS': return "Matériel de distribution et commande électrique - Composants électroniques";
    case 'FILS_CABLES': return "Fils, câbles isolés et faisceaux de câbles";
    case 'ARTICLES_VOYAGE_MAROQUINERIE': return "Articles de voyage et de maroquinerie";
    case 'CONFECTION_CHAINE_TRAME_MAILLE': return "Confection chaîne & trame et maille";
    case 'INDUSTRIES_PLASTIQUE': return "Industries du plastique";
    case 'MATERIEL_DISTRIBUTION_ELECTRIQUE': return "Matériel de distribution et commande électrique";
    case 'COMPOSANTS_ELECTRONIQUES': return "Composants électroniques";
    case 'CONFECTION_MAILLE_AUTRES_TEXTILES': return "Confection chaîne & trame et maille - Autres industries textiles";
    case 'FILS_CABLES_COMPOSANTS': return "Fils, câbles isolés et faisceaux de câbles - Composants électroniques";
    case 'DIVERS': return "Divers";
    case 'MOTEURS_ET_ELECTRO_TRANSMISSION': return "Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Appareils d'émission et de transmission";
    case 'INDUSTRIES_PHARMACEUTIQUES': return "Industries Pharmaceutiques";
    case 'MOTEURS_ET_ELECTRO_DIVERS': return "Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Divers";
    case 'FILS_CABLES_MATERIEL_ELECTRIQUE': return "Fils, câbles isolés et faisceaux de câbles - Matériel de distribution et commande électrique";
    case 'AUTRES_INDUSTRIES_TEXTILES': return "Autres industries textiles";
    case 'BONNETERIE_CONFECTION': return "Bonneterie - Confection chaîne & trame et maille";
    case 'ENTREPOSAGE_FRIGORIFIQUE': return "Entreposage frigorifique";
    case 'CONSTRUCTION_METALLIQUE': return "Construction métallique et quincaillerie - Ouvrages en métaux";
    case 'MOTEURS_GENERATRICES': return "Moteurs, génératrices et transformateurs électriques";
    case 'FILATURE': return "Filature";
    case 'BONNETERIE': return "Bonneterie";
    case 'CHAUSSURES_TIGES': return "Chaussures et tiges";
    case 'ARTICLES_PAPIER_IMPRIMERIE': return "Articles en papier ou en carton - Imprimerie";
    case 'INDUSTRIES_POISSON': return "Industries du poisson";
    case 'INDUSTRIES_CHIMIQUES_BASE': return "Industries chimiques de base";
    case 'TISSAGE': return "Tissage";
    case 'COMPOSANTS_ELECTRONIQUES_TRANSMISSION': return "Composants électroniques - Appareils d'émission et de transmission";
    case 'AUTRES_INDUSTRIES_ALIMENTAIRES': return "Autres industries alimentaires";
    default: return code || '';
  }
}

// Pour Certificate
displayCertificate(code: string): string {
  switch(code) {
    case 'HACCP_ISO_9000': return "HACCP - ISO-9000";
    case 'ISO_14001': return "ISO-14001";
    case 'ISO_16949': return "ISO-16949";
    case 'ISO_16949_ISO_14000_ISO_9001': return "ISO-16949 - ISO-14000 - ISO-9001";
    case 'ISO_16949_ISO_9000': return "ISO-16949 - ISO-9000";
    case 'ISO_16949_ISO_9001': return "ISO-16949 - ISO-9001";
    case 'ISO_9000': return "ISO-9000";
    case 'ISO_9001_ISO_14001': return "ISO-9001 - ISO-14001";
    case 'ISO_9001_ISO_16949': return "ISO-9001 - ISO-16949";
    case 'NT_CE_OHSAS_ISO_9000_ISO_14001': return "NT.CE - OHSAS - ISO-9000 - ISO-14001";
    default: return code || '';
  }
}


displayRegime(code: string): string {
  switch(code) {
    case 'TOTAL_EXPORT': return 'Totalement exportatrice';
    case 'NON_TOTAL_EXPORT': return 'Non totalement exportatrice';
    default: return code || '';
  }
}

displayStatus(code: string): string {
  switch(code) {
    case 'CHECK': return 'à vérifier';
    case 'RESERVED': return 'réservée';
    case 'CONTACTED': return 'contacté';
    case 'NON_QUALIFIED': return 'non qualifié';
    case 'VISITED': return 'visité';
    case 'SUCCEEDED': return 'client';
    default: return code || '';
  }
}

mapSubBranchForBackend(displayValue: string): string | null {
  if (!displayValue) return null;
  switch (displayValue) {
    case "Industries des fruits et légumes - Autres industries alimentaires": return "INDUSTRIES_FRUITS_LEGUMES_AUTRES_ALIMENTAIRES";
    case "Industries automobiles": return "INDUSTRIES_AUTOMOBILES";
    case "Matériel de distribution et commande électrique - Composants électroniques": return "MATERIEL_ELECTRO_COMPOSANTS";
    case "Fils, câbles isolés et faisceaux de câbles": return "FILS_CABLES";
    case "Articles de voyage et de maroquinerie": return "ARTICLES_VOYAGE_MAROQUINERIE";
    case "Confection chaîne & trame et maille": return "CONFECTION_CHAINE_TRAME_MAILLE";
    case "Industries du plastique": return "INDUSTRIES_PLASTIQUE";
    case "Matériel de distribution et commande électrique": return "MATERIEL_DISTRIBUTION_ELECTRIQUE";
    case "Composants électroniques": return "COMPOSANTS_ELECTRONIQUES";
    case "Confection chaîne & trame et maille - Autres industries textiles": return "CONFECTION_MAILLE_AUTRES_TEXTILES";
    case "Fils, câbles isolés et faisceaux de câbles - Composants électroniques": return "FILS_CABLES_COMPOSANTS";
    case "Divers": return "DIVERS";
    case "Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Appareils d'émission et de transmission": return "MOTEURS_ET_ELECTRO_TRANSMISSION";
    case "Industries Pharmaceutiques": return "INDUSTRIES_PHARMACEUTIQUES";
    case "Moteurs, génératrices et transformateurs électriques - Matériel de distribution et commande électrique - Divers": return "MOTEURS_ET_ELECTRO_DIVERS";
    case "Fils, câbles isolés et faisceaux de câbles - Matériel de distribution et commande électrique": return "FILS_CABLES_MATERIEL_ELECTRIQUE";
    case "Autres industries textiles": return "AUTRES_INDUSTRIES_TEXTILES";
    case "Bonneterie - Confection chaîne & trame et maille": return "BONNETERIE_CONFECTION";
    case "Entreposage frigorifique": return "ENTREPOSAGE_FRIGORIFIQUE";
    case "Construction métallique et quincaillerie - Ouvrages en métaux": return "CONSTRUCTION_METALLIQUE";
    case "Moteurs, génératrices et transformateurs électriques": return "MOTEURS_GENERATRICES";
    case "Filature": return "FILATURE";
    case "Bonneterie": return "BONNETERIE";
    case "Chaussures et tiges": return "CHAUSSURES_TIGES";
    case "Articles en papier ou en carton - Imprimerie": return "ARTICLES_PAPIER_IMPRIMERIE";
    case "Industries du poisson": return "INDUSTRIES_POISSON";
    case "Industries chimiques de base": return "INDUSTRIES_CHIMIQUES_BASE";
    case "Tissage": return "TISSAGE";
    case "Composants électroniques - Appareils d'émission et de transmission": return "COMPOSANTS_ELECTRONIQUES_TRANSMISSION";
    case "Autres industries alimentaires": return "AUTRES_INDUSTRIES_ALIMENTAIRES";
    default: return null;
  }
}


  mapBrancheForBackend(displayValue: string): string | null {
  if (!displayValue) return null;
  switch(displayValue) {
    case 'Industries agro-alimentaires': return 'IND_AGROALIMENT';
    case 'Industries chimiques': return 'IND_CHIMIQUES';
    case 'Industries des matériaux de contruction céramique et verre': return 'IND_MATERIAL_CONSTRUCTION_CERAMIQUE';
    case 'Industries diverses': return 'IND_DIVERSE';
    case "Industries du bois, du liége et de l'ameublement": return 'IND_BOIS_LIEGE';
    case "Industries du cuir et de la chaussure": return 'IND_CUIR_CHAUSSURE';
    case "Industires mécaniques et métallurgiques": return 'IND_MECANIC_METAL';
    case "Industires textiles et habillement": return 'IND_TEXTILE';
    case "Industires électriques, électroniques et de l'électroménager": return 'IND_ELECTRIC_ELECTRO';
    default: return null;
  }
}

mapRegimeForBackend(displayValue: string): string | null {
  if (!displayValue) return null;
  switch(displayValue) {
    case 'Totalement exportatrice': return 'TOTAL_EXPORT';
    case 'Non totalement exportatrice': return 'NON_TOTAL_EXPORT';
    default: return null;
  }
}
mapCertificateForBackend(displayValue: string): string | null {
  if (!displayValue) return null;
  switch (displayValue) {
    case 'HACCP - ISO-9000': return 'HACCP_ISO_9000';
    case 'ISO-14001': return 'ISO_14001';
    case 'ISO-16949': return 'ISO_16949';
    case 'ISO-16949 - ISO-14000 - ISO-9001': return 'ISO_16949_ISO_14000_ISO_9001';
    case 'ISO-16949 - ISO-9000': return 'ISO_16949_ISO_9000';
    case 'ISO-16949 - ISO-9001': return 'ISO_16949_ISO_9001';
    case 'ISO-9000': return 'ISO_9000';
    case 'ISO-9001 - ISO-14001': return 'ISO_9001_ISO_14001';
    case 'ISO-9001 - ISO-16949': return 'ISO_9001_ISO_16949';
    case 'NT.CE - OHSAS - ISO-9000 - ISO-14001': return 'NT_CE_OHSAS_ISO_9000_ISO_14001';
    default: return null;
  }
}

mapActivityForBackend(displayValue:string):string|null{
  if(!displayValue) return null;
  switch(displayValue){
     // Activités supplémentaires basées sur ta liste
    case 'Industries textiles n.c.a': return 'IND_TEXTILE_NCA';
    case 'Matériel de distribution et commande électrique - Composants électroniques': return 'MATERIEL_ELECTRO_COMPOSANTS';
    case 'Confection de vêtements de dessous - Confection de vêtements et accessoires': return 'CONFECTION_DESSOUS_ACCESSOIRES';
    case 'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus': return 'PULL_OVER_CONFECTION_DESSUS';
    case 'Conditionnement et entreposage frigorifique de fruits et de légumes': return 'CONDITIONNEMENT_FRUITS_LEGUMES';
    case 'Confection de vêtements de dessous': return 'CONFECTION_DESSOUS';
    case 'Constructions métalliques - Ouvrages divers en métaux': return 'CONSTRUCTIONS_METALLIQUES';
    case 'Composants électroniques': return 'COMPOSANTS_ELECTRONIQUES';
    case 'Fabrication de linges domestiques divers - Confection de vêtements de dessus - Confection de vêtements de dessous': return 'LINGES_DOMESTIQUES_CONFECTION';
    case 'Fabrication de non-tissés': return 'FAB_NON_TISSES';
    case 'Confection de vêtements de dessus': return 'CONFECTION_DESSUS';
    case 'Fabrication d\'articles de voyage et de maroquinerie': return 'ARTICLES_VOYAGE_MAROQUINERIE';
    case 'Matériel médicochirurgical et orthopédie': return 'MATERIEL_MEDICOCHIRURGICAL';
    case 'Réparation de matériels électriques': return 'REPARATION_MATERIEL_ELECTRIQUE';
    case 'Confection de vêtements de dessus - Confection de vêtements de dessous': return 'CONFECTION_DESSUS_DESSOUS';
    case 'Fabrication de fils à coudre': return 'FILS_A_CLOUDRE';
    case 'Fils, câbles isolés et faisceaux de câbles': return 'FILS_CABLES';
    case 'Fils, câbles isolés et faisceaux de câbles - Composants électroniques': return 'FILS_CABLES_COMPOSANTS';
    case 'Instruments de mesure et de contrôle': return 'INSTRUMENTS_MESURE_CONTROLE';
    case 'Équipements automobiles': return 'EQUIPEMENTS_AUTOMOBILES';
    case 'Confection de vêtements de travail - Confection de vêtements de dessus': return 'CONFECTION_TRAVAIL_DESSUS';
    case 'Matériel de distribution et commande électrique': return 'MATERIEL_DISTRIBUTION_ELECTRIQUE';
    case 'Fabrication de pull-overs et articles similaires en mailles': return 'FAB_PULL_OVER';
    case 'Confection de vêtements de travail': return 'CONFECTION_TRAVAIL';
    case 'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements de dessous': return 'PULL_OVER_DESSUS_DESSOUS';
    case 'Fabrication de pull-overs et articles similaires en mailles - Confection de vêtements de dessus - Confection de vêtements et accessoires': return 'PULL_OVER_DESSUS_ACCESSOIRES';
    case 'Chaussures industrielles en toutes matières.': return 'CHAUSSURES_INDUSTRIELLES';
    default: return null;
  }
}

mapStatusForBackend(displayValue: string): string | null {
  if (!displayValue) return null;
  switch(displayValue) {
    case 'à verifié': return 'CHECK';
    case 'contacté': return 'CONTACTED';
    case 'non qualifié': return 'NON_QUALIFIED';
    case 'visité': return 'VISITED';
    case 'client': return 'SUCCEEDED';
    default: return null;
  }
}



openAssignModal(company: any) {
  this.selectedCompany = company;
    this.loadCompanyProducts(company.denomination); // ← ici
      this.loadContacts();
      this.loadVisits();
  // 1. Charger la liste des collaborateurs (si pas encore chargée)
  if (this.collaborators.length === 0) {
    this.prospectservice.getAllCollabs().subscribe(data => this.collaborators = data);
  }

  // 2. Récupérer le collaborateur déjà assigné (s’il existe)
  this.prospectservice.getAssignedCollaborator(company.denomination).subscribe({
    next: (assigned) => {
      // S’il y a un collaborateur déjà affecté
      if (assigned) {
        this.selectedCollaboratorName = `${assigned.firstName} ${assigned.lastName}`;
        this.hasAssignedCollaborator = true;
      } else {
        this.selectedCollaboratorName = '';
        this.hasAssignedCollaborator = false;
      }

      // 3. Ouvrir le modal après avoir tout récupéré
      const modalEl = document.getElementById('assignModal');
      if (modalEl) new bootstrap.Modal(modalEl).show();
    },
    error: (err) => {
      console.error('Erreur récupération collaborateur assigné :', err);
      this.hasAssignedCollaborator = false;
      const modalEl = document.getElementById('assignModal');
      if (modalEl) new bootstrap.Modal(modalEl).show();
    }
  });

}


loadCollaborators(){
  this.prospectservice.getAllCollabs();
}
submitAssign() {
  if (!this.selectedCollaborator || !this.selectedCompany) return;

  this.prospectservice.addCompaniesToCollaborator(
    this.selectedCollaborator,
    [this.selectedCompany.denomination]
  ).subscribe({
    next: res => {
      console.log('Affectation réussie', res);

      // Fermer le modal d’affectation
      const assignModalEl = document.getElementById('assignModal');
      const assignModal = bootstrap.Modal.getInstance(assignModalEl);
      assignModal?.hide();

      // Afficher le modal de succès
      const successModalEl = document.getElementById('successAssignModal');
      const successModal = new bootstrap.Modal(successModalEl);
      successModal.show();

      // Fermer automatiquement le modal après 1 seconde
      setTimeout(() => {
        successModal.hide();
      }, 3000);
    },
    error: err => console.error('Erreur affectation', err)
  });
}


markAsCheck(denomination: string) {
  if (!denomination) return;

  this.prospectservice.updateCheck(denomination).subscribe({
    next: (updatedCompany) => {
      // Mettre à jour selectedCompany pour le modal
      this.selectedCompany = updatedCompany;
      this.loadCompanies();

      // Mettre à jour la liste locale pour refléter le changement
      const index = this.companies.findIndex(c => c.denomination === denomination);
      if (index !== -1) {
        this.companies[index] = updatedCompany;
      }

      // Fermer le modal
      const modalEl = document.getElementById('assignModal');
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal?.hide();

      this.cdr.detectChanges(); // Forcer la mise à jour de la vue
    },
    error: (err) => console.error('Erreur lors de la mise à jour du status', err)
  });
}


selectBranche(branche: string) {
  this.selectedBranche = branche;
  this.applyFilters();
}

selectGovernorate(gov: string) {
  this.selectedGovernorate = gov;
  this.applyFilters();
}
 markAsReserved(denomination: string) {
  if (!this.selectedCollaborator) {
    alert('Veuillez sélectionner un collaborateur avant de réserver.');
    return;
  }
  const matricule = this.selectedCollaborator;

  this.prospectservice.reserveCompany(denomination, matricule)
    .subscribe({
      next: res => {
        if (res.status === 200) {
          alert('Entreprise réservée avec succès !');
          if (this.selectedCompany) {
            this.selectedCompany.status = 'RESERVED';
          }
        }
      },
      error: err => {
        console.error('Erreur lors de la réservation :', err);
        alert('Impossible de réserver l’entreprise.');
      }
    });
}
isEditing = false;

toggleEdit() {
  this.isEditing = !this.isEditing;
  if (!this.isEditing) {
    // Copie les changements de selectedCompany vers company
    this.company = { ...this.selectedCompany };
    this.saveChanges();
  }
}

saveChanges() {
  if (!this.selectedCompany) return;

  // Convertir tous les enums côté backend
  this.selectedCompany.branche = this.mapBrancheForBackend(this.selectedCompany.branche) || this.selectedCompany.branche;
  this.selectedCompany.regime = this.mapRegimeForBackend(this.selectedCompany.regime) || this.selectedCompany.regime;
  this.selectedCompany.status = this.mapStatusForBackend(this.selectedCompany.status) || this.selectedCompany.status;
  this.selectedCompany.activity = this.mapActivityForBackend(this.selectedCompany.activity) || this.selectedCompany.activity;
  this.selectedCompany.certificate = this.mapCertificateForBackend(this.selectedCompany.certificate) || this.selectedCompany.certificate;


  // Ajouter d'autres enums si nécessaire
  // this.selectedCompany.subbranch = this.mapSubbranchForBackend(this.selectedCompany.subbranch);

  // Appel au service pour mettre à jour
  this.prospectservice.updateCompany(this.selectedCompany).subscribe({
    next: updatedCompany => {
      this.selectedCompany = updatedCompany;
      this.isEditing = false;
      console.log('Entreprise mise à jour !');
    },
    error: err => console.error('Erreur lors de la mise à jour :', err)
  });
}



  cancelEdit() {
    this.isEditing = false;
    this.reloadCompanyData();
  }

  reloadCompanyData() {
    this.company = { ...this.originalCompany };
  }
    /** 🔹 Sauvegarder les produits sélectionnés pour la société */
  saveSelectedProducts(): void {
    if (!this.selectedCompany || !this.selectedCompany.denomination) {
      alert('Aucune entreprise sélectionnée.');
      return;
    }

    // Récupération des noms des produits cochés
    const selectedNames = [
      ...this.productRanges.filter(p => p.selected).map(p => p.productName),
      ...this.products.filter(p => p.selected).map(p => p.productName)
    ];

    if (selectedNames.length === 0) {
      alert('Veuillez sélectionner au moins un produit.');
      return;
    }

    // Appel du backend via le service
    this.prospectservice
      .addProductsToCompany(this.selectedCompany.denomination, selectedNames)
      .subscribe({
        next: (res) => {
          alert('✅ Produits associés avec succès à l’entreprise.');
          console.log('Résultat:', res);
        },
        error: (err) => {
          console.error('Erreur lors de l’association des produits', err);
          alert('❌ Erreur lors de la sauvegarde.');
        }
      });
  }
  companyProducts: any[] = [];

loadCompanyProducts(denomination: string) {
  this.hasProducts = null; // mode "chargement"
  this.prospectservice.getProductsByCompany(denomination).subscribe(res => {
        console.log('Produits de la company:', res); // ⚠️ vérifier ici
    this.companyProducts = res;
    this.hasProducts = this.companyProducts.length > 0;
    if (!this.hasProducts) {
      this.getAllProducts(); // charger tous les produits + gammes
    }
  });
}
contacts: any[] = []; // au lieu de contacts: any[] | null = null;
showAddContactForm = false;
newContact: any = {};



loadContacts() {
  if (!this.selectedCompany) return;
  this.prospectservice.getContactssByCompany(this.selectedCompany.denomination)
    .subscribe({
      next: res => this.contacts = res,
      error: err => {
        console.error(err);
        this.contacts = [];
      }
    });
}
/*
openAddContactForm() {
  this.showAddContactForm = true;
  this.newContact = {};
}*/



addContact() {
  if (!this.selectedCompany) return;
  this.prospectservice.addContactToCompany(this.selectedCompany.denomination, this.newContact)
    .subscribe({
      next: res => {
        this.showAddContactForm = false;
        this.loadContacts(); // recharge la liste après ajout
      },
      error: err => console.error(err)
    });
}
visitDate!: string;
  visitType!: string;
  typeVisits = ['PORTEAPORTE', 'CLIENTVISIT', 'RECLAMATION'];

  visits: any[] = [];

// Charger les visites du collaborateur connecté
loadVisits() {
  const email = this.getCollaboratorEmailFromToken();
  if (!email) {
    console.error('Collaborateur non identifié');
    return;
  }

  this.prospectservice.getCollabByEmail(email).subscribe({
    next: collab => {
      if (!collab) {
        console.log(email); // affiche la valeur retournée
        console.error('Collaborateur introuvable');
        return;
      }

      this.currentCollaborator = collab; // stocker pour affichage
      const matricule = collab.matricule;
      if (!matricule) {
        console.error('Matricule introuvable pour ce collaborateur');
        return;
      }

      // Charger les visites
      this.prospectservice.getVisitsByCollab(matricule).subscribe({
        next: (res: any) => this.visits = res,
        error: err => console.error('Erreur chargement visites', err)
      });
              console.log(this.visits);

    },
    error: err => console.error('Impossible de récupérer le collaborateur', err)
  });
}

  currentCollaborator: any; // variable pour stocker le collaborateur connecté

 addVisitToCompany() {
  if (!this.visitDate || !this.visitType || !this.selectedCompany) return;

  const email = this.getCollaboratorEmailFromToken();
  if (!email) {
    console.error('Collaborateur non identifié');
    return;
  }

  // Récupérer le collaborateur depuis son email
  this.prospectservice.getCollabByEmail(email).subscribe({
    next: collab => {
            this.currentCollaborator = collab; // stocker l'objet collab
      const matricule = collab.matricule;

      // Ajouter la visite
      this.prospectservice.addVisit(
        matricule,
        this.selectedCompany.denomination,
        this.visitDate,
        this.visitType
      ).subscribe({
        next: res => {
          console.log('Visite ajoutée', res);
          this.visits.push(res); // mettre à jour la liste sans refresh
          this.visitDate = '';
          this.visitType = '';
        },
        error: err => console.error('Erreur ajout visite', err)
      });
    },
    error: err => console.error('Impossible de récupérer le collaborateur', err)
  });
}

// Méthode pour décoder l'email du collaborateur depuis le token
getCollaboratorEmailFromToken(): string | null {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub ?? null; // le subject correspond à l'email
  } catch (e) {
    console.error('Erreur décodage token', e);
    return null;
  }
}

showAddVisitForm = false;

// Afficher le formulaire
openAddVisitForm() {
    this.showAddVisitForm = true;
    setTimeout(() => {
      this.addVisitFormRef.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }
    openAddContactForm() {
    this.showAddContactForm = true;
    setTimeout(() => {
      this.addContactFormRef.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50); // petit délai pour que le DOM soit rendu
  }

// Annuler l'ajout
/*cancelAddVisit() {
  this.showAddVisitForm = false;
  this.visitDate = '';
  this.visitType = '';
}*/
cancelAddContact() { this.showAddContactForm = false; }
  cancelAddVisit() { this.showAddVisitForm = false; }
}
