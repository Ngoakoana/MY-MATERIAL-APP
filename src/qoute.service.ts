import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface QuotationItem {
  id?: string;
  quotation_id?: string;
  material_id: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Quotation {
  id?: string;
  quote_number: string;
  customer_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  valid_until: string;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  created_at?: string;
  updated_at?: string;
  items?: QuotationItem[];
}

@Injectable({
  providedIn: 'root'
})
export class QuotationService {
  constructor(private supabase: SupabaseService) {}

  async getQuotations() {
    const { data, error } = await this.supabase.client
      .from('quotations')
      .select('*, customers(name)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getQuotation(id: string) {
    const { data, error } = await this.supabase.client
      .from('quotations')
      .select('*, customers(*), quotation_items(*, materials(*))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async createQuotation(quotation: Quotation) {
    const quoteNumber = await this.generateQuoteNumber();

    const { data, error } = await this.supabase.client
      .from('quotations')
      .insert([{ ...quotation, quote_number: quoteNumber }])
      .select()
      .single();

    if (error) throw error;

    if (quotation.items && quotation.items.length > 0) {
      const items = quotation.items.map(item => ({
        ...item,
        quotation_id: data.id
      }));

      const { error: itemsError } = await this.supabase.client
        .from('quotation_items')
        .insert(items);

      if (itemsError) throw itemsError;
    }

    return data;
  }

  async updateQuotation(id: string, quotation: Partial<Quotation>) {
    const { data, error } = await this.supabase.client
      .from('quotations')
      .update({ ...quotation, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteQuotation(id: string) {
    const { error } = await this.supabase.client
      .from('quotations')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private async generateQuoteNumber(): Promise<string> {
    const { data } = await this.supabase.client
      .from('quotations')
      .select('quote_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const year = new Date().getFullYear();
    const prefix = `QT${year}`;

    if (!data) {
      return `${prefix}-0001`;
    }

    const lastNumber = parseInt(data.quote_number.split('-')[1] || '0');
    const nextNumber = (lastNumber + 1).toString().padStart(4, '0');

    return `${prefix}-${nextNumber}`;
  }
}
