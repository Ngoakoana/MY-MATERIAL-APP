import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reciepts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reciepts.component.html',
  styleUrls: ['./reciepts.component.css']
})
export class RecieptsComponent {
  loading = false;
  receipts: any[] = [];
  scanPreview = '';
  scanFileName = '';
  scanStatus = 'ready';

  orders: any[] = [
    { id: 'o1', order_number: 'ORD-1001', customers: { name: 'ACME Corp' }, total: 250.0 },
    { id: 'o2', order_number: 'ORD-1002', customers: { name: 'Globex' }, total: 120.5 }
  ];

  showForm = false;

  paymentMethods = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'bank', label: 'Bank Transfer' }
  ];

  formData: any = this.emptyForm();

  emptyForm() {
    return {
      order_id: '',
      payment_date: '',
      amount: 0,
      payment_method: this.paymentMethods[0].value,
      reference_number: '',
      notes: ''
    };
  }

  openForm() {
    this.formData = this.emptyForm();
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
  }

  openScanner() {
    this.scanStatus = 'ready';
    this.scanPreview = '';
    this.scanFileName = '';
  }

  onReceiptFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.scanFileName = file.name;
    this.scanStatus = 'reading';
    const reader = new FileReader();
    reader.onload = () => {
      this.scanPreview = String(reader.result || '');
      this.scanStatus = 'review';
      this.formData.notes = `Captured from ${file.name}`;
    };
    reader.readAsDataURL(file);
  }

  clearScan() {
    this.scanPreview = '';
    this.scanFileName = '';
    this.scanStatus = 'ready';
  }

  onOrderSelect() {
    const order = this.orders.find(o => String(o.id) === String(this.formData.order_id));
    if (order) {
      // default amount to order total if amount not set
      if (!this.formData.amount) this.formData.amount = order.total || 0;
    }
  }

  saveReceipt() {
    if (!this.formData.order_id || !this.formData.payment_date) return;
    const id = ((Math.random() * 1e6) | 0).toString();
    const receipt = {
      id,
      receipt_number: `R-${id}`,
      orders: this.orders.find(o => String(o.id) === String(this.formData.order_id)) || null,
      payment_date: this.formData.payment_date,
      amount: Number(this.formData.amount) || 0,
      payment_method: this.formData.payment_method,
      reference_number: this.formData.reference_number || '',
      notes: this.formData.notes || ''
    };
    this.receipts.push(receipt);
    this.closeForm();
  }

  deleteReceipt(id: any) {
    const ok = window.confirm('Delete receipt? This action cannot be undone.');
    if (!ok) return;
    this.receipts = this.receipts.filter(r => String(r.id) !== String(id));
  }

}
