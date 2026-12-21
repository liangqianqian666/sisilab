## Agent skills

### Issue tracker

Issues and specs live as markdown files under `.scratch/<feature>/` in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Project pages

- Updating a project intro or screenshot? Read `docs/agents/project-sources.md` first (source repo paths, read-only export, publish flow).
- Capturing screenshots: `node tools/shots.mjs`; sizing and privacy rules in `docs/agents/screenshots.md`.
- Before committing: `node tools/check.mjs` (also runs in CI on push/PR).
- Publish: push to `origin/main`; GitHub Pages deploys from `main` root.
