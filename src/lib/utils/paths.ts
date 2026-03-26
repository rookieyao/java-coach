import * as path from "node:path";
import * as fs from "node:fs";

import { CONTENT_VAULT_ROOT } from "@/lib/content/content-config";

export function normalizeVaultPath(value: string): string {
  return path.win32.normalize(value);
}

export function buildVaultPath(...segments: string[]): string {
  return normalizeVaultPath(path.win32.join(CONTENT_VAULT_ROOT, ...segments));
}

export function isPathWithinVaultRoot(value: string): boolean {
  const normalizedRoot = normalizeVaultPath(CONTENT_VAULT_ROOT);
  const normalizedValue = normalizeVaultPath(value);
  const relative = path.win32.relative(normalizedRoot, normalizedValue);

  return !!relative && !relative.startsWith("..") && !path.win32.isAbsolute(relative);
}

export function isExistingVaultFile(value: string): boolean {
  if (!isPathWithinVaultRoot(value)) {
    return false;
  }

  try {
    return fs.statSync(normalizeVaultPath(value)).isFile();
  } catch {
    return false;
  }
}
