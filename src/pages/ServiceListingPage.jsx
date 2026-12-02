import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { Calendar, MapPin, Search } from "lucide-react";
import { DELHI_BRANCHES, SERVICE_STATUSES, SERVICE_TYPES } from "../mocks/seedData";
import {
  fetchServices,
  resetFilters,
  selectPaginatedServices,
  selectServiceFilters,
  setBranchFilter,
  setPage,
  setSearch,
  setServiceTypeFilter,
  setSortBy,
  setStatusFilter,
} from "../store/servicesSlice";
import { StatusBadge } from "../components/StatusBadge";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { EmptyState, ErrorBanner, LoadingSkeleton } from "../components/StateFeedback";
import { Pagination } from "../components/Pagination";

export default function ServiceListingPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const status = useSelector((state) => state.services.status);
  const error = useSelector((state) => state.services.error);
  const filters = useSelector(selectServiceFilters);
  const { items, totalItems, totalPages, currentPage } = useSelector(selectPaginatedServices);

  useEffect(() => {
    const branchParam = searchParams.get("branch");
    if (branchParam && DELHI_BRANCHES.includes(branchParam)) {
      dispatch(setBranchFilter(branchParam));
    }
  }, [dispatch, searchParams]);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchServices(false));
    }
  }, [dispatch, status]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Service History &amp; Active Bookings</h1>
          <p className="page-subtitle">
            {totalItems} {totalItems === 1 ? "record" : "records"} across Delhi workshops
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => dispatch(fetchServices(true))}
          >
            Simulate API Error
          </button>
          <Link to="/book" className="btn btn-primary btn-sm">
            + New Booking
          </Link>
        </div>
      </div>

      {/* Search, Filters & Sort */}
      <section className="card" aria-label="Filter and search service records" style={{ marginBottom: "1.25rem" }}>
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <div className="field-group">
            <label htmlFor="service-search" className="field-label">
              Search Model, Reg No, or Owner
            </label>
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                aria-hidden="true"
                style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}
              />
              <input
                id="service-search"
                type="search"
                className="input"
                style={{ paddingLeft: "2rem" }}
                placeholder="e.g. DL-01, Activa, Aarav..."
                value={filters.search}
                onChange={(e) => dispatch(setSearch(e.target.value))}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="filter-status" className="field-label">
              Status
            </label>
            <select
              id="filter-status"
              className="select"
              value={filters.status}
              onChange={(e) => dispatch(setStatusFilter(e.target.value))}
            >
              <option value="ALL">All Statuses</option>
              {SERVICE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="filter-branch" className="field-label">
              Delhi Branch
            </label>
            <select
              id="filter-branch"
              className="select"
              value={filters.branch}
              onChange={(e) => dispatch(setBranchFilter(e.target.value))}
            >
              <option value="ALL">All Branches</option>
              {DELHI_BRANCHES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="filter-type" className="field-label">
              Service Type
            </label>
            <select
              id="filter-type"
              className="select"
              value={filters.serviceType}
              onChange={(e) => dispatch(setServiceTypeFilter(e.target.value))}
            >
              <option value="ALL">All Packages</option>
              {SERVICE_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="sort-by" className="field-label">
              Sort By
            </label>
            <select
              id="sort-by"
              className="select"
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="cost_desc">Cost: High to Low</option>
              <option value="cost_asc">Cost: Low to High</option>
              <option value="model_asc">Vehicle Model (A-Z)</option>
            </select>
          </div>
        </div>
      </section>

      {status === "failed" && (
        <ErrorBanner message={error} onRetry={() => dispatch(fetchServices(false))} />
      )}

      {status === "loading" && <LoadingSkeleton count={6} />}

      {status === "succeeded" && items.length === 0 && (
        <EmptyState
          title="No matching service records"
          description="Try clearing your search query or switching the Delhi branch filter (e.g. Dwarka Sector 12 currently has 0 bookings)."
          actionLabel="Reset All Filters"
          onAction={() => dispatch(resetFilters())}
        />
      )}

      {status === "succeeded" && items.length > 0 && (
        <>
          <div className="grid-3">
            {items.map((record) => (
              <article className="card" key={record.id} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <ImageWithFallback src={record.imageUrl} alt={`${record.vehicleModel} preview`} />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-muted)" }}>
                    {record.id} &bull; {record.registration}
                  </span>
                  <StatusBadge status={record.status} />
                </div>

                <h2 className="truncate-text" style={{ margin: 0, fontSize: "1.08rem" }}>
                  {record.vehicleModel}
                </h2>

                <p className="truncate-text" style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-muted)" }}>
                  Owner: <strong>{record.ownerName}</strong>
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <MapPin size={14} aria-hidden="true" />
                    {record.branch}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <Calendar size={14} aria-hidden="true" />
                    {record.scheduledDate}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: "0.75rem",
                    borderTop: "1px solid var(--border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontWeight: 800 }}>
                    &#8377;{record.estimatedCost.toLocaleString("en-IN")}
                  </span>
                  <Link to={`/services/${record.id}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => dispatch(setPage(nextPage))}
          />
        </>
      )}
    </div>
  );
}
