/**
 * Theme type definitions
 */
export interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    backgroundSecondary: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    online: string;
    offline: string;
    degraded: string;
    unknown: string;
  };
  shadows: {
    small: string;
    medium: string;
    large: string;
  };
  borderRadius: {
    small: string;
    medium: string;
    large: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

/**
 * Dark theme (default)
 */
export const darkTheme: Theme = {
  name: 'Dark',
  colors: {
    primary: '#00d4ff',
    secondary: '#8b5cf6',
    background: '#0a0e27',
    backgroundSecondary: '#131835',
    surface: '#1e2139',
    text: '#ffffff',
    textSecondary: '#a0aec0',
    border: '#2d3748',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    online: '#10b981',
    offline: '#ef4444',
    degraded: '#f59e0b',
    unknown: '#6b7280',
  },
  shadows: {
    small: '0 1px 3px rgba(0, 0, 0, 0.3)',
    medium: '0 4px 6px rgba(0, 0, 0, 0.3)',
    large: '0 10px 15px rgba(0, 0, 0, 0.3)',
  },
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

/**
 * Light theme
 */
export const lightTheme: Theme = {
  name: 'Light',
  colors: {
    primary: '#0ea5e9',
    secondary: '#8b5cf6',
    background: '#f7fafc',
    backgroundSecondary: '#ffffff',
    surface: '#ffffff',
    text: '#1a202c',
    textSecondary: '#4a5568',
    border: '#e2e8f0',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    online: '#10b981',
    offline: '#ef4444',
    degraded: '#f59e0b',
    unknown: '#6b7280',
  },
  shadows: {
    small: '0 1px 3px rgba(0, 0, 0, 0.1)',
    medium: '0 4px 6px rgba(0, 0, 0, 0.1)',
    large: '0 10px 15px rgba(0, 0, 0, 0.1)',
  },
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

/**
 * Cyberpunk theme
 */
export const cyberpunkTheme: Theme = {
  name: 'Cyberpunk',
  colors: {
    primary: '#ff00ff',
    secondary: '#00ffff',
    background: '#000000',
    backgroundSecondary: '#0d0d0d',
    surface: '#1a1a1a',
    text: '#ffffff',
    textSecondary: '#b3b3b3',
    border: '#ff00ff',
    success: '#00ff00',
    warning: '#ffff00',
    error: '#ff0000',
    info: '#00ffff',
    online: '#00ff00',
    offline: '#ff0000',
    degraded: '#ffff00',
    unknown: '#808080',
  },
  shadows: {
    small: '0 0 5px rgba(255, 0, 255, 0.5)',
    medium: '0 0 10px rgba(255, 0, 255, 0.5)',
    large: '0 0 20px rgba(255, 0, 255, 0.5)',
  },
  borderRadius: {
    small: '0px',
    medium: '2px',
    large: '4px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

/**
 * Ocean theme
 */
export const oceanTheme: Theme = {
  name: 'Ocean',
  colors: {
    primary: '#0ea5e9',
    secondary: '#06b6d4',
    background: '#0c1e2e',
    backgroundSecondary: '#0f2942',
    surface: '#1a3a52',
    text: '#e0f2fe',
    textSecondary: '#bae6fd',
    border: '#164e63',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    online: '#34d399',
    offline: '#f87171',
    degraded: '#fbbf24',
    unknown: '#94a3b8',
  },
  shadows: {
    small: '0 1px 3px rgba(6, 182, 212, 0.2)',
    medium: '0 4px 6px rgba(6, 182, 212, 0.2)',
    large: '0 10px 15px rgba(6, 182, 212, 0.2)',
  },
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

/**
 * Forest theme
 */
export const forestTheme: Theme = {
  name: 'Forest',
  colors: {
    primary: '#10b981',
    secondary: '#34d399',
    background: '#064e3b',
    backgroundSecondary: '#065f46',
    surface: '#047857',
    text: '#ecfdf5',
    textSecondary: '#d1fae5',
    border: '#059669',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
    online: '#34d399',
    offline: '#f87171',
    degraded: '#fbbf24',
    unknown: '#94a3b8',
  },
  shadows: {
    small: '0 1px 3px rgba(16, 185, 129, 0.2)',
    medium: '0 4px 6px rgba(16, 185, 129, 0.2)',
    large: '0 10px 15px rgba(16, 185, 129, 0.2)',
  },
  borderRadius: {
    small: '4px',
    medium: '8px',
    large: '12px',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
};

/**
 * Available themes
 */
export const themes = {
  dark: darkTheme,
  light: lightTheme,
  cyberpunk: cyberpunkTheme,
  ocean: oceanTheme,
  forest: forestTheme,
};

export type ThemeName = keyof typeof themes;
