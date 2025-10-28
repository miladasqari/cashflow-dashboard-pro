export const toRial = (n) => {
  if (n === null || n === undefined || isNaN(n)) return "۰ ریال";
  const num = Math.round(Number(n));
  return `${num.toLocaleString("fa-IR")} ریال`;
};

export const ym = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
};
