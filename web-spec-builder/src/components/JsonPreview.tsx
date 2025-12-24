import { Button, Stack, Typography } from '@mui/material';
import { useBuilderStore } from '../state/store';
import { computeChecksum } from '../domain/checksum';
import { validateEnvelope } from '../domain/validators';

export function JsonPreview() {
  const envelope = useBuilderStore(s => s.envelope);
  const updatePayload = useBuilderStore(s => s.updatePayload);

  const errors = validateEnvelope(envelope);

  const download = async () => {
    const checksum = await computeChecksum(envelope.payload);
    const withChecksum = { ...envelope, checksumSha256: checksum };
    const blob = new Blob([JSON.stringify(withChecksum, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${withChecksum.featureId || 'feature'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle1">JSON Preview</Typography>
      {errors.length > 0 && (
        <Stack spacing={0.5} sx={{ p: 1, border: '1px solid #f0ad4e', borderRadius: 1, bgcolor: '#fff8e1' }}>
          {errors.map((e, i) => (
            <Typography key={i} variant="caption" color="text.secondary">
              {e.path}: {e.message}
            </Typography>
          ))}
        </Stack>
      )}
      <pre style={{ background: '#f7f7f7', padding: 12, borderRadius: 8, overflow: 'auto', maxHeight: 300 }}>
        {JSON.stringify(envelope, null, 2)}
      </pre>
      <Button variant="contained" onClick={download}>
        Download JSON (with checksum)
      </Button>
    </Stack>
  );
}


