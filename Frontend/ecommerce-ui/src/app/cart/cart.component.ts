
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { CartService } from '../services/cart.service';
import { CartItem } from '../models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  template: `
    <div class="cart-container">
      <h2>Shopping Cart</h2>

      @if (cartService.cart$ | async; as cart) {

        @if (cart.items.length === 0) {
          <p>Your shopping cart is empty.</p>

          <button (click)="continueShopping()">
            Continue Shopping
          </button>
        } @else {

          @for (item of cart.items; track item.cartItemId) {
            <div class="cart-item">
              <div>
                <h3>{{ item.productName }}</h3>

                <p>
                  Unit price:
                  {{ item.unitPrice | currency:'INR' }}
                </p>

                <p>
                  Subtotal:
                  {{ item.subtotal | currency:'INR' }}
                </p>
              </div>

              <div class="quantity-section">
                <label>Quantity</label>

                <input
                  type="number"
                  min="1"
                  [max]="item.quantity + 100"
                  [(ngModel)]="quantities[item.cartItemId]"
                />

                <button (click)="updateItem(item)">
                  Update
                </button>

                <button
                  class="remove-button"
                  (click)="removeItem(item.cartItemId)">
                  Remove
                </button>
              </div>
            </div>
          }

          <div class="cart-total">
            <h3>
              Total: {{ cart.totalAmount | currency:'INR' }}
            </h3>
          </div>

          <div class="cart-actions">
            <button (click)="continueShopping()">
              Continue Shopping
            </button>

            <button
              class="checkout-button"
              (click)="goToCheckout()">
              Proceed to Checkout
            </button>
          </div>
        }

      } @else {
        <p>Loading cart...</p>
      }
    </div>
  `,
  styles: [`
    .cart-container {
      max-width: 900px;
      margin: 30px auto;
      padding: 20px;
    }

    .cart-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 18px;
      margin-bottom: 15px;
    }

    .quantity-section {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    input {
      width: 65px;
      padding: 8px;
    }

    button {
      padding: 9px 14px;
      border: none;
      border-radius: 5px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    .remove-button {
      background: #dc2626;
    }

    .cart-total {
      text-align: right;
      margin-top: 25px;
    }

    .cart-actions {
      display: flex;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 10px;
    }

    .checkout-button {
      background: #16a34a;
    }

    @media (max-width: 600px) {
      .cart-item {
        flex-direction: column;
        align-items: flex-start;
      }

      .cart-container {
        margin: 12px auto;
        padding: 12px;
      }

      .quantity-section {
        width: 100%;
      }

      .quantity-section input {
        width: 80px;
        min-height: 44px;
      }

      .quantity-section button,
      .cart-actions button {
        min-height: 44px;
      }

      .cart-actions {
        width: 100%;
      }

      .cart-actions button {
        flex: 1 1 160px;
      }
    }
  `]
})
export class CartComponent implements OnInit {

  cartService = inject(CartService);
  private router = inject(Router);

  quantities: { [cartItemId: number]: number } = {};

  ngOnInit(): void {
    this.cartService.loadCart().subscribe({
      next: cart => {
        cart.items.forEach(item => {
          this.quantities[item.cartItemId] = item.quantity;
        });
      },
      error: error => {
        console.error('Unable to load cart:', error);
      }
    });
  }

  updateItem(item: CartItem): void {
    const quantity = Number(this.quantities[item.cartItemId]);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      alert('Please enter a valid quantity greater than zero.');
      return;
    }

    this.cartService.updateQuantity(item.cartItemId, {
      quantity
    }).subscribe({
      next: cart => {
        cart.items.forEach(cartItem => {
          this.quantities[cartItem.cartItemId] = cartItem.quantity;
        });
      },
      error: error => {
        alert(error.error?.message || 'Unable to update quantity.');
      }
    });
  }

  removeItem(cartItemId: number): void {
    if (!confirm('Remove this product from your cart?')) {
      return;
    }

    this.cartService.removeItem(cartItemId).subscribe({
      next: cart => {
        delete this.quantities[cartItemId];

        cart.items.forEach(item => {
          this.quantities[item.cartItemId] = item.quantity;
        });
      },
      error: error => {
        alert(error.error?.message || 'Unable to remove item.');
      }
    });
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  goToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
