import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HomeComponent } from './home.component';
import { ProductService } from './product.service';
import { provideRouter } from '@angular/router';

describe('HomeComponent', () => {
  it('creates the home component', async () => {
    const productService = {
      getProducts: vi.fn(() => of([])),
      searchProducts: vi.fn(() => of({
        products: [],
        totalRecords: 0,
        pageNumber: 1,
        pageSize: 10,
        totalPages: 0
      }))
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: productService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('loads products from the product service', async () => {
    const products = [{
      productId: 1, productName: 'Notebook', price: 50,
      stockQuantity: 10, categoryId: 1
    }];
    const productService = {
      getProducts: vi.fn(() => of(products)),
      searchProducts: vi.fn(() => of({
        products,
        totalRecords: 1,
        pageNumber: 1,
        pageSize: 10,
        totalPages: 1
      }))
    };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: productService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.products).toEqual(products);
    expect(fixture.nativeElement.textContent).toContain('Notebook');
  });
});
