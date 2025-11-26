import React, { useState } from 'react';
import styled from 'styled-components';
import { FiPlus, FiEdit, FiTrash2, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setSelectedNode, deleteNode } from '../../store/slices/nodesSlice';
import { NodeTree, Node } from '../../types';
import { StatusBadge } from '../common/StyledComponents';

const TreeContainer = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.medium};
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const TreeItem = styled.div<{ level: number }>`
  padding-left: ${({ level }) => level * 20}px;
`;

const NodeRow = styled.div<{ selected?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.small};
  cursor: pointer;
  background: ${({ theme, selected }) => 
    selected ? theme.colors.primary + '20' : 'transparent'};
  border: 1px solid ${({ theme, selected }) =>
    selected ? theme.colors.primary : 'transparent'};
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.backgroundSecondary};
  }
`;

const ExpandButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.text};
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
`;

const NodeInfo = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const NodeName = styled.span`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`;

const NodeType = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ActionButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
  padding: 4px;
  border-radius: ${({ theme }) => theme.borderRadius.small};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.backgroundSecondary};
    color: ${({ theme }) => theme.colors.primary};
  }

  &.delete:hover {
    color: ${({ theme }) => theme.colors.error};
  }
`;

interface NodeTreeItemProps {
  node: NodeTree;
  level: number;
  selectedNodeId?: string;
  onSelect: (node: Node) => void;
  onEdit: (node: Node) => void;
  onDelete: (nodeId: string) => void;
  onAddChild: (parentNode: Node) => void;
}

/**
 * Recursive tree item component
 */
const NodeTreeItem: React.FC<NodeTreeItemProps> = ({
  node,
  level,
  selectedNodeId,
  onSelect,
  onEdit,
  onDelete,
  onAddChild,
}) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <>
      <TreeItem level={level}>
        <NodeRow
          selected={selectedNodeId === node._id}
          onClick={() => onSelect(node)}
        >
          {hasChildren ? (
            <ExpandButton onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}>
              {expanded ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}
            </ExpandButton>
          ) : (
            <div style={{ width: 16 }} />
          )}

          <NodeInfo>
            <NodeName>{node.name}</NodeName>
            <NodeType>({node.type})</NodeType>
            <StatusBadge status={node.status}>{node.status}</StatusBadge>
          </NodeInfo>

          <Actions onClick={(e) => e.stopPropagation()}>
            <ActionButton onClick={() => onAddChild(node)} title="Add child node">
              <FiPlus size={16} />
            </ActionButton>
            <ActionButton onClick={() => onEdit(node)} title="Edit node">
              <FiEdit size={16} />
            </ActionButton>
            <ActionButton className="delete" onClick={() => onDelete(node._id)} title="Delete node">
              <FiTrash2 size={16} />
            </ActionButton>
          </Actions>
        </NodeRow>
      </TreeItem>

      {expanded && hasChildren && node.children.map((child) => (
        <NodeTreeItem
          key={child._id}
          node={child}
          level={level + 1}
          selectedNodeId={selectedNodeId}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddChild={onAddChild}
        />
      ))}
    </>
  );
};

interface NodesTreeProps {
  onEdit: (node: Node) => void;
  onAddChild: (parentNode: Node) => void;
}

/**
 * Tree view of all nodes
 */
export const NodesTree: React.FC<NodesTreeProps> = ({ onEdit, onAddChild }) => {
  const dispatch = useAppDispatch();
  const tree = useAppSelector((state) => state.nodes.tree);
  const selectedNode = useAppSelector((state) => state.nodes.selectedNode);

  const handleSelect = (node: Node) => {
    dispatch(setSelectedNode(node));
  };

  const handleDelete = async (nodeId: string) => {
    if (window.confirm('Are you sure you want to delete this node and all its children?')) {
      await dispatch(deleteNode(nodeId));
    }
  };

  return (
    <TreeContainer>
      {tree.map((node) => (
        <NodeTreeItem
          key={node._id}
          node={node}
          level={0}
          selectedNodeId={selectedNode?._id}
          onSelect={handleSelect}
          onEdit={onEdit}
          onDelete={handleDelete}
          onAddChild={onAddChild}
        />
      ))}
    </TreeContainer>
  );
};
