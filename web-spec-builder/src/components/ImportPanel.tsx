import { useState } from 'react';
import { Box, Button, Typography, Alert, Paper, Stack } from '@mui/material';
import { Upload, FileUpload, Download } from '@mui/icons-material';
import { useBuilderStore } from '../state/store';
import { FeatureEnvelope } from '../domain/spec';

export function ImportPanel() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const envelope = useBuilderStore(s => s.envelope);
  const updateEnvelope = useBuilderStore(s => s.updateEnvelope);
  const selectScreen = useBuilderStore(s => s.selectScreen);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const json = JSON.parse(text);

        // Validate it's a feature envelope
        if (!json.payload && !json.screens && !json.routes) {
          // Try to handle both envelope format and just payload format
          if (json.screens || json.routes) {
            // It's just the payload
            const envelope: FeatureEnvelope = {
              specVersion: json.specVersion || 1,
              minEngineVersion: json.minEngineVersion || 1,
              featureId: json.featureId || 'imported',
              checksumSha256: json.checksumSha256 || '',
              signature: json.signature || '',
              payload: json
            };
            loadEnvelope(envelope);
          } else {
            throw new Error('Invalid JSON format. Expected feature envelope or payload with screens/routes.');
          }
        } else if (json.payload) {
          // It's a full envelope
          loadEnvelope(json as FeatureEnvelope);
        } else {
          throw new Error('Invalid JSON format. Missing payload or screens/routes.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse JSON file');
        console.error('Import error:', err);
      }
    };

    reader.onerror = () => {
      setError('Failed to read file');
    };

    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  };

  const loadEnvelope = (envelope: FeatureEnvelope) => {
    try {
      // Update the entire envelope (this will also auto-select the first screen)
      updateEnvelope(envelope);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load envelope');
      console.error('Load error:', err);
    }
  };

  const handlePaste = () => {
    navigator.clipboard.readText().then((text) => {
      try {
        const json = JSON.parse(text);
        
        if (!json.payload && !json.screens && !json.routes) {
          if (json.screens || json.routes) {
            const envelope: FeatureEnvelope = {
              specVersion: json.specVersion || 1,
              minEngineVersion: json.minEngineVersion || 1,
              featureId: json.featureId || 'imported',
              checksumSha256: json.checksumSha256 || '',
              signature: json.signature || '',
              payload: json
            };
            loadEnvelope(envelope);
          } else {
            throw new Error('Invalid JSON format.');
          }
        } else if (json.payload) {
          loadEnvelope(json as FeatureEnvelope);
        } else {
          throw new Error('Invalid JSON format.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse JSON from clipboard');
      }
    }).catch(() => {
      setError('Failed to read from clipboard. Please ensure clipboard access is allowed.');
    });
  };

  const handleExport = () => {
    try {
      const jsonString = JSON.stringify(envelope, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${envelope.featureId || 'feature'}_envelope.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export JSON');
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
        Import / Export
      </Typography>
      
      <Stack spacing={1} sx={{ mt: 2, mb: 2 }}>
        <input
          accept=".json,application/json"
          style={{ display: 'none' }}
          id="import-json-file"
          type="file"
          onChange={handleFileUpload}
        />
        <label htmlFor="import-json-file">
          <Button
            variant="outlined"
            component="span"
            fullWidth
            startIcon={<FileUpload />}
          >
            Upload JSON File
          </Button>
        </label>
        
        <Button
          variant="outlined"
          fullWidth
          startIcon={<Upload />}
          onClick={handlePaste}
        >
          Paste from Clipboard
        </Button>

        <Box sx={{ my: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            ────────────────
          </Typography>
        </Box>

        <Button
          variant="contained"
          fullWidth
          startIcon={<Download />}
          onClick={handleExport}
          color="primary"
        >
          Export JSON
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mt: 2 }} onClose={() => setSuccess(false)}>
          JSON imported successfully! The spec has been loaded.
        </Alert>
      )}

      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
        <strong>Import:</strong> Upload a feature envelope JSON file or paste JSON from clipboard. The file should contain a feature envelope with screens, routes, and components.
        <br /><br />
        <strong>Export:</strong> Download the current spec as a JSON file that can be used in the mobile app.
      </Typography>
    </Paper>
  );
}

