/**
 * Inspects the package that `npm publish` would upload: the file list, no source maps or sources, the entry points
 * declared in package.json, Korean text only where it is data, and (when INTERNAL_REF_PATTERNS is set) no internal
 * references. A published version can never be replaced, so this runs before every publish.
 *
 *   npm run build && node scripts/check-pack.ts
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

interface PackFile {
  readonly path: string;
}
interface PackResult {
  readonly files: readonly PackFile[];
}

const [result] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8" })) as PackResult[];
if (!result) throw new Error("npm pack returned nothing");
const files = result.files.map((f) => f.path).sort();
const problems: string[] = [];

// npm always includes README* (all translations), LICENSE and package.json.
const allowed = [/^package\.json$/, /^README(\.[\w-]+)?\.md$/, /^LICENSE$/, /^NOTICE\.md$/, /^dist\/.+\.(js|d\.ts)$/];
for (const f of files) {
  if (!allowed.some((re) => re.test(f))) problems.push(`unexpected file in package: ${f}`);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as {
  main: string;
  types: string;
  exports: Record<string, { types?: string; default?: string } | string>;
  engines?: { node?: string };
};
const entry = (p: string) => p.replace(/^\.\//, "");
for (const p of [pkg.main, pkg.types, ...Object.values(pkg.exports).flatMap((v) => (typeof v === "string" ? [v] : [v.types ?? "", v.default ?? ""]))]) {
  if (p && p !== "./package.json" && !files.includes(entry(p))) problems.push(`entry point missing from package: ${p}`);
}
if (!pkg.engines?.node) problems.push("package.json has no engines.node");

// Korean text is expected only as data: the name tables, the READMEs (translations, language links, example output)
// and the search keywords. Anywhere else it would be a stray comment or message.
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/u;
const hangulAllowed = (f: string) => f === "dist/names.js" || f === "package.json" || /^README(\.[\w-]+)?\.md$/.test(f);
const patterns = (process.env.INTERNAL_REF_PATTERNS ?? "")
  .split(/\r?\n/)
  .map((p) => p.trim())
  .filter(Boolean)
  .map((p) => new RegExp(p, "iu"));
for (const f of files) {
  const text = readFileSync(f, "utf8");
  if (HANGUL.test(text) && !hangulAllowed(f)) problems.push(`Korean text outside the name tables: ${f}`);
  if (/sourceMappingURL/.test(text)) problems.push(`source map reference: ${f}`);
  text.split(/\r?\n/).forEach((line, i) => {
    if (patterns.some((re) => re.test(line))) problems.push(`internal reference: ${f}:${i + 1}`);
  });
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Package contents OK — ${files.length} files${patterns.length ? ", internal references checked" : ""}`);
