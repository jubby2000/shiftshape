// Loads the JSON built by scripts/build-data.mjs (packages/mcp/data).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: string;
}
export interface PropsEntry {
  interface: string;
  description: string;
  props: Prop[];
}
export interface ComponentEntry {
  name: string;
  group: string;
  kind: 'themed' | 'core' | 'layout';
  description: string;
}
export interface DocEntry {
  id: string;
  title: string;
  text: string;
}
export interface ThemeEntry {
  id: string;
  name: string;
  package: string;
  export: string;
  defaultAccent: string;
  tokens: Record<string, string>;
  notes: string;
}
export interface Exports {
  values: string[];
  iconNames: string[];
}

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = <T>(f: string): T => JSON.parse(readFileSync(join(dataDir, f), 'utf8')) as T;

export const props = read<Record<string, PropsEntry>>('props.json');
export const snippets = read<Record<string, Record<string, string>>>('snippets.json');
export const types = read<Record<string, { kind: string; description: string; type?: string }>>('types.json');
export const components = read<ComponentEntry[]>('components.json');
export const docs = read<DocEntry[]>('docs.json');
export const themes = read<ThemeEntry[]>('themes.json');
export const coreExports = read<Exports>('exports.json');
