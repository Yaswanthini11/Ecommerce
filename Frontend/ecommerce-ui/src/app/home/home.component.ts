import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductService } from './product.service';
import { Product } from './product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe],
  template: `
    <section>
      <h2>Welcome</h2>

      <p>
        This page confirms that the Angular standalone application is running.
      </p>

      <h3 id="categories">Products from the Web API</h3>

      <p *ngIf="loading">Loading products...</p>
      <p *ngIf="message">{{ message }}</p>

      <ul *ngIf="products.length">
        <li *ngFor="let product of products">
          <strong>{{ product.productName }}</strong>
          — {{ product.price | currency }}
        </li>
      </ul>

      <p id="about">
        This is the starting layout for the E-Commerce application.
      </p>
    </section>
  `,
  styles: [`
    section {
      background: white;
      padding: 24px;
      border-radius: 8px;
    }

    li {
      margin: 10px 0;
    }
  `]
})
export class HomeComponent implements OnInit {

  private readonly productService = inject(ProductService);

  // Automatically cleans up subscriptions when the component is destroyed.
  private readonly destroyRef = inject(DestroyRef);

  products: Product[] = [];
  loading = false;
  message = '';

  ngOnInit(): void {
    this.loading = true;

    this.productService.getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {
          this.products = products;
          this.loading = false;

          this.message = products.length
            ? ''
            : 'No products are available yet.';
        },
        error: () => {
          this.loading = false;
          this.message =
            'Could not connect to the API. Make sure the backend is running.';
        }
      });
  }
}
