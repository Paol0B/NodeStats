import React, { useEffect } from 'react';
import styled from 'styled-components';
import { FiServer, FiActivity, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchSummary } from '../../store/slices/dashboardSlice';
import { Card, Grid } from '../common/StyledComponents';

const StatsGrid = styled(Grid)`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const StatCard = styled(Card)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.lg};
`;

const StatIcon = styled.div<{ color: string }>`
  width: 50px;
  height: 50px;
  border-radius: ${({ theme }) => theme.borderRadius.medium};
  background: ${({ color }) => color}20;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ color }) => color};
`;

const StatInfo = styled.div`
  flex: 1;
`;

const StatLabel = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 4px;
`;

const StatValue = styled.div`
  font-size: 28px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
`;

/**
 * Dashboard statistics component
 */
export const DashboardStats: React.FC = () => {
  const dispatch = useAppDispatch();
  const summary = useAppSelector((state) => state.dashboard.summary);

  useEffect(() => {
    dispatch(fetchSummary());
    const interval = setInterval(() => {
      dispatch(fetchSummary());
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, [dispatch]);

  if (!summary) {
    return null;
  }

  return (
    <StatsGrid columns={4} gap="16px">
      <StatCard>
        <StatIcon color="#00d4ff">
          <FiServer size={24} />
        </StatIcon>
        <StatInfo>
          <StatLabel>Total Nodes</StatLabel>
          <StatValue>{summary.totalNodes}</StatValue>
        </StatInfo>
      </StatCard>

      <StatCard>
        <StatIcon color="#10b981">
          <FiCheckCircle size={24} />
        </StatIcon>
        <StatInfo>
          <StatLabel>Online</StatLabel>
          <StatValue>{summary.onlineNodes}</StatValue>
        </StatInfo>
      </StatCard>

      <StatCard>
        <StatIcon color="#ef4444">
          <FiAlertTriangle size={24} />
        </StatIcon>
        <StatInfo>
          <StatLabel>Offline</StatLabel>
          <StatValue>{summary.offlineNodes}</StatValue>
        </StatInfo>
      </StatCard>

      <StatCard>
        <StatIcon color="#f59e0b">
          <FiActivity size={24} />
        </StatIcon>
        <StatInfo>
          <StatLabel>Degraded</StatLabel>
          <StatValue>{summary.degradedNodes}</StatValue>
        </StatInfo>
      </StatCard>
    </StatsGrid>
  );
};
