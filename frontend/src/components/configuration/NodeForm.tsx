import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAppDispatch } from '../../store/hooks';
import { createNode, updateNode } from '../../store/slices/nodesSlice';
import { Node, CheckMethod } from '../../types';
import {
  Modal,
  ModalContent,
  Button,
  Input,
  Select,
  TextArea,
  Label,
  FormGroup,
  Flex,
} from '../common/StyledComponents';

const ModalHeader = styled.h2`
  margin: 0 0 ${({ theme }) => theme.spacing.lg};
  color: ${({ theme }) => theme.colors.text};
`;

const ButtonGroup = styled(Flex)`
  margin-top: ${({ theme }) => theme.spacing.lg};
  justify-content: flex-end;
`;

interface NodeFormProps {
  isOpen: boolean;
  onClose: () => void;
  node?: Node | null;
  parentId?: string;
}

/**
 * Form for creating/editing nodes
 */
export const NodeForm: React.FC<NodeFormProps> = ({ isOpen, onClose, node, parentId }) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'server',
    healthCheckMethod: CheckMethod.HTTP,
    healthCheckUrl: '',
    healthCheckHost: '',
    healthCheckPort: 80,
    healthCheckTimeout: 5000,
    healthCheckInterval: 30000,
    healthCheckExpectedStatus: 200,
    tags: '',
  });

  useEffect(() => {
    if (node) {
      setFormData({
        name: node.name,
        description: node.description || '',
        type: node.type,
        healthCheckMethod: node.healthCheck?.method || CheckMethod.HTTP,
        healthCheckUrl: node.healthCheck?.url || '',
        healthCheckHost: node.healthCheck?.host || '',
        healthCheckPort: node.healthCheck?.port || 80,
        healthCheckTimeout: node.healthCheck?.timeout || 5000,
        healthCheckInterval: node.healthCheck?.interval || 30000,
        healthCheckExpectedStatus: node.healthCheck?.expectedStatus || 200,
        tags: node.tags?.join(', ') || '',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        type: 'server',
        healthCheckMethod: CheckMethod.HTTP,
        healthCheckUrl: '',
        healthCheckHost: '',
        healthCheckPort: 80,
        healthCheckTimeout: 5000,
        healthCheckInterval: 30000,
        healthCheckExpectedStatus: 200,
        tags: '',
      });
    }
  }, [node, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nodeData: Partial<Node> = {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      parentId: parentId || node?.parentId,
      healthCheck: {
        method: formData.healthCheckMethod,
        url: formData.healthCheckUrl || undefined,
        host: formData.healthCheckHost || undefined,
        port: formData.healthCheckPort,
        timeout: formData.healthCheckTimeout,
        interval: formData.healthCheckInterval,
        expectedStatus: formData.healthCheckExpectedStatus,
      },
      tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
    };

    if (node) {
      await dispatch(updateNode({ id: node._id, data: nodeData }));
    } else {
      await dispatch(createNode(nodeData));
    }

    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <Modal isOpen={isOpen} onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>{node ? 'Edit Node' : 'Create New Node'}</ModalHeader>

        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Name *</Label>
            <Input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter node name"
              required
            />
          </FormGroup>

          <FormGroup>
            <Label>Description</Label>
            <TextArea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description"
            />
          </FormGroup>

          <FormGroup>
            <Label>Type *</Label>
            <Select name="type" value={formData.type} onChange={handleChange} required>
              <option value="server">Server</option>
              <option value="proxmox">Proxmox</option>
              <option value="vm">Virtual Machine</option>
              <option value="container">Container</option>
              <option value="service">Service</option>
              <option value="network">Network Device</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Health Check Method</Label>
            <Select
              name="healthCheckMethod"
              value={formData.healthCheckMethod}
              onChange={handleChange}
            >
              <option value={CheckMethod.HTTP}>HTTP</option>
              <option value={CheckMethod.HTTPS}>HTTPS</option>
              <option value={CheckMethod.TCP}>TCP</option>
              <option value={CheckMethod.ICMP}>ICMP (Ping)</option>
            </Select>
          </FormGroup>

          {(formData.healthCheckMethod === CheckMethod.HTTP ||
            formData.healthCheckMethod === CheckMethod.HTTPS) && (
            <FormGroup>
              <Label>URL</Label>
              <Input
                name="healthCheckUrl"
                value={formData.healthCheckUrl}
                onChange={handleChange}
                placeholder="https://example.com/health"
              />
            </FormGroup>
          )}

          {(formData.healthCheckMethod === CheckMethod.TCP ||
            formData.healthCheckMethod === CheckMethod.ICMP) && (
            <FormGroup>
              <Label>Host</Label>
              <Input
                name="healthCheckHost"
                value={formData.healthCheckHost}
                onChange={handleChange}
                placeholder="192.168.1.1"
              />
            </FormGroup>
          )}

          {formData.healthCheckMethod === CheckMethod.TCP && (
            <FormGroup>
              <Label>Port</Label>
              <Input
                name="healthCheckPort"
                type="number"
                value={formData.healthCheckPort}
                onChange={handleChange}
              />
            </FormGroup>
          )}

          <FormGroup>
            <Label>Check Interval (ms)</Label>
            <Input
              name="healthCheckInterval"
              type="number"
              value={formData.healthCheckInterval}
              onChange={handleChange}
            />
          </FormGroup>

          <FormGroup>
            <Label>Timeout (ms)</Label>
            <Input
              name="healthCheckTimeout"
              type="number"
              value={formData.healthCheckTimeout}
              onChange={handleChange}
            />
          </FormGroup>

          <FormGroup>
            <Label>Tags (comma-separated)</Label>
            <Input
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="production, critical, web"
            />
          </FormGroup>

          <ButtonGroup gap="8px">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {node ? 'Update' : 'Create'}
            </Button>
          </ButtonGroup>
        </form>
      </ModalContent>
    </Modal>
  );
};
