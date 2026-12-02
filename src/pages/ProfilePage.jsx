import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Plus, Trash2, User } from "lucide-react";
import {
  addVehicleToGarage,
  fetchProfile,
  removeVehicleFromGarage,
} from "../store/profileSlice";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "../components/StateFeedback";

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { data: profile, status, error } = useSelector((state) => state.profile);
  const [model, setModel] = useState("");
  const [registration, setRegistration] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchProfile());
    }
  }, [dispatch, status]);

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!model.trim() || !registration.trim()) {
      setFormError("Both vehicle model and registration number are required.");
      return;
    }
    setFormError("");
    await dispatch(
      addVehicleToGarage({
        model: model.trim(),
        registration: registration.trim().toUpperCase(),
        type: "Two-Wheeler",
        year: 2025,
        odometerKm: 500,
      })
    );
    setModel("");
    setRegistration("");
  };

  if (status === "loading") {
    return (
      <div className="container">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="container">
        <ErrorBanner message={error} onRetry={() => dispatch(fetchProfile())} />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Owner Profile &amp; Garage</h1>
          <p className="page-subtitle">Manage your registered Delhi two-wheelers</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: "start" }}>
        <section className="card" aria-labelledby="owner-card-title">
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", marginBottom: "1rem" }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "var(--primary-soft)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <User size={26} aria-hidden="true" />
            </div>
            <div>
              <h2 id="owner-card-title" style={{ margin: 0, fontSize: "1.2rem" }}>
                {profile.name}
              </h2>
              <span className="status-badge status-scheduled">{profile.membershipTier}</span>
            </div>
          </div>

          <dl style={{ display: "grid", gap: "0.65rem", margin: 0 }}>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Email</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{profile.email}</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Mobile</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{profile.phone}</dd>
            </div>
            <div>
              <dt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Home Hub</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{profile.preferredBranch}</dd>
            </div>
          </dl>

          <hr style={{ border: 0, borderTop: "1px solid var(--border)", margin: "1.25rem 0" }} />

          <form onSubmit={handleAddVehicle} noValidate style={{ display: "grid", gap: "0.75rem" }}>
            <h3 style={{ margin: 0, fontSize: "1rem" }}>Add Two-Wheeler to Garage</h3>
            <div className="field-group">
              <label htmlFor="garage-model" className="field-label">
                Model Name
              </label>
              <input
                id="garage-model"
                className="input"
                placeholder="e.g., TVS Ntorq 125"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              />
            </div>
            <div className="field-group">
              <label htmlFor="garage-reg" className="field-label">
                Registration Number
              </label>
              <input
                id="garage-reg"
                className="input"
                placeholder="DL-01-XY-9988"
                value={registration}
                onChange={(e) => setRegistration(e.target.value)}
              />
            </div>
            {formError && (
              <span className="error-text" role="alert">
                {formError}
              </span>
            )}
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={16} aria-hidden="true" />
              <span>Add Vehicle</span>
            </button>
          </form>
        </section>

        <section aria-labelledby="garage-list-title" style={{ display: "grid", gap: "1rem" }}>
          <h2 id="garage-list-title" style={{ margin: 0, fontSize: "1.2rem" }}>
            Registered Vehicles ({profile.vehicles.length})
          </h2>

          {profile.vehicles.length === 0 ? (
            <EmptyState
              title="Your garage is empty"
              description="Add a scooter or motorcycle using the form to track its service history."
            />
          ) : (
            profile.vehicles.map((veh) => (
              <article className="card" key={veh.id} style={{ display: "grid", gap: "0.85rem" }}>
                <ImageWithFallback src={veh.imageUrl} alt={veh.model} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.06rem" }}>{veh.model}</h3>
                    <p style={{ margin: "0.15rem 0 0", color: "var(--text-muted)", fontSize: "0.88rem" }}>
                      {veh.registration} &bull; {veh.odometerKm.toLocaleString("en-IN")} km
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Link to="/book" className="btn btn-secondary btn-sm">
                      Book
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      aria-label={`Remove ${veh.model}`}
                      onClick={() => dispatch(removeVehicleFromGarage(veh.id))}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
