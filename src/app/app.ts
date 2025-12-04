import { Component, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit  {
  protected readonly title = signal('prospect');
  showSidebar = true;

 

  constructor(private router: Router) {}

  ngOnInit(): void {
    // On attend le premier NavigationEnd et tous les suivants
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navEnd = event as NavigationEnd;
        // Vérifie l'URL finale après redirection
        this.showSidebar = !(
          navEnd.urlAfterRedirects.toLowerCase().includes('login') ||
          navEnd.urlAfterRedirects.toLowerCase().includes('addclient')
        );
      });
  }
}
