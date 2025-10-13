import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface OrderItem {
  id?: string;
  order_id?: string;
  material_id: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Order {
  id?: string;
  order_number: string;
  customer_id: string;
  quotation_id?: string;
  status: 'pending' | 'confirmed' | 'processing' | 'completed' | 'cancelled';
  order_date: string;
  delivery_date?: string;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  created_at?: string;
  updated_at?: string;
  items?: OrderItem[];
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private supabase: SupabaseService) {}

  async getOrders() {
    const { data, error } = await this.supabase.client
      .from('orders')
      .select('*, customers(name)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getOrder(id: string) {
    const { data, error } = await this.supabase.client
      .from('orders')
      .select('*, customers(*), order_items(*, materials(*))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async createOrder(order: Order) {
    const orderNumber = await this.generateOrderNumber();

    const { data, error } = await this.supabase.client
      .from('orders')
      .insert([{ ...order, order_number: orderNumber }])
      .select()
      .single();

    if (error) throw error;

    if (order.items && order.items.length > 0) {
      const items = order.items.map(item => ({
        ...item,
        order_id: data.id
      }));

      const { error: itemsError } = await this.supabase.client
        .from('order_items')
        .insert(items);

      if (itemsError) throw itemsError;
    }

    return data;
  }

  async updateOrder(id: string, order: Partial<Order>) {
    const { data, error } = await this.supabase.client
      .from('orders')
      .update({ ...order, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteOrder(id: string) {
    const { error } = await this.supabase.client
      .from('orders')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private async generateOrderNumber(): Promise<string> {
    const { data } = await this.supabase.client
      .from('orders')
      .select('order_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const year = new Date().getFullYear();
    const prefix = `ORD${year}`;

    if (!data) {
      return `${prefix}-0001`;
    }

    const lastNumber = parseInt(data.order_number.split('-')[1] || '0');
    const nextNumber = (lastNumber + 1).toString().padStart(4, '0');

    return `${prefix}-${nextNumber}`;
  }
}
