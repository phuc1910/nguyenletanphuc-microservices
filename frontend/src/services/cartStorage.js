import { getCurrentUser } from "@/services/authService";

const key = () => "lunashop.cart." + getCurrentUser().customerId;

export function loadCart() {
  try {
    const rows = JSON.parse(localStorage.getItem(key()) || "[]");
    if (!Array.isArray(rows)) return [];
    const items = new Map();
    for (const row of rows.slice(0, 1000)) {
      if (!row || !Number.isSafeInteger(row.id) || row.id < 1 ||
          typeof row.name !== "string" || !Number.isFinite(row.price) || row.price < 0 ||
          !Number.isSafeInteger(row.quantity) || row.quantity < 1 || row.quantity > 1000000) continue;
      const quantity = Math.min(1000000, (items.get(row.id)?.quantity || 0) + row.quantity);
      items.set(row.id, { id: row.id, name: row.name.slice(0, 200), price: row.price, quantity });
    }
    return [...items.values()];
  } catch { return []; }
}

export function saveCart(items) {
  try {
    localStorage.setItem(key(), JSON.stringify(items.map(({ id, name, price, quantity }) => ({
      id, name, price: Number(price), quantity,
    }))));
    return true;
  } catch { return false; }
}
