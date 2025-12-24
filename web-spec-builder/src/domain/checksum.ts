import { FeatureSpec } from './spec';

// Canonical stringify: compact separators to match mobile checksum logic.
const canonicalStringify = (payload: FeatureSpec) =>
  JSON.stringify(payload, (_k, v) => v, 0);

export async function computeChecksum(payload: FeatureSpec): Promise<string> {
  const text = canonicalStringify(payload);
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}


