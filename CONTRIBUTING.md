# Contributing

```sh
npm ci
npm run typecheck
npm test                 # Node.js >= 22.18 (runs TypeScript directly)
npm run build
npm run examples         # after build
npm run check:readme
```

## Changes that affect results

- **After changing the astronomy**, regenerate `src/data/official.ts` with `npm run data:official`. It holds only the official years that differ from the computation; CI checks that it is up to date.
- **The tests compare with official tables day by day.** Do not adjust a test to make it pass — find the cause. If a new difference has a documented cause, add it to `docs/differences.md` and to the test's list of known cases.
- **New reference data** needs its source and terms of use in `data/README.md` and `NOTICE.md`. Data licensed for non-commercial use only is not accepted.

## Language

- Code comments, commit messages, pull requests, issues and CI output are in English.
- `README.md` is the default (English). Translations: `README.ko.md`, `README.zh-Hans.md`, `README.zh-Hant.md`, `README.vi.md`.
- **Change every translation in the same pull request.** They keep the same structure and the same examples: the same headings, lists, tables and identical code blocks. CI (`npm run check:readme`) compares them.
- Use the terms each country uses: 음력 / 农历 / 農曆 / âm lịch, 절기 / 节气 / 節氣 / tiết khí, 육십갑자 / 六十甲子 / lục thập hoa giáp.

## No internal references

This is a public repository. Do not include references to private systems — issue-tracker keys, internal project, service or repository names, or work-session names — in files, commit messages, pull request titles or descriptions. Link work with this repository's own issues and pull requests. CI (`internal-refs`) checks this against a list kept in a repository secret, so the list never appears in logs. Pull requests from forks cannot read repository secrets, so the check is skipped there and runs again on `main` after merge; maintainers review fork pull requests for internal references before merging.

## Releases

1. In a pull request, describe the change in `CHANGELOG.md` (with the date) and bump `version` in `package.json`.
2. After merging, tag the merge commit `v<version>` and push the tag.
3. A maintainer runs the **Publish** workflow on that tag. It publishes with npm Trusted Publishing (OIDC, with provenance) — there is no npm token in the repository. `npm run check:pack` inspects the package first; a published version can never be replaced.

## Scope

Dates and astronomical facts only. No interpretation (fortune-telling, auspicious days).
