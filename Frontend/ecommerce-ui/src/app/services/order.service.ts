
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CheckoutRequest,
  OrderResponse,
  OrderHistory,
  OrderDetails,
  UpdateOrderStatusRequest
} from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly apiUrl = 'http://localhost:5080/api/Orders';

  constructor(private http: HttpClient) {}

  // Create an order from the customer's cart
  checkout(request: CheckoutRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(
      `${this.apiUrl}/checkout`,
      request
    );
  }

  // Get logged-in customer's orders
  getMyOrders(): Observable<OrderHistory[]> {
    return this.http.get<OrderHistory[]>(
      `${this.apiUrl}/my-orders`
    );
  }

  // Get individual order details
  getOrderDetails(orderId: number): Observable<OrderDetails> {
    return this.http.get<OrderDetails>(
      `${this.apiUrl}/${orderId}`
    );
  }

  // Cancel an order
  cancelOrder(orderId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${orderId}/cancel`,
      {}
    );
  }

  // Admin updates order status
  updateOrderStatus(
    orderId: number,
    request: UpdateOrderStatusRequest
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/admin/${orderId}/status`,
      request
    );
  }
}
