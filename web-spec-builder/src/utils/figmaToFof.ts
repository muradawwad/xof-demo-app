/**
 * Convert Figma design tokens to FoF config format
 */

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
    const modeKey = Object.keys(variable.valuesByMode)[0];
    const value = variable.valuesByMode[modeKey];

    if (!value || typeof value !== 'object') continue;

    // Convert Figma color to hex
    const hex = figmaColorToHex(value);

    // Map common naming patterns
    if (name.includes('primary') && !name.includes('on')) {
      theme.primaryColor = hex;
    } else if (name.includes('secondary') && !name.includes('on')) {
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
     v.name.toLowerCase().includes('weight') ||
     v.name.toLowerCase().includes('lineheight'))
  );

  // Group by style name (e.g., "title", "body", "caption")
  const styleGroups: Record<string, Partial<ComponentStyle>> = {};

  for (const variable of typographyVars) {
    const name = variable.name.toLowerCase();
    const modeKey = Object.keys(variable.valuesByMode)[0];
    const value = variable.valuesByMode[modeKey];

    if (typeof value !== 'number') continue;

    // Extract style name (e.g., "title/fontSize" → "title")
    const parts = name.split('/');
    const styleName = parts[0] || 'body';
    const property = parts[1] || name;

    if (!styleGroups[styleName]) {
      styleGroups[styleName] = {};
    }

    if (property.includes('size') || property.includes('fontsize')) {
      styleGroups[styleName].fontSize = Math.round(value);
    } else if (property.includes('weight') || property.includes('fontweight')) {
      styleGroups[styleName].fontWeight = mapFigmaWeightToFoF(value);
    }
  }

  // Convert to ComponentStyle format
  for (const [styleName, style] of Object.entries(styleGroups)) {
    styles[styleName] = {
      fontSize: style.fontSize ?? null,
      fontWeight: style.fontWeight ?? null,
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
     v.name.toLowerCase().includes('gap') ||
     v.name.toLowerCase().includes('margin'))
  );

  for (const variable of spacingVars) {
    const name = variable.name.toLowerCase();
    const modeKey = Object.keys(variable.valuesByMode)[0];
    const value = variable.valuesByMode[modeKey];

    if (typeof value !== 'number') continue;

    const paddingValue = Math.round(value);

    // Map to component styles
    if (name.includes('button')) {
      if (!styles['button']) styles['button'] = {};
      styles['button'].padding = paddingValue;
    } else if (name.includes('card')) {
      if (!styles['card']) styles['card'] = {};
      styles['card'].padding = paddingValue;
    } else if (name.includes('textfield') || name.includes('input')) {
      if (!styles['textField']) styles['textField'] = {};
      styles['textField'].padding = paddingValue;
    }
  }

  return styles;
}

/**
 * Convert all Figma variables to FoF FeatureConfig
 */
export function convertFigmaToFofConfig(
  variables: FigmaVariable[]
): FeatureConfig {
  const theme = convertFigmaColorsToTheme(variables);
  const typographyStyles = convertFigmaTypographyToStyles(variables);
  const spacingStyles = convertFigmaSpacingToStyles(variables);

  // Merge all styles (spacing overrides typography if same key)
  const styles: Record<string, ComponentStyle> = {
    ...typographyStyles,
    ...spacingStyles,
  };

  return {
    theme: Object.keys(theme).length > 0 ? theme : null,
    strings: {}, // Strings would come from a different source (e.g., Figma text layers)
    styles: Object.keys(styles).length > 0 ? styles : undefined,
  };
}


