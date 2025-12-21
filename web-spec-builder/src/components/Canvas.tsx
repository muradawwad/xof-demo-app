import { Box, Typography, Paper, IconButton, Stack } from '@mui/material';
import { Delete } from '@mui/icons-material';
import { useDroppable } from '@dnd-kit/core';
import { useBuilderStore } from '../state/store';
import { NodeTreeItem } from './NodeTreeItem';

export function Canvas() {
  const screen = useBuilderStore(s => {
    const selectedScreenId = s.selectedScreenId || s.envelope.payload.screens[0]?.id;
    return s.envelope.payload.screens.find(sc => sc.id === selectedScreenId);
  });
  const selectedNodeId = useBuilderStore(s => s.selectedNodeId);
  const selectNode = useBuilderStore(s => s.selectNode);
  const deleteNodeFromRoot = useBuilderStore(s => s.deleteNodeFromRoot);

  // Always call hooks before any conditional returns
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-root',
    data: { type: 'canvas', screenId: screen?.id || '' }
  });

  if (!screen) {
    return (
      <Box p={2}>
        <Typography variant="body2">Add a screen to start designing.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="subtitle1">
          Screen: {screen.id}
        </Typography>
        {screen.root && screen.root.children && screen.root.children.length > 0 && (
          <IconButton
            size="small"
            onClick={() => {
              // Clear all children from root instead of deleting root
              useBuilderStore.getState().updateNodeInRoot(screen.id, screen.root!.id!, {
                children: []
              });
              selectNode(undefined);
            }}
            color="error"
            title="Clear all components"
          >
            <Delete fontSize="small" />
          </IconButton>
        )}
      </Stack>

      <Paper
        ref={setNodeRef}
        sx={{
          p: 2,
          minHeight: 400,
          bgcolor: isOver ? 'action.hover' : 'background.paper',
          border: '2px dashed',
          borderColor: isOver ? 'primary.main' : 'divider',
          transition: 'all 0.2s'
        }}
      >
        {screen.root && screen.root.id ? (
          <>
            <Box sx={{ mb: 2, p: 1, bgcolor: 'info.light', borderRadius: 1 }}>
              <Typography variant="caption" color="info.dark">
                💡 <strong>Tip:</strong> Click on any component below to select it and edit its properties in the Inspector panel (right side)
              </Typography>
            </Box>
            {screen.root.children && screen.root.children.length > 0 ? (
              <NodeTreeItem
                node={screen.root}
                level={0}
                onSelect={selectNode}
                selectedId={selectedNodeId}
                screenId={screen.id}
              />
            ) : (
              <Box>
                <NodeTreeItem
                  node={screen.root}
                  level={0}
                  onSelect={selectNode}
                  selectedId={selectedNodeId}
                  screenId={screen.id}
                />
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4, mt: 2 }}>
                  Drop components here to build your UI
                </Typography>
              </Box>
            )}
          </>
        ) : (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
            Drop a component here to start building
          </Typography>
        )}
      </Paper>
    </Box>
  );
}

