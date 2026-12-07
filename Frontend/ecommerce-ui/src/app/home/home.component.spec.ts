import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HomeComponent } from './home.component';
import { ProductService } from './product.service';

describe('HomeComponent', () => {
  it('creates the home component', async () => {
    const productService = { getProducts: vi.fn(() => of([])) };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{ provide: ProductService, useValue: productService }]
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
    const productService = { getProducts: vi.fn(() => of(products)) };

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{ provide: ProductService, useValue: productService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.products).toEqual(products);
    expect(fixture.nativeElement.textContent).toContain('Notebook');
  });
});
