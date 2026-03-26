import { readFile } from "node:fs/promises";

export async function loadObsidianMarkdown(sourcePath: string): Promise<string> {
  return readFile(sourcePath, "utf8");
}
