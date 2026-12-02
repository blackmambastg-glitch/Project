import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { serviceApi } from "../api/serviceApi";

export const fetchProfile = createAsyncThunk(
  "profile/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await serviceApi.getProfile();
    } catch (err) {
      return rejectWithValue(err.message || "Failed to load profile.");
    }
  }
);

export const addVehicleToGarage = createAsyncThunk(
  "profile/addVehicle",
  async (vehicle, { rejectWithValue }) => {
    try {
      return await serviceApi.addVehicle(vehicle);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to add vehicle.");
    }
  }
);

export const removeVehicleFromGarage = createAsyncThunk(
  "profile/removeVehicle",
  async (vehicleId, { rejectWithValue }) => {
    try {
      return await serviceApi.removeVehicle(vehicleId);
    } catch (err) {
      return rejectWithValue(err.message || "Failed to remove vehicle.");
    }
  }
);

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    data: null,
    status: "idle",
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unable to load profile.";
      })
      .addCase(addVehicleToGarage.fulfilled, (state, action) => {
        if (state.data) {
          state.data.vehicles.push(action.payload);
        }
      })
      .addCase(removeVehicleFromGarage.fulfilled, (state, action) => {
        if (state.data) {
          state.data.vehicles = state.data.vehicles.filter(
            (v) => v.id !== action.payload.deletedId
          );
        }
      });
  },
});

export default profileSlice.reducer;
