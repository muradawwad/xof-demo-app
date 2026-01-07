import { CssBaseline, Container, Grid, Paper, Typography } from '@mui/material';
import { DndContext, DragEndEvent, DragOverlay, closestCenter } from '@dnd-kit/core';
import { useState } from 'react';
import { Palette } from './components/Palette';
import { RoutesPanel } from './components/RoutesPanel';
import { DataSourcesPanel } from './components/DataSourcesPanel';
import { ImportPanel } from './components/ImportPanel';
import { ConfigPanel } from './components/ConfigPanel';
import { FigmaImportPanel } from './components/FigmaImportPanel';
import { Canvas } from './components/Canvas';
import { Inspector } from './components/Inspector';
import { JsonPreview } from './components/JsonPreview';
import { MobilePreview } from './components/MobilePreview';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useBuilderStore } from './state/store';
import { findNodeById } from './utils/nodeHelpers';

function App() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const addNodeToParent = useBuilderStore(s => s.addNodeToParent);
  const addNodeToRoot = useBuilderStore(s => s.addNodeToRoot);
  const moveNodeInRoot = useBuilderStore(s => s.moveNodeInRoot);
  const selectedScreenId = useBuilderStore(s => s.selectedScreenId || s.envelope.payload.screens[0]?.id);
  const screens = useBuilderStore(s => s.envelope.payload.screens);
  const screen = screens.find(s => s.id === selectedScreenId);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || !active) {
      console.log('Drag ended without valid over/active');
      return;
    }

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || !overData) {
      console.log('Drag ended without valid data', { activeData, overData });
      return;
    }

    console.log('Drag end:', { activeId: active.id, overId: over.id, activeData, overData });

    // Check if dragging from palette (ID starts with "palette-")
    const isFromPalette = active.id.toString().startsWith('palette-');
    const isMovingNode = active.id.toString().startsWith('node-');
    
    if (isFromPalette) {
      const nodeType = activeData.type as string;
      
      if (overData.type === 'node') {
        // Drop on existing node (add as child)
        const parentId = overData.nodeId as string;
        if (screen && parentId) {
          addNodeToParent(screen.id, parentId, nodeType);
        }
      } else if (overData.type === 'canvas') {
        // Drop on canvas root area
        if (screen) {
          if (!screen.root) {
            // Create root node
            useBuilderStore.getState().updateRoot(screen.id, {
              id: 'root',
              type: nodeType,
              props: {},
              children: []
            });
          } else if (screen.root.id) {
            // Add to root's children
            addNodeToParent(screen.id, screen.root.id, nodeType);
          }
        }
      }
    } else if (isMovingNode) {
      // Moving existing node to new parent
      const nodeId = activeData.nodeId as string;
      
      if (!screen || !screen.root || !nodeId) {
        console.log('Invalid move: missing screen, root, or node data', { 
          screen: !!screen, 
          root: !!screen?.root, 
          nodeId
        });
        return;
      }

      // Prevent moving the root node
      if (nodeId === screen.root.id) {
        console.log('Cannot move root node');
        return;
      }

      let newParentId: string | undefined;
      
      // Handle different drop target types
      if (overData.type === 'canvas') {
        // Dropping on canvas - move to root
        if (screen.root.id) {
          newParentId = screen.root.id;
        } else {
          console.log('Cannot move to canvas - root has no ID');
          return;
        }
      } else if (overData.type === 'node' && overData.nodeId) {
        // Dropping on a node (using drop zone data)
        newParentId = overData.nodeId as string;
      } else if (over.id.toString().startsWith('drop-')) {
        // Extract node ID from drop-${id} format
        newParentId = over.id.toString().replace('drop-', '');
      } else if (over.id.toString().startsWith('node-')) {
        // Extract node ID from node-${id} format (fallback)
        newParentId = over.id.toString().replace('node-', '');
      }

      if (!newParentId) {
        console.log('Invalid move: could not determine target parent', { 
          overId: over.id,
          overData,
          overType: overData.type
        });
        return;
      }

      // Prevent dropping on the node being dragged
      if (nodeId === newParentId) {
        console.log('Invalid move: cannot move node to itself');
        return;
      }

      // Also check if the active and over are the same element
      if (active.id === over.id) {
        console.log('Invalid move: dropping on same element');
        return;
      }

      // Check if target can have children (is a container)
      const canHaveChildren = ['Column', 'Row', 'Card', 'LazyColumn'];
      const targetNode = findNodeById(screen.root, newParentId);
      
      if (!targetNode) {
        console.log('Target node not found:', newParentId);
        return;
      }

      if (!canHaveChildren.includes(targetNode.type)) {
        console.log('Target node cannot have children:', targetNode.type, '- Valid containers are:', canHaveChildren.join(', '));
        return;
      }

      // Check if trying to move node to be a descendant of itself (would create circular reference)
      const isDescendant = (parent: any, childId: string): boolean => {
        if (parent.id === childId) return true;
        if (parent.children) {
          return parent.children.some((c: any) => isDescendant(c, childId));
        }
        return false;
      };

      if (isDescendant(targetNode, nodeId)) {
        console.log('Cannot move node to be a descendant of itself - would create circular reference');
        return;
      }

      // Check if node is already a child of the target (no-op move)
      const sourceNode = findNodeById(screen.root, nodeId);
      if (sourceNode && targetNode.children?.some((c: any) => c.id === nodeId)) {
        console.log('Node is already a child of target - no move needed');
        return;
      }

      console.log('✅ Moving node', nodeId, 'to parent', newParentId, 'of type', targetNode.type);
      
      try {
        moveNodeInRoot(screen.id, nodeId, newParentId);
      } catch (error) {
        console.error('Error moving node:', error);
      }
    }
  };

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  return (
    <>
      <CssBaseline />
      <ErrorBoundary>
        <DndContext
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <Container maxWidth="xl" sx={{ py: 3 }}>
            <Typography variant="h5" gutterBottom>
              XoF Spec Builder
            </Typography>
            <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <FigmaImportPanel />
                  <Paper sx={{ p: 2, mb: 2 }}>
                    <ImportPanel />
                  </Paper>
                  <Paper sx={{ p: 2, mb: 2 }}>
                    <ConfigPanel />
                  </Paper>
                  <Paper sx={{ p: 2, mb: 2 }}>
                    <RoutesPanel />
                  </Paper>
                  <Paper sx={{ p: 2, mb: 2 }}>
                    <DataSourcesPanel />
                  </Paper>
                  <Paper sx={{ p: 2, mb: 2 }}>
                    <Palette />
                  </Paper>
                </Grid>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2, mb: 2, minHeight: 400 }}>
                <Canvas />
              </Paper>
              <Paper sx={{ p: 2, minHeight: 400, maxHeight: 600, overflow: 'auto' }}>
                <Typography variant="subtitle2" gutterBottom sx={{ mb: 1, fontWeight: 'bold' }}>
                  📱 Mobile Preview
                </Typography>
                <MobilePreview />
              </Paper>
            </Grid>
            <Grid item xs={12} md={3}>
              <Paper sx={{ p: 2, mb: 2 }}>
                <Inspector />
              </Paper>
              <Paper sx={{ p: 2 }}>
                <JsonPreview />
              </Paper>
            </Grid>
            </Grid>
          </Container>
          <DragOverlay>
            {activeId ? (
              <Paper sx={{ p: 1, bgcolor: 'primary.light' }}>
                {activeId.toString().startsWith('palette-') ? (
                  <Typography variant="body2">
                    {activeId.toString().replace('palette-', '')}
                  </Typography>
                ) : null}
              </Paper>
            ) : null}
          </DragOverlay>
        </DndContext>
      </ErrorBoundary>
    </>
  );
}

export default App;

