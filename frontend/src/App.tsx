import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { Toaster } from 'react-hot-toast';
import { store } from './store';
import { useAppSelector, useAppDispatch } from './store/hooks';
import { themes } from './styles/themes';
import { GlobalStyles } from './styles/GlobalStyles';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ConfigurationPage } from './pages/ConfigurationPage';
import { wsService } from './services/websocket';
import { updateNodeStatus, updateServiceStatus } from './store/slices/nodesSlice';
import type { StatusUpdateEvent } from './types';

/**
 * Main App content component
 */
const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentTheme = useAppSelector((state) => state.ui.currentTheme);
  const selectedView = useAppSelector((state) => state.ui.selectedView);

  // Connect to WebSocket and listen for updates
  useEffect(() => {
    wsService.connect();

    const handleStatusUpdate = (data: StatusUpdateEvent) => {
      if (data.serviceId) {
        dispatch(updateServiceStatus({
          nodeId: data.nodeId,
          serviceId: data.serviceId,
          status: data.status,
          responseTime: data.responseTime,
        }));
      } else {
        dispatch(updateNodeStatus({
          nodeId: data.nodeId,
          status: data.status,
          responseTime: data.responseTime,
        }));
      }
    };

    wsService.on('statusUpdate', handleStatusUpdate);

    return () => {
      wsService.off('statusUpdate', handleStatusUpdate);
      wsService.disconnect();
    };
  }, [dispatch]);

  return (
    <ThemeProvider theme={themes[currentTheme]}>
      <GlobalStyles theme={themes[currentTheme]} />
      <Layout>
        {selectedView === 'dashboard' ? <DashboardPage /> : <ConfigurationPage />}
      </Layout>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: themes[currentTheme].colors.surface,
            color: themes[currentTheme].colors.text,
            border: `1px solid ${themes[currentTheme].colors.border}`,
          },
        }}
      />
    </ThemeProvider>
  );
};

/**
 * Main App component with Redux Provider
 */
function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
