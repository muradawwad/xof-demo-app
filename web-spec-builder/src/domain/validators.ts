import { FeatureEnvelope, FeatureSpec } from './spec';

export interface ValidationError {
  path: string;
  message: string;
}

export function validateEnvelope(env: FeatureEnvelope): ValidationError[] {
  const errors: ValidationError[] = [];
  if (env.specVersion <= 0) errors.push({ path: '$.specVersion', message: 'must be > 0' });
  if (!env.featureId.trim()) errors.push({ path: '$.featureId', message: 'must not be blank' });
  errors.push(...validatePayload(env.payload));
  return errors;
}

export function validatePayload(payload: FeatureSpec): ValidationError[] {
  const errors: ValidationError[] = [];
  const screenIds = new Set(payload.screens.map(s => s.id));
  const routeIds = new Set<string>();

  payload.routes.forEach((r, idx) => {
    if (!r.id.trim()) errors.push({ path: `$.payload.routes[${idx}].id`, message: 'must not be blank' });
    if (routeIds.has(r.id)) errors.push({ path: `$.payload.routes[${idx}].id`, message: 'duplicate route id' });
    routeIds.add(r.id);
    if (!r.path.startsWith('/')) errors.push({ path: `$.payload.routes[${idx}].path`, message: 'must start with "/"' });
    if (!screenIds.has(r.screenId)) errors.push({ path: `$.payload.routes[${idx}].screenId`, message: `unknown screenId '${r.screenId}'` });
  });

  payload.screens.forEach((s, idx) => {
    if (!s.id.trim()) errors.push({ path: `$.payload.screens[${idx}].id`, message: 'must not be blank' });
    if (!s.root?.type?.trim()) errors.push({ path: `$.payload.screens[${idx}].root.type`, message: 'root must have type' });
  });

  return errors;
}


