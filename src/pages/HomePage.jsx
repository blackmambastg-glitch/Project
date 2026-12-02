import { Link } from "react-router-dom";
import { CalendarPlus, History, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { DELHI_BRANCHES, SERVICE_TYPES } from "../mocks/seedData";

export default function HomePage() {
  return (
    <div className="container">
      <section className="card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            background: "var(--primary-soft)",
            color: "var(--primary)",
            padding: "0.3rem 0.75rem",
            borderRadius: "999px",
            fontSize: "0.84rem",
            fontWeight: 700,
            marginBottom: "0.9rem",
          }}
        >
          <MapPin size={15} aria-hidden="true" />
          <span>Serving 6 Delhi NCR Two-Wheeler Hubs</span>
        </div>

        <h1 className="page-title" style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)" }}>
          Fast, Transparent Two-Wheeler Service Across Delhi
        </h1>
        <p className="page-subtitle" style={{ maxWidth: "60ch", marginTop: "0.65rem" }}>
          Book periodic maintenance, track live workshop progress, and access verified
          digital service histories for scooters and motorcycles at Rajdhani MotoCare.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.4rem" }}>
          <Link to="/book" className="btn btn-primary">
            <CalendarPlus size={18} aria-hidden="true" />
            <span>Book a Service</span>
          </Link>
          <Link to="/services" className="btn btn-secondary">
            <History size={18} aria-hidden="true" />
            <span>View Service History</span>
          </Link>
        </div>
      </section>

      <section aria-labelledby="packages-heading" style={{ marginBottom: "1.75rem" }}>
        <div className="page-header" style={{ marginBottom: "1rem" }}>
          <div>
            <h2 id="packages-heading" style={{ margin: 0, fontSize: "1.35rem" }}>
              Popular Service Packages
            </h2>
            <p className="page-subtitle">Upfront pricing with genuine OEM spares</p>
          </div>
        </div>

        <div className="grid-3">
          {SERVICE_TYPES.map((pkg) => (
            <article className="card" key={pkg.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    display: "inline-flex",
                    padding: "0.4rem",
                    borderRadius: "8px",
                    background: "var(--primary-soft)",
                    color: "var(--primary)",
                  }}
                >
                  <Wrench size={18} aria-hidden="true" />
                </span>
                <span style={{ fontWeight: 800, fontSize: "1.1rem" }}>
                  &#8377;{pkg.baseCost.toLocaleString("en-IN")}
                </span>
              </div>
              <h3 style={{ margin: "0.85rem 0 0.3rem", fontSize: "1.08rem" }}>{pkg.label}</h3>
              <p style={{ margin: "0 0 1rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                Estimated turnaround: {pkg.duration}
              </p>
              <Link to={`/book?type=${encodeURIComponent(pkg.id)}`} className="btn btn-secondary btn-sm">
                Select Package
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="branches-heading">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <ShieldCheck size={20} color="var(--primary)" aria-hidden="true" />
          <h2 id="branches-heading" style={{ margin: 0, fontSize: "1.2rem" }}>
            Authorized Delhi Service Centers
          </h2>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
          {DELHI_BRANCHES.map((branch) => (
            <Link
              key={branch}
              to={`/services?branch=${encodeURIComponent(branch)}`}
              className="btn btn-secondary btn-sm"
            >
              {branch}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
