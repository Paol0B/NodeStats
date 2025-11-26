import React, { useEffect, useCallback } from 'react';
import ReactFlow, {
  Node as FlowNode,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import styled from 'styled-components';
import { useAppSelector } from '../../store/hooks';
import { NodeStatus, Node } from '../../types';
import { CustomNode } from './CustomNode';

const MapContainer = styled.div`
  width: 100%;
  height: calc(100vh - 200px);
  background: #0a0e27;
  border-radius: 8px;
  border: 1px solid #1f2937;
  overflow: hidden;
`;

const nodeTypes = {
  custom: CustomNode,
};

// Layout configuration
const LAYOUT_CONFIG = {
  horizontalSpacing: 350, // Space between nodes horizontally
  verticalSpacing: 200,   // Space between levels vertically
  rootX: 400,             // Starting X position for root nodes
  rootY: 100,             // Starting Y position for root nodes
};

/**
 * Calculate hierarchical layout positions for nodes
 */
function calculateHierarchicalLayout(nodes: Node[]): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  
  // Build tree structure
  const rootNodes: Node[] = [];
  
  nodes.forEach(node => {
    if (!node.parentId) {
      rootNodes.push(node);
    }
  });

  // Function to get children of a node
  const getChildren = (parentId: string): Node[] => {
    return nodes.filter(n => n.parentId === parentId);
  };

  // Calculate width of subtree (for centering)
  const calculateSubtreeWidth = (nodeId: string, visited = new Set<string>()): number => {
    if (visited.has(nodeId)) return 0;
    visited.add(nodeId);
    
    const children = getChildren(nodeId);
    if (children.length === 0) return 1;
    
    return children.reduce((sum, child) => sum + calculateSubtreeWidth(child._id, visited), 0);
  };

  // Recursive layout function
  const layoutNode = (
    node: Node,
    x: number,
    y: number,
    visited = new Set<string>()
  ): number => {
    if (visited.has(node._id)) return x;
    visited.add(node._id);

    positions.set(node._id, { x, y });
    
    const children = getChildren(node._id);
    if (children.length === 0) return x + LAYOUT_CONFIG.horizontalSpacing;

    // Calculate total width needed for children
    const childrenWidths = children.map(child => calculateSubtreeWidth(child._id, new Set()));
    const totalWidth = childrenWidths.reduce((sum, w) => sum + w, 0);
    
    // Start position for children (centered under parent)
    let childX = x - ((totalWidth - 1) * LAYOUT_CONFIG.horizontalSpacing) / 2;
    const childY = y + LAYOUT_CONFIG.verticalSpacing;

    // Layout each child
    children.forEach((child, index) => {
      const childWidth = childrenWidths[index];
      const childCenterOffset = ((childWidth - 1) * LAYOUT_CONFIG.horizontalSpacing) / 2;
      childX = layoutNode(child, childX + childCenterOffset, childY, visited);
      childX += LAYOUT_CONFIG.horizontalSpacing - childCenterOffset;
    });

    return x + LAYOUT_CONFIG.horizontalSpacing;
  };

  // Layout root nodes with spacing
  let currentX = LAYOUT_CONFIG.rootX;
  const rootY = LAYOUT_CONFIG.rootY;

  rootNodes.forEach((rootNode, index) => {
    if (index > 0) {
      // Add spacing between separate trees
      const prevTreeWidth = calculateSubtreeWidth(rootNodes[index - 1]._id, new Set());
      currentX += prevTreeWidth * LAYOUT_CONFIG.horizontalSpacing * 0.5;
    }
    
    currentX = layoutNode(rootNode, currentX, rootY, new Set());
    currentX += LAYOUT_CONFIG.horizontalSpacing;
  });

  // Handle any orphaned nodes (nodes with parentId but parent doesn't exist)
  const positionedNodes = new Set(positions.keys());
  const orphanedNodes = nodes.filter(n => !positionedNodes.has(n._id));
  
  if (orphanedNodes.length > 0) {
    let orphanX = currentX;
    const orphanY = rootY;
    
    orphanedNodes.forEach((node, index) => {
      positions.set(node._id, {
        x: orphanX + (index % 3) * LAYOUT_CONFIG.horizontalSpacing,
        y: orphanY + Math.floor(index / 3) * LAYOUT_CONFIG.verticalSpacing,
      });
    });
  }

  return positions;
}

/**
 * Get edge color based on status
 */
function getEdgeColor(status: NodeStatus): string {
  switch (status) {
    case NodeStatus.ONLINE:
      return '#10b981';
    case NodeStatus.OFFLINE:
      return '#ef4444';
    case NodeStatus.DEGRADED:
      return '#f59e0b';
    default:
      return '#6b7280';
  }
}

/**
 * Node map visualization using React Flow
 */
export const NodeMap: React.FC = () => {
  const nodes = useAppSelector((state) => state.nodes.nodes);
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState([]);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState([]);

  /**
   * Convert our nodes to React Flow nodes with automatic layout
   */
  const convertToFlowNodes = useCallback((): FlowNode[] => {
    // Calculate layout positions
    const positions = calculateHierarchicalLayout(nodes);
    
    return nodes.map((node) => {
      const position = positions.get(node._id) || { x: 0, y: 0 };

      return {
        id: node._id,
        type: 'custom',
        position,
        data: {
          label: node.name,
          status: node.status,
          type: node.type,
          services: node.services,
          responseTime: node.responseTime,
          lastCheck: node.lastCheck,
        },
      };
    });
  }, [nodes]);

  /**
   * Convert our nodes to React Flow edges (connections)
   */
  const convertToFlowEdges = useCallback((): Edge[] => {
    return nodes
      .filter((node) => node.parentId)
      .map((node) => {
        const edgeColor = getEdgeColor(node.status);
        return {
          id: `e${node.parentId}-${node._id}`,
          source: node.parentId!,
          target: node._id,
          type: 'smoothstep',
          animated: node.status === NodeStatus.ONLINE,
          style: {
            stroke: edgeColor,
            strokeWidth: 2,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edgeColor,
            width: 20,
            height: 20,
          },
        };
      });
  }, [nodes]);

  /**
   * Update flow nodes and edges when data changes
   */
  useEffect(() => {
    setFlowNodes(convertToFlowNodes());
    setFlowEdges(convertToFlowEdges());
  }, [nodes, convertToFlowNodes, convertToFlowEdges, setFlowNodes, setFlowEdges]);

  return (
    <MapContainer>
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{
          padding: 0.2,
          minZoom: 0.5,
          maxZoom: 1.5,
        }}
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
        }}
        attributionPosition="bottom-left"
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
      >
        <Background gap={20} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const status = node.data?.status;
            switch (status) {
              case NodeStatus.ONLINE:
                return '#10b981';
              case NodeStatus.OFFLINE:
                return '#ef4444';
              case NodeStatus.DEGRADED:
                return '#f59e0b';
              default:
                return '#6b7280';
            }
          }}
          style={{
            background: 'rgba(0, 0, 0, 0.1)',
          }}
          maskColor="rgba(0, 0, 0, 0.3)"
        />
      </ReactFlow>
    </MapContainer>
  );
};
