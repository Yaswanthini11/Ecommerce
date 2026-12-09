
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Product,
  ProductSearchRequest,
  PagedProductResponse
} from './product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:5080/api/Products';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  searchProducts(
    request: ProductSearchRequest
  ): Observable<PagedProductResponse> {

    let params = new HttpParams()
      .set('pageNumber', request.pageNumber)
      .set('pageSize', request.pageSize);

    if (request.keyword) {
      params = params.set('keyword', request.keyword);
    }

    if (request.categoryId) {
      params = params.set('categoryId', request.categoryId);
    }

    if (request.minPrice !== undefined) {
      params = params.set('minPrice', request.minPrice);
    }

    if (request.maxPrice !== undefined) {
      params = params.set('maxPrice', request.maxPrice);
    }

    if (request.sortBy) {
      params = params.set('sortBy', request.sortBy);
    }

    if (request.sortOrder) {
      params = params.set('sortOrder', request.sortOrder);
    }

    return this.http.get<PagedProductResponse>(
      `${this.apiUrl}/search`,
      { params }
    );
  }
}
