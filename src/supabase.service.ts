import { Injectable } from '@angular/core';

// Minimal in-memory Supabase-like service stub for development/testing.
// It provides a `client.from(table)` fluent API with the subset of methods
// used by CustomerService in this project. This is intentionally simple and
// not a replacement for the real Supabase client.

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  // simple in-memory store
  private _store: Record<string, any[]> = {
    customers: []
  };

  public client: any = {
    from: (table: string) => {
      const self = this;

      return {
        select: (cols?: string) => ({
          order: async (col: string) => {
            const data = (self._store[table] || []).slice().sort((a, b) => {
              const A = (a[col] ?? '').toString();
              const B = (b[col] ?? '').toString();
              return A.localeCompare(B);
            });
            return { data, error: null };
          },
          eq: (key: string, value: any) => ({
            maybeSingle: async () => {
              const item = (self._store[table] || []).find(i => String(i[key]) === String(value));
              return { data: item ?? null, error: null };
            }
          })
        }),

        insert: (arr: any[]) => ({
          select: () => ({
            single: async () => {
              self._store[table] = self._store[table] || [];
              const item = { ...arr[0] };
              if (!item.id) item.id = ((Math.random() * 1e6) | 0).toString();
              item.created_at = new Date().toISOString();
              self._store[table].push(item);
              return { data: item, error: null };
            }
          })
        }),

        update: (obj: any) => ({
          eq: (key: string, value: any) => ({
            select: () => ({
              single: async () => {
                self._store[table] = self._store[table] || [];
                const idx = self._store[table].findIndex(i => String(i[key]) === String(value));
                if (idx > -1) {
                  self._store[table][idx] = { ...self._store[table][idx], ...obj };
                  return { data: self._store[table][idx], error: null };
                }
                return { data: null, error: null };
              }
            })
          })
        }),

        delete: () => ({
          eq: (key: string, value: any) => {
            self._store[table] = self._store[table] || [];
            const idx = self._store[table].findIndex(i => String(i[key]) === String(value));
            if (idx > -1) {
              self._store[table].splice(idx, 1);
            }
            return Promise.resolve({ data: null, error: null });
          }
        })
      };
    }
  };
}
