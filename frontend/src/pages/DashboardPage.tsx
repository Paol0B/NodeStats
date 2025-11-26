import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useAppDispatch } from '../store/hooks';
import { fetchNodes } from '../store/slices/nodesSlice';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { AlertsPanel } from '../components/dashboard/AlertsPanel';
import { NodeMap } from '../components/dashboard/NodeMap';
import { Container } from '../components/common/StyledComponents';

const PageContainer = styled(Container)`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  font-size: 20px;
  font-weight: 600;
`;

/**
 * Main Dashboard page
 */
export const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchNodes());
  }, [dispatch]);

  return (
    <PageContainer>
      <DashboardStats />
      <AlertsPanel />
      
      <SectionTitle>Infrastructure Map</SectionTitle>
      <NodeMap />
    </PageContainer>
  );
};
