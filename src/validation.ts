/**
 * LATIHAN: Perbaiki validasi input berdasarkan pengujian di tests/.
 * JANGAN mengubah file tes. Kesalahan di sini sengaja disiapkan.
 */
export function validateProductName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  if (name.length === 0 || name.length > 60) return null;
  return name;
}

export function validatePrice(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  if (value <= 0 || value > 1_000_000_000) return null;
  return value;
}
