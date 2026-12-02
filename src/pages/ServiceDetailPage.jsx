import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckSquare, Square } from "lucide-react";
import { serviceApi } from "../api/serviceApi";
import { StatusBadge } from "../components/StatusBadge";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { ErrorBanner, LoadingSkeleton } from "../components/StateFeedback";

export default function ServiceDetailPage() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    serviceApi
      .getServiceById(id)
      .then((data) => {
        if (active) setRecord(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Could not load service record.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="container">
        <ErrorBanner message={error || "Service record not found."} />
        <Link to="/services" className="btn btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Service History</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/services" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Service History</span>
        </Link>
      </div>

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>
              Job Card {record.id} &bull; {record.registration}
            </span>
            <h1 className="page-title truncate-text" style={{ marginTop: "0.2rem" }}>
              {record.vehicleModel}
            </h1>
          </div>
          <StatusBadge status={record.status} />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <ImageWithFallback src={record.imageUrl} alt={record.vehicleModel} />
          <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1.1rem" }}>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Owner</dt>
              <dd className="truncate-text" style={{ margin: 0, fontWeight: 700 }}>{record.ownerName}</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Delhi Branch</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{record.branch}</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Scheduled</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>
                {record.scheduledDate} ({record.timeSlot})
              </dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Service Advisor</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{record.advisorName}</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Odometer</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{record.odometerKm.toLocaleString("en-IN")} km</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Estimated Bill</dt>
              <dd style={{ margin: 0, fontWeight: 800, color: "var(--primary)" }}>
                &#8377;{record.estimatedCost.toLocaleString("en-IN")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card">
          <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.15rem" }}>Inspection Checklist &amp; Notes</h2>
          <p style={{ color: "var(--text-muted)", margin: "0 0 1rem" }}>
            {record.notes || "No additional notes provided."}
          </p>

          {record.checklist && record.checklist.length > 0 ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.6rem" }}>
              {record.checklist.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    padding: "0.65rem 0.8rem",
                    borderRadius: "8px",
                    background: "var(--surface-subtle)",
                  }}
                >
                  {item.done ? (
                    <CheckSquare size={18} color="#166534" aria-hidden="true" />
                  ) : (
                    <Square size={18} color="#475569" aria-hidden="true" />
                  )}
                  <span>{item.item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>No checklist items recorded for this job.</p>
          )}
        </div>
      </div>
    </div>
  );
}
