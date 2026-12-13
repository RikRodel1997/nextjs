# CLAUDE.md

## Conventions

- **One commit per feature branch.** Fold every later change into the branch's single commit (`git commit --amend`, or squash), then `git push --force-with-lease`. Throwaway prototype branches follow the same rule.
- **Minimal comments.** Let names and structure carry the meaning; comment only a reason the code can't show, such as a framework constraint, in one line.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `RikRodel1997/nextjs`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
