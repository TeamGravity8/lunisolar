/**
 * Checks that every translated README has the same structure as README.md: the language line, the sequence of
 * headings (levels), identical code blocks, and the same number of table rows and list items in the same order.
 * Translations must be updated together — see CONTRIBUTING.md.
 *
 *   node scripts/check-readme-translations.ts
 */
import { readFileSync } from "node:fs";

const FILES = ["README.md", "README.ko.md", "README.zh-Hans.md", "README.zh-Hant.md", "README.vi.md"] as const;

interface Shape {
  readonly languageLine: string[];
  readonly outline: string[];
  readonly code: string[];
}

function shape(text: string): Shape {
  const lines = text.split(/\r?\n/);
  const outline: string[] = [];
  const code: string[] = [];
  let fence: string[] | null = null;
  let languageLine: string[] = [];
  for (const line of lines) {
    if (line.startsWith("```")) {
      if (fence) {
        code.push(fence.join("\n"));
        outline.push("code");
        fence = null;
      } else {
        fence = [line];
      }
      continue;
    }
    if (fence) {
      fence.push(line);
      continue;
    }
    const heading = /^(#{1,6}) /.exec(line);
    if (heading?.[1]) outline.push(heading[1]);
    else if (line.startsWith("|")) outline.push("row");
    else if (/^\s*- /.test(line)) outline.push("item");
    if (languageLine.length === 0 && line.includes("](./README")) {
      languageLine = [...line.matchAll(/\(\.\/(README[^)]*\.md)\)/g)].map((m) => m[1] ?? "");
    }
  }
  return { languageLine, outline, code };
}

const problems: string[] = [];
const shapes = Object.fromEntries(FILES.map((f) => [f, shape(readFileSync(f, "utf8"))])) as Record<(typeof FILES)[number], Shape>;
const base = shapes["README.md"];
for (const f of FILES) {
  const s = shapes[f];
  const linked = new Set([...s.languageLine, f]);
  for (const other of FILES) if (!linked.has(other)) problems.push(`${f}: language line does not link ${other}`);
  if (f === "README.md") continue;
  if (s.outline.join(",") !== base.outline.join(",")) {
    const i = s.outline.findIndex((v, k) => v !== base.outline[k]);
    problems.push(`${f}: structure differs from README.md at block ${i} (${s.outline[i] ?? "end"} vs ${base.outline[i] ?? "end"})`);
  }
  s.code.forEach((c, i) => {
    if (c !== base.code[i]) problems.push(`${f}: code block ${i + 1} differs from README.md`);
  });
}
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`README translations match (${FILES.length} files)`);
