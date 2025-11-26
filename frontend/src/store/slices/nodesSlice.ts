import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { nodesAPI } from '../../services/api';
import type { Node, NodeTree } from '../../types';

interface NodesState {
  nodes: Node[];
  tree: NodeTree[];
  selectedNode: Node | null;
  loading: boolean;
  error: string | null;
}

const initialState: NodesState = {
  nodes: [],
  tree: [],
  selectedNode: null,
  loading: false,
  error: null,
};

/**
 * Async thunks
 */
export const fetchNodes = createAsyncThunk('nodes/fetchAll', async () => {
  return await nodesAPI.getAll();
});

export const fetchNodeTree = createAsyncThunk('nodes/fetchTree', async () => {
  return await nodesAPI.getTree();
});

export const fetchNodeById = createAsyncThunk('nodes/fetchById', async (id: string) => {
  return await nodesAPI.getById(id);
});

export const createNode = createAsyncThunk('nodes/create', async (node: Partial<Node>) => {
  return await nodesAPI.create(node);
});

export const updateNode = createAsyncThunk(
  'nodes/update',
  async ({ id, data }: { id: string; data: Partial<Node> }) => {
    return await nodesAPI.update(id, data);
  }
);

export const deleteNode = createAsyncThunk('nodes/delete', async (id: string) => {
  await nodesAPI.delete(id);
  return id;
});

export const addService = createAsyncThunk(
  'nodes/addService',
  async ({ nodeId, service }: { nodeId: string; service: any }) => {
    return await nodesAPI.addService(nodeId, service);
  }
);

export const updateService = createAsyncThunk(
  'nodes/updateService',
  async ({ nodeId, serviceId, data }: { nodeId: string; serviceId: string; data: any }) => {
    return await nodesAPI.updateService(nodeId, serviceId, data);
  }
);

export const deleteService = createAsyncThunk(
  'nodes/deleteService',
  async ({ nodeId, serviceId }: { nodeId: string; serviceId: string }) => {
    await nodesAPI.deleteService(nodeId, serviceId);
    return { nodeId, serviceId };
  }
);

/**
 * Nodes slice
 */
const nodesSlice = createSlice({
  name: 'nodes',
  initialState,
  reducers: {
    setSelectedNode: (state, action: PayloadAction<Node | null>) => {
      state.selectedNode = action.payload;
    },
    updateNodeStatus: (state, action: PayloadAction<{ nodeId: string; status: string; responseTime?: number }>) => {
      const node = state.nodes.find((n) => n._id === action.payload.nodeId);
      if (node) {
        node.status = action.payload.status as any;
        if (action.payload.responseTime !== undefined) {
          node.responseTime = action.payload.responseTime;
        }
        node.lastCheck = new Date().toISOString();
      }
      if (state.selectedNode?._id === action.payload.nodeId) {
        state.selectedNode.status = action.payload.status as any;
        if (action.payload.responseTime !== undefined) {
          state.selectedNode.responseTime = action.payload.responseTime;
        }
        state.selectedNode.lastCheck = new Date().toISOString();
      }
    },
    updateServiceStatus: (state, action: PayloadAction<{ nodeId: string; serviceId: string; status: string; responseTime?: number }>) => {
      const node = state.nodes.find((n) => n._id === action.payload.nodeId);
      if (node) {
        const service = node.services.find((s) => s._id === action.payload.serviceId);
        if (service) {
          service.status = action.payload.status as any;
          if (action.payload.responseTime !== undefined) {
            service.responseTime = action.payload.responseTime;
          }
          service.lastCheck = new Date().toISOString();
        }
      }
      if (state.selectedNode?._id === action.payload.nodeId) {
        const service = state.selectedNode.services.find((s) => s._id === action.payload.serviceId);
        if (service) {
          service.status = action.payload.status as any;
          if (action.payload.responseTime !== undefined) {
            service.responseTime = action.payload.responseTime;
          }
          service.lastCheck = new Date().toISOString();
        }
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all nodes
      .addCase(fetchNodes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNodes.fulfilled, (state, action) => {
        state.loading = false;
        state.nodes = action.payload;
      })
      .addCase(fetchNodes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch nodes';
      })
      // Fetch node tree
      .addCase(fetchNodeTree.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNodeTree.fulfilled, (state, action) => {
        state.loading = false;
        state.tree = action.payload;
      })
      .addCase(fetchNodeTree.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch node tree';
      })
      // Fetch node by ID
      .addCase(fetchNodeById.fulfilled, (state, action) => {
        state.selectedNode = action.payload;
      })
      // Create node
      .addCase(createNode.fulfilled, (state, action) => {
        state.nodes.push(action.payload);
      })
      // Update node
      .addCase(updateNode.fulfilled, (state, action) => {
        const index = state.nodes.findIndex((n) => n._id === action.payload._id);
        if (index !== -1) {
          state.nodes[index] = action.payload;
        }
        if (state.selectedNode?._id === action.payload._id) {
          state.selectedNode = action.payload;
        }
      })
      // Delete node
      .addCase(deleteNode.fulfilled, (state, action) => {
        state.nodes = state.nodes.filter((n) => n._id !== action.payload);
        if (state.selectedNode?._id === action.payload) {
          state.selectedNode = null;
        }
      })
      // Add service
      .addCase(addService.fulfilled, (state, action) => {
        const index = state.nodes.findIndex((n) => n._id === action.payload._id);
        if (index !== -1) {
          state.nodes[index] = action.payload;
        }
        if (state.selectedNode?._id === action.payload._id) {
          state.selectedNode = action.payload;
        }
      })
      // Update service
      .addCase(updateService.fulfilled, (state, action) => {
        const index = state.nodes.findIndex((n) => n._id === action.payload._id);
        if (index !== -1) {
          state.nodes[index] = action.payload;
        }
        if (state.selectedNode?._id === action.payload._id) {
          state.selectedNode = action.payload;
        }
      });
  },
});

export const { setSelectedNode, updateNodeStatus, updateServiceStatus, clearError } = nodesSlice.actions;
export default nodesSlice.reducer;
