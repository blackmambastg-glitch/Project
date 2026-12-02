import { useState } from "react";
import { Bike } from "lucide-react";

export function ImageWithFallback({ src, alt, className = "vehicle-thumb" }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={className} role="img" aria-label={alt || "Two-wheeler placeholder"}>
        <div style={{ textAlign: "center", color: "#475569", padding: "0.75rem" }}>
          <Bike size={40} strokeWidth={1.6} aria-hidden="true" />
          <div style={{ fontSize: "0.78rem", marginTop: "0.25rem", fontWeight: 600 }}>
            Two-Wheeler Preview
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <img src={src} alt={alt} onError={() => setHasError(true)} loading="lazy" />
    </div>
  );
}
