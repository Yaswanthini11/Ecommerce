
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { OrderDetails } from '../../models/order.model';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  template: `
    <div class="details-container">
      <h2>Order Details</h2>

      @if (isLoading) {
        <p>Loading order details...</p>
      } @else if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>

        <button (click)="goToOrders()">Back to My Orders</button>
      } @else if (order) {

        <div class="details-card">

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
            <strong>Delivery Address:</strong>
            {{ order.deliveryAddress }}
          </p>

          <p>
            <strong>Payment Method:</strong>
            {{ order.paymentMethod }}
          </p>

          <p>
            <strong>Payment Status:</strong>
            {{ order.paymentStatus }}
          </p>

          <hr>

          <h3>Ordered Products</h3>

          @for (item of order.items; track item.orderItemId) {
            <div class="order-item">
              <div>
                <strong>{{ item.productName }}</strong>

                <p>Quantity: {{ item.quantity }}</p>

                <p>
                  Unit Price:
                  {{ item.unitPrice | currency:'INR' }}
                </p>
              </div>

              <strong>
                {{ item.subtotal | currency:'INR' }}
              </strong>
            </div>
          }

          <hr>

          <h3 class="total">
            Total: {{ order.totalAmount | currency:'INR' }}
          </h3>

          @if (canCancel()) {
            <button
              class="cancel-button"
              [disabled]="isCancelling"
              (click)="cancelOrder()">
              {{ isCancelling ? 'Cancelling...' : 'Cancel Order' }}
            </button>
          } @else {
            <p class="info">
              This order cannot be cancelled because its current status is
              {{ order.orderStatus }}.
            </p>
          }

        </div>

        <button class="back-button" (click)="goToOrders()">
          Back to My Orders
        </button>
      }
    </div>
  `,
  styles: [`
    .details-container {
      max-width: 800px;
      margin: 30px auto;
      padding: 20px;
    }

    .details-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 22px;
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

    .order-item {
      display: flex;
      justify-content: space-between;
      gap: 15px;
      padding: 12px 0;
      border-bottom: 1px solid #eee;
    }

    .order-item p {
      margin: 5px 0;
    }

    .total {
      text-align: right;
    }

    button {
      padding: 10px 16px;
      margin-top: 15px;
      border: none;
      border-radius: 5px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    button:disabled {
      background: #999;
      cursor: not-allowed;
    }

    .cancel-button {
      background: #dc2626;
    }

    .back-button {
      background: #475569;
    }

    .error {
      color: #dc2626;
    }

    .info {
      color: #92400e;
      margin-top: 15px;
    }

    @media (max-width: 600px) {
      .details-container {
        margin: 12px auto;
        padding: 12px;
      }

      .details-card {
        padding: 14px;
      }

      .order-header {
        align-items: flex-start;
        flex-wrap: wrap;
      }

      .order-item {
        align-items: flex-start;
        flex-wrap: wrap;
      }

      button {
        min-height: 44px;
      }
    }
  `]
})
export class OrderDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orderService = inject(OrderService);

  order: OrderDetails | null = null;

  isLoading = true;
  isCancelling = false;
  errorMessage = '';

  private orderId = 0;

  ngOnInit(): void {
    this.orderId = Number(
      this.route.snapshot.paramMap.get('orderId')
    );

    if (!Number.isInteger(this.orderId) || this.orderId <= 0) {
      this.isLoading = false;
      this.errorMessage = 'Invalid order ID.';
      return;
    }

    this.loadOrderDetails();
  }

  loadOrderDetails(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.orderService.getOrderDetails(this.orderId).subscribe({
      next: order => {
        this.order = order;
        this.isLoading = false;
      },
      error: error => {
        console.error('Unable to load order details:', error);
        this.errorMessage = 'Unable to load order details.';
        this.isLoading = false;
      }
    });
  }

  canCancel(): boolean {
    return this.order !== null &&
      ['Pending', 'Confirmed'].includes(this.order.orderStatus);
  }

  cancelOrder(): void {
    if (!this.canCancel() || this.isCancelling) {
      return;
    }

    if (!confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    this.isCancelling = true;

    this.orderService.cancelOrder(this.orderId).subscribe({
      next: () => {
        this.isCancelling = false;
        this.loadOrderDetails();
      },
      error: error => {
        console.error('Unable to cancel order:', error);
        this.isCancelling = false;

        alert(
          error.error?.message ||
          'Unable to cancel this order. Please try again.'
        );
      }
    });
  }

  goToOrders(): void {
    this.router.navigate(['/my-orders']);
  }
}
