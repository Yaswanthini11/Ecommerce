
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { OrderHistory } from '../../models/order.model';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  template: `
    <div class="orders-container">
      <h2>My Orders</h2>

      @if (isLoading) {
        <p>Loading your orders...</p>
      } @else if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>

        <button (click)="loadOrders()">Try Again</button>
      } @else if (orders.length === 0) {
        <p>You have not placed any orders yet.</p>

        <button (click)="continueShopping()">
          Start Shopping
        </button>
      } @else {

        @for (order of orders; track order.orderId) {
          <div class="order-card">

            <div class="order-header">
              <h3>Order #{{ order.orderId }}</h3>

              <span
                class="status"
                [class.cancelled]="order.orderStatus === 'Cancelled'">
                {{ order.orderStatus }}
              </span>
            </div>

            <p>
              <strong>Order Date:</strong>
              {{ order.orderDate | date:'medium' }}
            </p>

            <p>
              <strong>Total Amount:</strong>
              {{ order.totalAmount | currency:'INR' }}
            </p>

            <button (click)="viewOrderDetails(order.orderId)">
              View Details
            </button>

          </div>
        }

      }

      <button class="shopping-button" (click)="continueShopping()">
        Continue Shopping
      </button>
    </div>
  `,
  styles: [`
    .orders-container {
      max-width: 900px;
      margin: 30px auto;
      padding: 20px;
    }

    .order-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 18px;
      margin-bottom: 18px;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
    }

    .status {
      padding: 6px 12px;
      border-radius: 5px;
      background: #dcfce7;
      color: #166534;
      font-weight: 600;
    }

    .status.cancelled {
      background: #fee2e2;
      color: #991b1b;
    }

    button {
      padding: 9px 15px;
      margin-top: 10px;
      border: none;
      border-radius: 5px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    .shopping-button {
      background: #16a34a;
    }

    .error {
      color: #dc2626;
    }

    @media (max-width: 600px) {
      .orders-container {
        margin: 12px auto;
        padding: 12px;
      }

      .order-header {
        align-items: flex-start;
        flex-wrap: wrap;
      }

      button {
        min-height: 44px;
      }
    }
  `]
})
export class MyOrdersComponent implements OnInit {

  private orderService = inject(OrderService);
  private router = inject(Router);

  orders: OrderHistory[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.orderService.getMyOrders().subscribe({
      next: orders => {
        this.orders = orders;
        this.isLoading = false;
      },
      error: error => {
        console.error('Unable to load orders:', error);
        this.errorMessage = 'Unable to load your orders. Please try again.';
        this.isLoading = false;
      }
    });
  }

  viewOrderDetails(orderId: number): void {
    this.router.navigate(['/my-orders', orderId]);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }
}
