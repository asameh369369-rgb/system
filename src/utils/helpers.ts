// ===== Helpers =====
export const fmtEGP = (n: number) =>
  new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(n);

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function addMonths(dateStr: string, months: number) {
  const d = new Date(dateStr + "T00:00:00");
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string) {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.floor((da - db) / (1000 * 60 * 60 * 24));
}

export const genCode = () =>
  "GYM-" +
  Math.random().toString(36).slice(2, 6).toUpperCase() +
  "-" +
  Math.random().toString(36).slice(2, 6).toUpperCase();

export const uid = () => Math.random().toString(36).slice(2, 10);

export function formatDate(dateStr: string) {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(isoStr: string) {
  const date = new Date(isoStr);
  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Validate Egyptian phone number
export function isValidPhone(phone: string) {
  const cleaned = phone.replace(/\s/g, "");
  return /^01[0125][0-9]{8}$/.test(cleaned);
}

// Validate email
export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
