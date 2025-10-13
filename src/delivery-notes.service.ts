import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface DeliveryNoteItem {
  id?: string;
  delivery_note_id?: string;
  material_id: string;
  quantity: number;
}

export interface DeliveryNote {
  id?: string;
  delivery_number: string;
  order_id: string;
  delivery_date: string;
  recipient_name: string;
  recipient_signature?: string;
  notes: string;
  status: 'pending' | 'delivered' | 'returned';
  created_at?: string;
  items?: DeliveryNoteItem[];
}

@Injectable({
  providedIn: 'root'
})
export class DeliveryNoteService {
  constructor(private supabase: SupabaseService) {}

  async getDeliveryNotes() {
    const { data, error } = await this.supabase.client
      .from('delivery_notes')
      .select('*, orders(order_number, customers(name))')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getDeliveryNote(id: string) {
    const { data, error } = await this.supabase.client
      .from('delivery_notes')
      .select('*, orders(*, customers(*)), delivery_note_items(*, materials(*))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async createDeliveryNote(deliveryNote: DeliveryNote) {
    const deliveryNumber = await this.generateDeliveryNumber();

    const { data, error } = await this.supabase.client
      .from('delivery_notes')
      .insert([{ ...deliveryNote, delivery_number: deliveryNumber }])
      .select()
      .single();

    if (error) throw error;

    if (deliveryNote.items && deliveryNote.items.length > 0) {
      const items = deliveryNote.items.map(item => ({
        ...item,
        delivery_note_id: data.id
      }));

      const { error: itemsError } = await this.supabase.client
        .from('delivery_note_items')
        .insert(items);

      if (itemsError) throw itemsError;
    }

    return data;
  }

  async updateDeliveryNote(id: string, deliveryNote: Partial<DeliveryNote>) {
    const { data, error } = await this.supabase.client
      .from('delivery_notes')
      .update(deliveryNote)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteDeliveryNote(id: string) {
    const { error } = await this.supabase.client
      .from('delivery_notes')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private async generateDeliveryNumber(): Promise<string> {
    const { data } = await this.supabase.client
      .from('delivery_notes')
      .select('delivery_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const year = new Date().getFullYear();
    const prefix = `DN${year}`;

    if (!data) {
      return `${prefix}-0001`;
    }

    const lastNumber = parseInt(data.delivery_number.split('-')[1] || '0');
    const nextNumber = (lastNumber + 1).toString().padStart(4, '0');

    return `${prefix}-${nextNumber}`;
  }
}
