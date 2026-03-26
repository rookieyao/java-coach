import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const repoRoot = process.cwd();
const moduleCache = new Map();

const { courseManifest } = loadTsModule(path.join(repoRoot, "data", "course-manifest.ts"));
const { parseCourseManifest } = loadTsModule(path.join(repoRoot, "src", "lib", "content", "content-schema.ts"));
const { isExistingVaultFile } = loadTsModule(path.join(repoRoot, "src", "lib", "utils", "paths.ts"));

try {
  parseCourseManifest(courseManifest);
  assertManifestFilesExist(courseManifest, isExistingVaultFile);
  console.log("Content verification passed.");
} catch (error) {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(String(error));
  }

  process.exit(1);
}

function loadTsModule(filePath) {
  const normalizedFilePath = path.resolve(filePath);

  if (moduleCache.has(normalizedFilePath)) {
    return moduleCache.get(normalizedFilePath);
  }

  const source = fs.readFileSync(normalizedFilePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: normalizedFilePath,
  });

  const module = { exports: {} };
  moduleCache.set(normalizedFilePath, module.exports);

  const dirname = path.dirname(normalizedFilePath);
  const localRequire = (specifier) => {
    if (specifier.startsWith("@/")) {
      return loadModuleFromAlias(specifier);
    }

    if (specifier.startsWith(".") || specifier.startsWith("/")) {
      return loadTsModule(resolveLocalImport(dirname, specifier));
    }

    return require(specifier);
  };

  const context = {
    exports: module.exports,
    module,
    require: localRequire,
    __filename: normalizedFilePath,
    __dirname: dirname,
    console,
    process,
    Buffer,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };

  vm.runInNewContext(output.outputText, context, { filename: normalizedFilePath });
  moduleCache.set(normalizedFilePath, module.exports);
  return module.exports;
}

function loadModuleFromAlias(specifier) {
  const relativePath = specifier.slice(2);
  const basePath = path.join(repoRoot, "src", relativePath);
  return loadTsModule(resolveWithExtensions(basePath));
}

function resolveLocalImport(dirname, specifier) {
  return resolveWithExtensions(path.resolve(dirname, specifier));
}

function resolveWithExtensions(basePath) {
  const candidates = [
    basePath,
    `${basePath}.ts`,
    `${basePath}.tsx`,
    `${basePath}.js`,
    `${basePath}.mjs`,
    `${basePath}.cjs`,
    path.join(basePath, "index.ts"),
    path.join(basePath, "index.tsx"),
    path.join(basePath, "index.js"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }

  throw new Error(`Cannot resolve module: ${basePath}`);
}

function assertManifestFilesExist(manifest, isExistingVaultFileFn) {
  for (const module of manifest.modules ?? []) {
    for (const lesson of module.lessons ?? []) {
      if (!isExistingVaultFileFn(lesson.sourcePath)) {
        throw new Error(`Missing source file: ${path.win32.normalize(lesson.sourcePath)}`);
      }
    }
  }
}
