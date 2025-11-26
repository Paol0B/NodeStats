import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FiPlus } from 'react-icons/fi';
import { useAppDispatch } from '../store/hooks';
import { fetchNodeTree } from '../store/slices/nodesSlice';
import { NodesTree } from '../components/configuration/NodesTree';
import { NodeForm } from '../components/configuration/NodeForm';
import { ConfigImportExport } from '../components/configuration/ConfigImportExport';
import { Container, Button, Flex } from '../components/common/StyledComponents';
import { Node } from '../types';

const PageContainer = styled(Container)`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const PageHeader = styled(Flex)`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.colors.text};
  font-size: 28px;
  font-weight: 700;
  margin: 0;
`;

/**
 * Configuration page for managing nodes
 */
export const ConfigurationPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const [parentId, setParentId] = useState<string | undefined>(undefined);

  useEffect(() => {
    dispatch(fetchNodeTree());
  }, [dispatch]);

  const handleAddRoot = () => {
    setEditingNode(null);
    setParentId(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (node: Node) => {
    setEditingNode(node);
    setParentId(undefined);
    setIsFormOpen(true);
  };

  const handleAddChild = (parentNode: Node) => {
    setEditingNode(null);
    setParentId(parentNode._id);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingNode(null);
    setParentId(undefined);
    // Refresh tree after form closes
    setTimeout(() => {
      dispatch(fetchNodeTree());
    }, 500);
  };

  return (
    <PageContainer>
      <PageHeader align="center" justify="space-between">
        <PageTitle>Infrastructure Configuration</PageTitle>
        <Button onClick={handleAddRoot}>
          <FiPlus size={18} style={{ marginRight: '8px' }} />
          Add Root Node
        </Button>
      </PageHeader>

      <ConfigImportExport />

      <NodesTree onEdit={handleEdit} onAddChild={handleAddChild} />

      <NodeForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        node={editingNode}
        parentId={parentId}
      />
    </PageContainer>
  );
};
