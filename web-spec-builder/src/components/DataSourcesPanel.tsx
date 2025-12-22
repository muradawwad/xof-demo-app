import { Button, Stack, TextField, Typography, Box, Divider, Chip, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useBuilderStore } from '../state/store';
import { DataSourceSpec } from '../domain/spec';

export function DataSourcesPanel() {
  const screens = useBuilderStore(s => s.envelope.payload.screens);
  const selectedScreenId = useBuilderStore(s => s.selectedScreenId);
  const updateDataSources = useBuilderStore(s => s.updateDataSources);

  if (screens.length === 0) {
    return <Typography variant="body2">Add a screen first to manage data sources.</Typography>;
  }

  const addDs = (screenId: string, existingDataSources: DataSourceSpec[]) => {
    const next: DataSourceSpec = {
      id: `ds-${existingDataSources.length + 1}`,
      type: 'http.getJson',
      path: ''
    };
    updateDataSources(screenId, [...existingDataSources, next]);
  };

  const changeDs = (screenId: string, idx: number, field: keyof DataSourceSpec, value: string) => {
    const screen = screens.find(s => s.id === screenId);
    if (!screen) return;
    
    const dataSources = screen.dataSources ?? [];
    const next = dataSources.slice();
    next[idx] = { ...next[idx], [field]: value };
    updateDataSources(screenId, next);
  };

  const removeDs = (screenId: string, idx: number) => {
    const screen = screens.find(s => s.id === screenId);
    if (!screen) return;
    
    const dataSources = screen.dataSources ?? [];
    const next = dataSources.filter((_, i) => i !== idx);
    updateDataSources(screenId, next);
  };

  return (
    <Stack spacing={2}>
      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
        Data Sources
      </Typography>
      
      {screens.map((screen) => {
        const dataSources = screen.dataSources ?? [];
        const isSelected = screen.id === selectedScreenId;
        
        return (
          <Accordion 
            key={screen.id} 
            defaultExpanded={isSelected}
            sx={{
              '&:before': { display: 'none' },
              boxShadow: isSelected ? 2 : 1,
              border: isSelected ? '2px solid' : '1px solid',
              borderColor: isSelected ? 'primary.main' : 'divider'
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: isSelected ? 'bold' : 'normal' }}>
                  {screen.title || screen.id}
                </Typography>
                {dataSources.length > 0 && (
                  <Chip 
                    label={dataSources.length} 
                    size="small" 
                    color={isSelected ? 'primary' : 'default'}
                  />
                )}
                {isSelected && (
                  <Chip label="Selected" size="small" color="primary" variant="outlined" />
                )}
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={2}>
                {dataSources.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No data sources for this screen
                  </Typography>
                ) : (
                  dataSources.map((ds, idx) => (
                    <Box 
                      key={idx} 
                      sx={{ 
                        p: 1.5, 
                        border: '1px solid', 
                        borderColor: 'divider', 
                        borderRadius: 1,
                        bgcolor: 'grey.50'
                      }}
                    >
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold' }}>
                            Data Source #{idx + 1}
                          </Typography>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => removeDs(screen.id, idx)}
                            sx={{ minWidth: 'auto', px: 1 }}
                          >
                            Remove
                          </Button>
                        </Box>
                        <TextField
                          label="ID"
                          size="small"
                          fullWidth
                          value={ds.id}
                          onChange={e => changeDs(screen.id, idx, 'id', e.target.value)}
                        />
                        <TextField
                          label="Type"
                          size="small"
                          fullWidth
                          value={ds.type}
                          onChange={e => changeDs(screen.id, idx, 'type', e.target.value)}
                        />
                        <TextField
                          label="Path/URL"
                          size="small"
                          fullWidth
                          multiline
                          minRows={2}
                          value={ds.path}
                          onChange={e => changeDs(screen.id, idx, 'path', e.target.value)}
                          placeholder="https://api.example.com/data or ${state.key}"
                        />
                      </Stack>
                    </Box>
                  ))
                )}
                <Button 
                  variant="outlined" 
                  onClick={() => addDs(screen.id, dataSources)}
                  fullWidth
                  size="small"
                >
                  + Add Data Source
                </Button>
              </Stack>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Stack>
  );
}

