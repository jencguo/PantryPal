import { useEffect, useState } from "react";
import { fetchItems, toggleItem, deleteItem } from "../api";
import type { Category, Item } from "../types";
import CategoryColumn from "./CategoryColumn";

const CATEGORIES: Category[] = ["pantry", "fridge", "other"];

interface Props {
  highlightIds: number[];
}

export default function ItemsPage({ highlightIds }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchItems()
      .then(setItems)
      .catch(() => setError("Could not connect to the backend. Is it running?"))
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id: number, checked: boolean) => {
    await toggleItem(id, checked);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleDelete = async (id: number) => {
    await deleteItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "80px 24px", color: "#9ca3af" }}>
        Loading pantry…
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          maxWidth: "480px",
          margin: "60px auto",
          padding: "16px 20px",
          background: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          color: "#b91c1c",
          fontSize: "14px",
        }}
      >
        {error}
      </div>
    );
  }

  const totalItems = items.length;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: 700, color: "#111827" }}>My Pantry</h1>
        <p style={{ color: "#6b7280", marginTop: "4px" }}>
          {totalItems === 0
            ? "All clear — upload a receipt to get started."
            : `${totalItems} item${totalItems !== 1 ? "s" : ""} in stock`}
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
        {CATEGORIES.map((cat) => (
          <CategoryColumn
            key={cat}
            category={cat}
            items={items.filter((i) => i.category === cat)}
            highlightIds={highlightIds}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
