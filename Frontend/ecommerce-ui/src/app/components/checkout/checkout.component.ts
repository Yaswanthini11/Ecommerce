
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    ReactiveFormsModule
  ],
  template: `
    <div class="checkout-container">
      <h2>Checkout</h2>

      @if (cart; as currentCart) {
        @if (currentCart.items.length === 0) {
          <p>Your cart is empty. Add products before checkout.</p>

          <button type="button" (click)="continueShopping()">
            Continue Shopping
          </button>
        } @else {
          <div class="checkout-layout">

            <section class="checkout-form">
              <h3>Delivery Information</h3>

              <form [formGroup]="checkoutForm" (ngSubmit)="placeOrder()">

                <label for="deliveryAddress">Delivery Address</label>

                <textarea
                  id="deliveryAddress"
                  formControlName="deliveryAddress"
                  rows="4"
                  placeholder="Enter your complete delivery address">
                </textarea>

                @if (
                  checkoutForm.controls.deliveryAddress.touched &&
                  checkoutForm.controls.deliveryAddress.invalid
                ) {
                  <small class="error">
                    Please enter a delivery address (minimum 10 characters).
                  </small>
                }

                <label for="paymentMethod">Payment Method</label>

                <select id="paymentMethod" formControlName="paymentMethod">
                  <option value="">Select payment method</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                </select>

                @if (
                  checkoutForm.controls.paymentMethod.touched &&
                  checkoutForm.controls.paymentMethod.invalid
                ) {
                  <small class="error">
                    Please select a payment method.
                  </small>
                }

                @if (errorMessage) {
                  <p class="error">{{ errorMessage }}</p>
                }

                <button
                  type="submit"
                  [disabled]="checkoutForm.invalid || isLoading">
                  {{ isLoading ? 'Placing Order...' : 'Place Order' }}
                </button>
              </form>
            </section>

            <section class="order-summary">
              <h3>Order Summary</h3>

              @for (item of currentCart.items; track item.cartItemId) {
                <div class="summary-item">
                  <div>
                    <strong>{{ item.productName }}</strong>
                    <p>
                      {{ item.quantity }} ×
                      {{ item.unitPrice | currency:'INR' }}
                    </p>
                  </div>

                  <span>
                    {{ item.subtotal | currency:'INR' }}
                  </span>
                </div>
              }

              <hr>

              <h3>
                Total: {{ currentCart.totalAmount | currency:'INR' }}
              </h3>
            </section>

          </div>
        }
      } @else {
        <p>Loading cart...</p>
      }
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 1000px;
      margin: 30px auto;
      padding: 20px;
    }

    .checkout-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .checkout-form,
    .order-summary {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
    }

    label {
      display: block;
      margin-top: 18px;
      margin-bottom: 7px;
      font-weight: 600;
    }

    textarea,
    select {
      width: 100%;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 5px;
      box-sizing: border-box;
    }

    button {
      margin-top: 20px;
      padding: 11px 18px;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 5px;
      cursor: pointer;
    }

    button:disabled {
      background: #999;
      cursor: not-allowed;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      gap: 15px;
      margin: 15px 0;
    }

    .summary-item p {
      margin: 5px 0;
    }

    .error {
      display: block;
      color: #dc2626;
      margin-top: 6px;
    }

    @media (max-width: 700px) {
      .checkout-layout {
        grid-template-columns: 1fr;
      }

      .checkout-container {
        margin: 12px auto;
        padding: 12px;
      }

      .checkout-form,
      .order-summary {
        padding: 14px;
      }

      textarea,
      select,
      button {
        min-height: 44px;
      }

      .summary-item {
        align-items: flex-start;
      }
    }
  `]
})
export class CheckoutComponent implements OnInit {

  private fb = inject(FormBuilder);
  private router = inject(Router);

  cartService = inject(CartService);
  private orderService = inject(OrderService);

  cart: any = null;
  isLoading = false;
  errorMessage = '';

  checkoutForm = this.fb.group({
    deliveryAddress: [
      '',
      [Validators.required, Validators.minLength(10)]
    ],
    paymentMethod: ['', Validators.required]
  });

  ngOnInit(): void {
    this.cartService.loadCart().subscribe({
      next: cart => {
        this.cart = cart;
      },
      error: error => {
        console.error('Unable to load cart:', error);
        this.errorMessage = 'Unable to load your cart.';
      }
    });
  }

  placeOrder(): void {
    if (this.checkoutForm.invalid || !this.cart?.items?.length) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const request = {
      deliveryAddress: this.checkoutForm.value.deliveryAddress!,
      paymentMethod: this.checkoutForm.value.paymentMethod!
    };

    this.orderService.checkout(request).subscribe({
      next: order => {
        this.cartService.clearCartState();
        this.router.navigate(['/order-confirmation', order.orderId]);
      },
      error: error => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message ||
          error.error ||
          'Unable to place your order. Please try again.';
      }
    });
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }
}
