import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MaterialService } from '../../material.service';
import { OrderService } from '../../order.services';
import { QuotationService } from '../../qoute.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  loading = false;
  stats: any = {
    recentOrders: [],
    lowStockMaterials: []
  };

  private router = inject(Router);
  private materialService = inject(MaterialService);
  private orderService = inject(OrderService);
  private quotationService = inject(QuotationService);

  async ngOnInit(): Promise<void> {
    this.loading = true;
    try {
      const materials = await this.materialService.getMaterials();
      const low = await this.materialService.getLowStockMaterials();
      const orders = await this.orderService.getOrders();
      const quotes = await this.quotationService.getQuotations();

  this.stats.totalMaterials = materials.length;
  this.stats.lowStockItems = low.length;
  this.stats.inStockMaterials = Math.max(0, (materials.length || 0) - (low.length || 0));
      this.stats.totalOrders = orders.length;
      this.stats.pendingQuotations = (quotes || []).filter((q: any) => q.status === 'pending').length;

      this.stats.recentOrders = (orders || []).slice(0, 6);
      this.stats.lowStockMaterials = low.slice(0, 6);
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      this.loading = false;
    }
  }

  // Navigation helpers used by the dashboard cards
  goToMaterials(lowOnly = false) {
    const extras: any = {};
    if (lowOnly) extras.queryParams = { filter: 'low' };
    this.router.navigate(['/material'], extras);
  }

  goToOrders() {
    this.router.navigate(['/orders']);
  }

  goToQuotations() {
    this.router.navigate(['/quote']);
  }

  viewOrder(order: any) {
    // Navigate to orders page and pass highlight id as query param
    if (!order || !order.id) return this.goToOrders();
    this.router.navigate(['/orders'], { queryParams: { highlight: order.id } });
  }

  viewMaterial(material: any) {
    // Navigate to material page and optionally pass the material id to focus
    if (!material || !material.id) return this.goToMaterials();
    this.router.navigate(['/material'], { queryParams: { id: material.id } });
  }

}
