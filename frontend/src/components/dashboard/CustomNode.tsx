import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import styled from 'styled-components';
import { FiServer, FiCircle, FiClock } from 'react-icons/fi';
import { NodeStatus, Service } from '../../types';

const NodeContainer = styled.div<{ status: NodeStatus }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme, status }) => {
    switch (status) {
      case NodeStatus.ONLINE:
        return theme.colors.online;
      case NodeStatus.OFFLINE:
        return theme.colors.offline;
      case NodeStatus.DEGRADED:
        return theme.colors.degraded;
      default:
        return theme.colors.unknown;
    }
  }};
  border-radius: ${({ theme }) => theme.borderRadius.medium};
  padding: ${({ theme }) => theme.spacing.md};
  min-width: 200px;
  box-shadow: ${({ theme }) => theme.shadows.medium};
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.05);
    box-shadow: ${({ theme }) => theme.shadows.large};
  }
`;

const NodeHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const NodeIcon = styled.div<{ status: NodeStatus }>`
  color: ${({ theme, status }) => {
    switch (status) {
      case NodeStatus.ONLINE:
        return theme.colors.online;
      case NodeStatus.OFFLINE:
        return theme.colors.offline;
      case NodeStatus.DEGRADED:
        return theme.colors.degraded;
      default:
        return theme.colors.unknown;
    }
  }};
`;

const NodeTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.text};
  flex: 1;
`;

const NodeType = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
`;

const ServicesList = styled.div`
  margin-top: ${({ theme }) => theme.spacing.sm};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: ${({ theme }) => theme.spacing.sm};
`;

const ServiceItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  font-size: 12px;
  margin-bottom: 4px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ServiceStatus = styled(FiCircle)<{ status: NodeStatus }>`
  width: 8px;
  height: 8px;
  fill: ${({ theme, status }) => {
    switch (status) {
      case NodeStatus.ONLINE:
        return theme.colors.online;
      case NodeStatus.OFFLINE:
        return theme.colors.offline;
      case NodeStatus.DEGRADED:
        return theme.colors.degraded;
      default:
        return theme.colors.unknown;
    }
  }};
  color: ${({ theme, status }) => {
    switch (status) {
      case NodeStatus.ONLINE:
        return theme.colors.online;
      case NodeStatus.OFFLINE:
        return theme.colors.offline;
      case NodeStatus.DEGRADED:
        return theme.colors.degraded;
      default:
        return theme.colors.unknown;
    }
  }};
`;

const MetaInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: ${({ theme }) => theme.spacing.xs};
`;

interface CustomNodeProps {
  data: {
    label: string;
    status: NodeStatus;
    type: string;
    services: Service[];
    responseTime?: number;
    lastCheck?: string;
  };
}

/**
 * Custom node component for React Flow
 */
export const CustomNode = memo(({ data }: CustomNodeProps) => {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <NodeContainer status={data.status}>
        <NodeHeader>
          <NodeIcon status={data.status}>
            <FiServer size={18} />
          </NodeIcon>
          <div style={{ flex: 1 }}>
            <NodeTitle>{data.label}</NodeTitle>
            <NodeType>{data.type}</NodeType>
          </div>
        </NodeHeader>

        {data.responseTime !== undefined && (
          <MetaInfo>
            <FiClock size={12} />
            {data.responseTime}ms
          </MetaInfo>
        )}

        {data.services && data.services.length > 0 && (
          <ServicesList>
            {data.services.slice(0, 3).map((service, index) => (
              <ServiceItem key={index}>
                <ServiceStatus status={service.status} />
                {service.name}
              </ServiceItem>
            ))}
            {data.services.length > 3 && (
              <ServiceItem>+{data.services.length - 3} more</ServiceItem>
            )}
          </ServicesList>
        )}
      </NodeContainer>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
});

CustomNode.displayName = 'CustomNode';
