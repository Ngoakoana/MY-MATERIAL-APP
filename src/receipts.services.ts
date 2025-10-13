import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface Receipt {
  id?: string;
  receipt_number: string;
  order_id: string;
  payment_date: string;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'cheque' | 'card';
  reference_number?: string;
  notes: string;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReceiptService {
  constructor(private supabase: SupabaseService) {}

  async getReceipts() {
    const { data, error } = await this.supabase.client
      .from('receipts')
      .select('*, orders(order_number, customers(name))')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async getReceipt(id: string) {
    const { data, error } = await this.supabase.client
      .from('receipts')
      .select('*, orders(*, customers(*))')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async createReceipt(receipt: Receipt) {
    const receiptNumber = await this.generateReceiptNumber();

    const { data, error } = await this.supabase.client
      .from('receipts')
      .insert([{ ...receipt, receipt_number: receiptNumber }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateReceipt(id: string, receipt: Partial<Receipt>) {
    const { data, error } = await this.supabase.client
      .from('receipts')
      .update(receipt)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteReceipt(id: string) {
    const { error } = await this.supabase.client
      .from('receipts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  private async generateReceiptNumber(): Promise<string> {
    const { data } = await this.supabase.client
      .from('receipts')
      .select('receipt_number')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const year = new Date().getFullYear();
    const prefix = `RCP${year}`;

    if (!data) {
      return `${prefix}-0001`;
    }

    const lastNumber = parseInt(data.receipt_number.split('-')[1] || '0');
    const nextNumber = (lastNumber + 1).toString().padStart(4, '0');

    return `${prefix}-${nextNumber}`;
  }
}
