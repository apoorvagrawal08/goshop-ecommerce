export const FREE_SHIPPING_THRESHOLD = 999;
export const FLAT_SHIPPING_FEE = 79;

export function formatPrice(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDate(isoString) {
  if (!isoString) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

export function getOrderStatusStyle(status) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
    case "Shipped":
      return "bg-sky-50 text-sky-700 ring-1 ring-sky-600/20";
    case "Confirmed":
      return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20";
    case "Cancelled":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
    default:
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
  }
}
