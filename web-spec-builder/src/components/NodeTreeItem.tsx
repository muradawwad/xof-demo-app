import { Box, Typography, IconButton, Stack, Chip, Paper } from '@mui/material';
import { Add, Delete, ExpandMore, ChevronRight } from '@mui/icons-material';
import { useState } from 'react';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { useBuilderStore } from '../state/store';
import { NodeSpec } from '../domain/spec';

interface NodeTreeItemProps {
  node: NodeSpec;
  level: number;
  onSelect: (id?: string) => void;
  selectedId?: string;
  screenId: string;
}

export function NodeTreeItem({ node, level, onSelect, selectedId, screenId }: NodeTreeItemProps) {
  const [expanded, setExpanded] = useState(true);
  const deleteNodeFromRoot = useBuilderStore(s => s.deleteNodeFromRoot);
  const addNodeToParent = useBuilderStore(s => s.addNodeToParent);
  const isSelected = node.id === selectedId;
  const hasChildren = node.children && node.children.length > 0;
  const canHaveChildren = ['Column', 'Row', 'Card', 'LazyColumn'].includes(node.type);
  
  // Safety check: ensure node has an id
  if (!node.id) {
    console.warn('NodeTreeItem: node missing id', node);
    return null;
  }

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `drop-${node.id}`,
    data: { type: 'node', nodeId: node.id, screenId }
  });

  const { attributes, listeners, setNodeRef: setDragRef, transform, isDragging } = useDraggable({
    id: `node-${node.id}`,
    data: { type: 'node', nodeId: node.id, screenId }
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1
      }
    : { opacity: isDragging ? 0.5 : 1 };

  return (
    <Box
      ref={(el) => {
        setDropRef(el);
      }}
      style={style}
      sx={{
        mb: 1,
        ml: level * 2,
        opacity: isDragging ? 0.5 : 1,
        position: 'relative'
      }}
    >
      <Paper
        elevation={isSelected ? 4 : 1}
        sx={{
          p: 0,
          bgcolor: isSelected ? 'primary.light' : isOver ? 'action.hover' : 'background.paper',
          border: '2px solid',
          borderColor: isSelected ? 'primary.main' : 'divider',
          transition: 'all 0.2s',
          '&:hover': {
            bgcolor: isSelected ? 'primary.light' : 'action.hover',
            borderColor: isSelected ? 'primary.main' : 'primary.light',
            boxShadow: 2
          },
          '& button': {
            cursor: 'pointer',
            pointerEvents: 'auto'
          }
        }}
      >
        <Box
          ref={setDragRef}
          {...listeners}
          {...attributes}
          sx={{
            display: 'flex',
            alignItems: 'center',
            p: 0.5,
            cursor: isDragging ? 'grabbing' : 'grab',
            opacity: 0.3,
            '&:hover': {
              opacity: 1
            }
          }}
          title="Drag to move"
        >
          <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>⋮⋮</Typography>
        </Box>
        
        <Box
          onClick={(e) => {
            // Only select if not clicking on a button
            if ((e.target as HTMLElement).closest('button') === null) {
              console.log('NodeTreeItem: Clicking to select node', node.id);
              onSelect(node.id);
            }
          }}
          sx={{
            p: 1.5,
            cursor: 'pointer',
            '&:hover': {
              bgcolor: isSelected ? 'primary.light' : 'action.hover'
            }
          }}
        >
        <Stack direction="row" alignItems="center" spacing={1}>
          {hasChildren && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? <ExpandMore fontSize="small" /> : <ChevronRight fontSize="small" />}
            </IconButton>
          )}
          {!hasChildren && <Box width={32} />}
          
          <Chip 
            label={node.type} 
            size="small" 
            color={isSelected ? 'primary' : 'default'}
            sx={{ fontWeight: isSelected ? 'bold' : 'normal' }}
          />
          
          {node.id && (
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
              {node.id.substring(0, 8)}...
            </Typography>
          )}
          
          {isSelected && (
            <Typography variant="caption" color="primary.main" sx={{ ml: 'auto', fontWeight: 'bold' }}>
              ✓ Selected
            </Typography>
          )}

          <Box flexGrow={1} />

          {canHaveChildren && (
            <IconButton
              size="small"
              onMouseDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                console.log('Add button clicked, adding child to node:', node.id);
                if (node.id) {
                  // Add a Text component by default
                  addNodeToParent(screenId, node.id, 'Text');
                  // Expand the node to show the new child
                  setExpanded(true);
                }
              }}
              title="Add child component"
            >
              <Add fontSize="small" />
            </IconButton>
          )}

          {node.id && node.id !== 'root' && (
            <IconButton
              size="small"
              onMouseDown={(e) => {
                // Prevent drag from starting when clicking delete
                e.stopPropagation();
                e.preventDefault();
              }}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                console.log('Delete button clicked for node:', node.id, 'screenId:', screenId);
                try {
                  deleteNodeFromRoot(screenId, node.id!);
                  if (selectedId === node.id) {
                    onSelect(undefined);
                  }
                } catch (error) {
                  console.error('Error in delete handler:', error);
                }
              }}
              color="error"
              title="Delete component"
              sx={{
                pointerEvents: 'auto',
                zIndex: 10,
                '&:hover': {
                  backgroundColor: 'error.light'
                }
              }}
            >
              <Delete fontSize="small" />
            </IconButton>
          )}
        </Stack>

        {node.props && Object.keys(node.props).length > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            Props: {Object.keys(node.props).join(', ')}
          </Typography>
        )}
        </Box>
      </Paper>

      {expanded && hasChildren && (
        <Box mt={1}>
          {node.children!.map((child) => (
            <NodeTreeItem
              key={child.id || `child-${Math.random()}`}
              node={child}
              level={level + 1}
              onSelect={onSelect}
              selectedId={selectedId}
              screenId={screenId}
            />
          ))}
        </Box>
      )}

      {expanded && node.itemTemplate && (
        <Box mt={1} ml={2} sx={{ borderLeft: '2px solid', borderColor: 'divider', pl: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Item Template:
          </Typography>
          <NodeTreeItem
            node={node.itemTemplate}
            level={level + 1}
            onSelect={onSelect}
            selectedId={selectedId}
            screenId={screenId}
          />
        </Box>
      )}
    </Box>
  );
}

