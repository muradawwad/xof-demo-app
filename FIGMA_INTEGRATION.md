# Figma Integration Guide for FoF

This guide explains how to integrate Figma design tokens and designs with the FoF (Feature on Feature) system.

## Table of Contents
1. [Overview](#overview)
2. [Getting a Figma API Token](#getting-a-figma-api-token)
3. [Fetching Design Tokens from Figma](#fetching-design-tokens-from-figma)
4. [Converting Figma Tokens to FoF Config](#converting-figma-tokens-to-fof-config)
5. [Web Builder Integration](#web-builder-integration)
6. [Build-Time Integration](#build-time-integration)
7. [Example: Complete Workflow](#example-complete-workflow)

---

## Overview

Figma integration allows you to:
- **Sync design tokens** (colors, typography, spacing) from Figma to FoF config
- **Fetch component designs** from Figma and convert them to FoF JSON specs
- **Keep designs in sync** with your mobile app automatically

### Integration Points

```
Figma Design File
    ↓
Figma API (with token)
    ↓
Token Converter
    ↓
FoF Config JSON
    ↓
Feature Envelope
    ↓
Mobile App
```

---

## Getting a Figma API Token

### Step 1: Create a Figma Personal Access Token

1. Go to [Figma Account Settings](https://www.figma.com/settings)
2. Scroll to **Personal Access Tokens**
3. Click **Create a new personal access token**
4. Give it a name (e.g., "FoF Integration")
5. Copy the token (you'll only see it once!)

### Step 2: Store the Token Securely

**For Web Builder (Development):**
```bash
# Create .env file in web-spec-builder/
echo "VITE_FIGMA_TOKEN=your_token_here" > web-spec-builder/.env
```

**For Build Scripts:**
```bash
# Add to your shell profile or CI/CD secrets
export FIGMA_TOKEN=your_token_here
```

**⚠️ Security Note:** Never commit tokens to version control! Add `.env` to `.gitignore`.

---

## Fetching Design Tokens from Figma

### Figma API Endpoints

Figma provides several APIs for fetching design data:

1. **File API** - Get file structure and nodes
2. **Variables API** - Get design tokens (colors, typography, spacing)
3. **Images API** - Export images/assets

### Example: Fetching Variables (Design Tokens)

```typescript
// web-spec-builder/src/utils/figmaApi.ts

const FIGMA_API_BASE = 'https://api.figma.com/v1';

export interface FigmaToken {
  token: string;
}

export interface FigmaVariable {
  id: string;
  name: string;
  type: 'COLOR' | 'FLOAT' | 'STRING';
  valuesByMode: Record<string, any>;
}

export interface FigmaFile {
  document: {
    id: string;
    name: string;
  };
  styles: Record<string, any>;
  variables: Record<string, FigmaVariable>;
}

/**
 * Fetch variables from a Figma file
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
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  const data = await response.json();
  return Object.values(data.meta.variables);
}

/**
 * Fetch file metadata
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
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  return response.json();
}
```

### Example: Fetching a Specific Node (Component)

```typescript
/**
 * Fetch a specific node from Figma (e.g., a screen design)
 */
export async function fetchFigmaNode(
  fileKey: string,
  nodeId: string,
  token: string
): Promise<any> {
  const response = await fetch(
    `${FIGMA_API_BASE}/files/${fileKey}/nodes?ids=${nodeId}`,
    {
      headers: {
        'X-Figma-Token': token,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Figma API error: ${response.statusText}`);
  }

  const data = await response.json();
  return data.nodes[nodeId];
}
```

---

## Converting Figma Tokens to FoF Config

### Color Tokens

```typescript
// web-spec-builder/src/utils/figmaToFof.ts

import { FigmaVariable } from './figmaApi';
import { FeatureConfig, FeatureTheme, ComponentStyle } from '../domain/spec';

/**
 * Convert Figma color variables to FoF theme
 */
export function convertFigmaColorsToTheme(
  variables: FigmaVariable[]
): FeatureTheme {
  const theme: FeatureTheme = {};

  // Filter color variables
  const colorVars = variables.filter(v => v.type === 'COLOR');

  for (const variable of colorVars) {
    const name = variable.name.toLowerCase();
    const value = variable.valuesByMode[Object.keys(variable.valuesByMode)[0]];

    // Convert Figma color to hex
    const hex = figmaColorToHex(value);

    // Map common naming patterns
    if (name.includes('primary')) {
      theme.primaryColor = hex;
    } else if (name.includes('secondary')) {
      theme.secondaryColor = hex;
    } else if (name.includes('background')) {
      theme.backgroundColor = hex;
    } else if (name.includes('surface')) {
      theme.surfaceColor = hex;
    }
  }

  return theme;
}

/**
 * Convert Figma color format to hex string
 * Figma colors are in RGBA format: { r: 1.0, g: 0.42, b: 0.21, a: 1.0 }
 */
function figmaColorToHex(color: { r: number; g: number; b: number; a?: number }): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const a = color.a !== undefined ? Math.round(color.a * 255) : 255;

  if (a < 255) {
    // Include alpha if not fully opaque
    return `#${[r, g, b, a].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  }
  return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}
```

### Typography Tokens

```typescript
/**
 * Convert Figma typography variables to FoF styles
 */
export function convertFigmaTypographyToStyles(
  variables: FigmaVariable[]
): Record<string, ComponentStyle> {
  const styles: Record<string, ComponentStyle> = {};

  // Filter typography-related variables
  const typographyVars = variables.filter(v => 
    v.type === 'FLOAT' && 
    (v.name.toLowerCase().includes('font') || 
     v.name.toLowerCase().includes('size') ||
     v.name.toLowerCase().includes('weight'))
  );

  // Group by style name (e.g., "title", "body", "caption")
  const styleGroups: Record<string, Partial<ComponentStyle>> = {};

  for (const variable of typographyVars) {
    const name = variable.name.toLowerCase();
    const value = variable.valuesByMode[Object.keys(variable.valuesByMode)[0]];

    // Extract style name (e.g., "title/fontSize" → "title")
    const parts = name.split('/');
    const styleName = parts[0] || 'body';
    const property = parts[1] || name;

    if (!styleGroups[styleName]) {
      styleGroups[styleName] = {};
    }

    if (property.includes('size') || property.includes('fontsize')) {
      styleGroups[styleName].fontSize = Math.round(value);
    } else if (property.includes('weight')) {
      styleGroups[styleName].fontWeight = mapFigmaWeightToFoF(value);
    }
  }

  // Convert to ComponentStyle format
  for (const [styleName, style] of Object.entries(styleGroups)) {
    styles[styleName] = {
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      ...style,
    } as ComponentStyle;
  }

  return styles;
}

/**
 * Map Figma font weight to FoF weight string
 */
function mapFigmaWeightToFoF(weight: number): string {
  if (weight <= 300) return 'light';
  if (weight <= 400) return 'normal';
  if (weight <= 500) return 'medium';
  if (weight <= 600) return 'semibold';
  if (weight <= 700) return 'bold';
  return 'extrabold';
}
```

### Spacing Tokens

```typescript
/**
 * Convert Figma spacing variables to FoF component styles
 */
export function convertFigmaSpacingToStyles(
  variables: FigmaVariable[]
): Record<string, ComponentStyle> {
  const styles: Record<string, ComponentStyle> = {};

  const spacingVars = variables.filter(v => 
    v.type === 'FLOAT' && 
    (v.name.toLowerCase().includes('padding') || 
     v.name.toLowerCase().includes('spacing') ||
     v.name.toLowerCase().includes('gap'))
  );

  for (const variable of spacingVars) {
    const name = variable.name.toLowerCase();
    const value = variable.valuesByMode[Object.keys(variable.valuesByMode)[0]];

    // Map to component styles
    if (name.includes('button')) {
      if (!styles['button']) styles['button'] = {};
      styles['button'].padding = Math.round(value);
    } else if (name.includes('card')) {
      if (!styles['card']) styles['card'] = {};
      styles['card'].padding = Math.round(value);
    } else if (name.includes('textfield') || name.includes('input')) {
      if (!styles['textField']) styles['textField'] = {};
      styles['textField'].padding = Math.round(value);
    }
  }

  return styles;
}
```

### Complete Converter

```typescript
/**
 * Convert all Figma variables to FoF FeatureConfig
 */
export function convertFigmaToFofConfig(
  variables: FigmaVariable[]
): FeatureConfig {
  const theme = convertFigmaColorsToTheme(variables);
  const typographyStyles = convertFigmaTypographyToStyles(variables);
  const spacingStyles = convertFigmaSpacingToStyles(variables);

  // Merge all styles
  const styles = {
    ...typographyStyles,
    ...spacingStyles,
  };

  return {
    theme,
    strings: {}, // Strings would come from a different source
    styles,
  };
}
```

---

## Web Builder Integration

### Add Figma Import Panel

```typescript
// web-spec-builder/src/components/FigmaImportPanel.tsx

import { useState } from 'react';
import { Button, TextField, Paper, Typography, Stack, Alert } from '@mui/material';
import { useBuilderStore } from '../state/store';
import { fetchFigmaVariables, fetchFigmaFile } from '../utils/figmaApi';
import { convertFigmaToFofConfig } from '../utils/figmaToFof';

export function FigmaImportPanel() {
  const [fileKey, setFileKey] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateConfig = useBuilderStore(s => s.updateConfig);

  const handleImport = async () => {
    if (!fileKey || !token) {
      setError('Please provide both file key and token');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Fetch variables from Figma
      const variables = await fetchFigmaVariables(fileKey, token);
      
      // Convert to FoF config
      const fofConfig = convertFigmaToFofConfig(variables);
      
      // Update the builder store
      updateConfig(fofConfig);
      
      alert('Figma tokens imported successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import from Figma');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle1" gutterBottom>
        🎨 Import from Figma
      </Typography>
      <Stack spacing={2}>
        <TextField
          label="Figma File Key"
          size="small"
          value={fileKey}
          onChange={e => setFileKey(e.target.value)}
          placeholder="abc123def456"
          helperText="Extract from Figma file URL: figma.com/file/{FILE_KEY}/..."
          fullWidth
        />
        <TextField
          label="Figma API Token"
          size="small"
          type="password"
          value={token}
          onChange={e => setToken(e.target.value)}
          placeholder="figd_..."
          helperText="Get from Figma Account Settings → Personal Access Tokens"
          fullWidth
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={loading || !fileKey || !token}
          fullWidth
        >
          {loading ? 'Importing...' : 'Import Tokens'}
        </Button>
      </Stack>
    </Paper>
  );
}
```

### Add to App Layout

```typescript
// web-spec-builder/src/app.tsx

import { FigmaImportPanel } from './components/FigmaImportPanel';

// In your Grid layout:
<Grid item xs={12} md={3}>
  <FigmaImportPanel /> {/* Add this */}
  <ImportPanel />
  <ConfigPanel />
  ...
</Grid>
```

---

## Build-Time Integration

### Node.js Script for CI/CD

```typescript
// scripts/sync-figma-tokens.ts

import * as fs from 'fs';
import * as path from 'path';
import { fetchFigmaVariables } from './utils/figmaApi';
import { convertFigmaToFofConfig } from './utils/figmaToFof';

const FIGMA_FILE_KEY = process.env.FIGMA_FILE_KEY || '';
const FIGMA_TOKEN = process.env.FIGMA_TOKEN || '';
const OUTPUT_PATH = path.join(__dirname, '../composeApp/src/androidMain/assets/fof/feature/figma_tokens_config.json');

async function syncFigmaTokens() {
  if (!FIGMA_FILE_KEY || !FIGMA_TOKEN) {
    console.error('Missing FIGMA_FILE_KEY or FIGMA_TOKEN environment variables');
    process.exit(1);
  }

  try {
    console.log('Fetching variables from Figma...');
    const variables = await fetchFigmaVariables(FIGMA_FILE_KEY, FIGMA_TOKEN);
    
    console.log(`Found ${variables.length} variables`);
    
    console.log('Converting to FoF config...');
    const fofConfig = convertFigmaToFofConfig(variables);
    
    console.log('Writing config file...');
    fs.writeFileSync(
      OUTPUT_PATH,
      JSON.stringify(fofConfig, null, 2)
    );
    
    console.log(`✅ Config written to ${OUTPUT_PATH}`);
  } catch (error) {
    console.error('Error syncing Figma tokens:', error);
    process.exit(1);
  }
}

syncFigmaTokens();
```

### Package.json Script

```json
{
  "scripts": {
    "sync-figma": "ts-node scripts/sync-figma-tokens.ts",
    "build-with-figma": "npm run sync-figma && ./gradlew :composeApp:assembleDebug"
  }
}
```

### GitHub Actions Example

```yaml
# .github/workflows/sync-figma.yml

name: Sync Figma Tokens

on:
  schedule:
    - cron: '0 0 * * *'  # Daily at midnight
  workflow_dispatch:  # Manual trigger

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Sync Figma tokens
        env:
          FIGMA_FILE_KEY: ${{ secrets.FIGMA_FILE_KEY }}
          FIGMA_TOKEN: ${{ secrets.FIGMA_TOKEN }}
        run: npm run sync-figma
      
      - name: Commit changes
        run: |
          git config --local user.email "action@github.com"
          git config --local user.name "GitHub Action"
          git add composeApp/src/androidMain/assets/fof/feature/figma_tokens_config.json
          git commit -m "Update Figma tokens" || exit 0
          git push
```

---

## Example: Complete Workflow

### Step 1: Set Up Figma File

1. Create a Figma file with design tokens
2. Define variables:
   - Colors: `primary`, `secondary`, `background`, `surface`
   - Typography: `title/fontSize`, `body/fontSize`, `title/fontWeight`
   - Spacing: `button/padding`, `card/padding`

### Step 2: Get File Key

From Figma URL: `https://www.figma.com/file/abc123def456/MyDesign`
- File Key: `abc123def456`

### Step 3: Import in Web Builder

1. Open web builder
2. Go to Figma Import Panel
3. Enter file key and token
4. Click "Import Tokens"
5. Config is automatically applied to your feature

### Step 4: Use in Feature JSON

The imported config will be available in your feature envelope:

```json
{
  "payload": {
    "config": {
      "theme": {
        "primaryColor": "#FF6B35",  // From Figma
        "secondaryColor": "#F7931E",
        ...
      },
      "styles": {
        "title": {
          "fontSize": 28,  // From Figma
          "fontWeight": "bold"
        },
        ...
      }
    }
  }
}
```

---

## Advanced: Converting Figma Components to FoF Specs

For converting entire Figma designs to FoF JSON specs, you would:

1. **Fetch node structure** from Figma
2. **Map Figma components** to FoF components:
   - Frame → Column/Row
   - Text → Text
   - Rectangle → Card/Surface
   - Button → Button
3. **Extract properties** (colors, spacing, text)
4. **Generate NodeSpec** tree

This is more complex and would require a dedicated converter. The token conversion above is the foundation for this.

---

## Troubleshooting

### Common Issues

1. **"Invalid token" error**
   - Check token is correct
   - Ensure token hasn't expired
   - Verify token has access to the file

2. **"File not found" error**
   - Verify file key is correct
   - Ensure file is accessible (not private team file without access)

3. **Variables not found**
   - Ensure variables are defined in the Figma file
   - Check variable naming matches expected patterns
   - Verify variables are published/local

4. **Color format issues**
   - Figma uses RGBA (0-1 range)
   - Converter handles this automatically
   - Check for alpha channel if colors look wrong

---

## Resources

- [Figma API Documentation](https://www.figma.com/developers/api)
- [Figma Variables API](https://www.figma.com/developers/api#variables)
- [Figma File API](https://www.figma.com/developers/api#get-file-endpoint)

---

## Next Steps

1. Set up your Figma file with design tokens
2. Get your API token
3. Add the Figma import panel to web builder
4. Test importing tokens
5. Set up CI/CD sync if needed

---

## Mobile App Integration

For using Figma tokens in the mobile (Kotlin) app, see **[FIGMA_MOBILE_INTEGRATION.md](./FIGMA_MOBILE_INTEGRATION.md)**.

The mobile app supports three approaches:
1. **Runtime Fetching** - Fetch tokens when app starts
2. **Build-Time Sync** - Sync during build, bundle as asset
3. **Pre-bundled Config** - Use web builder to export and bundle

See the mobile integration guide for complete implementation details.

