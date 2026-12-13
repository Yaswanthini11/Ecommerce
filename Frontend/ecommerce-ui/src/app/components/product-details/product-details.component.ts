
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, take } from 'rxjs';

import { ProductService } from '../../home/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../core/auth.service';
import { Product } from '../../home/product.model';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  template: `
    <div class="details-container">
      <button class="back-button" (click)="goBack()">
        Back to Products
      </button>

      @if (product$ | async; as product) {
        <div class="product-card">
          <h2>{{ product.productName }}</h2>

          <p>
            {{ product.description || 'No description available.' }}
          </p>

          <h3>{{ product.price | currency:'INR' }}</h3>

          <p>Available stock: {{ product.stockQuantity }}</p>

          <p>
            {{ product.stockQuantity > 0 ? 'Available' : 'Out of stock' }}
          </p>

          <button
            [disabled]="product.stockQuantity <= 0"
            (click)="addToCart(product)">
            Add to Cart
          </button>
        </div>
      } @else {
        <p>Loading product details...</p>
      }
    </div>
  `,
  styles: [`
    .details-container {
      max-width: 800px;
      margin: 30px auto;
      padding: 20px;
    }

    .product-card {
      padding: 25px;
      border: 1px solid #ddd;
      border-radius: 8px;
      margin-top: 20px;
    }

    button {
      padding: 10px 18px;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      background: #2563eb;
      color: white;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .back-button {
      background: #555;
    }

    @media (max-width: 600px) {
      .details-container {
        margin: 12px auto;
        padding: 12px;
      }

      .product-card {
        padding: 16px;
      }

      button {
        min-height: 44px;
      }
    }
  `]
})
export class ProductDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);

  product$ = this.route.paramMap.pipe(
    switchMap(params =>
      this.productService.getProductById(Number(params.get('id')))
    )
  );

  ngOnInit(): void {
    // Automatically add the product after successful login.
    this.route.queryParamMap.pipe(take(1)).subscribe(params => {
      if (params.get('addToCart') === 'true') {

        this.product$.pipe(take(1)).subscribe({
          next: product => {
            this.addToCart(product);

            // Clear the query parameter after processing.
            this.router.navigate([], {
              relativeTo: this.route,
              queryParams: { addToCart: null },
              queryParamsHandling: 'merge',
              replaceUrl: true
            });
          },
          error: () => {
            alert('Unable to load product details.');
          }
        });
      }
    });
  }

  addToCart(product: Product): void {

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: {
          returnUrl: `/products/${product.productId}`,
          addAfterLogin: 'true'
        }
      });

      return;
    }

    this.cartService.addItem({
      productId: product.productId,
      quantity: 1
    }).subscribe({
      next: () => {
        alert('Product added to cart!');
      },
      error: error => {
        alert(
          error.error?.message || 'Unable to add product to cart.'
        );
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
