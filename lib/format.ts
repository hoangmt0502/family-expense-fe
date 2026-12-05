const nf = new Intl.NumberFormat('vi-VN');
export const vnd = (n: number) => `${nf.format(n)}đ`;

export const formatMoney = (v: number | string | null | undefined) =>
  Number(v ?? 0).toLocaleString('vi-VN');

// lib/format.ts

/**
 * Format chuỗi số thô thành định dạng ngăn cách hàng nghìn kiểu Việt Nam (VD: "1000000" -> "1.000.000")
 */
export function formatCurrencyInput(value: string | number): string {
  if (value === null || value === undefined || value === '') return '';
  // Chỉ giữ lại các chữ số 0-9
  const rawDigits = String(value).replace(/\D/g, '');
  if (!rawDigits) return '';
  // Format theo chuẩn Việt Nam (dấu chấm ngăn cách hàng nghìn)
  return Number(rawDigits).toLocaleString('vi-VN');
}

/**
 * Chuyển chuỗi đã format về lại kiểu number để gửi lên API (VD: "1.000.000" -> 1000000)
 */
export function parseCurrencyInput(formattedValue: string): number {
  const rawDigits = formattedValue.replace(/\D/g, '');
  return rawDigits ? Number(rawDigits) : 0;
}
