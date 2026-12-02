import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { SERVICE_STATUSES } from "../mocks/seedData";
import {
  fetchServices,
  selectAllServices,
  updateServiceRecord,
} from "../store/servicesSlice";
import { StatusBadge } from "../components/StatusBadge";
import { ErrorBanner, LoadingSkeleton } from "../components/StateFeedback";

export default function AdminPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectAllServices);
  const status = useSelector((state) => state.services.status);
  const error = useSelector((state) => state.services.error);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchServices(false));
    }
  }, [dispatch, status]);

  const counts = {
    total: items.length,
    scheduled: items.filter((i) => i.status === "Scheduled").length,
    inProgress: items.filter((i) => i.status === "In Progress").length,
    completed: items.filter((i) => i.status === "Completed").length,
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Service Advisor Admin Console</h1>
          <p className="page-subtitle">Manage live workshop job cards across Delhi branches</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => dispatch(fetchServices(false))}
        >
          Refresh Queue
        </button>
      </div>

      <section className="kpi-grid" aria-label="Workshop KPIs">
        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>Total Jobs</div>
          <div style={{ fontSize: "1.65rem", fontWeight: 800 }}>{counts.total}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>Scheduled</div>
          <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#1e40af" }}>{counts.scheduled}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>In Progress</div>
          <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#92400e" }}>{counts.inProgress}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>Completed</div>
          <div style={{ fontSize: "1.65rem", fontWeight: 800, color: "#166534" }}>{counts.completed}</div>
        </div>
      </section>

      {status === "failed" && (
        <ErrorBanner message={error} onRetry={() => dispatch(fetchServices(false))} />
      )}

      {status === "loading" ? (
        <LoadingSkeleton count={3} />
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Vehicle &amp; Reg</th>
                <th>Owner</th>
                <th>Branch</th>
                <th>Current Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((job) => (
                <tr key={job.id}>
                  <td>
                    <Link to={`/services/${job.id}`} style={{ fontWeight: 700 }}>
                      {job.id}
                    </Link>
                  </td>
                  <td className="truncate-text" style={{ maxWidth: 220 }}>
                    <strong>{job.vehicleModel}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{job.registration}</div>
                  </td>
                  <td className="truncate-text" style={{ maxWidth: 180 }}>
                    {job.ownerName}
                  </td>
                  <td>{job.branch}</td>
                  <td>
                    <StatusBadge status={job.status} />
                  </td>
                  <td>
                    <select
                      id={`status-${job.id}`}
                      aria-label={`Change status for ${job.id}`}
                      className="select"
                      style={{ minWidth: 140 }}
                      value={job.status}
                      onChange={(e) =>
                        dispatch(updateServiceRecord({ id: job.id, patch: { status: e.target.value } }))
                      }
                    >
                      {SERVICE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
