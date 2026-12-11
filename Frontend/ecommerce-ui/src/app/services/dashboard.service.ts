
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  DashboardSummary,
  SalesStatistics,
  OrderStatusSummary
} from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5080/api/Dashboard';

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(
      `${this.apiUrl}/summary`
    );
  }

  getSalesStatistics(): Observable<SalesStatistics[]> {
    return this.http.get<SalesStatistics[]>(
      `${this.apiUrl}/sales-statistics`
    );
  }

  getOrderStatusSummary(): Observable<OrderStatusSummary[]> {
    return this.http.get<OrderStatusSummary[]>(
      `${this.apiUrl}/order-status-summary`
    );
  }
}
