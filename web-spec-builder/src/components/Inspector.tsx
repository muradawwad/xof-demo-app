import { Stack, TextField, Typography, Box, Chip, Divider, Alert, List, ListItem, ListItemText, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useBuilderStore } from '../state/store';
import { findNodeById } from '../utils/nodeHelpers';
import { useState, useEffect, useMemo } from 'react';
import { validateProps, getPropDescriptions, getValidPropNames, ValidationError } from '../utils/propValidation';

export function Inspector() {
  const nodeId = useBuilderStore(s => s.selectedNodeId);
  const selectedScreenId = useBuilderStore(s => s.selectedScreenId);
  // Subscribe to the entire envelope to ensure re-renders on updates
  const envelope = useBuilderStore(s => s.envelope);
  const updateNodeInRoot = useBuilderStore(s => s.updateNodeInRoot);

  // Always get fresh screen and node from store
  const screen = useMemo(() => 
    envelope.payload.screens.find(s => s.id === selectedScreenId) || envelope.payload.screens[0],
    [envelope.payload.screens, selectedScreenId]
  );
  
  const node = useMemo(() => 
    nodeId && screen?.root ? findNodeById(screen.root, nodeId) : null,
    [nodeId, screen?.root]
  );

  const [propsJson, setPropsJson] = useState('');
  const [propsError, setPropsError] = useState('');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  // Update JSON when node changes - use props string to detect changes
  const nodePropsStr = useMemo(() => 
    node ? JSON.stringify(node.props || {}) : '',
    [node?.props]
  );

  useEffect(() => {
    if (node) {
      const propsStr = JSON.stringify(node.props || {}, null, 2);
      // Only update if props actually changed (to avoid cursor jumping while typing)
      setPropsJson(prev => {
        const prevNormalized = prev.replace(/\s/g, '');
        const newNormalized = propsStr.replace(/\s/g, '');
        if (prevNormalized !== newNormalized) {
          console.log('Inspector: Node props changed', { nodeId, type: node.type, props: node.props });
          return propsStr;
        }
        return prev;
      });
      setPropsError('');
    } else {
      setPropsJson('');
      setPropsError('');
    }
  }, [nodeId, selectedScreenId, nodePropsStr]);

  if (!nodeId || !node) {
    return (
      <Box>
        <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Inspector
        </Typography>
        <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1, mt: 1 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            <strong>No node selected</strong>
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Click on any component in the Canvas to select it and edit its properties.
          </Typography>
        </Box>
      </Box>
    );
  }

  const handlePropsChange = (newJson: string) => {
    setPropsJson(newJson);
    setPropsError('');
    setValidationErrors([]);
    
    // Try to parse and update, but don't show error for incomplete JSON while typing
    try {
      const parsed = JSON.parse(newJson);
      if (screen && nodeId && typeof parsed === 'object' && parsed !== null) {
        // Validate props against component schema
        const errors = validateProps(node.type, parsed);
        setValidationErrors(errors);
        
        if (errors.length === 0) {
          // Only update if validation passes
          console.log('Inspector: Updating props', { screenId: screen.id, nodeId, props: parsed });
          updateNodeInRoot(screen.id, nodeId, { props: parsed });
          console.log('Inspector: updateNodeInRoot called');
        } else {
          console.warn('Inspector: Validation errors, not updating props', errors);
        }
      }
    } catch (e) {
      // Only show error if JSON is clearly malformed (has closing braces)
      if (newJson.trim().endsWith('}') || newJson.trim().endsWith(']')) {
        setPropsError('Invalid JSON');
      }
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="subtitle1">Inspector</Typography>
      
      <Box>
        <Typography variant="caption" color="text.secondary">Type</Typography>
        <Chip label={node.type} size="small" sx={{ mt: 0.5 }} />
      </Box>

      <Box>
        <Typography variant="caption" color="text.secondary">ID</Typography>
        <Typography variant="body2" sx={{ mt: 0.5, fontFamily: 'monospace' }}>
          {node.id}
        </Typography>
      </Box>

      <Divider />

      <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold', mb: 1 }}>
          Edit Props (JSON)
        </Typography>
        <TextField
          label="Props"
          multiline
          minRows={8}
          maxRows={15}
          size="small"
          fullWidth
          value={propsJson}
          onChange={(e) => handlePropsChange(e.target.value)}
          error={!!propsError}
          helperText={propsError || 'Edit the props as JSON. Changes are saved automatically.'}
          sx={{
            '& .MuiInputBase-input': {
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              lineHeight: 1.5
            },
            '& .MuiInputBase-root': {
              bgcolor: 'background.paper'
            }
          }}
          placeholder='{\n  "text": "Hello",\n  "style": "title"\n}'
        />
        {!propsError && propsJson && validationErrors.length === 0 && (
          <Typography variant="caption" color="success.main" sx={{ mt: 0.5, display: 'block' }}>
            ✓ Valid JSON - changes saved
          </Typography>
        )}
        {validationErrors.length > 0 && (
          <Alert severity="error" sx={{ mt: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Validation Errors ({validationErrors.length}):
            </Typography>
            <List dense>
              {validationErrors.map((err, idx) => (
                <ListItem key={idx} sx={{ py: 0.5 }}>
                  <ListItemText
                    primary={err.prop ? `"${err.prop}": ${err.message}` : err.message}
                    primaryTypographyProps={{ variant: 'caption' }}
                  />
                </ListItem>
              ))}
            </List>
            <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
              ⚠️ Props with errors will not be saved. Fix the errors above to update the component.
            </Typography>
          </Alert>
        )}
      </Box>

      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle2">Valid Props for {node.type}</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={1}>
            {(() => {
              const propDescriptions = getPropDescriptions(node.type);
              const validProps = getValidPropNames(node.type);
              
              if (validProps.length === 0) {
                return (
                  <Typography variant="body2" color="text.secondary">
                    This component ({node.type}) doesn't accept any props. It only uses its children.
                  </Typography>
                );
              }
              
              return validProps.map(propName => {
                const propDef = propDescriptions[propName];
                return (
                  <Box key={propName} sx={{ p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {propName}
                      {propDef.required && (
                        <Chip label="Required" size="small" color="error" sx={{ ml: 1, height: 18 }} />
                      )}
                      <Chip label={propDef.type} size="small" sx={{ ml: 1, height: 18 }} />
                    </Typography>
                    {propDef.description && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {propDef.description}
                      </Typography>
                    )}
                    {propDef.enum && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Valid values: {propDef.enum.join(', ')}
                      </Typography>
                    )}
                    {(propDef.min !== undefined || propDef.max !== undefined) && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Range: {propDef.min !== undefined ? `>= ${propDef.min}` : ''} {propDef.max !== undefined ? `<= ${propDef.max}` : ''}
                      </Typography>
                    )}
                  </Box>
                );
              });
            })()}
          </Stack>
        </AccordionDetails>
      </Accordion>

      {node.children && node.children.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary">
            Children: {node.children.length}
          </Typography>
        </Box>
      )}
    </Stack>
  );
}

