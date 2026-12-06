import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  it('shows the store name passed through Input', async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent]
    }).compileComponents();

    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('storeName', 'My Store');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('My Store');
  });
});
