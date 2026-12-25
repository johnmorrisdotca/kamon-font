# Agents: Kamon Font

- **Ports.** Only 9300 to 9324 (this project's block, inside the font projects' 9300 to 9399): 9300 demo and dev server, 9301 browser tests, 9302 pictures, 9303 and up for anything else and for worktrees. Every server and Playwright run names its port explicitly.
- **Shapes come only from the published @johnmorrisdotca/kamon-crests package.** No crest is drawn, traced or changed here; a wrong shape is fixed in kamon-crests.
- **Commits carry a person's name, never a tool's.** No co-author trailer naming a model or tool, and no tool or model name in a commit, pull request, code, comment or doc.

- **Gate.** Run `pnpm check` for Biome, strict TypeScript, the builds, Vitest with coverage and the packed-package check. Run `pnpm test:demo` for Playwright screenshots, axe and SVG comparisons. The demo tests use 9301 by default. Set `KAMON_TEST_PORT` to the assigned test port in a worktree. Vitest coverage floors may only rise.
- **Assignments.** Generate `codepoints.json` with `pnpm assign:codepoints` after updating the pinned crest package. Keep every existing assignment, including retired IDs. Build font files with `pnpm build`. Put a conversion failure and its reason in `skipped.json`; fix the source drawing in Kamon Crests.
- **Pages and docs.** The demo's pages are in `demo/`, built by Vite inside the family's header and footer (`scripts/page.ts`); every word they say is in `demo/words.ts` in English and Japanese. Counts come from the data. Guides are `docs/guides/` with a Japanese twin in `docs/guides/ja/`, and each of their code blocks is a file in `examples/`, run by `pnpm test:usage`. `pnpm pictures` retakes the README's pictures.
