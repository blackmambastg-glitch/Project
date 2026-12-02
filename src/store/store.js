import { configureStore } from "@reduxjs/toolkit";
import servicesReducer from "./servicesSlice";
import profileReducer from "./profileSlice";

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      services: servicesReducer,
      profile: profileReducer,
    },
    preloadedState,
  });
}

export const store = createAppStore();
