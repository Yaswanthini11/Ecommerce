import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `<header><h1>{{ storeName }}</h1><p>Application foundation</p></header>`,
  styles: [`
    header { background: #243b53; color: white; padding: 18px 28px; }
    h1 { margin: 0; font-size: 24px; }
    p { margin: 5px 0 0; }
  `]
})
export class HeaderComponent implements OnChanges {
  @Input() storeName = 'E-Commerce';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['storeName']) {
      // Demonstrates the Angular input-change lifecycle hook.
      console.log('Store name input changed:', this.storeName);
    }
  }
}
