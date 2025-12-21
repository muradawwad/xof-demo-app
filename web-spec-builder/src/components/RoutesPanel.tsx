import { Button, Stack, TextField, Typography, Divider, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { useBuilderStore } from '../state/store';
import { RouteSpec, ScreenSpec } from '../domain/spec';

export function RoutesPanel() {
  const routes = useBuilderStore(s => s.envelope.payload.routes);
  const screens = useBuilderStore(s => s.envelope.payload.screens);
  const selectedScreenId = useBuilderStore(s => s.selectedScreenId);
  const selectScreen = useBuilderStore(s => s.selectScreen);
  const updateRoutes = useBuilderStore(s => s.updateRoutes);
  const updateScreens = useBuilderStore(s => s.updateScreens);

  const addScreen = () => {
    try {
      const newScreen: ScreenSpec = {
        id: `screen-${screens.length + 1}`,
        title: `Screen ${screens.length + 1}`,
        dataSources: [],
        root: {
          id: 'root',
          type: 'Column',
          props: {},
          children: []
        }
      };
      updateScreens([...screens, newScreen]);
      selectScreen(newScreen.id);
    } catch (error) {
      console.error('Error adding screen:', error);
    }
  };

  const changeScreen = (idx: number, field: 'id' | 'title', value: string) => {
    const next = screens.slice();
    next[idx] = { ...next[idx], [field]: value };
    updateScreens(next);
  };

  const addRoute = () => {
    const next: RouteSpec = {
      id: `route-${routes.length + 1}`,
      screenId: screens[0]?.id ?? '',
      path: '/'
    };
    updateRoutes([...routes, next]);
  };

  const changeRoute = (idx: number, field: keyof RouteSpec, value: string) => {
    const next = routes.slice();
    next[idx] = { ...next[idx], [field]: value };
    updateRoutes(next);
  };

  return (
    <Stack spacing={2}>
      <Stack spacing={1}>
        <Typography variant="subtitle1">Screens</Typography>
        {screens.map((s, idx) => (
          <Stack key={s.id || idx} spacing={1}>
            <TextField
              label="Screen ID"
              size="small"
              value={s.id}
              onChange={e => changeScreen(idx, 'id', e.target.value)}
            />
            <TextField
              label="Title"
              size="small"
              value={s.title || ''}
              onChange={e => changeScreen(idx, 'title', e.target.value)}
            />
            <Button
              size="small"
              variant={selectedScreenId === s.id ? 'contained' : 'outlined'}
              onClick={() => selectScreen(s.id)}
            >
              {selectedScreenId === s.id ? 'Selected' : 'Select'}
            </Button>
          </Stack>
        ))}
        <Button variant="outlined" onClick={addScreen}>Add Screen</Button>
      </Stack>

      <Divider />

      <Stack spacing={1}>
        <Typography variant="subtitle1">Routes</Typography>
        {routes.map((r, idx) => (
          <Stack key={idx} spacing={1}>
            <TextField
              label="Route ID"
              size="small"
              value={r.id}
              onChange={e => changeRoute(idx, 'id', e.target.value)}
            />
            <FormControl size="small" fullWidth>
              <InputLabel>Screen</InputLabel>
              <Select
                value={r.screenId || ''}
                label="Screen"
                onChange={e => changeRoute(idx, 'screenId', e.target.value)}
              >
                {screens.length === 0 ? (
                  <MenuItem value="" disabled>No screens available</MenuItem>
                ) : (
                  screens.map(s => (
                    <MenuItem key={s.id} value={s.id}>{s.id}</MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
            <TextField
              label="Path"
              size="small"
              value={r.path}
              onChange={e => changeRoute(idx, 'path', e.target.value)}
            />
          </Stack>
        ))}
        <Button variant="outlined" onClick={addRoute} disabled={screens.length === 0}>
          Add Route
        </Button>
      </Stack>
    </Stack>
  );
}

