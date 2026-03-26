import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const repoRoot = process.cwd();

const manifest = loadTsModule(path.join(repoRoot, "data", "course-manifest.ts"));
const config = loadTsModule(path.join(repoRoot, "src", "lib", "content", "content-config.ts"));

const manifestData = manifest.courseManifest;
const { CONTENT_VAULT_ROOT, FIRST_RELEASE_MODULE_ORDER } = config;

const errors = validateManifest(manifestData, CONTENT_VAULT_ROOT, FIRST_RELEASE_MODULE_ORDER);

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error);
  }

  process.exit(1);
}

console.log("Content verification passed.");

function loadTsModule(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: filePath,
  });

  const module = { exports: {} };
  const dirname = path.dirname(filePath);
  const context = {
    exports: module.exports,
    module,
    require,
    __filename: filePath,
    __dirname: dirname,
    console,
  };

  vm.runInNewContext(output.outputText, context, { filename: filePath });
  return module.exports;
}

function validateManifest(manifestValue, vaultRoot, moduleOrder) {
  const errors = [];

  if (!manifestValue || typeof manifestValue !== "object") {
    return ["Manifest must be an object."];
  }

  if (!Array.isArray(manifestValue.modules)) {
    return ["Manifest must include a modules array."];
  }

  if (manifestValue.modules.length !== moduleOrder.length) {
    errors.push(`Expected ${moduleOrder.length} modules, found ${manifestValue.modules.length}.`);
  }

  manifestValue.modules.forEach((moduleValue, moduleIndex) => {
    const expectedSlug = moduleOrder[moduleIndex];

    if (!moduleValue || typeof moduleValue !== "object") {
      errors.push(`Module ${moduleIndex + 1} must be an object.`);
      return;
    }

    if (moduleValue.slug !== expectedSlug) {
      errors.push(`Module ${moduleIndex + 1} should be ${expectedSlug}, found ${moduleValue.slug}.`);
    }

    if (!Array.isArray(moduleValue.lessons) || moduleValue.lessons.length === 0) {
      errors.push(`Module ${moduleValue.slug} must include at least one lesson.`);
      return;
    }

    moduleValue.lessons.forEach((lessonValue, lessonIndex) => {
      if (!lessonValue || typeof lessonValue !== "object") {
        errors.push(`Lesson ${moduleIndex + 1}.${lessonIndex + 1} must be an object.`);
        return;
      }

      if (!lessonValue.slug || typeof lessonValue.slug !== "string") {
        errors.push(`Lesson ${moduleValue.slug}.${lessonIndex + 1} must include a slug.`);
      }

      if (!lessonValue.title || typeof lessonValue.title !== "string") {
        errors.push(`Lesson ${moduleValue.slug}.${lessonIndex + 1} must include a title.`);
      }

      if (!lessonValue.sourcePath || typeof lessonValue.sourcePath !== "string") {
        errors.push(`Lesson ${lessonValue.slug ?? lessonIndex + 1} must include a sourcePath.`);
        return;
      }

      const normalizedPath = path.win32.normalize(lessonValue.sourcePath);
      const normalizedRoot = path.win32.normalize(vaultRoot);
      const relative = path.win32.relative(normalizedRoot, normalizedPath);

      if (!/^[a-zA-Z]:[\\/]/.test(normalizedPath)) {
        errors.push(`Lesson ${lessonValue.slug} sourcePath must be an absolute Windows path.`);
      }

      if (relative.startsWith("..") || path.win32.isAbsolute(relative)) {
        errors.push(`Lesson ${lessonValue.slug} sourcePath must stay under ${normalizedRoot}.`);
      }

      if (!fs.existsSync(normalizedPath)) {
        errors.push(`Missing source file: ${normalizedPath}`);
      }
    });
  });

  return errors;
}
