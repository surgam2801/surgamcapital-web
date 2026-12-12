// Type-checks this app (tsconfig.app.json + tsconfig.node.json) like `tsc --noEmit`, with one
// difference: diagnostics located in the sibling API repo (pulled in by the type-only
// `import type { AppRouter } from "@/server/routers"`) are reported as warnings, not failures.
// The API has its own `pnpm check`; its bugs should not block a web build.
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const apiRoot = path.resolve(root, "../surgamcapital-api") + path.sep;
const host = {
  getCanonicalFileName: (f) => f,
  getCurrentDirectory: () => root,
  getNewLine: () => "\n",
};

let errors = 0;
let apiWarnings = 0;

for (const name of ["tsconfig.app.json", "tsconfig.node.json"]) {
  const configPath = path.join(root, name);
  const parsed = ts.getParsedCommandLineOfConfigFile(configPath, { noEmit: true }, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (d) => {
      console.error(ts.formatDiagnostic(d, host));
      process.exit(2);
    },
  });
  if (!parsed) process.exit(2);
  const program = ts.createProgram({ rootNames: parsed.fileNames, options: parsed.options, projectReferences: parsed.projectReferences });
  const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];

  const own = [];
  const api = [];
  for (const d of diagnostics) {
    if (d.category !== ts.DiagnosticCategory.Error) continue;
    (d.file && path.resolve(d.file.fileName).startsWith(apiRoot) ? api : own).push(d);
  }
  if (own.length) console.error(ts.formatDiagnosticsWithColorAndContext(own, host));
  if (api.length) {
    console.warn(`warning: ${api.length} type error(s) inside ../surgamcapital-api (not failing the web check):`);
    console.warn(ts.formatDiagnostics(api, host));
  }
  errors += own.length;
  apiWarnings += api.length;
}

if (errors) {
  console.error(`${errors} type error(s).`);
  process.exit(1);
}
console.log(`Type check passed${apiWarnings ? ` (${apiWarnings} warning(s) from the API repo)` : ""}.`);
