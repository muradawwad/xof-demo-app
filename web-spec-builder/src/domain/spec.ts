// Types mirroring the mobile spec to keep export compatible.

export type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
export type JsonObject = { [k: string]: JsonValue };
export type JsonArray = JsonValue[];

export interface FeatureEnvelope {
  specVersion: number;
  minEngineVersion: number;
  featureId: string;
  checksumSha256: string;
  signature?: string | null;
  payload: FeatureSpec;
}

export interface FeatureSpec {
  config?: FeatureConfig | null;
  routes: RouteSpec[];
  screens: ScreenSpec[];
}

export interface FeatureConfig {
  theme?: FeatureTheme | null;
  strings?: Record<string, string>;
  styles?: Record<string, ComponentStyle>;
}

export interface FeatureTheme {
  primaryColor?: string | null;
  secondaryColor?: string | null;
  backgroundColor?: string | null;
  surfaceColor?: string | null;
}

export interface ComponentStyle {
  fontSize?: number | null;
  fontWeight?: string | null;
  color?: string | null;
  padding?: number | null;
  elevation?: number | null;
}

export interface RouteSpec {
  id: string;
  screenId: string;
  path: string;
  deepLinks?: string[];
}

export interface ScreenSpec {
  id: string;
  title?: string;
  dataSources?: DataSourceSpec[];
  root: NodeSpec;
}

export interface DataSourceSpec {
  id: string;
  type: string; // "asset" | "http.getJson"
  path: string;
}

export interface AnalyticsSpec {
  onImpression?: string | null;
  onTap?: string | null;
  props?: JsonObject;
}

export interface ActionSpec {
  type: string;
  params?: JsonObject;
}

export interface NodeSpec {
  id?: string;
  type: string;
  props?: JsonObject;
  children?: NodeSpec[];
  actions?: Record<string, ActionSpec>;
  analytics?: AnalyticsSpec;
  itemTemplate?: NodeSpec;
}

