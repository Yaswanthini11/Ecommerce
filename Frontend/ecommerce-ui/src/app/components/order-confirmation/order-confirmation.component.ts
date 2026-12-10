
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { OrderDetails } from '../../models/order.model';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  template: `
    <div class="confirmation-container">

      @if (isLoading) {
        <p>Loading order details...</p>
      } @else if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>

        <button (click)="viewOrders()">
          View My Orders
        </button>
      } @else if (order) {

        <div class="success-icon">✓</div>

        <h2>Order Placed Successfully!</h2>

        <p>Thank you for shopping with us.</p>

        <div class="order-card">

          <h3>Order Information</h3>

          <p>
            <strong>Order ID:</strong>
            {{ order.orderId }}
          </p>

          <p>
            <strong>Order Date:</strong>
            {{ order.orderDate | date:'medium' }}
          </p>

          <p>
            <strong>Order Status:</strong>
            {{ order.orderStatus }}
          </p>

          <p>
            <strong>Payment Method:</strong>
            {{ order.paymentMethod }}
          </p>

          <p>
            <strong>Payment Status:</strong>
            {{ order.paymentStatus }}
          </p>

          <p>
            <strong>Delivery Address:</strong>
            {{ order.deliveryAddress }}
          </p>

          <hr>

          <h3>Ordered Products</h3>

          @for (item of order.items; track item.orderItemId) {
            <div class="order-item">
              <div>
                <strong>{{ item.productName }}</strong>
                <p>
                  Quantity: {{ item.quantity }}
                </p>
                <p>
                  Unit Price: {{ item.unitPrice | currency:'INR' }}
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

        </div>

        <div class="actions">
          <button (click)="viewOrders()">
            View My Orders
          </button>

          <button
            class="continue-button"
            (click)="continueShopping()">
            Continue Shopping
          </button>
        </div>
      }

    </div>
  `,
  styles: [`
    .confirmation-container {
      max-width: 750px;
      margin: 35px auto;
      padding: 20px;
      text-align: center;
    }

    .success-icon {
      width: 65px;
      height: 65px;
      margin: 0 auto 15px;
      border-radius: 50%;
      background: #16a34a;
      color: white;
      font-size: 42px;
      line-height: 65px;
    }

    .order-card {
      margin-top: 25px;
      padding: 25px;
      border: 1px solid #ddd;
      border-radius: 8px;
      text-align: left;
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

    .actions {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 25px;
    }

    button {
      padding: 11px 18px;
      border: none;
      border-radius: 5px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    .continue-button {
      background: #16a34a;
    }

    .error {
      color: #dc2626;
    }
  `]
})
export class OrderConfirmationComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private orderService = inject(OrderService);

  order: OrderDetails | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    const orderId = Number(
      this.route.snapshot.paramMap.get('orderId')
    );

    if (!Number.isInteger(orderId) || orderId <= 0) {
      this.isLoading = false;
      this.errorMessage = 'Invalid order ID.';
      return;
    }

    this.orderService.getOrderDetails(orderId).subscribe({
      next: order => {
        this.order = order;
        this.isLoading = false;
      },
      error: error => {
        console.error('Unable to load order details:', error);
        this.errorMessage = 'Unable to load your order details.';
        this.isLoading = false;
      }
    });
  }

  viewOrders(): void {
    this.router.navigate(['/my-orders']);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }
}
