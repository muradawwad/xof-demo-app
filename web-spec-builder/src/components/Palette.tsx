import { Stack, Chip, Typography } from '@mui/material';
import { useDraggable } from '@dnd-kit/core';

const components = ['Column', 'Row', 'Text', 'Button', 'TextField', 'Card', 'LazyColumn', 'Spacer', 'Divider', 'Image'];

function DraggableComponent({ type }: { type: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { type }
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1
      }
    : { opacity: isDragging ? 0.5 : 1 };

  return (
    <Chip
      ref={setNodeRef}
      label={type}
      {...listeners}
      {...attributes}
      style={style}
      sx={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    />
  );
}

export function Palette() {
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle1">Palette</Typography>
      <Stack direction="row" flexWrap="wrap" gap={1}>
        {components.map(c => (
          <DraggableComponent key={c} type={c} />
        ))}
      </Stack>
      <Typography variant="caption" color="text.secondary">
        Drag components to canvas
      </Typography>
    </Stack>
  );
}

