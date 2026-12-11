
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap } from 'rxjs';

import {
  Inventory,
  StockAdjustment,
  StockAdjustmentResponse
} from '../models/inventory.model';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5080/api/Inventory';

  private inventoryState = signal<Inventory[]>([]);

  readonly inventory = this.inventoryState.asReadonly();

  readonly lowStockCount = computed(() =>
    this.inventoryState().filter(
      item => item.availableStock > 0 &&
              item.availableStock <= item.reorderLevel
    ).length
  );

  readonly outOfStockCount = computed(() =>
    this.inventoryState().filter(
      item => item.availableStock === 0
    ).length
  );

  getAll(): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(this.apiUrl).pipe(
      tap(items => this.inventoryState.set(items))
    );
  }

  getLowStock(): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(
      `${this.apiUrl}/low-stock`
    ).pipe(
      tap(items => this.inventoryState.set(items))
    );
  }

  getOutOfStock(): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(
      `${this.apiUrl}/out-of-stock`
    ).pipe(
      tap(items => this.inventoryState.set(items))
    );
  }

  adjustStock(
    productId: number,
    dto: StockAdjustment
  ): Observable<StockAdjustmentResponse> {
    return this.http.put<StockAdjustmentResponse>(
      `${this.apiUrl}/${productId}/adjust`,
      dto
    );
  }
}
