import type { Item } from "../types";

interface Props {
  item: Item;
  highlight: boolean;
  onToggle: (id: number, checked: boolean) => void;
  onDelete: (id: number) => void;
}

export default function ItemCard({ item, highlight, onToggle, onDelete }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "10px 14px",
        borderRadius: "8px",
        background: highlight ? "#fffde7" : "#fff",
        border: "1px solid #e5e7eb",
        marginBottom: "8px",
        transition: "background 0.4s",
      }}
    >
      <input
        type="checkbox"
        checked={item.checked}
        onChange={(e) => onToggle(item.id, e.target.checked)}
        style={{ width: "18px", height: "18px", cursor: "pointer", flexShrink: 0 }}
      />
      <span
        style={{
          flex: 1,
          fontSize: "15px",
          textDecoration: item.checked ? "line-through" : "none",
          color: item.checked ? "#9ca3af" : "#111827",
        }}
      >
        {item.name}
      </span>
      {item.quantity && (
        <span style={{ fontSize: "13px", color: "#6b7280", flexShrink: 0 }}>
          {item.quantity}
        </span>
      )}
      <button
        onClick={() => onDelete(item.id)}
        title="Remove item"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#d1d5db",
          fontSize: "16px",
          lineHeight: 1,
          padding: "0 2px",
          flexShrink: 0,
        }}
        onMouseOver={(e) => (e.currentTarget.style.color = "#ef4444")}
        onMouseOut={(e) => (e.currentTarget.style.color = "#d1d5db")}
      >
        ✕
      </button>
    </div>
  );
}
