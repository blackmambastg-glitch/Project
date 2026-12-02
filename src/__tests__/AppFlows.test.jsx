import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { createAppStore } from "../store/store";
import { INITIAL_SERVICES, INITIAL_USER_PROFILE } from "../mocks/seedData";
import App from "../App";

function createFetchMock(options = {}) {
  let services = JSON.parse(JSON.stringify(INITIAL_SERVICES));
  let profile = JSON.parse(JSON.stringify(INITIAL_USER_PROFILE));

  return jest.fn(async (url, init = {}) => {
    const path = String(url);
    const method = (init.method || "GET").toUpperCase();

    if (path.includes("simulateError=true") || options.forceError) {
      return {
        ok: false,
        status: 503,
        json: async () => ({ message: "Simulated Delhi service hub timeout." }),
      };
    }

    if (path.startsWith("/api/services/") && method === "GET") {
      const id = decodeURIComponent(path.split("/api/services/")[1]);
      const found = services.find((s) => s.id === id);
      return found
        ? { ok: true, status: 200, json: async () => found }
        : { ok: false, status: 404, json: async () => ({ message: "Not found" }) };
    }

    if (path.startsWith("/api/services/") && method === "PATCH") {
      const id = decodeURIComponent(path.split("/api/services/")[1]);
      const patch = JSON.parse(init.body);
      const idx = services.findIndex((s) => s.id === id);
      const updated = { ...services[idx], ...patch };
      services = services.map((s, i) => (i === idx ? updated : s));
      return { ok: true, status: 200, json: async () => updated };
    }

    if (path.startsWith("/api/services") && method === "POST") {
      const body = JSON.parse(init.body);
      const created = {
        id: "SRV-9999",
        status: "Scheduled",
        advisorName: "Rakesh Verma",
        imageUrl: null,
        checklist: [],
        ...body,
      };
      services = [created, ...services];
      return { ok: true, status: 201, json: async () => created };
    }

    if (path.startsWith("/api/services") && method === "GET") {
      return {
        ok: true,
        status: 200,
        json: async () => JSON.parse(JSON.stringify(services)),
      };
    }

    if (path === "/api/profile" && method === "GET") {
      return { ok: true, status: 200, json: async () => profile };
    }

    return { ok: false, status: 404, json: async () => ({ message: "Unknown endpoint" }) };
  });
}

function renderApp(initialEntries = ["/"]) {
  const store = createAppStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          <App />
        </MemoryRouter>
      </Provider>
    ),
  };
}

beforeEach(() => {
  global.fetch = createFetchMock();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("Rajdhani MotoCare User Flows", () => {
  test("renders home page with Delhi hubs and service packages", async () => {
    renderApp(["/"]);
    expect(
      await screen.findByRole("heading", { name: /Fast, Transparent Two-Wheeler Service/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Periodic Maintenance/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Karol Bagh/i })).toBeInTheDocument();
  });

  test("listing page supports search, empty state on Dwarka branch, and pagination", async () => {
    const user = userEvent.setup();
    renderApp(["/services"]);

    expect(await screen.findByText("Honda Activa 6G")).toBeInTheDocument();
    // Pagination is rendered (10 items, 6 per page => 2 pages)
    expect(screen.getByRole("button", { name: "2" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "2" }));
    expect(await screen.findByText("KTM Duke 250")).toBeInTheDocument();

    // Filter to Dwarka Sector 12 (seeded with 0 records) -> Empty state
    await user.selectOptions(screen.getByLabelText(/Delhi Branch/i), "Dwarka Sector 12");
    expect(await screen.findByText(/No matching service records/i)).toBeInTheDocument();

    // Reset filters
    await user.click(screen.getByRole("button", { name: /Reset All Filters/i }));
    expect(await screen.findByText("Honda Activa 6G")).toBeInTheDocument();
  });

  test("listing page displays accessible error banner and recovers on retry", async () => {
    const user = userEvent.setup();
    renderApp(["/services"]);

    expect(await screen.findByText("Honda Activa 6G")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Simulate API Error/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Simulated Delhi service hub timeout/i);

    await user.click(screen.getByRole("button", { name: /Retry/i }));
    expect(await screen.findByText("Honda Activa 6G")).toBeInTheDocument();
  });

  test("multi-step booking form validates inputs and submits a new booking", async () => {
    const user = userEvent.setup();
    renderApp(["/book"]);

    expect(await screen.findByRole("heading", { name: /Step 1: Vehicle & Delhi Branch/i })).toBeInTheDocument();

    // Try advancing empty -> shows accessible validation errors
    await user.click(screen.getByRole("button", { name: /Next Step/i }));
    expect(await screen.findByText(/Enter a valid Delhi registration/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Delhi Registration Number/i), "DL-01-XY-7788");
    await user.type(screen.getByLabelText(/Two-Wheeler Make & Model/i), "TVS Apache RTR 160");
    await user.click(screen.getByRole("button", { name: /Next Step/i }));

    expect(await screen.findByRole("heading", { name: /Step 2: Package & Schedule/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Next Step/i }));

    expect(await screen.findByRole("heading", { name: /Step 3: Owner Details & Review/i })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Owner Full Name/i), "Bharat Sharma");
    await user.type(screen.getByLabelText(/Mobile Number/i), "9811223344");
    await user.click(screen.getByRole("button", { name: /Confirm Booking/i }));

    expect(await screen.findByRole("heading", { name: /Service Booking Confirmed!/i })).toBeInTheDocument();
    expect(screen.getByText(/SRV-9999/i)).toBeInTheDocument();
  });

  test("admin console updates job status via mock API", async () => {
    const user = userEvent.setup();
    renderApp(["/admin"]);

    const statusSelect = await screen.findByLabelText(/Change status for SRV-1012/i);
    expect(statusSelect).toHaveValue("Scheduled");

    await user.selectOptions(statusSelect, "Completed");
    await waitFor(() => {
      expect(screen.getByLabelText(/Change status for SRV-1012/i)).toHaveValue("Completed");
    });
  });
});
