/**
 * Figma API utilities for fetching design tokens and file data
 */

const FIGMA_API_BASE = 'https://api.figma.com/v1';

export interface FigmaVariable {
  id: string;
  name: string;
  type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN';
  valuesByMode: Record<string, any>;
  resolvedType?: string;
}

export interface FigmaVariablesResponse {
  meta: {
    variables: Record<string, FigmaVariable>;
    variableCollections: Record<string, any>;
  };
}

export interface FigmaFile {
  document: {
    id: string;
    name: string;
    type: string;
    children?: any[];
  };
  components: Record<string, any>;
  styles: Record<string, any>;
  name: string;
  lastModified: string;
  version: string;
}

export interface FigmaNode {
  document: {
    id: string;
    name: string;
    type: string;
    children?: any[];
  };
}

/**
 * Fetch variables (design tokens) from a Figma file
 */
export async function fetchFigmaVariables(
  fileKey: string,
  token: string
): Promise<FigmaVariable[]> {
  const response = await fetch(
    `${FIGMA_API_BASE}/files/${fileKey}/variables/local`,
    {
      headers: {
        'X-Figma-Token': token,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Figma API error (${response.status}): ${errorText}`);
  }

  const data: FigmaVariablesResponse = await response.json();
  return Object.values(data.meta.variables);
}

/**
 * Fetch file metadata and structure
 */
export async function fetchFigmaFile(
  fileKey: string,
  token: string
): Promise<FigmaFile> {
  const response = await fetch(
    `${FIGMA_API_BASE}/files/${fileKey}`,
    {
      headers: {
        'X-Figma-Token': token,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Figma API error (${response.status}): ${errorText}`);
  }

  return response.json();
}

/**
 * Fetch a specific node from Figma (e.g., a screen/component design)
 */
export async function fetchFigmaNode(
  fileKey: string,
  nodeId: string,
  token: string
): Promise<FigmaNode> {
  const response = await fetch(
    `${FIGMA_API_BASE}/files/${fileKey}/nodes?ids=${nodeId}`,
    {
      headers: {
        'X-Figma-Token': token,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Figma API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data.nodes[nodeId];
}

/**
 * Extract file key from Figma URL
 * Example: https://www.figma.com/file/abc123def456/MyDesign → abc123def456
 */
export function extractFileKeyFromUrl(url: string): string | null {
  const match = url.match(/figma\.com\/file\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}


