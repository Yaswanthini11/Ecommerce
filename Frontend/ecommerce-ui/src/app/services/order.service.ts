
import { Injectable, inject } from '@angular/core';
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

  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5080/api/Orders';

  checkout(request: CheckoutRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(
      `${this.apiUrl}/checkout`,
      request
    );
  }

  getMyOrders(): Observable<OrderHistory[]> {
    return this.http.get<OrderHistory[]>(
      `${this.apiUrl}/my-orders`
    );
  }

  getOrderDetails(orderId: number): Observable<OrderDetails> {
    return this.http.get<OrderDetails>(
      `${this.apiUrl}/${orderId}`
    );
  }

  cancelOrder(orderId: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${orderId}/cancel`,
      {}
    );
  }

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
