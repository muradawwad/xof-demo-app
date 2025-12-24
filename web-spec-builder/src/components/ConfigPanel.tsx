import { useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  Stack,
  Typography,
  Box,
  IconButton,
  Chip,
  Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useBuilderStore } from '../state/store';
import { FeatureConfig, FeatureTheme, ComponentStyle } from '../domain/spec';

export function ConfigPanel() {
  const envelope = useBuilderStore(s => s.envelope);
  const updateConfig = useBuilderStore(s => s.updateConfig);
  const config = envelope.payload.config || null;

  const [expanded, setExpanded] = useState<string | false>('theme');

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const updateTheme = (updates: Partial<FeatureTheme>) => {
    updateConfig({
      ...config,
      theme: {
        ...config?.theme,
        ...updates
      },
      strings: config?.strings || {},
      styles: config?.styles || {}
    });
  };

  const updateStrings = (key: string, value: string) => {
    const strings = { ...(config?.strings || {}) };
    if (value.trim() === '') {
      delete strings[key];
    } else {
      strings[key] = value;
    }
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings,
      styles: config?.styles || {}
    });
  };

  const addString = () => {
    const strings = { ...(config?.strings || {}) };
    const newKey = `string_${Object.keys(strings).length + 1}`;
    strings[newKey] = '';
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings,
      styles: config?.styles || {}
    });
  };

  const removeString = (key: string) => {
    const strings = { ...(config?.strings || {}) };
    delete strings[key];
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings,
      styles: config?.styles || {}
    });
  };

  const updateStyle = (styleName: string, updates: Partial<ComponentStyle>) => {
    const styles = { ...(config?.styles || {}) };
    styles[styleName] = {
      ...styles[styleName],
      ...updates
    };
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings: config?.strings || {},
      styles
    });
  };

  const addStyle = () => {
    const styles = { ...(config?.styles || {}) };
    const newName = `style_${Object.keys(styles).length + 1}`;
    styles[newName] = {};
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings: config?.strings || {},
      styles
    });
  };

  const removeStyle = (styleName: string) => {
    const styles = { ...(config?.styles || {}) };
    delete styles[styleName];
    updateConfig({
      ...config,
      theme: config?.theme || null,
      strings: config?.strings || {},
      styles
    });
  };

  const clearConfig = () => {
    if (confirm('Are you sure you want to remove all configuration?')) {
      updateConfig(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1">Configuration</Typography>
        {config && (
          <Button size="small" color="error" onClick={clearConfig}>
            Clear Config
          </Button>
        )}
      </Box>

      {!config && (
        <Box sx={{ p: 2, border: '1px dashed #ccc', borderRadius: 1, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            No configuration set
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => updateConfig({ theme: null, strings: {}, styles: {} })}
            sx={{ mt: 1 }}
          >
            Add Configuration
          </Button>
        </Box>
      )}

      {config && (
        <>
          {/* Theme Section */}
          <Accordion expanded={expanded === 'theme'} onChange={handleAccordionChange('theme')}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle2">Theme</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={2}>
                <TextField
                  label="Primary Color"
                  size="small"
                  fullWidth
                  value={config.theme?.primaryColor || ''}
                  onChange={(e) => updateTheme({ primaryColor: e.target.value || null })}
                  placeholder="#6200EE"
                  helperText="Hex color code"
                />
                <TextField
                  label="Secondary Color"
                  size="small"
                  fullWidth
                  value={config.theme?.secondaryColor || ''}
                  onChange={(e) => updateTheme({ secondaryColor: e.target.value || null })}
                  placeholder="#03DAC6"
                  helperText="Hex color code"
                />
                <TextField
                  label="Background Color"
                  size="small"
                  fullWidth
                  value={config.theme?.backgroundColor || ''}
                  onChange={(e) => updateTheme({ backgroundColor: e.target.value || null })}
                  placeholder="#FFFBFE"
                  helperText="Hex color code"
                />
                <TextField
                  label="Surface Color"
                  size="small"
                  fullWidth
                  value={config.theme?.surfaceColor || ''}
                  onChange={(e) => updateTheme({ surfaceColor: e.target.value || null })}
                  placeholder="#FFFFFF"
                  helperText="Hex color code"
                />
              </Stack>
            </AccordionDetails>
          </Accordion>

          {/* Strings Section */}
          <Accordion expanded={expanded === 'strings'} onChange={handleAccordionChange('strings')}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle2">
                Strings ({Object.keys(config.strings || {}).length})
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={2}>
                {Object.entries(config.strings || {}).map(([key, value]) => (
                  <Box key={key} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <TextField
                      label="Key"
                      size="small"
                      value={key}
                      onChange={(e) => {
                        const strings = { ...(config.strings || {}) };
                        const newKey = e.target.value;
                        if (newKey !== key && !strings[newKey]) {
                          strings[newKey] = value;
                          delete strings[key];
                          updateConfig({
                            ...config,
                            strings,
                            theme: config.theme || null,
                            styles: config.styles || {}
                          });
                        }
                      }}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      label="Value"
                      size="small"
                      value={value}
                      onChange={(e) => updateStrings(key, e.target.value)}
                      sx={{ flex: 2 }}
                    />
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeString(key)}
                      sx={{ mt: 0.5 }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={addString}
                  fullWidth
                >
                  Add String
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Use in components: <code>{'${config.strings.keyName}'}</code>
                </Typography>
              </Stack>
            </AccordionDetails>
          </Accordion>

          {/* Styles Section */}
          <Accordion expanded={expanded === 'styles'} onChange={handleAccordionChange('styles')}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle2">
                Styles ({Object.keys(config.styles || {}).length})
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={3}>
                {Object.entries(config.styles || {}).map(([styleName, style]) => (
                  <Box key={styleName} sx={{ border: '1px solid #eee', p: 2, borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="body2" fontWeight="bold">
                        {styleName}
                      </Typography>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeStyle(styleName)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                    <Stack spacing={2}>
                      <TextField
                        label="Font Size"
                        size="small"
                        type="number"
                        value={style.fontSize || ''}
                        onChange={(e) =>
                          updateStyle(styleName, {
                            fontSize: e.target.value ? parseInt(e.target.value) : null
                          })
                        }
                        placeholder="16"
                        helperText="sp units"
                      />
                      <TextField
                        label="Font Weight"
                        size="small"
                        value={style.fontWeight || ''}
                        onChange={(e) => updateStyle(styleName, { fontWeight: e.target.value || null })}
                        placeholder="normal, bold, medium, etc."
                        helperText="normal | bold | medium | light | etc."
                      />
                      <TextField
                        label="Color"
                        size="small"
                        value={style.color || ''}
                        onChange={(e) => updateStyle(styleName, { color: e.target.value || null })}
                        placeholder="#000000"
                        helperText="Hex color code"
                      />
                      <TextField
                        label="Padding"
                        size="small"
                        type="number"
                        value={style.padding || ''}
                        onChange={(e) =>
                          updateStyle(styleName, {
                            padding: e.target.value ? parseFloat(e.target.value) : null
                          })
                        }
                        placeholder="8"
                        helperText="dp units"
                      />
                      <TextField
                        label="Elevation"
                        size="small"
                        type="number"
                        value={style.elevation || ''}
                        onChange={(e) =>
                          updateStyle(styleName, {
                            elevation: e.target.value ? parseFloat(e.target.value) : null
                          })
                        }
                        placeholder="2"
                        helperText="dp units (for buttons, cards)"
                      />
                    </Stack>
                  </Box>
                ))}
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={addStyle}
                  fullWidth
                >
                  Add Style
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Common style names: <code>title</code>, <code>subtitle</code>, <code>button</code>, <code>card</code>, <code>textField</code>
                </Typography>
              </Stack>
            </AccordionDetails>
          </Accordion>
        </>
      )}
    </Stack>
  );
}


