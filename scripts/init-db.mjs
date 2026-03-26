import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");
const ts = require("typescript");

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDirectory, "..");
const seedPath = path.resolve(repoRoot, "data", "seed-progress.json");
const {
  ensureProgressDbDirectory,
  PROGRESS_DB_ENV_VAR,
  resolveProgressDbPath,
} = loadTsModule(
  path.resolve(repoRoot, "src", "lib", "progress", "db.ts"),
);
const {
  initializeProgressSchema,
  seedProgressRecords,
} = loadTsModule(
  path.resolve(repoRoot, "src", "lib", "progress", "progress-schema.ts"),
);
const databasePath = resolveProgressDbPath(process.cwd(), process.env[PROGRESS_DB_ENV_VAR]);

const seedRecords = JSON.parse(fs.readFileSync(seedPath, "utf8"));

ensureProgressDbDirectory(databasePath);

const database = new Database(databasePath);
initializeProgressSchema(database);
seedProgressRecords(database, seedRecords);
database.close();

console.log(`Initialized progress database at ${databasePath}`);

function loadTsModule(filePath) {
  const normalizedFilePath = path.resolve(filePath);
  const source = fs.readFileSync(normalizedFilePath, "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: normalizedFilePath,
  });

  const moduleExports = { exports: {} };
  const dirname = path.dirname(normalizedFilePath);
  const localRequire = (specifier) => {
    if (specifier.startsWith(".") || specifier.startsWith("/")) {
      return require(path.resolve(dirname, specifier));
    }

    return require(specifier);
  };

  const context = {
    exports: moduleExports.exports,
    module: moduleExports,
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
  return moduleExports.exports;
}
