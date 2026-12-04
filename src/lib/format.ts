export const rupiah = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
export const showDate = (date: string | Date, options?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", ...options }).format(new Date(date));
export const showTime = (date: string | Date) => showDate(date, { day: undefined, month: undefined, hour: "2-digit", minute: "2-digit", hour12: false });

export function releaseDateText(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Tanggal rilis belum tersedia";
  const date = new Date(`${value}T12:00:00+07:00`);
  return Number.isFinite(date.getTime()) ? showDate(date, { year: "numeric", month: "long" }) : "Tanggal rilis belum tersedia";
}
