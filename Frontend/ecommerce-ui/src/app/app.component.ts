import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { NavbarComponent } from './navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, NavbarComponent, RouterOutlet],
  template: `
    <app-header [storeName]="storeName"></app-header>
    <app-navbar (selectedPage)="onPageSelected($event)"></app-navbar>
    <main>
      <router-outlet></router-outlet>
      <p class="selection" aria-live="polite">Selected section: {{ selectedSection }}</p>
    </main>
  `,
  styles: [`.selection { color: #555; font-size: 13px; }`]
})
export class AppComponent {
  storeName = 'E-Commerce';
  selectedSection = 'Home';

  onPageSelected(page: string): void {
    this.selectedSection = page;
  }
}
