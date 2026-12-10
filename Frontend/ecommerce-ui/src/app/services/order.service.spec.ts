
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { OrderService } from './order.service';
import {
  CheckoutRequest,
  OrderResponse,
  OrderHistory,
  OrderDetails,
  UpdateOrderStatusRequest
} from '../models/order.model';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

 const apiUrl = 'http://localhost:5080/api/Orders';
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OrderService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

 afterEach(() => {
  httpMock.verify();
  TestBed.resetTestingModule();
});
  it('creates an order through checkout', () => {
    const request: CheckoutRequest = {
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI'
    };

    const response: OrderResponse = {
      orderId: 1,
      orderDate: '2026-12-10T16:33:19Z',
      totalAmount: 500,
      orderStatus: 'Confirmed',
      paymentStatus: 'Paid'
    };

    let result: OrderResponse | undefined;

    service.checkout(request).subscribe(data => {
      result = data;
    });

    const req = httpMock.expectOne(`${apiUrl}/checkout`);

    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);

    req.flush(response);

    expect(result).toEqual(response);
  });

  it('retrieves the logged-in customer order history', () => {
    const response: OrderHistory[] = [
      {
        orderId: 1,
        orderDate: '2026-12-10T16:33:19Z',
        totalAmount: 500,
        orderStatus: 'Confirmed'
      }
    ];

    let result: OrderHistory[] = [];

    service.getMyOrders().subscribe(data => {
      result = data;
    });

    const req = httpMock.expectOne(`${apiUrl}/my-orders`);

    expect(req.request.method).toBe('GET');

    req.flush(response);

    expect(result).toEqual(response);
  });

  it('retrieves order details by order ID', () => {
    const response: OrderDetails = {
      orderId: 1,
      orderDate: '2026-12-10T16:33:19Z',
      totalAmount: 500,
      orderStatus: 'Confirmed',
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI',
      paymentAmount: 500,
      paymentStatus: 'Paid',
      items: [
        {
          orderItemId: 1,
          productId: 1,
          productName: 'Laptop',
          quantity: 1,
          unitPrice: 500,
          subtotal: 500
        }
      ]
    };

    let result: OrderDetails | undefined;

    service.getOrderDetails(1).subscribe(data => {
      result = data;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);

    expect(req.request.method).toBe('GET');

    req.flush(response);

    expect(result).toEqual(response);
  });

  it('sends a cancellation request for an order', () => {
    let completed = false;

    service.cancelOrder(1).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/1/cancel`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({});

    req.flush(null);

    expect(completed).toBe(true);
  });

  it('updates order status', () => {
    const request: UpdateOrderStatusRequest = {
      orderStatus: 'Shipped'
    };

    let completed = false;

    service.updateOrderStatus(1, request).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/admin/1/status`);

    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);

    req.flush(null);

    expect(completed).toBe(true);
  });
});
