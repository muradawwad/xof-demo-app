import { create } from 'zustand';
import { FeatureEnvelope, FeatureSpec, NodeSpec, RouteSpec, ScreenSpec, DataSourceSpec, FeatureConfig } from '../domain/spec';
import { createNode, addChildNode, updateNode, deleteNode, moveNode } from '../utils/nodeHelpers';

export interface BuilderState {
  envelope: FeatureEnvelope;
  selectedNodeId?: string;
  selectedScreenId?: string;
  selectNode: (id?: string) => void;
  selectScreen: (id?: string) => void;
  updateEnvelope: (envelope: FeatureEnvelope) => void;
  updatePayload: (payload: FeatureSpec) => void;
  updateConfig: (config: FeatureConfig | null) => void;
  updateRoutes: (routes: RouteSpec[]) => void;
  updateScreens: (screens: ScreenSpec[]) => void;
  updateDataSources: (screenId: string, dataSources: DataSourceSpec[]) => void;
  updateRoot: (screenId: string, root: NodeSpec) => void;
  addNodeToRoot: (screenId: string, nodeType: string) => void;
  addNodeToParent: (screenId: string, parentId: string, nodeType: string) => void;
  updateNodeInRoot: (screenId: string, nodeId: string, updates: Partial<NodeSpec>) => void;
  deleteNodeFromRoot: (screenId: string, nodeId: string) => void;
  moveNodeInRoot: (screenId: string, nodeId: string, newParentId: string) => void;
}

const blankEnvelope: FeatureEnvelope = {
  specVersion: 1,
  minEngineVersion: 1,
  featureId: 'untitled',
  checksumSha256: '',
  payload: {
    routes: [],
    screens: []
  }
};

export const useBuilderStore = create<BuilderState>((set, get) => ({
  envelope: blankEnvelope,
  selectedNodeId: undefined,
  selectedScreenId: undefined,
  selectNode: (id) => set({ selectedNodeId: id }),
  selectScreen: (id) => set({ selectedScreenId: id }),
  updateEnvelope: (envelope) => set({ envelope, selectedNodeId: undefined, selectedScreenId: envelope.payload.screens[0]?.id }),
  updatePayload: (payload) => set(state => ({ envelope: { ...state.envelope, payload } })),
  updateConfig: (config) => set(state => ({ 
    envelope: { 
      ...state.envelope, 
      payload: { 
        ...state.envelope.payload, 
        config: config || undefined 
      } 
    } 
  })),
  updateRoutes: (routes) => set(state => ({ envelope: { ...state.envelope, payload: { ...state.envelope.payload, routes } } })),
  updateScreens: (screens) => set(state => ({ envelope: { ...state.envelope, payload: { ...state.envelope.payload, screens } } })),
  updateDataSources: (screenId, dataSources) =>
    set(state => ({
      envelope: {
        ...state.envelope,
        payload: {
          ...state.envelope.payload,
          screens: state.envelope.payload.screens.map(s =>
            s.id === screenId ? { ...s, dataSources } : s
          )
        }
      }
    })),
  updateRoot: (screenId, root) => {
    console.log('updateRoot called:', { screenId, rootId: root.id, childrenCount: root.children?.length });
    set(state => {
      const newScreens = state.envelope.payload.screens.map(s =>
        s.id === screenId ? { ...s, root: { ...root } } : s
      );
      console.log('New screens after update:', newScreens.find(s => s.id === screenId)?.root);
      return {
        envelope: {
          ...state.envelope,
          payload: {
            ...state.envelope.payload,
            screens: newScreens
          }
        }
      };
    });
  },
  addNodeToRoot: (screenId, nodeType) => {
    const state = get();
    const screen = state.envelope.payload.screens.find(s => s.id === screenId);
    if (!screen) return;
    
    const newNode = createNode(nodeType);
    const updatedRoot = screen.root
      ? addChildNode(screen.root, screen.root.id || 'root', newNode)
      : newNode;
    
    get().updateRoot(screenId, updatedRoot);
  },
  addNodeToParent: (screenId, parentId, nodeType) => {
    const state = get();
    const screen = state.envelope.payload.screens.find(s => s.id === screenId);
    if (!screen || !screen.root) return;
    
    const newNode = createNode(nodeType);
    const updatedRoot = addChildNode(screen.root, parentId, newNode);
    
    get().updateRoot(screenId, updatedRoot);
  },
  updateNodeInRoot: (screenId, nodeId, updates) => {
    const state = get();
    const screen = state.envelope.payload.screens.find(s => s.id === screenId);
    if (!screen || !screen.root) {
      console.warn('updateNodeInRoot: screen or root not found', { screenId, screen: !!screen, root: !!screen?.root });
      return;
    }
    
    console.log('updateNodeInRoot called', { screenId, nodeId, updates });
    const updatedRoot = updateNode(screen.root, nodeId, updates);
    console.log('updateNodeInRoot: updated root', { rootId: updatedRoot.id, childrenCount: updatedRoot.children?.length });
    get().updateRoot(screenId, updatedRoot);
  },
  deleteNodeFromRoot: (screenId, nodeId) => {
    const state = get();
    const screen = state.envelope.payload.screens.find(s => s.id === screenId);
    if (!screen || !screen.root) {
      console.warn('Cannot delete: screen or root not found', { screenId, screen: !!screen, root: !!screen?.root });
      return;
    }
    
    console.log('Deleting node:', { screenId, nodeId, rootId: screen.root.id });
    
    try {
      const updatedRoot = deleteNode(screen.root, nodeId);
      console.log('Updated root after delete:', updatedRoot);
      get().updateRoot(screenId, updatedRoot);
      if (get().selectedNodeId === nodeId) {
        get().selectNode(undefined);
      }
    } catch (e) {
      console.error('Error deleting node:', e);
    }
  },
  moveNodeInRoot: (screenId, nodeId, newParentId) => {
    const state = get();
    const screen = state.envelope.payload.screens.find(s => s.id === screenId);
    if (!screen || !screen.root) {
      console.warn('moveNodeInRoot: screen or root not found', { screenId, screen: !!screen, root: !!screen?.root });
      return;
    }
    
    console.log('moveNodeInRoot: Starting move', { screenId, nodeId, newParentId });
    const updatedRoot = moveNode(screen.root, nodeId, newParentId);
    console.log('moveNodeInRoot: Move complete, updating root', { rootId: updatedRoot.id });
    get().updateRoot(screenId, updatedRoot);
  }
}));

