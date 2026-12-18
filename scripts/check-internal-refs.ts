/**
 * Fails if internal references (private issue-tracker keys, internal project names, …) appear in this public repository.
 * The patterns are not stored in the repository — the list itself would be internal — but come from the repository
 * secret INTERNAL_REF_PATTERNS (one regular expression per line), so they are also masked in CI logs.
 *
 * Checked: every tracked file, every commit message, and the pull request title and body.
 *
 *   INTERNAL_REF_PATTERNS='...' node scripts/check-internal-refs.ts
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const raw = process.env.INTERNAL_REF_PATTERNS ?? "";
const patterns = raw
  .split(/\r?\n/)
  .map((p) => p.trim())
  .filter((p) => p !== "")
  .map((p) => new RegExp(p, "iu"));

if (patterns.length === 0) {
  if (process.env.CI) {
    console.error("INTERNAL_REF_PATTERNS is empty — set it as a repository secret (Settings › Secrets and variables › Actions)");
    process.exit(1);
  }
  console.log("INTERNAL_REF_PATTERNS is not set; skipping");
  process.exit(0);
}

const findings: string[] = [];
const check = (where: string, text: string) => {
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    if (patterns.some((re) => re.test(line))) findings.push(`${where}:${i + 1}`);
  }
};

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

for (const path of git("ls-files", "-z").split("\0").filter(Boolean)) {
  check(path, readFileSync(path, "utf8"));
}
for (const entry of git("log", "--format=%H%x00%B%x01").split("\x01")) {
  const [hash, message] = entry.trim().split("\0");
  if (hash && message) check(`commit ${hash.slice(0, 10)}`, message);
}
const eventPath = process.env.GITHUB_EVENT_PATH;
if (eventPath) {
  const event = JSON.parse(readFileSync(eventPath, "utf8")) as { pull_request?: { title?: string; body?: string | null } };
  if (event.pull_request) {
    check("pull request title", event.pull_request.title ?? "");
    check("pull request body", event.pull_request.body ?? "");
  }
}

if (findings.length > 0) {
  // Do not print the matched text — it would be repeated in a public log.
  console.error(`Internal references found in ${findings.length} place(s):\n${findings.join("\n")}`);
  process.exit(1);
}
console.log("No internal references");
