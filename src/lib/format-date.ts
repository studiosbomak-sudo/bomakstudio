/** Fixed locale so SSR and client always match (avoids hydration mismatches). */
const LOCALE = "en-GB";

export function formatDate(value: string | number | Date) {
  return new Date(value).toLocaleDateString(LOCALE, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string | number | Date) {
  return new Date(value).toLocaleString(LOCALE, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
