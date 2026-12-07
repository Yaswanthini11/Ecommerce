import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav aria-label="Main navigation">
      <a routerLink="/" (click)="choose('Home')">Home</a>
      <a routerLink="/categories" (click)="choose('Categories')">Categories</a>
      <a routerLink="/products" (click)="choose('Products')">Products</a>
    </nav>
  `,
  styles: [`
    nav { display: flex; gap: 22px; padding: 14px 28px; background: white; }
    a { text-decoration: none; color: #243b53; font-weight: 600; }
  `]
})
export class NavbarComponent {
  @Output() selectedPage = new EventEmitter<string>();

  choose(page: string): void {
    this.selectedPage.emit(page);
  }
}
