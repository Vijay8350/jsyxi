// Optional private Windows development cluster. Never connect to the configured production database.
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

if (!process.env.LOCALAPPDATA) throw Error("Use npm run dev with your own PostgreSQL on non-Windows hosts.");
const root = join(process.env.LOCALAPPDATA, "jsyxi", "development");
const bin = process.env.PG_BIN || join(process.env.ProgramFiles, "PostgreSQL", "18", "bin");
const data = join(root, "data");
const file = join(root, "password");
const port = "55438";
const host = "127.0.0.1";
const run = (command, ...args) => {
  const result = spawnSync(command, args, { windowsHide: true, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error("Command failed: " + command);
};
const pg = (name, ...args) => run(join(bin, name + ".exe"), ...args);
mkdirSync(root, { recursive: true });
if (!existsSync(file)) {
  if (existsSync(data)) throw Error("Existing cluster has no local password file.");
  writeFileSync(file, randomBytes(32).toString("hex"), { flag: "wx", mode: 0o600 });
}
if (!existsSync(join(data, "PG_VERSION"))) {
  pg("initdb", "-D", data, "-U", "postgres", "--auth=scram-sha-256", "--pwfile=" + file, "--encoding=UTF8", "--locale=C");
}
const password = readFileSync(file, "utf8").trim();
process.env.DATABASE_URL = "postgresql://postgres:" + password + "@" + host + ":" + port + "/jsyxi_dev";
process.env.MAIL_TRANSPORT = "log";
process.env.APP_URL = "http://127.0.0.1:3000";
const started = spawnSync(join(bin, "pg_ctl.exe"), ["-D", data, "status"], { windowsHide: true }).status !== 0;
if (started) pg("pg_ctl", "-D", data, "-o", "-p " + port + " -h " + host, "-l", join(root, "postgres.log"), "-w", "start");
try {
  if (!existsSync(join(root, "created"))) {
    process.env.PGPASSWORD = password;
    pg("createdb", "-U", "postgres", "-h", host, "-p", port, "jsyxi_dev");
    delete process.env.PGPASSWORD;
    writeFileSync(join(root, "created"), "");
  }
  const cli = (...args) => run(process.execPath, ...args);
  cli("node_modules/prisma/build/index.js", "migrate", "deploy");
  if (!existsSync("src/generated/prisma/index.js")) cli("node_modules/prisma/build/index.js", "generate");
  if (!existsSync(join(root, "seeded"))) {
    cli("--import", "tsx", "prisma/seed.ts");
    writeFileSync(join(root, "seeded"), "");
  }
  if (!process.argv.includes("--setup-only")) {
    cli("node_modules/next/dist/bin/next", "dev", "--hostname", host, "--port", "3000");
  }
} finally {
  if (started) pg("pg_ctl", "-D", data, "-w", "stop");
}
