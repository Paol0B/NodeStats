import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ThemeName } from '../../styles/themes';

interface UIState {
  currentTheme: ThemeName;
  sidebarOpen: boolean;
  selectedView: 'dashboard' | 'configuration';
}

const initialState: UIState = {
  currentTheme: (localStorage.getItem('theme') as ThemeName) || 'dark',
  sidebarOpen: true,
  selectedView: 'dashboard',
};

/**
 * UI slice
 */
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeName>) => {
      state.currentTheme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSelectedView: (state, action: PayloadAction<'dashboard' | 'configuration'>) => {
      state.selectedView = action.payload;
    },
  },
});

export const { setTheme, toggleSidebar, setSelectedView } = uiSlice.actions;
export default uiSlice.reducer;
