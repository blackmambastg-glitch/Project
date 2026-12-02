import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { DELHI_BRANCHES, SERVICE_TYPES } from "../mocks/seedData";
import { createBooking, resetBookingState } from "../store/servicesSlice";
import { ErrorBanner } from "../components/StateFeedback";

const TIME_SLOTS = ["09:30 AM", "11:00 AM", "01:00 PM", "03:00 PM", "04:30 PM"];
const STEPS = ["Vehicle & Branch", "Package & Schedule", "Owner & Confirm"];

function validateStep(step, data) {
  const errors = {};
  if (step === 1) {
    if (!data.registration.trim() || !/^DL-\d{2}-[A-Z]{1,2}-\d{4}$/i.test(data.registration.trim())) {
      errors.registration = "Enter a valid Delhi registration (e.g., DL-01-AB-4821).";
    }
    if (data.vehicleModel.trim().length < 3) {
      errors.vehicleModel = "Enter your two-wheeler model (at least 3 characters).";
    }
    if (!data.branch) {
      errors.branch = "Select a Delhi service center.";
    }
  }

  if (step === 2) {
    if (!data.serviceType) {
      errors.serviceType = "Choose a service package.";
    }
    if (!data.scheduledDate) {
      errors.scheduledDate = "Pick a preferred service date.";
    }
    if (!data.odometerKm || Number(data.odometerKm) < 0) {
      errors.odometerKm = "Enter a valid odometer reading in km.";
    }
  }

  if (step === 3) {
    if (data.ownerName.trim().length < 2) {
      errors.ownerName = "Enter the vehicle owner's full name.";
    }
    if (!/^\+?[\d\s-]{10,15}$/.test(data.ownerPhone.trim())) {
      errors.ownerPhone = "Enter a valid 10-digit mobile number.";
    }
  }
  return errors;
}

