import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const skipDirs = new Set(["node_modules", ".git", ".release", ".tools", "design-screenshots", "screenshots"]);
const skipFiles = new Set(["editor.bundle.mjs", "viewer.bundle.mjs"]);
const roots = ["campus", "scripts", "tests", "editor-build", "academy", "academy-v4"];

function walk(dir, accept, files = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return files;
  }
  for (const name of entries) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, accept, files);
    else if (accept(name)) files.push(full);
  }
  return files;
}

const jsFiles = roots.flatMap((dir) => walk(join(root, dir), (name) => (name.endsWith(".mjs") || name.endsWith(".js")) && !skipFiles.has(name)));
const jsonFiles = ["campus", "scripts", "tests", "editor-build"].flatMap((dir) => walk(join(root, dir), (name) => name.endsWith(".json") && name !== "package-lock.json"));
const failures = [];

for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (error) {
    failures.push(`${relative(root, file)}\n${error.stderr?.toString() || error.message}`);
  }
}

for (const file of jsonFiles) {
  try {
    JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    failures.push(`${relative(root, file)}\nJSON invalide : ${error.message}`);
  }
}

if (failures.length) {
  console.error(`FAIL ${failures.length} fichier(s) invalide(s)`);
  for (const failure of failures) console.error("\n" + failure);
  process.exitCode = 1;
} else {
  console.log(`OK - ${jsFiles.length} modules JavaScript et ${jsonFiles.length} JSON valides`);
}
