import { useState, useEffect } from 'react';
import {
  Button,
  TextField,
  Paper,
  Typography,
  Stack,
  Alert,
  Box,
  IconButton,
  Tooltip,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { useBuilderStore } from '../state/store';
import { fetchFigmaVariables, extractFileKeyFromUrl } from '../utils/figmaApi';
import { convertFigmaToXofConfig } from '../utils/figmaToXof';

export function FigmaImportPanel() {
  const [fileKeyOrUrl, setFileKeyOrUrl] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const updateConfig = useBuilderStore(s => s.updateConfig);

  // Try to load token from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('figma_token');
      if (stored) {
        setToken(stored);
      }
    }
  }, []);

  const handleImport = async () => {
    if (!fileKeyOrUrl || !token) {
      setError('Please provide both file key/URL and token');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Extract file key from URL if provided
      let fileKey = fileKeyOrUrl.trim();
      const extracted = extractFileKeyFromUrl(fileKey);
      if (extracted) {
        fileKey = extracted;
      }

      if (!fileKey) {
        throw new Error('Invalid file key or URL');
      }

      // Fetch variables from Figma
      const variables = await fetchFigmaVariables(fileKey, token);

      if (variables.length === 0) {
        throw new Error('No variables found in this Figma file. Make sure variables are defined.');
      }

      // Convert to XoF config
      const xofConfig = convertFigmaToXofConfig(variables);

      // Update the builder store
      updateConfig(xofConfig);

      // Save token to localStorage (optional, for convenience)
      localStorage.setItem('figma_token', token);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import from Figma');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
          🎨 Import from Figma
        </Typography>
        <Tooltip title="Get your token from Figma Account Settings → Personal Access Tokens. File key is in the URL: figma.com/file/{KEY}/...">
          <IconButton size="small">
            <InfoIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Stack spacing={2}>
        <TextField
          label="Figma File Key or URL"
          size="small"
          value={fileKeyOrUrl}
          onChange={e => setFileKeyOrUrl(e.target.value)}
          placeholder="abc123def456 or https://figma.com/file/abc123def456/..."
          helperText="Extract from Figma file URL"
          fullWidth
        />
        <TextField
          label="Figma API Token"
          size="small"
          type="password"
          value={token}
          onChange={e => setToken(e.target.value)}
          placeholder="figd_..."
          helperText="Get from Figma Account Settings"
          fullWidth
        />
        {error && <Alert severity="error">{error}</Alert>}
        {success && (
          <Alert severity="success">
            Figma tokens imported successfully! Check the Config panel.
          </Alert>
        )}
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={loading || !fileKeyOrUrl || !token}
          fullWidth
        >
          {loading ? 'Importing...' : 'Import Tokens'}
        </Button>
      </Stack>
    </Paper>
  );
}

