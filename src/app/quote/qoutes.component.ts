import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-qoutes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './qoutes.component.html',
  styleUrls: ['./qoutes.component.css']
})
export class QoutesComponent {
  loading = false;
  quotations: any[] = [];
  customers: any[] = [
    { id: 'c1', name: 'ACME Corp' },
    { id: 'c2', name: 'Globex' }
  ];

  materials: any[] = [
    { id: 'm1', name: 'Steel Rod', unit_price: 2.5 },
    { id: 'm2', name: 'Copper Wire', unit_price: 1.2 }
  ];

  showForm = false;

  formData: any = this.newQuotationForm();
  newItem: any = { material_id: '', quantity: 1, unit_price: 0, total: 0 };

  newQuotationForm() {
    return {
      customer_id: '',
      valid_until: '',
      status: 'pending',
      items: [] as any[],
      subtotal: 0,
      tax: 0,
      total: 0,
      notes: ''
    };
  }

  openForm() {
    this.formData = this.newQuotationForm();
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

  saveQuotation() {
    if (!this.formData.customer_id || !this.formData.valid_until) return;
    const id = ((Math.random() * 1e6) | 0).toString();
    const quote = {
      id,
      quote_number: `Q-${id}`,
      customers: this.customers.find(c => String(c.id) === String(this.formData.customer_id)) || null,
      valid_until: this.formData.valid_until,
      items: [...(this.formData.items || [])],
      subtotal: this.formData.subtotal || 0,
      tax: this.formData.tax || 0,
      total: this.formData.total || 0,
      status: this.formData.status || 'pending',
      created_at: new Date()
    };
    this.quotations.push(quote);
    this.closeForm();
  }

  deleteQuotation(id: any) {
    const ok = window.confirm('Delete quotation? This will permanently remove the quotation.');
    if (!ok) return;
    this.quotations = this.quotations.filter(q => String(q.id) !== String(id));
  }

}
