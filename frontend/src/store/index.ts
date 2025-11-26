import { configureStore } from '@reduxjs/toolkit';
import nodesReducer from './slices/nodesSlice';
import dashboardReducer from './slices/dashboardSlice';
import uiReducer from './slices/uiSlice';

/**
 * Redux store configuration
 */
export const store = configureStore({
  reducer: {
    nodes: nodesReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
