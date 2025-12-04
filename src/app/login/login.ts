import { Component } from '@angular/core';
import { Prospectservice } from '../prospectservice';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
interface Tokens {
  accessToken: string;
  refreshToken: string;
}
@Component({
  selector: 'app-login',
  imports: [CommonModule,FormsModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
    email = '';
  password = '';
  errorMessage = '';
  showPassword = false;

  constructor(private prospectservice: Prospectservice, private router: Router) {}

  login() {
    this.errorMessage = '';

    // 1️⃣ Vérifier si c’est un Client
    this.prospectservice.getClientByEmail(this.email).subscribe({
      next: (client) => {
        if (client) {
          // Client trouvé → vérifier mot de passe
          this.prospectservice.authenticate(this.email, this.password).subscribe({
            next: (tokens) => {
              this.handleLoginSuccess(tokens);
            },
            error: () => {
              this.errorMessage = 'Mot de passe incorrect.';
            }
          });
        } else {
          // Pas de Client → vérifier si c’est un User
          this.prospectservice.getCollabByEmail(this.email).subscribe({
            next: (collab) => {
              if (collab) {
                // User trouvé → vérifier mot de passe
                this.prospectservice.authenticate(this.email, this.password).subscribe({
                  next: (tokens) => {
                    this.handleLoginSuccess(tokens);
                  },
                  error: () => {
                    this.errorMessage = 'Mot de passe incorrect.';
                  }
                });
              } else {
                // Ni Client ni User
                this.errorMessage = "Le compte n'existe pas.";
              }
            },
            error: () => {
              this.errorMessage = "Erreur lors de la vérification du compte utilisateur.";
            }
          });
        }
      },
      error: () => {
        this.errorMessage = "Erreur lors de la vérification du compte client.";
      }
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // 🔹 Nouvelle méthode pour centraliser le traitement après login
  private handleLoginSuccess(tokens: Tokens) {
    // 1️⃣ Sauvegarder les tokens
    this.prospectservice.saveTokens(tokens.accessToken, tokens.refreshToken);

    // 2️⃣ Décoder le token pour récupérer le rôle
    try {
      const payload = JSON.parse(atob(tokens.accessToken.split('.')[1]));
      localStorage.setItem('userRole', payload.role);
      console.log("Role stocké :", payload.role);
      console.log("token recu: ",tokens.accessToken);
    } catch (e) {
      console.error("Impossible de décoder le token", e);
    }

    // 3️⃣ Naviguer vers la page d'accueil
    this.router.navigate(['/collaborators']);
}
}