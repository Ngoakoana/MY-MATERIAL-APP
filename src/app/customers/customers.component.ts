import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.css']
})
export class CustomersComponent {
  // UI state
  customers: any[] = [];
  loading = false;
  showForm = false;
  formData: { name: string; email?: string; phone?: string; address?: string } = {
    name: '',
    email: '',
    phone: '',
    address: ''
  };
  editingId: string | null = null;

  // Open the create form
  openForm() {
    this.editingId = null;
    this.formData = { name: '', email: '', phone: '', address: '' };
    this.showForm = true;
  }

  // Close the modal form
  closeForm() {
    this.showForm = false;
  }

  // Save new or updated customer (minimal in-memory implementation)
  saveCustomer() {
    if (!this.formData.name) return; // required

    if (this.editingId) {
      const idx = this.customers.findIndex(c => c.id === this.editingId);
      if (idx > -1) this.customers[idx] = { ...this.customers[idx], ...this.formData };
    } else {
      const id = (Math.random() * 1e6) | 0;
      this.customers.push({ id: id.toString(), ...this.formData });
    }

    this.closeForm();
  }

  editCustomer(customer: any) {
    this.editingId = customer.id ?? null;
    this.formData = { name: customer.name || '', email: customer.email || '', phone: customer.phone || '', address: customer.address || '' };
    this.showForm = true;
  }

  deleteCustomer(id: any) {
    const ok = window.confirm('Delete customer? This action cannot be undone.');
    if (!ok) return;
    this.customers = this.customers.filter(c => c.id !== id);
  }

}
