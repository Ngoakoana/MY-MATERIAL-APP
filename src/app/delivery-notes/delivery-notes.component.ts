import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-delivery-notes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delivery-notes.component.html',
  styleUrls: ['./delivery-notes.component.css']
})
export class DeliveryNotesComponent {
  loading = false;
  deliveryNotes: any[] = [];
  orders: any[] = [];
  showForm = false;

  formData: any = {
    order_id: '',
    delivery_date: '',
    recipient_name: '',
    status: 'pending',
    notes: ''
  };

  constructor() {
    // Minimal demo data (safe defaults) — remove or replace with real backend calls
    this.orders = [
      // example order shape
      { id: 1, order_number: 'ORD-0001', customers: { name: 'ACME Corp' } },
      { id: 2, order_number: 'ORD-0002', customers: { name: 'Globex' } }
    ];
  }

  openForm() {
    this.resetForm();
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
  }

  resetForm() {
    this.formData = {
      order_id: '',
      delivery_date: '',
      recipient_name: '',
      status: 'pending',
      notes: ''
    };
  }

  onOrderSelect() {
    // When an order is selected, pre-fill recipient from the order's customer where possible
    const order = this.orders.find(o => String(o.id) === String(this.formData.order_id));
    if (order) {
      this.formData.recipient_name = order.customRecipientName ?? order.customers?.name ?? '';
    }
  }

  saveDeliveryNote() {
    const newNote = {
      id: Date.now(),
      delivery_number: (this.deliveryNotes.length + 1).toString().padStart(4, '0'),
      orders: this.orders.find(o => String(o.id) === String(this.formData.order_id)) || null,
      delivery_date: this.formData.delivery_date,
      recipient_name: this.formData.recipient_name,
      status: this.formData.status,
      notes: this.formData.notes
    };

    this.deliveryNotes = [...this.deliveryNotes, newNote];
    this.closeForm();
  }

  deleteDeliveryNote(id: any) {
    const ok = window.confirm('Delete delivery note? This cannot be undone.');
    if (!ok) return;
    this.deliveryNotes = this.deliveryNotes.filter(d => String(d.id) !== String(id));
  }

}
