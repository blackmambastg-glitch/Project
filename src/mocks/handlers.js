import { http, HttpResponse, delay } from "msw";
import { INITIAL_SERVICES, INITIAL_USER_PROFILE } from "./seedData";

const STORAGE_KEYS = {
  SERVICES: "motocare_services_v1",
  PROFILE: "motocare_profile_v1",
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export const handlers = [
  http.get("/api/services", async ({ request }) => {
    await delay(180);
    const url = new URL(request.url);
    if (url.searchParams.get("simulateError") === "true") {
      return HttpResponse.json(
        { message: "Simulated Delhi service hub timeout. Please retry." },
        { status: 503 }
      );
    }

    const services = readStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    return HttpResponse.json(services);
  }),

  http.get("/api/services/:id", async ({ params }) => {
    await delay(120);
    const services = readStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    const found = services.find((item) => item.id === params.id);
    if (!found) {
      return HttpResponse.json({ message: "Service record not found" }, { status: 404 });
    }
    return HttpResponse.json(found);
  }),

  http.post("/api/services", async ({ request }) => {
    await delay(200);
    const body = await request.json();
    const services = readStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    const nextNumber = 1015 + services.length;
    const newRecord = {
      id: `SRV-${nextNumber}`,
      status: "Scheduled",
      advisorName: "Rakesh Verma",
      imageUrl: null,
      checklist: [
        { item: "Initial 15-Point Inspection", done: false },
        { item: `${body.serviceType} Package`, done: false },
      ],
      ...body,
    };
    const updated = [newRecord, ...services];
    writeStorage(STORAGE_KEYS.SERVICES, updated);
    return HttpResponse.json(newRecord, { status: 201 });
  }),

  http.patch("/api/services/:id", async ({ params, request }) => {
    await delay(140);
    const patch = await request.json();
    const services = readStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
    const idx = services.findIndex((item) => item.id === params.id);
    if (idx === -1) {
      return HttpResponse.json({ message: "Service record not found" }, { status: 404 });
    }
    const updatedItem = { ...services[idx], ...patch };
    services[idx] = updatedItem;
    writeStorage(STORAGE_KEYS.SERVICES, services);
    return HttpResponse.json(updatedItem);
  }),

  http.get("/api/profile", async () => {
    await delay(120);
    const profile = readStorage(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE);
    return HttpResponse.json(profile);
  }),

  http.post("/api/profile/vehicles", async ({ request }) => {
    await delay(150);
    const vehicle = await request.json();
    const profile = readStorage(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE);
    const newVehicle = {
      id: `veh-${Date.now()}`,
      imageUrl: null,
      ...vehicle,
    };
    profile.vehicles = [...profile.vehicles, newVehicle];
    writeStorage(STORAGE_KEYS.PROFILE, profile);
    return HttpResponse.json(newVehicle, { status: 201 });
  }),

  http.delete("/api/profile/vehicles/:id", async ({ params }) => {
    await delay(120);
    const profile = readStorage(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE);
    profile.vehicles = profile.vehicles.filter((v) => v.id !== params.id);
    writeStorage(STORAGE_KEYS.PROFILE, profile);
    return HttpResponse.json({ deletedId: params.id });
  }),
];
