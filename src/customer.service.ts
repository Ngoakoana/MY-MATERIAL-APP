import { Injectable, Inject } from '@angular/core';
import { SupabaseService } from './supabase.service';

export interface Customer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  constructor(@Inject(SupabaseService) private supabase: SupabaseService) {}

  async getCustomers(): Promise<Customer[]> {
    const { data, error } = await this.supabase.client
      .from('customers')
      .select('*')
      .order('name');

    if (error) throw error;
    return (data ?? []) as Customer[];
  }

  async getCustomer(id: string): Promise<Customer | null> {
    const { data, error } = await this.supabase.client
      .from('customers')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return (data ?? null) as Customer | null;
  }

  async createCustomer(customer: Customer): Promise<Customer> {
    const { data, error } = await this.supabase.client
      .from('customers')
      .insert([customer])
      .select()
      .single();

    if (error) throw error;
    return data as Customer;
  }

  async updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer | null> {
    const { data, error } = await this.supabase.client
      .from('customers')
      .update(customer)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return (data ?? null) as Customer | null;
  }

  async deleteCustomer(id: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}
