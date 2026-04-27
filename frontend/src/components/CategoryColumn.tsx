import type { Item, Category } from "../types";
import ItemCard from "./ItemCard";

const LABELS: Record<Category, string> = {
  pantry: "Pantry",
  fridge: "Fridge",
  other: "Other",
};

const ICONS: Record<Category, string> = {
  pantry: "🥫",
  fridge: "🧊",
  other: "🧹",
};

const COLORS: Record<Category, string> = {
  pantry: "#d97706",
  fridge: "#2563eb",
  other: "#7c3aed",
};

interface Props {
  category: Category;
  items: Item[];
  highlightIds: number[];
  onToggle: (id: number, checked: boolean) => void;
  onDelete: (id: number) => void;
}

export default function CategoryColumn({
  category,
  items,
  highlightIds,
  onToggle,
  onDelete,
}: Props) {
  return (
    <div
      style={{
        background: "#f9fafb",
        borderRadius: "12px",
        padding: "20px",
        minHeight: "200px",
      }}
    >
      <h2
        style={{
          fontSize: "18px",
          fontWeight: 600,
          color: COLORS[category],
          marginBottom: "16px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span>{ICONS[category]}</span>
        {LABELS[category]}
        <span
          style={{
            marginLeft: "auto",
            fontSize: "13px",
            fontWeight: 400,
            color: "#9ca3af",
          }}
        >
          {items.length} item{items.length !== 1 ? "s" : ""}
        </span>
      </h2>
      {items.length === 0 ? (
        <p style={{ color: "#9ca3af", fontSize: "14px", textAlign: "center", marginTop: "40px" }}>
          Nothing here
        </p>
      ) : (
        items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            highlight={highlightIds.includes(item.id)}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))
      )}
    </div>
  );
}