export default function BookServicePage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get("type");
  const validInitialType = SERVICE_TYPES.some((t) => t.id === initialType)
    ? initialType
    : SERVICE_TYPES[0].id;

  const bookingStatus = useSelector((state) => state.services.bookingStatus);
  const bookingError = useSelector((state) => state.services.bookingError);

  const [step, setStep] = useState(1);
  const [createdRecord, setCreatedRecord] = useState(null);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    registration: "",
    vehicleModel: "",
    branch: DELHI_BRANCHES[0],
    serviceType: validInitialType,
    scheduledDate: "2026-12-10",
    timeSlot: TIME_SLOTS[0],
    odometerKm: "8500",
    pickupDrop: false,
    ownerName: "",
    ownerPhone: "",
    notes: "",
  });

  const selectedPackage = SERVICE_TYPES.find((t) => t.id === formData.serviceType) || SERVICE_TYPES[0];

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleNext = () => {
    const stepErrors = validateStep(step, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((s) => s + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const stepErrors = validateStep(3, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const payload = {
      ...formData,
      registration: formData.registration.trim().toUpperCase(),
      odometerKm: Number(formData.odometerKm),
      estimatedCost: selectedPackage.baseCost + (formData.pickupDrop ? 199 : 0),
    };

    const result = await dispatch(createBooking(payload));
    if (createBooking.fulfilled.match(result)) {
      setCreatedRecord(result.payload);
    }
  };

  if (createdRecord) {
    return (
      <div className="container">
        <div className="card state-box" role="status">
          <CheckCircle2 size={46} color="#166534" aria-hidden="true" style={{ margin: "0 auto 0.75rem" }} />
          <h1 className="page-title">Service Booking Confirmed!</h1>
          <p style={{ color: "var(--text-muted)", maxWidth: "50ch", margin: "0.5rem auto 1.25rem" }}>
            Job Card <strong>{createdRecord.id}</strong> for{" "}
            <strong>{createdRecord.vehicleModel}</strong> ({createdRecord.registration}) is
            scheduled at <strong>{createdRecord.branch}</strong> on{" "}
            <strong>{createdRecord.scheduledDate}</strong> at{" "}
            <strong>{createdRecord.timeSlot}</strong>.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link to={`/services/${createdRecord.id}`} className="btn btn-primary">
              View Job Card
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setCreatedRecord(null);
                setStep(1);
                dispatch(resetBookingState());
              }}
            >
              Book Another Service
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: "820px" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Two-Wheeler Service</h1>
          <p className="page-subtitle">Schedule workshop or doorstep pickup across Delhi NCR</p>
        </div>
      </div>

      <ol className="stepper" aria-label="Booking progress">
        {STEPS.map((label, idx) => {
          const stepNum = idx + 1;
          const stateClass = step === stepNum ? "active" : step > stepNum ? "done" : "";
          return (
            <li
              key={label}
              className={`step-item ${stateClass}`}
              aria-current={step === stepNum ? "step" : undefined}
            >
              <span className="step-num">{stepNum}</span>
              <span>{label}</span>
            </li>
          );
        })}
      </ol>

      {bookingError && <ErrorBanner message={bookingError} />}

      <form className="card" onSubmit={handleSubmit} noValidate>
        {step === 1 && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Step 1: Vehicle &amp; Delhi Branch</h2>

            <div className="field-group">
              <label htmlFor="reg-input" className="field-label">
                Delhi Registration Number
              </label>
              <input
                id="reg-input"
                type="text"
                className="input"
                placeholder="DL-01-AB-4821"
                value={formData.registration}
                onChange={(e) => updateField("registration", e.target.value)}
                aria-invalid={Boolean(errors.registration)}
                aria-describedby={errors.registration ? "reg-error" : undefined}
              />
              {errors.registration && (
                <span id="reg-error" className="error-text" role="alert">
                  {errors.registration}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="model-input" className="field-label">
                Two-Wheeler Make &amp; Model
              </label>
              <input
                id="model-input"
                type="text"
                className="input"
                placeholder="e.g., Honda Activa 6G / Royal Enfield Classic 350"
                value={formData.vehicleModel}
                onChange={(e) => updateField("vehicleModel", e.target.value)}
                aria-invalid={Boolean(errors.vehicleModel)}
                aria-describedby={errors.vehicleModel ? "model-error" : undefined}
              />
              {errors.vehicleModel && (
                <span id="model-error" className="error-text" role="alert">
                  {errors.vehicleModel}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="branch-select" className="field-label">
                Preferred Delhi Branch
              </label>
              <select
                id="branch-select"
                className="select"
                value={formData.branch}
                onChange={(e) => updateField("branch", e.target.value)}
              >
                {DELHI_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Step 2: Package &amp; Schedule</h2>

            <div className="field-group">
              <label htmlFor="package-select" className="field-label">
                Service Package
              </label>
              <select
                id="package-select"
                className="select"
                value={formData.serviceType}
                onChange={(e) => updateField("serviceType", e.target.value)}
              >
                {SERVICE_TYPES.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.label} — ₹{pkg.baseCost} ({pkg.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label htmlFor="date-input" className="field-label">
                  Preferred Date
                </label>
                <input
                  id="date-input"
                  type="date"
                  className="input"
                  value={formData.scheduledDate}
                  onChange={(e) => updateField("scheduledDate", e.target.value)}
                  aria-invalid={Boolean(errors.scheduledDate)}
                  aria-describedby={errors.scheduledDate ? "date-error" : undefined}
                />
                {errors.scheduledDate && (
                  <span id="date-error" className="error-text" role="alert">
                    {errors.scheduledDate}
                  </span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="slot-select" className="field-label">
                  Time Slot
                </label>
                <select
                  id="slot-select"
                  className="select"
                  value={formData.timeSlot}
                  onChange={(e) => updateField("timeSlot", e.target.value)}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="odo-input" className="field-label">
                Current Odometer (km)
              </label>
              <input
                id="odo-input"
                type="number"
                className="input"
                value={formData.odometerKm}
                onChange={(e) => updateField("odometerKm", e.target.value)}
                aria-invalid={Boolean(errors.odometerKm)}
                aria-describedby={errors.odometerKm ? "odo-error" : undefined}
              />
              {errors.odometerKm && (
                <span id="odo-error" className="error-text" role="alert">
                  {errors.odometerKm}
                </span>
              )}
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={formData.pickupDrop}
                onChange={(e) => updateField("pickupDrop", e.target.checked)}
              />
              <span>Add Delhi Doorstep Pickup &amp; Drop (+₹199)</span>
            </label>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: "grid", gap: "1rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Step 3: Owner Details &amp; Review</h2>

            <div className="grid-2">
              <div className="field-group">
                <label htmlFor="owner-name" className="field-label">
                  Owner Full Name
                </label>
                <input
                  id="owner-name"
                  type="text"
                  className="input"
                  placeholder="Aarav Malhotra"
                  value={formData.ownerName}
                  onChange={(e) => updateField("ownerName", e.target.value)}
                  aria-invalid={Boolean(errors.ownerName)}
                  aria-describedby={errors.ownerName ? "owner-name-error" : undefined}
                />
                {errors.ownerName && (
                  <span id="owner-name-error" className="error-text" role="alert">
                    {errors.ownerName}
                  </span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="owner-phone" className="field-label">
                  Mobile Number
                </label>
                <input
                  id="owner-phone"
                  type="tel"
                  className="input"
                  placeholder="+91 98112 45678"
                  value={formData.ownerPhone}
                  onChange={(e) => updateField("ownerPhone", e.target.value)}
                  aria-invalid={Boolean(errors.ownerPhone)}
                  aria-describedby={errors.ownerPhone ? "owner-phone-error" : undefined}
                />
                {errors.ownerPhone && (
                  <span id="owner-phone-error" className="error-text" role="alert">
                    {errors.ownerPhone}
                  </span>
                )}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="notes-input" className="field-label">
                Additional Notes (Optional)
              </label>
              <textarea
                id="notes-input"
                className="textarea"
                rows={3}
                placeholder="Any specific noise, brake issue, or request..."
                value={formData.notes}
                onChange={(e) => updateField("notes", e.target.value)}
              />
            </div>

            <div
              style={{
                background: "var(--surface-subtle)",
                padding: "1rem",
                borderRadius: "8px",
                border: "1px solid var(--border)",
              }}
            >
              <strong>Booking Summary:</strong> {formData.vehicleModel} ({formData.registration}) &bull;{" "}
              {selectedPackage.label} at {formData.branch} on {formData.scheduledDate} ({formData.timeSlot}) &bull;{" "}
              <strong>
                Total Est: &#8377;
                {(selectedPackage.baseCost + (formData.pickupDrop ? 199 : 0)).toLocaleString("en-IN")}
              </strong>
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "1.5rem",
            paddingTop: "1rem",
            borderTop: "1px solid var(--border)",
          }}
        >
          {step > 1 ? (
            <button type="button" className="btn btn-secondary" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 3 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next Step
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={bookingStatus === "loading"}>
              {bookingStatus === "loading" ? "Submitting..." : "Confirm Booking"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
