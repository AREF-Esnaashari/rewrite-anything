// STUB: replaced by the inventory implementation.
export interface Inventory {
  root: string;
  [k: string]: unknown;
}
export function scanProject(root: string): Inventory {
  return { root };
}
export function starterConfig(
  _inv: Inventory,
  _projectDir: string,
  _configDir: string,
): Record<string, unknown> {
  return {};
}
