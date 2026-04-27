import { useState } from "react";
import UploadPage from "./components/UploadPage";
import ItemsPage from "./components/ItemsPage";
import type { Item } from "./types";

type View = "items" | "upload";

export default function App() {
  const [view, setView] = useState<View>("items");
  const [highlightIds, setHighlightIds] = useState<number[]>([]);

  const handleUploadDone = (items: Item[]) => {
    setHighlightIds(items.map((i) => i.id));
    setView("items");
    setTimeout(() => setHighlightIds([]), 5000);
  };

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, sans-serif", minHeight: "100vh", background: "#ffffff" }}>
      <header
        style={{
          borderBottom: "1px solid #e5e7eb",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "60px",
          position: "sticky",
          top: 0,
          background: "#fff",
          zIndex: 10,
        }}
      >
        <button
          onClick={() => setView("items")}
          style={{
            background: "none",
            border: "none",
            fontSize: "18px",
            fontWeight: 700,
            cursor: "pointer",
            color: "#111827",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: 0,
          }}
        >
          🥡 Pantry Tracker
        </button>
        <button
          onClick={() => setView("upload")}
          style={{
            background: view === "upload" ? "#1d4ed8" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            padding: "8px 18px",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          + Add Receipt
        </button>
      </header>

      <main>
        {view === "upload" ? (
          <UploadPage onDone={handleUploadDone} />
        ) : (
          <ItemsPage highlightIds={highlightIds} />
        )}
      </main>
    </div>
  );
}
