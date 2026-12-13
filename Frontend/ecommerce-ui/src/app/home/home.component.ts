
import { Component, OnInit, inject, DestroyRef } from '@angular/core';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductService } from './product.service';
import { Product, ProductSearchRequest } from './product.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe, FormsModule, RouterLink],
  template: `
    <section>
      <h2>Welcome</h2>

      <p>
        This page confirms that the Angular standalone application is running.
      </p>

      <h3 id="categories">Products from the Web API</h3>

      <!-- Search and filters -->
      <div class="filter-section">

        <input
          type="text"
          [(ngModel)]="keyword"
          placeholder="Search products..."
        />

        <select [(ngModel)]="selectedCategoryId">
          <option [ngValue]="null">All Categories</option>
          <option
            *ngFor="let category of categories"
            [ngValue]="category.categoryId">
            {{ category.categoryName }}
          </option>
        </select>

        <input
          type="number"
          [(ngModel)]="minPrice"
          placeholder="Minimum Price"
          min="0"
        />

        <input
          type="number"
          [(ngModel)]="maxPrice"
          placeholder="Maximum Price"
          min="0"
        />

        <select [(ngModel)]="sortBy">
          <option value="">Default Sorting</option>
          <option value="productName">Product Name</option>
          <option value="price">Price</option>
        </select>

        <select [(ngModel)]="sortOrder">
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>

        <button type="button" (click)="search()">
          Search
        </button>

        <button type="button" (click)="resetFilters()">
          Reset
        </button>

      </div>

      <!-- Loading and error messages -->
      <p *ngIf="loading">Loading products...</p>
      <p *ngIf="message">{{ message }}</p>

      <!-- Product list -->
      <div class="product-list" *ngIf="products.length">

        <div class="product-card" *ngFor="let product of products">

          <h3>{{ product.productName }}</h3>

          <p>{{ product.description }}</p>

          <p>
            Price:
            <strong>{{ product.price | currency:'INR' }}</strong>
          </p>

          <p>Stock: {{ product.stockQuantity }}</p>

          <p>Category: {{ product.categoryName || 'N/A' }}</p>

          <a [routerLink]="['/products', product.productId]">
            View Details
          </a>

        </div>

      </div>

      <p *ngIf="!loading && !message && products.length === 0">
        No products found.
      </p>

      <!-- Pagination -->
      <div class="pagination" *ngIf="totalPages > 0">

        <button
          type="button"
          [disabled]="pageNumber <= 1 || loading"
          (click)="previousPage()">
          Previous
        </button>

        <span>
          Page {{ pageNumber }} of {{ totalPages }}
          ({{ totalRecords }} products)
        </span>

        <button
          type="button"
          [disabled]="pageNumber >= totalPages || loading"
          (click)="nextPage()">
          Next
        </button>

        <select
          [(ngModel)]="pageSize"
          (ngModelChange)="changePageSize()">
          <option [ngValue]="5">5 per page</option>
          <option [ngValue]="10">10 per page</option>
          <option [ngValue]="20">20 per page</option>
        </select>

      </div>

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

    .filter-section {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 20px 0;
    }

    input, select, button {
      padding: 9px;
      border: 1px solid #ccc;
      border-radius: 5px;
    }

    button {
      cursor: pointer;
      background: #222;
      color: white;
    }

    button:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    .product-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }

    .product-card {
      border: 1px solid #ddd;
      padding: 16px;
      border-radius: 8px;
    }

    .product-card a {
      display: inline-block;
      margin-top: 10px;
      color: #0066cc;
    }

    .pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin-top: 24px;
    }

    li {
      margin: 10px 0;
    }

    @media (max-width: 600px) {
      section {
        padding: 12px;
      }

      .filter-section {
        display: grid;
        grid-template-columns: 1fr;
      }

      .filter-section input,
      .filter-section select,
      .filter-section button {
        width: 100%;
        min-height: 44px;
      }

      .pagination {
        align-items: stretch;
      }

      .pagination button,
      .pagination select {
        min-height: 44px;
      }
    }
  `]
})
export class HomeComponent implements OnInit {

  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  products: Product[] = [];

  categories: { categoryId: number; categoryName: string }[] = [];

  keyword = '';
  selectedCategoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  sortBy = '';
  sortOrder = 'asc';

  pageNumber = 1;
  pageSize = 10;
  totalPages = 0;
  totalRecords = 0;

  loading = false;
  message = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  // Load categories from the existing product data.
  loadCategories(): void {
    this.productService.getProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (products) => {

          const categoryMap = new Map<
            number,
            { categoryId: number; categoryName: string }
          >();

          products.forEach(product => {
            if (product.categoryId) {
              categoryMap.set(product.categoryId, {
                categoryId: product.categoryId,
                categoryName:
                  product.categoryName || `Category ${product.categoryId}`
              });
            }
          });

          this.categories = Array.from(categoryMap.values());

          this.search();
        },
        error: () => {
          this.loading = false;
          this.message =
            'Could not connect to the API. Make sure the backend is running.';
        }
      });
  }

  // Search, filter, sort and paginate products.
  search(): void {

    const request: ProductSearchRequest = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };

    if (this.keyword.trim()) {
      request.keyword = this.keyword.trim();
    }

    if (this.selectedCategoryId !== null) {
      request.categoryId = this.selectedCategoryId;
    }

    if (this.minPrice !== null) {
      request.minPrice = this.minPrice;
    }

    if (this.maxPrice !== null) {
      request.maxPrice = this.maxPrice;
    }

    if (this.sortBy) {
      request.sortBy = this.sortBy;
      request.sortOrder = this.sortOrder;
    }

    this.loading = true;
    this.message = '';

    this.productService.searchProducts(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.products = response.products;
          this.totalRecords = response.totalRecords;
          this.totalPages = response.totalPages;
          this.pageNumber = response.pageNumber;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.message = 'Unable to load products. Please try again.';
        }
      });
  }

  resetFilters(): void {
    this.keyword = '';
    this.selectedCategoryId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = '';
    this.sortOrder = 'asc';
    this.pageNumber = 1;

    this.search();
  }

  previousPage(): void {
    if (this.pageNumber > 1) {
      this.pageNumber--;
      this.search();
    }
  }

  nextPage(): void {
    if (this.pageNumber < this.totalPages) {
      this.pageNumber++;
      this.search();
    }
  }

  changePageSize(): void {
    this.pageNumber = 1;
    this.search();
  }
}
