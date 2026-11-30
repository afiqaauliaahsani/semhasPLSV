const idNumber = new Intl.NumberFormat("id-ID");

export function formatNumber(value: number): string {
  return idNumber.format(value);
}

export function formatRupiah(value: number): string {
  return `Rp${formatNumber(value)}`;
}

export function formatNilai(value: number, format: "angka" | "rupiah"): string {
  return format === "rupiah" ? formatNumber(value) : String(value);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "belum tersedia";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${formatDecimal(bytes / 1024)} KB`;
  return `${formatDecimal(bytes / (1024 * 1024))} MB`;
}

export function formatDecimal(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: value < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "belum tersedia";
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  if (minutes === 0) return `${remainder} detik`;
  return `${minutes} menit ${remainder} detik`;
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "./";
  return `${base}${path.replace(/^\/+/, "")}`;
}

export function formatSkor(benar: number, total: number): string {
  return `${benar} dari ${total}`;
}
