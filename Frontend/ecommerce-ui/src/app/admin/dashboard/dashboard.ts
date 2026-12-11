
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import {
  DashboardSummary,
  SalesStatistics,
  OrderStatusSummary
} from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  summary = signal<DashboardSummary | null>(null);
  salesStatistics = signal<SalesStatistics[]>([]);
  orderStatusSummary = signal<OrderStatusSummary[]>([]);
  errorMessage = signal('');

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.dashboardService.getSummary().subscribe({
      next: data => this.summary.set(data),
      error: () => this.errorMessage.set('Unable to load dashboard summary.')
    });

    this.dashboardService.getSalesStatistics().subscribe({
      next: data => this.salesStatistics.set(data),
      error: () => this.errorMessage.set('Unable to load sales statistics.')
    });

    this.dashboardService.getOrderStatusSummary().subscribe({
      next: data => this.orderStatusSummary.set(data),
      error: () => this.errorMessage.set('Unable to load order status.')
    });
  }
}
