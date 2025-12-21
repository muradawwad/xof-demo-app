import { Button, Stack, TextField, Typography } from '@mui/material';
import { useBuilderStore } from '../state/store';
import { DataSourceSpec } from '../domain/spec';

export function DataSourcesPanel() {
  const screens = useBuilderStore(s => s.envelope.payload.screens);
  const updateDataSources = useBuilderStore(s => s.updateDataSources);

  if (screens.length === 0) {
    return <Typography variant="body2">Add a screen first to manage data sources.</Typography>;
  }

  const screen = screens[0]; // MVP: first screen
  const dataSources = screen.dataSources ?? [];

  const addDs = () => {
    const next: DataSourceSpec = {
      id: `ds-${dataSources.length + 1}`,
      type: 'http.getJson',
      path: ''
    };
    updateDataSources(screen.id, [...dataSources, next]);
  };

  const changeDs = (idx: number, field: keyof DataSourceSpec, value: string) => {
    const next = dataSources.slice();
    next[idx] = { ...next[idx], [field]: value };
    updateDataSources(screen.id, next);
  };

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle1">Data sources (screen: {screen.id})</Typography>
      {dataSources.map((ds, idx) => (
        <Stack key={idx} spacing={1}>
          <TextField
            label="ID"
            size="small"
            value={ds.id}
            onChange={e => changeDs(idx, 'id', e.target.value)}
          />
          <TextField
            label="Type"
            size="small"
            value={ds.type}
            onChange={e => changeDs(idx, 'type', e.target.value)}
          />
          <TextField
            label="Path"
            size="small"
            value={ds.path}
            onChange={e => changeDs(idx, 'path', e.target.value)}
          />
        </Stack>
      ))}
      <Button variant="outlined" onClick={addDs}>Add data source</Button>
    </Stack>
  );
}

