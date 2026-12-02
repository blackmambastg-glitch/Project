async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) message = errBody.message;
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }

  return response.json();
}

export const serviceApi = {
  getServices: (simulateError = false) =>
    requestJson(`/api/services${simulateError ? "?simulateError=true" : ""}`),
  getServiceById: (id) => requestJson(`/api/services/${encodeURIComponent(id)}`),
  createServiceBooking: (payload) =>
    requestJson("/api/services", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateService: (id, patch) =>
    requestJson(`/api/services/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  getProfile: () => requestJson("/api/profile"),
  addVehicle: (vehicle) =>
    requestJson("/api/profile/vehicles", {
      method: "POST",
      body: JSON.stringify(vehicle),
    }),
  removeVehicle: (id) =>
    requestJson(`/api/profile/vehicles/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
