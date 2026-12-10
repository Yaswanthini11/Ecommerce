
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { CheckoutComponent } from './checkout.component';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

describe('CheckoutComponent', () => {
  let fixture: ComponentFixture<CheckoutComponent>;
  let component: CheckoutComponent;

  const mockCart = {
    cartId: 1,
    items: [
      {
        cartItemId: 1,
        productId: 1,
        productName: 'Laptop',
        unitPrice: 500,
        quantity: 1,
        subtotal: 500
      }
    ],
    totalAmount: 500
  };

  const mockOrder = {
    orderId: 1,
    orderDate: '2026-12-10T16:33:19Z',
    totalAmount: 500,
    orderStatus: 'Confirmed',
    paymentStatus: 'Paid'
  };

  const cartServiceMock = {
    loadCart: vi.fn(),
    clearCartState: vi.fn()
  };

  const orderServiceMock = {
    checkout: vi.fn()
  };

  const routerMock = {
    navigate: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();

    cartServiceMock.loadCart.mockReturnValue(of(mockCart));
    orderServiceMock.checkout.mockReturnValue(of(mockOrder));

    TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [
        { provide: CartService, useValue: cartServiceMock },
        { provide: OrderService, useValue: orderServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    });

    fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('creates the checkout component', () => {
    expect(component).toBeTruthy();
  });

  it('loads the customer cart when the component starts', () => {
    expect(cartServiceMock.loadCart).toHaveBeenCalled();
    expect(component.cart).toEqual(mockCart);
  });

  it('shows the order summary and total amount', () => {
    const page = fixture.nativeElement as HTMLElement;

    expect(page.textContent).toContain('Laptop');
    expect(page.textContent).toContain('500');
    expect(page.textContent).toContain('Order Summary');
  });

  it('keeps the checkout form invalid when required fields are empty', () => {
    expect(component.checkoutForm.invalid).toBe(true);
  });

  it('validates the minimum delivery address length', () => {
    component.checkoutForm.controls.deliveryAddress.setValue('Chennai');

    expect(
      component.checkoutForm.controls.deliveryAddress.hasError('minlength')
    ).toBe(true);
  });

  it('accepts a valid delivery address and payment method', () => {
    component.checkoutForm.setValue({
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI'
    });

    expect(component.checkoutForm.valid).toBe(true);
  });

  it('does not place an order when the form is invalid', () => {
    component.placeOrder();

    expect(orderServiceMock.checkout).not.toHaveBeenCalled();
  });

  it('places an order successfully and navigates to confirmation', () => {
    component.checkoutForm.setValue({
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI'
    });

    component.placeOrder();

    expect(orderServiceMock.checkout).toHaveBeenCalledWith({
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI'
    });

    expect(cartServiceMock.clearCartState).toHaveBeenCalled();

    expect(routerMock.navigate).toHaveBeenCalledWith([
      '/order-confirmation',
      1
    ]);
  });

  it('shows an error when checkout fails', () => {
    orderServiceMock.checkout.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Insufficient stock'
        }
      }))
    );

    component.checkoutForm.setValue({
      deliveryAddress: 'Chennai, Tamil Nadu',
      paymentMethod: 'UPI'
    });

    component.placeOrder();

    expect(component.errorMessage).toBe('Insufficient stock');
    expect(component.isLoading).toBe(false);
    expect(cartServiceMock.clearCartState).not.toHaveBeenCalled();
  });

  it('navigates to products when continue shopping is selected', () => {
    component.continueShopping();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/products']);
  });
});
