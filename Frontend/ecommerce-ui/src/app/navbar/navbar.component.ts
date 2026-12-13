
import {
  Component,
  EventEmitter,
  Output,
  inject,
  OnInit
} from '@angular/core';

import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { AsyncPipe } from '@angular/common';

import { filter } from 'rxjs';

import { CartService } from '../services/cart.service';
import { TokenService } from '../core/token.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    <nav aria-label="Main navigation">

      <div class="nav-left">

        <a routerLink="/home" (click)="choose('Home')">
          Home
        </a>

        <a
          [routerLink]="isAdmin ? '/admin/products' : '/products'"
          (click)="choose('Products')">
          Products
        </a>

        @if (isAdmin) {
          <a
            routerLink="/admin/categories"
            (click)="choose('Categories')">
            Categories
          </a>

          <a
            routerLink="/admin/dashboard"
            (click)="choose('Dashboard')">
            Dashboard
          </a>

          <a
            routerLink="/inventory"
            (click)="choose('Inventory')">
            Inventory
          </a>
        }

        @if (isLoggedIn && !isAdmin) {
          <a routerLink="/cart" (click)="choose('Cart')">
            Cart ({{ (cartService.cartCount$ | async) ?? 0 }})
          </a>

          <a routerLink="/checkout" (click)="choose('Checkout')">
            Checkout
          </a>

          <a routerLink="/my-orders" (click)="choose('My Orders')">
            My Orders
          </a>
        }

      </div>

      <div class="nav-right">

        @if (!isLoggedIn) {
          <a routerLink="/login" (click)="choose('Login')">
            Login
          </a>

          <a routerLink="/register" (click)="choose('Register')">
            Register
          </a>
        }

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
      min-height: 44px;
      display: inline-flex;
      align-items: center;
    }

    nav a:hover {
      color: #61dafb;
    }

    @media (max-width: 600px) {
      nav {
        width: 100%;
        padding: 8px 12px;
        gap: 4px;
      }

      .nav-left,
      .nav-right {
        width: 100%;
        gap: 2px 12px;
      }

      nav a {
        min-height: 44px;
        padding: 8px 4px;
      }
    }
  `]
})
export class NavbarComponent implements OnInit {

  cartService = inject(CartService);

  private tokenService = inject(TokenService);
  private router = inject(Router);

  @Output() selectedPage = new EventEmitter<string>();

  get isLoggedIn(): boolean {
    return this.tokenService.isLoggedIn();
  }

  get isAdmin(): boolean {
    return this.tokenService.getRole() === 'Admin';
  }

  ngOnInit(): void {

    // Load cart when an already logged-in customer opens the application.
    this.loadCustomerCart();

    // Load cart again after login navigation.
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadCustomerCart();
    });
  }

  loadCustomerCart(): void {

    if (
      this.isLoggedIn &&
      !this.isAdmin
    ) {
      this.cartService.loadCart().subscribe({
        error: error => {
          console.error('Unable to load customer cart:', error);
        }
      });
    }
  }

  choose(page: string): void {
    this.selectedPage.emit(page);
  }
}
