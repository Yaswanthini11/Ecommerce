
import { Component } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { NavbarComponent } from './navbar/navbar.component';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HeaderComponent, NavbarComponent, RouterOutlet],
  template: `
    <ng-container *ngIf="showLayout">
      <app-header [storeName]="storeName"></app-header>
      <app-navbar (selectedPage)="onPageSelected($event)"></app-navbar>
    </ng-container>

    <main>
      <router-outlet></router-outlet>

      <p class="selection" aria-live="polite" *ngIf="showLayout">
        Selected section: {{ selectedSection }}
      </p>
    </main>
  `,
  styles: [`.selection { color: #555; font-size: 13px; }`]
})
export class AppComponent {
  storeName = 'E-Commerce';
  selectedSection = 'Home';
  showLayout = true;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.showLayout = !['/login', '/register'].includes(
          this.router.url.split('?')[0]
        );
      });
  }

  onPageSelected(page: string): void {
    this.selectedSection = page;
  }
}
