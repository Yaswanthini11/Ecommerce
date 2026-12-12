import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';
import { provideRouter } from '@angular/router';
import { CartService } from '../services/cart.service';
import { TokenService } from '../core/token.service';
import { of } from 'rxjs';

describe('NavbarComponent', () => {
  it('emits the selected page through Output', async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        {
          provide: CartService,
          useValue: {
            cartCount$: of(0),
            loadCart: vi.fn(() => of({
              cartId: 1,
              items: [],
              totalAmount: 0
            }))
          }
        },
        {
          provide: TokenService,
          useValue: {
            isLoggedIn: vi.fn(() => false),
            getRole: vi.fn(() => null),
            getToken: vi.fn(() => null),
            removeToken: vi.fn()
          }
        }
      ]
    }).compileComponents();

    
    const fixture = TestBed.createComponent(NavbarComponent);
    const selected = vi.fn();
    fixture.componentInstance.selectedPage.subscribe(selected);

    fixture.componentInstance.choose('Categories');

    expect(selected).toHaveBeenCalledWith('Categories');
  });
});
