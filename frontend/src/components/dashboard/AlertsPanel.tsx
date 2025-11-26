import React, { useEffect } from 'react';
import styled from 'styled-components';
import { FiAlertCircle, FiXCircle, FiCheckCircle } from 'react-icons/fi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAlerts } from '../../store/slices/dashboardSlice';
import { Card } from '../common/StyledComponents';

const AlertsCard = styled(Card)`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const AlertsHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.text};
  font-size: 18px;
  font-weight: 600;
`;

const AlertsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const AlertItem = styled.div<{ severity: string }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.backgroundSecondary};
  border-radius: ${({ theme }) => theme.borderRadius.small};
  border-left: 4px solid ${({ theme, severity }) => {
    switch (severity) {
      case 'critical':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      default:
        return theme.colors.info;
    }
  }};
`;

const AlertIcon = styled.div<{ severity: string }>`
  color: ${({ theme, severity }) => {
    switch (severity) {
      case 'critical':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      default:
        return theme.colors.info;
    }
  }};
`;

const AlertInfo = styled.div`
  flex: 1;
`;

const AlertTitle = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 4px;
`;

const AlertDetails = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const NoAlerts = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xl};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

/**
 * Alerts panel component
 */
export const AlertsPanel: React.FC = () => {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector((state) => state.dashboard.alerts);

  useEffect(() => {
    dispatch(fetchAlerts());
    const interval = setInterval(() => {
      dispatch(fetchAlerts());
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [dispatch]);

  return (
    <AlertsCard>
      <AlertsHeader>
        <FiAlertCircle size={22} />
        Active Alerts ({alerts.length})
      </AlertsHeader>

      {alerts.length === 0 ? (
        <NoAlerts>
          <FiCheckCircle size={48} style={{ marginBottom: '8px', opacity: 0.5 }} />
          <div>No active alerts - all systems operational</div>
        </NoAlerts>
      ) : (
        <AlertsList>
          {alerts.map((alert) => (
            <AlertItem key={alert.nodeId} severity={alert.severity}>
              <AlertIcon severity={alert.severity}>
                {alert.severity === 'critical' ? <FiXCircle size={20} /> : <FiAlertCircle size={20} />}
              </AlertIcon>
              <AlertInfo>
                <AlertTitle>{alert.nodeName}</AlertTitle>
                <AlertDetails>
                  Status: {alert.status.toUpperCase()} • Type: {alert.type}
                  {alert.lastCheck && (
                    <>
                      {' '}• Last check: {new Date(alert.lastCheck).toLocaleTimeString()}
                    </>
                  )}
                </AlertDetails>
              </AlertInfo>
            </AlertItem>
          ))}
        </AlertsList>
      )}
    </AlertsCard>
  );
};
