/**
 * Tutar formatlaması (USD biçiminde)
 * Örnek: 1234.56 -> $1,234.56
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Türkçe tarih formatlaması
 * Örnek: 2026-01-20 -> 20.01.2026
 */
export function formatDateTR(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);
}

/**
 * Uzun tarih formatı (ay adı ile)
 * Örnek: 20 Ocak 2026
 */
export function formatDateLongTR(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dateObj);
}

/**
 * Saat formatlaması (HH:MM)
 * Örnek: 14:30
 */
export function formatTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
}

/**
 * Tam tarih-saat formatlaması
 * Örnek: 20.01.2026 14:30
 */
export function formatDateTime(date: Date | string): string {
  return `${formatDateTR(date)} ${formatTime(date)}`;
}

/**
 * Metin uzunluğunu kısalt
 * Örnek: "Bu çok uzun bir metindir..." -> "Bu çok uzun bir..."
 */
export function truncateText(text: string, maxLength: number = 30): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Yüzde formatı
 * Örnek: 0.856 -> 85.6%
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/**
 * Sayı kısaltması
 * Örnek: 1500 -> 1.5K, 1500000 -> 1.5M
 */
export function formatNumber(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toString();
}

/**
 * İşlem türüne göre ikon ve renk döndür
 */
export function getTransactionStyle(
  type: 'income' | 'expense'
): { bgColor: string; textColor: string; icon: string } {
  return type === 'income'
    ? {
        bgColor: 'bg-green-50',
        textColor: 'text-green-700',
        icon: '↑',
      }
    : {
        bgColor: 'bg-red-50',
        textColor: 'text-red-700',
        icon: '↓',
      };
}

/**
 * Tutar için renkli bir sınıf döndür
 */
export function getAmountColor(amount: number, type: 'income' | 'expense'): string {
  if (amount === 0) return 'text-gray-600';
  if (type === 'income') return 'text-green-600 font-semibold';
  if (type === 'expense') return 'text-red-600 font-semibold';
  return 'text-gray-900';
}
