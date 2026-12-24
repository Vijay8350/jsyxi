import { existsSync, lstatSync, readdirSync, unlinkSync } from "node:fs";
import { resolve } from "node:path";

// Next also copies .env and .env.production independently of route tracing.
// Remove only the generated copies. The server receives its environment at runtime.
const output = resolve(".next", "standalone");
if (existsSync(output)) {
  if (lstatSync(".next").isSymbolicLink() || lstatSync(output).isSymbolicLink()) {
    throw new Error("Expected a local standalone output directory");
  }
  for (const name of readdirSync(output)) {
    if (/^\.env(?:\.|$)|\.pem$/i.test(name)) unlinkSync(resolve(output, name));
  }
}
