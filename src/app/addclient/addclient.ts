import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Prospectservice } from '../prospectservice';
import { CommonModule } from '@angular/common';
declare var bootstrap: any;

@Component({
  selector: 'app-add-client',
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './addclient.html',
  styleUrls: ['./addclient.css']
})
export class Addclient implements OnInit {

  clientForm!: FormGroup;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private fb: FormBuilder, private prospectservice: Prospectservice) {}

  ngOnInit(): void {
    this.clientForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required,]],
      confirmPassword: ['', [Validators.required]],
      createdAt: ['', Validators.required]
    }, { validator: this.passwordMatchValidator });
  }

  /**
   * Validation mot de passe
   */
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

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  /**
   * Soumission du formulaire
   */
  addClient() {
    if (this.clientForm.invalid) {
      // Si mot de passe ne correspond pas, affiche le modal
      if (this.clientForm.get('confirmPassword')?.errors?.['mismatch']) {
        const errorModal = new bootstrap.Modal(document.getElementById('errorModal')!);
        errorModal.show();
      }
      return;
    }

    // Créer un objet contenant uniquement les champs à envoyer
    const { name, email, password, createdAt } = this.clientForm.value;
    const clientData = { name, email, password, createdAt };

    console.log('addClient clicked', clientData, this.clientForm.valid);

    this.prospectservice.addClient(clientData).subscribe({
      next: () => {
        this.successMessage = 'Client ajouté avec succès !';
        this.errorMessage = '';
        this.clientForm.reset();
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors de l’ajout du client. Veuillez réessayer.';
        this.successMessage = '';
        console.error(err);
      }
    });
  }
}
