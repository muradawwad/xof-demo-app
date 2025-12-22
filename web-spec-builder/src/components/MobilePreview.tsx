import { Box, Paper, Typography, TextField, Button as MuiButton, Card, CardContent, Divider as MuiDivider } from '@mui/material';
import { useBuilderStore } from '../state/store';
import { NodeSpec } from '../domain/spec';
import { findNodeById } from '../utils/nodeHelpers';

interface PreviewProps {
  node: NodeSpec;
  level?: number;
}

// Simple binding resolver for preview (just returns the string as-is for now)
function resolveBinding(value: any): string {
  if (typeof value === 'string' && value.startsWith('${') && value.endsWith('}')) {
    // Show binding expression in preview
    return `[${value}]`;
  }
  return String(value || '');
}

function PreviewNode({ node, level = 0 }: PreviewProps) {
  switch (node.type) {
    case 'Column':
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: level === 0 ? 2 : 0 }}>
          {node.children?.map((child, idx) => (
            <PreviewNode key={child.id || idx} node={child} level={level + 1} />
          ))}
        </Box>
      );

    case 'Row':
      return (
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1, alignItems: 'center' }}>
          {node.children?.map((child, idx) => (
            <PreviewNode key={child.id || idx} node={child} level={level + 1} />
          ))}
        </Box>
      );

    case 'Text':
      const text = resolveBinding(node.props?.text || '');
      const style = node.props?.style as string;
      const textStyle = style === 'title' 
        ? { fontSize: '1.5rem', fontWeight: 'bold' }
        : style === 'subtitle'
        ? { fontSize: '1.2rem', fontWeight: 500 }
        : { fontSize: '1rem' };
      
      return (
        <Typography sx={{ ...textStyle, py: 0.5 }}>
          {text || 'Text'}
        </Typography>
      );

    case 'Button':
      const buttonText = resolveBinding(node.props?.text || 'Button');
      return (
        <MuiButton variant="contained" fullWidth sx={{ my: 1 }}>
          {buttonText}
        </MuiButton>
      );

    case 'TextField':
      const placeholder = resolveBinding(node.props?.placeholder || '');
      const stateKey = node.props?.stateKey as string;
      return (
        <TextField
          fullWidth
          placeholder={placeholder || 'Enter text...'}
          variant="outlined"
          size="small"
          sx={{ my: 1 }}
          disabled
          helperText={stateKey ? `State key: ${stateKey}` : 'Missing stateKey'}
        />
      );

    case 'Card':
      return (
        <Card sx={{ my: 1, width: '100%' }}>
          <CardContent>
            {node.children?.map((child, idx) => (
              <PreviewNode key={child.id || idx} node={child} level={level + 1} />
            ))}
          </CardContent>
        </Card>
      );

    case 'LazyColumn':
      const itemsExpr = resolveBinding(node.props?.items || '');
      return (
        <Box sx={{ border: '1px dashed #ccc', p: 2, my: 1, minHeight: 100, bgcolor: 'grey.50' }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            LazyColumn: {itemsExpr}
          </Typography>
          {node.itemTemplate ? (
            <Box sx={{ border: '1px solid #ddd', p: 1, bgcolor: 'white', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                Item Template:
              </Typography>
              <PreviewNode node={node.itemTemplate} level={level + 1} />
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No item template
            </Typography>
          )}
        </Box>
      );

    case 'Spacer':
      const height = (node.props?.heightDp as number) || 8;
      return <Box sx={{ height: `${height}px` }} />;

    case 'Divider':
      return <MuiDivider sx={{ my: 1 }} />;

    case 'Image':
      const url = resolveBinding(node.props?.url || node.props?.src || '');
      const imgHeight = (node.props?.heightDp as number) || 120;
      const alt = resolveBinding(node.props?.contentDescription || 'image');
      
      return (
        <Box
          sx={{
            width: '100%',
            height: `${imgHeight}px`,
            bgcolor: 'grey.200',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #ccc',
            borderRadius: 1,
            my: 1,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {url && !url.startsWith('[') ? (
            <img
              src={url}
              alt={alt}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <Typography variant="caption" color="text.secondary">
              {url || 'No image URL'}
            </Typography>
          )}
        </Box>
      );

    default:
      return (
        <Box sx={{ p: 1, bgcolor: 'warning.light', borderRadius: 1, my: 0.5 }}>
          <Typography variant="caption">
            Unknown: {node.type}
          </Typography>
        </Box>
      );
  }
}

export function MobilePreview() {
  const selectedScreenId = useBuilderStore(s => s.selectedScreenId);
  // Subscribe to envelope changes to ensure preview updates
  const envelope = useBuilderStore(s => s.envelope);
  const screens = envelope.payload.screens;
  
  const screen = screens.find(s => s.id === selectedScreenId) || screens[0];
  const root = screen?.root;

  if (!screen) {
    return (
      <Paper sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Add a screen to see preview
        </Typography>
      </Paper>
    );
  }

  if (!root) {
    return (
      <Paper sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Add components to see preview
        </Typography>
      </Paper>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        overflow: 'auto',
        bgcolor: 'grey.100',
        position: 'relative',
        border: '2px solid',
        borderColor: 'divider',
        borderRadius: 2
      }}
    >
      {/* Mobile frame simulation */}
      <Box
        sx={{
          width: '100%',
          minHeight: '100%',
          bgcolor: 'white',
          position: 'relative',
          mx: 'auto',
          maxWidth: 375, // Typical mobile width
          boxShadow: 2,
          '&::before': {
            content: '""',
            position: 'sticky',
            top: 0,
            left: 0,
            right: 0,
            height: '32px',
            bgcolor: 'grey.900',
            zIndex: 10,
            display: 'block',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px'
          }
        }}
      >
        <Box sx={{ pt: 4, px: 2, pb: 2 }}>
          {screen.title && (
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.25rem' }}>
              {screen.title}
            </Typography>
          )}
          <PreviewNode node={root} />
        </Box>
      </Box>
    </Box>
  );
}

