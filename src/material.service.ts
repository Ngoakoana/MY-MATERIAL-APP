import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface Material {
  id?: string;
  name: string;
  description: string;
  sku: string;
  unit: string;
  quantity: number;
  min_quantity: number;
  unit_price: number;
  category: string;
  created_at?: string;
  updated_at?: string;
}

export interface MaterialTransaction {
  id?: string;
  material_id: string;
  transaction_type: 'purchase' | 'sale' | 'adjustment' | 'return';
  quantity: number;
  reference_type?: string;
  reference_id?: string;
  notes: string;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  constructor(private supabase: SupabaseService) {}
  async getMaterials(): Promise<Material[]> {
    const { data, error } = await this.supabase.client
      .from('materials')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data ?? []) as Material[];
  }

  async getMaterial(id: string): Promise<Material | null> {
    const { data, error } = await this.supabase.client
      .from('materials')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return (data ?? null) as Material | null;
  }

  async createMaterial(material: Material): Promise<Material> {
    const { data, error } = await this.supabase.client
      .from('materials')
      .insert([material])
      .select()
      .single();

    if (error) throw error;
    return data as Material;
  }

  async updateMaterial(id: string, material: Partial<Material>): Promise<Material | null> {
    const { data, error } = await this.supabase.client
      .from('materials')
      .update({ ...material, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return (data ?? null) as Material | null;
  }

  async deleteMaterial(id: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('materials')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Note: comparing two columns server-side may not be supported across
  // all clients; fall back to fetching materials and filtering client-side.
  async getLowStockMaterials(): Promise<Material[]> {
    const { data, error } = await this.supabase.client.from('materials').select('*');
    if (error) throw error;
    const rows = (data ?? []) as Material[];
    return rows.filter(r => Number(r.quantity ?? 0) <= Number(r.min_quantity ?? 0));
  }

  async getTransactions(materialId?: string): Promise<any[]> {
    let query: any = this.supabase.client
      .from('material_transactions')
      .select('*, materials(name, sku)')
      .order('created_at', { ascending: false });

    if (materialId) {
      query = query.eq('material_id', materialId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data ?? []) as any[];
  }

  async createTransaction(transaction: MaterialTransaction): Promise<any> {
    const { data, error } = await this.supabase.client
      .from('material_transactions')
      .insert([transaction])
      .select()
      .single();

    if (error) throw error;

    const material = await this.getMaterial(transaction.material_id);
    if (material) {
      const delta = transaction.transaction_type === 'sale' ? -transaction.quantity : transaction.quantity;
      await this.updateMaterial(transaction.material_id, {
        quantity: (material.quantity || 0) + delta
      });
    }

    return data;
  }
}
