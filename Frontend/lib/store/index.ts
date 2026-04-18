"use client";

import { configureStore } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import platformReducer from "./platform-slice";

const persistConfig = {
  key: "helplytics-platform-v2",
  storage,
  whitelist: ["authToken", "currentUserId", "users", "requests", "messages", "notifications"],
};

const persistedPlatformReducer = persistReducer(persistConfig, platformReducer);

export const store = configureStore({
  reducer: {
    platform: persistedPlatformReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
