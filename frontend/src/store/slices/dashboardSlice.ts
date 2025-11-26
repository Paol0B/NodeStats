import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { dashboardAPI } from '../../services/api';
import type { DashboardSummary, Alert } from '../../types';

interface DashboardState {
  summary: DashboardSummary | null;
  alerts: Alert[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  alerts: [],
  loading: false,
  error: null,
};

/**
 * Async thunks
 */
export const fetchSummary = createAsyncThunk('dashboard/fetchSummary', async () => {
  return await dashboardAPI.getSummary();
});

export const fetchAlerts = createAsyncThunk('dashboard/fetchAlerts', async () => {
  return await dashboardAPI.getAlerts();
});

/**
 * Dashboard slice
 */
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch summary
      .addCase(fetchSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(fetchSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch summary';
      })
      // Fetch alerts
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.alerts = action.payload;
      });
  },
});

export const { clearError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
