import { NodeSpec } from '../domain/spec';

// Generate unique ID for nodes
export function generateNodeId(): string {
  return `node_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Create a new node with default props based on type
export function createNode(type: string): NodeSpec {
  const id = generateNodeId();
  const base: NodeSpec = { id, type, props: {}, children: [], actions: {} };

  switch (type) {
    case 'Column':
    case 'Row':
      return { ...base, props: {} };
    case 'Text':
      return { ...base, props: { text: 'Text' } };
    case 'Button':
      return { ...base, props: { text: 'Button' }, actions: {} };
    case 'TextField':
      return { ...base, props: { stateKey: 'input', placeholder: 'Enter text...' } };
    case 'Card':
      return { ...base, props: {}, children: [] };
    case 'LazyColumn':
      return { ...base, props: { items: '${data.list.items}' }, itemTemplate: undefined };
    case 'Spacer':
      return { ...base, props: { heightDp: 8 } };
    case 'Divider':
      return { ...base, props: {} };
    case 'Image':
      return { ...base, props: { url: '${item.imageUrl}', heightDp: 120 } };
    default:
      return base;
  }
}

// Find a node in the tree by ID
export function findNodeById(root: NodeSpec, nodeId: string): NodeSpec | null {
  if (root.id === nodeId) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findNodeById(child, nodeId);
      if (found) return found;
    }
  }
  if (root.itemTemplate) {
    const found = findNodeById(root.itemTemplate, nodeId);
    if (found) return found;
  }
  return null;
}

// Find parent of a node
export function findParentNode(root: NodeSpec, nodeId: string, parent?: NodeSpec): NodeSpec | null {
  if (root.id === nodeId) return parent || null;
  if (root.children) {
    for (const child of root.children) {
      if (child.id === nodeId) return root;
      const found = findParentNode(child, nodeId, root);
      if (found) return found;
    }
  }
  if (root.itemTemplate) {
    if (root.itemTemplate.id === nodeId) return root;
    const found = findParentNode(root.itemTemplate, nodeId, root);
    if (found) return found;
  }
  return null;
}

// Add a child to a node
export function addChildNode(root: NodeSpec, parentId: string, newNode: NodeSpec): NodeSpec {
  if (root.id === parentId) {
    return {
      ...root,
      children: [...(root.children || []), newNode]
    };
  }
  if (root.children) {
    return {
      ...root,
      children: root.children.map(child => addChildNode(child, parentId, newNode))
    };
  }
  if (root.itemTemplate) {
    return {
      ...root,
      itemTemplate: addChildNode(root.itemTemplate, parentId, newNode)
    };
  }
  return root;
}

// Update a node by ID
export function updateNode(root: NodeSpec, nodeId: string, updates: Partial<NodeSpec>): NodeSpec {
  if (root.id === nodeId) {
    // Create a new node with updates
    const updated: NodeSpec = {
      ...root,
      ...updates
    };
    
    // If props are provided, replace them entirely (not merge)
    if (updates.props !== undefined) {
      updated.props = updates.props;
    }
    
    return updated;
  }
  if (root.children) {
    return {
      ...root,
      children: root.children.map(child => updateNode(child, nodeId, updates))
    };
  }
  if (root.itemTemplate) {
    return {
      ...root,
      itemTemplate: updateNode(root.itemTemplate, nodeId, updates)
    };
  }
  return root;
}

// Delete a node by ID
export function deleteNode(root: NodeSpec, nodeId: string): NodeSpec {
  if (root.id === nodeId) {
    throw new Error('Cannot delete root node');
  }
  
  // First check if the node exists
  const nodeExists = findNodeById(root, nodeId);
  if (!nodeExists) {
    console.warn('Node not found for deletion:', nodeId);
    return { ...root }; // Return a copy to ensure immutability
  }
  
  // Create a completely new root object to ensure immutability
  const newRoot: NodeSpec = {
    ...root,
    children: root.children ? [...root.children] : undefined,
    itemTemplate: root.itemTemplate ? { ...root.itemTemplate } : undefined
  };
  
  // Handle children - filter and recursively delete
  if (root.children && root.children.length > 0) {
    const filteredChildren = root.children
      .filter(child => {
        // Filter out the node to delete
        if (child.id === nodeId) {
          console.log('Found and removing node:', nodeId, 'from parent:', root.id);
          return false;
        }
        return true;
      })
      .map(child => {
        // Recursively delete from children
        return deleteNode(child, nodeId);
      });
    
    newRoot.children = filteredChildren;
  }
  
  // Handle itemTemplate
  if (root.itemTemplate) {
    if (root.itemTemplate.id === nodeId) {
      newRoot.itemTemplate = undefined;
    } else {
      newRoot.itemTemplate = deleteNode(root.itemTemplate, nodeId);
    }
  }
  
  return newRoot;
}

// Move a node to a new parent
export function moveNode(root: NodeSpec, nodeId: string, newParentId: string): NodeSpec {
  const node = findNodeById(root, nodeId);
  if (!node) {
    console.warn('moveNode: Node not found', nodeId);
    return root;
  }
  
  console.log('moveNode: Moving node', nodeId, 'to parent', newParentId);
  
  // Create a deep copy of the node to move
  const nodeCopy: NodeSpec = {
    ...node,
    children: node.children ? node.children.map(child => ({ ...child })) : undefined,
    itemTemplate: node.itemTemplate ? { ...node.itemTemplate } : undefined
  };
  
  // Remove from old location
  let updated = deleteNode(root, nodeId);
  console.log('moveNode: Node removed from old location');
  
  // Add to new location
  updated = addChildNode(updated, newParentId, nodeCopy);
  console.log('moveNode: Node added to new location');
  
  return updated;
}

