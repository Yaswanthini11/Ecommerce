
import {
  Component,
  OnInit,
  signal,
  computed,
  effect
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InventoryService } from '../services/inventory.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class InventoryComponent implements OnInit {
  quantityChange = 0;
  selectedProductId = 0;

  selectedView = signal<'all' | 'low' | 'out'>('all');

  message = signal('');
  errorMessage = signal('');

  inventory = this.inventoryService.inventory;

  get inventoryServiceLowStock(): number {
  return this.inventoryService.lowStockCount();
}

get inventoryServiceOutOfStock(): number {
  return this.inventoryService.outOfStockCount();
}

  displayedInventory = computed(() => this.inventory());

  constructor(private inventoryService: InventoryService) {
    effect(() => {
      console.log(
        'Inventory records loaded:',
        this.inventory().length
      );
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.selectedView.set('all');
    this.inventoryService.getAll().subscribe({
      error: () => this.errorMessage.set('Unable to load inventory.')
    });
  }

  loadLowStock(): void {
    this.selectedView.set('low');
    this.inventoryService.getLowStock().subscribe({
      error: () => this.errorMessage.set('Unable to load low-stock products.')
    });
  }

  loadOutOfStock(): void {
    this.selectedView.set('out');
    this.inventoryService.getOutOfStock().subscribe({
      error: () => this.errorMessage.set('Unable to load out-of-stock products.')
    });
  }

  adjustStock(): void {
    this.message.set('');
    this.errorMessage.set('');

    if (this.selectedProductId <= 0) {
      this.errorMessage.set('Select a product.');
      return;
    }

    if (!Number.isInteger(this.quantityChange) ||
        this.quantityChange === 0) {
      this.errorMessage.set('Enter a valid non-zero quantity.');
      return;
    }

    this.inventoryService.adjustStock(
      this.selectedProductId,
      { quantityChange: this.quantityChange }
    ).subscribe({
      next: response => {
        this.message.set(response.message);
        this.quantityChange = 0;
        this.loadCurrentView();
      },
      error: error => {
        this.errorMessage.set(
          error.error?.message || 'Unable to adjust stock.'
        );
      }
    });
  }

  loadCurrentView(): void {
    if (this.selectedView() === 'low') {
      this.loadLowStock();
    } else if (this.selectedView() === 'out') {
      this.loadOutOfStock();
    } else {
      this.loadAll();
    }
  }
}
