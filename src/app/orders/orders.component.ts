import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../export.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent {
  private exporter = new ExportService();
  loading = false;
  orders: any[] = [];
  customers: any[] = [
    { id: 'c1', name: 'ACME Corp' },
    { id: 'c2', name: 'Globex' }
  ];

  materials: any[] = [
    { id: 'm1', name: 'Steel Rod', unit_price: 2.5 },
    { id: 'm2', name: 'Copper Wire', unit_price: 1.2 }
  ];

  showForm = false;

  formData: any = this.newOrderForm();

  newItem: any = { material_id: '', quantity: 1, unit_price: 0, total: 0 };

  downloadOrders() {
    this.exporter.downloadCsv('orders', this.orders, [
      { header: 'Order Number', value: order => order.order_number },
      { header: 'Customer', value: order => order.customers?.name },
      { header: 'Order Date', value: order => order.order_date },
      { header: 'Delivery Date', value: order => order.delivery_date },
      { header: 'Status', value: order => order.status },
      { header: 'Subtotal', value: order => order.subtotal },
      { header: 'Tax', value: order => order.tax },
      { header: 'Total', value: order => order.total },
      { header: 'Notes', value: order => order.notes }
    ]);
  }

  newOrderForm() {
    return {
      customer_id: '',
      order_date: '',
      delivery_date: '',
      items: [] as any[],
      subtotal: 0,
      tax: 0,
      total: 0,
      notes: ''
    };
  }

  openForm() {
    this.formData = this.newOrderForm();
    this.newItem = { material_id: '', quantity: 1, unit_price: 0, total: 0 };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
  }

  onMaterialSelect() {
    const m = this.materials.find(x => String(x.id) === String(this.newItem.material_id));
    if (m) this.newItem.unit_price = m.unit_price || 0;
    this.calculateItemTotal();
  }

  calculateItemTotal() {
    const q = Number(this.newItem.quantity) || 0;
    const p = Number(this.newItem.unit_price) || 0;
    this.newItem.total = +(q * p);
  }

  addItem() {
    if (!this.newItem.material_id) return;
    const item = { ...this.newItem };
    this.formData.items = this.formData.items || [];
    this.formData.items.push(item);
    this.recalculateTotals();
    this.newItem = { material_id: '', quantity: 1, unit_price: 0, total: 0 };
  }

  removeItem(index: number) {
    if (!this.formData.items) return;
    this.formData.items.splice(index, 1);
    this.recalculateTotals();
  }

  recalculateTotals() {
    const items = this.formData.items || [];
    const subtotal = items.reduce((s: number, it: any) => s + (Number(it.total) || 0), 0);
    const tax = +(subtotal * 0.1);
    const total = +(subtotal + tax);
    this.formData.subtotal = subtotal;
    this.formData.tax = tax;
    this.formData.total = total;
  }

  getMaterialName(id: any) {
    const m = this.materials.find(x => String(x.id) === String(id));
    return m ? m.name : 'Unknown';
  }

  saveOrder() {
    if (!this.formData.customer_id || !this.formData.order_date) return;
    const id = ((Math.random() * 1e6) | 0).toString();
    const order = {
      id,
      order_number: `ORD-${id}`,
      customers: this.customers.find(c => String(c.id) === String(this.formData.customer_id)) || null,
      order_date: this.formData.order_date,
      delivery_date: this.formData.delivery_date,
      items: [...(this.formData.items || [])],
      subtotal: this.formData.subtotal || 0,
      tax: this.formData.tax || 0,
      total: this.formData.total || 0,
      status: 'pending',
      created_at: new Date()
    };
    this.orders.push(order);
    this.closeForm();
  }

  updateOrderStatus(id: any, status: any) {
    const o = this.orders.find(x => String(x.id) === String(id));
    if (o) o.status = status;
  }

  deleteOrder(id: any) {
    const ok = window.confirm('Delete order? This will permanently remove the order.');
    if (!ok) return;
    this.orders = this.orders.filter(o => String(o.id) !== String(id));
  }

}
