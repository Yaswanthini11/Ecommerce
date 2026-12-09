
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    <nav aria-label="Main navigation">
      <div class="nav-left">
        <a routerLink="/" (click)="choose('Home')">Home</a>
        <a routerLink="/" (click)="choose('Products')">Products</a>
        <a routerLink="/admin/categories" (click)="choose('Categories')">
          Categories
        </a>
        <a routerLink="/cart" (click)="choose('Cart')">
          Cart ({{ (cartService.cartCount$ | async) ?? 0 }})
        </a>
      </div>

      <div class="nav-right">
        <a routerLink="/login" (click)="choose('Login')">Login</a>
        <a routerLink="/register" (click)="choose('Register')">Register</a>
      </div>
    </nav>
  `,
  styles: [`
    nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 15px;
      padding: 15px 30px;
      background-color: #222;
    }

    .nav-left,
    .nav-right {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 22px;
    }

    nav a {
      color: white;
      text-decoration: none;
      font-size: 16px;
      font-weight: 500;
    }

    nav a:hover {
      color: #61dafb;
    }
  `]
})
export class NavbarComponent {
  cartService = inject(CartService);

  @Output() selectedPage = new EventEmitter<string>();

  choose(page: string): void {
    this.selectedPage.emit(page);
  }
}
