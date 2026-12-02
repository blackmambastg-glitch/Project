import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { serviceApi } from "../api/serviceApi";

export const fetchServices = createAsyncThunk(
  "services/fetchServices",
  async (simulateError = false, { rejectWithValue }) => {
    try {
      return await serviceApi.getServices(simulateError);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to load service records.");
    }
  }
);

export const createBooking = createAsyncThunk(
  "services/createBooking",
  async (payload, { rejectWithValue }) => {
    try {
      return await serviceApi.createServiceBooking(payload);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to create service booking.");
    }
  }
);

export const updateServiceRecord = createAsyncThunk(
  "services/updateServiceRecord",
  async ({ id, patch }, { rejectWithValue }) => {
    try {
      return await serviceApi.updateService(id, patch);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to update service record.");
    }
  }
);

const initialState = {
  items: [],
  status: "idle",
  error: null,
  bookingStatus: "idle",
  bookingError: null,
  filters: {
    search: "",
    status: "ALL",
    branch: "ALL",
    serviceType: "ALL",
    sortBy: "date_desc",
  },
  page: 1,
  pageSize: 6,
};

const servicesSlice = createSlice({
  name: "services",
  initialState,
  reducers: {
    setSearch(state, action) {
      state.filters.search = action.payload;
      state.page = 1;
    },
    setStatusFilter(state, action) {
      state.filters.status = action.payload;
      state.page = 1;
    },
    setBranchFilter(state, action) {
      state.filters.branch = action.payload;
      state.page = 1;
    },
    setServiceTypeFilter(state, action) {
      state.filters.serviceType = action.payload;
      state.page = 1;
    },
    setSortBy(state, action) {
      state.filters.sortBy = action.payload;
      state.page = 1;
    },
    resetFilters(state) {
      state.filters = { ...initialState.filters };
      state.page = 1;
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    resetBookingState(state) {
      state.bookingStatus = "idle";
      state.bookingError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServices.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to fetch service records.";
      })
      .addCase(createBooking.pending, (state) => {
        state.bookingStatus = "loading";
        state.bookingError = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.bookingStatus = "succeeded";
        state.items.unshift(action.payload);
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.bookingStatus = "failed";
        state.bookingError = action.payload || "Booking failed.";
      })
      .addCase(updateServiceRecord.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const {
  setSearch,
  setStatusFilter,
  setBranchFilter,
  setServiceTypeFilter,
  setSortBy,
  resetFilters,
  setPage,
  resetBookingState,
} = servicesSlice.actions;

export const selectAllServices = (state) => state.services.items;
export const selectServiceFilters = (state) => state.services.filters;
export const selectCurrentPage = (state) => state.services.page;
export const selectPageSize = (state) => state.services.pageSize;

export const selectFilteredServices = createSelector(
  [selectAllServices, selectServiceFilters],
  (items, filters) => {
    const query = filters.search.trim().toLowerCase();

    const filtered = items.filter((item) => {
      const matchesSearch =
        !query ||
        item.vehicleModel.toLowerCase().includes(query) ||
        item.registration.toLowerCase().includes(query) ||
        item.ownerName.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);

      const matchesStatus = filters.status === "ALL" || item.status === filters.status;
      const matchesBranch = filters.branch === "ALL" || item.branch === filters.branch;
      const matchesType =
        filters.serviceType === "ALL" || item.serviceType === filters.serviceType;

      return matchesSearch && matchesStatus && matchesBranch && matchesType;
    });

    return [...filtered].sort((a, b) => {
      switch (filters.sortBy) {
        case "date_asc":
          return a.scheduledDate.localeCompare(b.scheduledDate);
        case "cost_desc":
          return b.estimatedCost - a.estimatedCost;
        case "cost_asc":
          return a.estimatedCost - b.estimatedCost;
        case "model_asc":
          return a.vehicleModel.localeCompare(b.vehicleModel);
        case "date_desc":
        default:
          return b.scheduledDate.localeCompare(a.scheduledDate);
      }
    });
  }
);

export const selectPaginatedServices = createSelector(
  [selectFilteredServices, selectCurrentPage, selectPageSize],
  (filtered, page, pageSize) => {
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      totalItems,
      totalPages,
      currentPage: safePage,
    };
  }
);

export default servicesSlice.reducer;
