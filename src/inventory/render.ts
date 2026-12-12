import type { Inventory } from './scan.js';
// STUB: replaced by the inventory implementation.
export function renderMarkdown(inv: Inventory): string {
  return `# Inventory\n\n${inv.root}\n`;
}
