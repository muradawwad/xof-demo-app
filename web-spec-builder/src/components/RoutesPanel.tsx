import { Button, Stack, TextField, Typography, Divider, Select, MenuItem, FormControl, InputLabel, IconButton, Box } from '@mui/material';
import { Delete } from '@mui/icons-material';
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

  const deleteScreen = (screenId: string) => {
    if (screens.length <= 1) {
      alert('Cannot delete the last screen. At least one screen is required.');
      return;
    }

    if (!confirm(`Are you sure you want to delete screen "${screenId}"? This will also remove all routes that reference this screen.`)) {
      return;
    }

    // Remove the screen
    const updatedScreens = screens.filter(s => s.id !== screenId);
    updateScreens(updatedScreens);

    // Remove routes that reference this screen
    const updatedRoutes = routes.filter(r => r.screenId !== screenId);
    updateRoutes(updatedRoutes);

    // If the deleted screen was selected, select another one
    if (selectedScreenId === screenId) {
      if (updatedScreens.length > 0) {
        selectScreen(updatedScreens[0].id);
      } else {
        selectScreen(undefined);
      }
    }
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

  const deleteRoute = (idx: number) => {
    const route = routes[idx];
    if (!confirm(`Are you sure you want to delete route "${route.id}"?`)) {
      return;
    }
    const updatedRoutes = routes.filter((_, i) => i !== idx);
    updateRoutes(updatedRoutes);
  };

  return (
    <Stack spacing={2}>
      <Stack spacing={1}>
        <Typography variant="subtitle1">Screens</Typography>
        {screens.map((s, idx) => (
          <Box
            key={s.id || idx}
            sx={{
              p: 1.5,
              border: '1px solid',
              borderColor: selectedScreenId === s.id ? 'primary.main' : 'divider',
              borderRadius: 1,
              bgcolor: selectedScreenId === s.id ? 'primary.light' : 'background.paper'
            }}
          >
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold' }}>
                  Screen #{idx + 1}
                </Typography>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => deleteScreen(s.id)}
                  disabled={screens.length <= 1}
                  title={screens.length <= 1 ? 'Cannot delete the last screen' : 'Delete screen'}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Box>
              <TextField
                label="Screen ID"
                size="small"
                fullWidth
                value={s.id}
                onChange={e => changeScreen(idx, 'id', e.target.value)}
              />
              <TextField
                label="Title"
                size="small"
                fullWidth
                value={s.title || ''}
                onChange={e => changeScreen(idx, 'title', e.target.value)}
              />
              <Button
                size="small"
                variant={selectedScreenId === s.id ? 'contained' : 'outlined'}
                onClick={() => selectScreen(s.id)}
                fullWidth
              >
                {selectedScreenId === s.id ? '✓ Selected' : 'Select'}
              </Button>
            </Stack>
          </Box>
        ))}
        <Button variant="outlined" onClick={addScreen}>Add Screen</Button>
      </Stack>

      <Divider />

      <Stack spacing={1}>
        <Typography variant="subtitle1">Routes</Typography>
        {routes.map((r, idx) => (
          <Box
            key={idx}
            sx={{
              p: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.paper'
            }}
          >
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 'bold' }}>
                  Route #{idx + 1}
                </Typography>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => deleteRoute(idx)}
                  title="Delete route"
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Box>
              <TextField
                label="Route ID"
                size="small"
                fullWidth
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
                fullWidth
                value={r.path}
                onChange={e => changeRoute(idx, 'path', e.target.value)}
              />
            </Stack>
          </Box>
        ))}
        <Button variant="outlined" onClick={addRoute} disabled={screens.length === 0}>
          Add Route
        </Button>
      </Stack>
    </Stack>
  );
}

