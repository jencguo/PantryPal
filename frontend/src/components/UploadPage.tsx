import { useCallback, useState } from "react";
import { uploadReceipt } from "../api";
import type { Item } from "../types";

interface Props {
  onDone: (items: Item[]) => void;
}

export default function UploadPage({ onDone }: Props) {
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setStatus("uploading");
      setErrorMsg("");
      try {
        const items = await uploadReceipt(file);
        onDone(items);
      } catch (e: unknown) {
        setStatus("error");
        setErrorMsg(e instanceof Error ? e.message : "Something went wrong");
      }
    },
    [onDone]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div style={{ maxWidth: "520px", margin: "60px auto", padding: "0 24px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 700, color: "#111827", marginBottom: "8px" }}>
        Upload Receipt
      </h1>
      <p style={{ color: "#6b7280", marginBottom: "32px" }}>
        Take a photo of your grocery receipt and Claude will extract the items automatically.
      </p>

      {status === "uploading" ? (
        <div
          style={{
            border: "2px dashed #d1d5db",
            borderRadius: "12px",
            padding: "60px 40px",
            textAlign: "center",
            background: "#f9fafb",
          }}
        >
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>⏳</div>
          <p style={{ color: "#6b7280", fontSize: "16px" }}>
            Scanning receipt with Claude…
          </p>
          <p style={{ color: "#9ca3af", fontSize: "13px", marginTop: "8px" }}>
            This usually takes 3–8 seconds
          </p>
        </div>
      ) : (
        <label
          onDrop={onDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          style={{
            display: "block",
            border: dragOver ? "2px solid #2563eb" : "2px dashed #d1d5db",
            borderRadius: "12px",
            padding: "60px 40px",
            textAlign: "center",
            cursor: "pointer",
            background: dragOver ? "#eff6ff" : "#f9fafb",
            transition: "all 0.2s",
          }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={onInputChange}
            style={{ display: "none" }}
          />
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🧾</div>
          <p style={{ color: "#374151", fontSize: "16px", fontWeight: 500 }}>
            Drag & drop your receipt here
          </p>
          <p style={{ color: "#9ca3af", fontSize: "14px", marginTop: "6px" }}>
            or click to select a file
          </p>
          <p style={{ color: "#d1d5db", fontSize: "12px", marginTop: "12px" }}>
            JPEG · PNG · WebP · GIF
          </p>
        </label>
      )}

      {status === "error" && (
        <div
          style={{
            marginTop: "16px",
            padding: "12px 16px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            color: "#b91c1c",
            fontSize: "14px",
          }}
        >
          {errorMsg}
        </div>
      )}
    </div>
  );
}
