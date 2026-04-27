import type { Item } from "./types";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function uploadReceipt(file: File): Promise<Item[]> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/receipts/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Upload failed" }));
    throw new Error(err.detail ?? "Upload failed");
  }
  return res.json();
}

export async function fetchItems(): Promise<Item[]> {
  const res = await fetch(`${BASE}/items/`);
  if (!res.ok) throw new Error("Failed to load items");
  return res.json();
}

export async function toggleItem(id: number, checked: boolean): Promise<Item> {
  const res = await fetch(`${BASE}/items/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checked }),
  });
  if (!res.ok) throw new Error("Failed to update item");
  return res.json();
}

export async function deleteItem(id: number): Promise<void> {
  const res = await fetch(`${BASE}/items/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete item");
}
