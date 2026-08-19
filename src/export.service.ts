import { Injectable } from '@angular/core';

export interface ExportColumn<T> {
  header: string;
  value: (row: T) => unknown;
}

@Injectable({ providedIn: 'root' })
export class ExportService {
  downloadCsv<T>(filename: string, rows: T[], columns: ExportColumn<T>[]): void {
    const header = columns.map(column => this.escape(column.header)).join(',');
    const body = rows.map(row => columns.map(column => this.escape(column.value(row))).join(','));
    const csv = `\ufeff${[header, ...body].join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private escape(value: unknown): string {
    const text = value === null || value === undefined ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  }
}