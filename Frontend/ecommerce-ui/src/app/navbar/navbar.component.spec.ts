import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';
import { provideRouter } from '@angular/router';

describe('NavbarComponent', () => {
  it('emits the selected page through Output', async () => {
    await TestBed.configureTestingModule({
  imports: [NavbarComponent],
  providers: [provideRouter([])]
}).compileComponents();

    
    const fixture = TestBed.createComponent(NavbarComponent);
    const selected = vi.fn();
    fixture.componentInstance.selectedPage.subscribe(selected);

    fixture.componentInstance.choose('Categories');

    expect(selected).toHaveBeenCalledWith('Categories');
  });
});
