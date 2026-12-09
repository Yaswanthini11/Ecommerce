
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  BehaviorSubject,
  Observable,
  map,
  tap,
  mergeMap,
  filter,
  combineLatest
} from 'rxjs';

import {
  CartResponse,
  AddCartItemRequest,
  UpdateCartItemRequest
} from '../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private apiUrl = 'http://localhost:5080/api/Cart';

  private cartSubject = new BehaviorSubject<CartResponse | null>(null);

  cart$ = this.cartSubject.asObservable();

  // Ignore null until the cart is loaded.
  private loadedCart$ = this.cart$.pipe(
    filter((cart): cart is CartResponse => cart !== null)
  );

  // Get cart items.
  cartItems$ = this.loadedCart$.pipe(
    map(cart => cart.items)
  );

  // Calculate total item quantity.
  cartCount$ = this.cartItems$.pipe(
    map(items =>
      items.reduce((total, item) => total + item.quantity, 0)
    )
  );

  // Get cart total amount.
  cartTotal$ = this.loadedCart$.pipe(
    map(cart => cart.totalAmount)
  );

  // Combine item count and total amount.
  cartSummary$ = combineLatest([
    this.cartItems$,
    this.cartTotal$
  ]).pipe(
    map(([items, totalAmount]) => ({
      itemCount: items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
      totalAmount
    }))
  );

  constructor(private http: HttpClient) {}

  loadCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.apiUrl).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  addItem(request: AddCartItemRequest): Observable<CartResponse> {
    return this.http.post<CartResponse>(
      `${this.apiUrl}/items`,
      request
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  updateQuantity(
    cartItemId: number,
    request: UpdateCartItemRequest
  ): Observable<CartResponse> {
    return this.http.put<CartResponse>(
      `${this.apiUrl}/items/${cartItemId}`,
      request
    ).pipe(
      tap(cart => this.cartSubject.next(cart))
    );
  }

  removeItem(cartItemId: number): Observable<CartResponse> {
    return this.http.delete<boolean>(
      `${this.apiUrl}/items/${cartItemId}`
    ).pipe(
      mergeMap(() => this.loadCart())
    );
  }

  clearCartState(): void {
    this.cartSubject.next(null);
  }
}
