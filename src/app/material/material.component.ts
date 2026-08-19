import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../export.service';

@Component({
  selector: 'app-material',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './material.component.html',
  styleUrls: ['./material.component.css']
})
export class MaterialComponent {
  private exporter = new ExportService();
  loading = false;
  searchTerm = '';

  // Source materials list (in-memory demo)
  materials: any[] = [
    { id: '1', sku: 'MAT-001', name: 'Steel Rod', description: 'High grade steel', category: 'Metal', quantity: 120, unit: 'pcs', min_quantity: 20, unit_price: 2.5 },
    { id: '2', sku: 'MAT-002', name: 'Copper Wire', description: 'Insulated copper wire', category: 'Electrical', quantity: 8, unit: 'm', min_quantity: 10, unit_price: 1.2 }
  ];

  filteredMaterials: any[] = [...this.materials];

  showForm = false;
  editingId: string | null = null;

  categories = ['Metal', 'Electrical', 'Plastics', 'Chemicals'];
  units = ['pcs', 'm', 'kg', 'litre'];

  formData: any = this.emptyForm();

  downloadMaterials() {
    this.exporter.downloadCsv('materials', this.filteredMaterials, [
      { header: 'SKU', value: material => material.sku },
      { header: 'Name', value: material => material.name },
      { header: 'Category', value: material => material.category },
      { header: 'Quantity', value: material => material.quantity },
      { header: 'Unit', value: material => material.unit },
      { header: 'Minimum Quantity', value: material => material.min_quantity },
      { header: 'Unit Price', value: material => material.unit_price },
      { header: 'Status', value: material => this.isLowStock(material) ? 'Low Stock' : 'In Stock' }
    ]);
  }

  emptyForm() {
    return {
      sku: '',
      name: '',
      description: '',
      category: this.categories[0] || '',
      unit: this.units[0] || '',
      quantity: 0,
      min_quantity: 0,
      unit_price: 0
    };
  }

  filterMaterials() {
    const q = (this.searchTerm || '').toLowerCase().trim();
    if (!q) {
      this.filteredMaterials = [...this.materials];
      return;
    }

    this.filteredMaterials = this.materials.filter(m => {
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.sku || '').toLowerCase().includes(q) ||
        String(m.category || '').toLowerCase().includes(q)
      );
    });
  }

  isLowStock(material: any) {
    return Number(material.quantity || 0) <= Number(material.min_quantity || 0);
  }

  openForm() {
    this.editingId = null;
    this.formData = this.emptyForm();
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
  }

  saveMaterial() {
    if (!this.formData.name || !this.formData.sku) return;

    if (this.editingId) {
      const idx = this.materials.findIndex(m => m.id === this.editingId);
      if (idx > -1) {
        this.materials[idx] = { ...this.materials[idx], ...this.formData };
      }
    } else {
      const id = ((Math.random() * 1e6) | 0).toString();
      this.materials.push({ id, ...this.formData });
    }

    this.filterMaterials();
    this.closeForm();
  }

  editMaterial(material: any) {
    this.editingId = material.id ?? null;
    this.formData = { ...material };
    this.showForm = true;
  }

  deleteMaterial(id: any) {
    const ok = window.confirm('Delete material? This will remove the material permanently.');
    if (!ok) return;
    this.materials = this.materials.filter(m => m.id !== id);
    this.filterMaterials();
  }

}
