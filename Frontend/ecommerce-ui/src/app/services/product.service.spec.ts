import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product, ProductRequest } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://localhost:5080/api/Products';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

afterEach(() => {
  httpMock.verify();
  TestBed.resetTestingModule();
});

  it('retrieves all products via GET', () => {
    const mockProducts: Product[] = [
      {
        productId: 1,
        categoryId: 1,
        categoryName: 'Electronics',
        productName: 'Keyboard',
        description: 'Mechanical',
        price: 50,
        stockQuantity: 10,
        isActive: true
      }
    ];

    let result: Product[] = [];
    service.getProducts().subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockProducts);

    expect(result).toEqual(mockProducts);
  });

  it('retrieves a product by id via GET', () => {
    const mockProduct: Product = {
      productId: 1,
      categoryId: 1,
      categoryName: 'Electronics',
      productName: 'Keyboard',
      description: 'Mechanical',
      price: 50,
      stockQuantity: 10,
      isActive: true
    };

    let result: Product | undefined;
    service.getProductById(1).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockProduct);

    expect(result).toEqual(mockProduct);
  });

  it('creates a product via POST', () => {
    const requestBody: ProductRequest = {
      categoryId: 1,
      productName: 'Mouse',
      description: 'Wireless mouse',
      price: 25,
      stockQuantity: 15,
      isActive: true
    };
    const responseBody: Product = {
  productId: 2,
  categoryName: 'Electronics',
  ...requestBody,
  description: requestBody.description ?? ''
};

    let result: Product | undefined;
    service.createProduct(requestBody).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(requestBody);
    req.flush(responseBody);

    expect(result).toEqual(responseBody);
  });

  it('updates a product via PUT', () => {
    const requestBody: ProductRequest = {
      categoryId: 1,
      productName: 'Mouse Pro',
      description: 'Updated',
      price: 35,
      stockQuantity: 12,
      isActive: true
    };

    let completed = false;
    service.updateProduct(1, requestBody).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(requestBody);
    req.flush(null);

    expect(completed).toBe(true);
  });

  it('deletes a product via DELETE', () => {
    let completed = false;
    service.deleteProduct(1).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });
});
