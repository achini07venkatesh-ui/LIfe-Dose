import { AlertSettings, ExpiryStatus, Medicine } from '../types/lifedose';

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysFromToday(days: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = expiryDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(
  expiryDate: string,
  settings: Pick<AlertSettings, 'criticalDays' | 'warningDays'>
): ExpiryStatus {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return 'expired';
  if (days <= settings.criticalDays) return 'critical';
  if (days <= settings.warningDays) return 'warning';
  return 'healthy';
}

export function getExpiryStatusLabel(status: ExpiryStatus): string {
  switch (status) {
    case 'expired':
      return 'Expired';
    case 'critical':
      return 'Critical';
    case 'warning':
      return 'Expiring Soon';
    case 'healthy':
      return 'Healthy';
  }
}

export function formatDaysRemaining(days: number): string {
  if (days < 0) {
    const abs = Math.abs(days);
    return `${abs}d overdue`;
  }
  if (days === 0) return 'Expires today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

export function formatDisplayDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function exportMedicinesCsv(
  medicines: Medicine[],
  settings: AlertSettings
): void {
  const headers = [
    'Name',
    'Generic Name',
    'Batch Number',
    'Category',
    'Dosage Form',
    'Strength',
    'Quantity',
    'Unit',
    'Unit Value (USD)',
    'Expiry Date',
    'Days Remaining',
    'Status',
    'Storage',
    'Location',
    'Donatable',
  ];

  const rows = medicines.map((m) => {
    const days = getDaysUntilExpiry(m.expiryDate);
    const status = getExpiryStatusLabel(getExpiryStatus(m.expiryDate, settings));
    return [
      m.name,
      m.genericName,
      m.batchNumber,
      m.category,
      m.dosageForm,
      m.strength,
      m.quantity,
      m.unitLabel,
      m.unitValueUsd,
      m.expiryDate,
      days,
      status,
      m.storage,
      m.location,
      m.donatable ? 'Yes' : 'No',
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `lifedose-inventory-${toIsoDate(new Date())}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
