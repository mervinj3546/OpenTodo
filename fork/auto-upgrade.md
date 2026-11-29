# Weekly upgrade: instructions for the headless run

`~/bin/opentodo-upgrade` (cron, Fridays 23:00) gives these instructions to `claude -p` when upstream has a release newer than the one `custom` is built on. The script, not Claude, backs up, deploys and pushes. Your job is to prepare a build and say whether it needs the owner's judgement.

## Steps

1. Read `fork/FEATURES.md`, `fork/UPGRADE.md` and `AGENTS.md`.
2. Read the target release's upgrade notes (`git show <target>:CHANGELOG.md`, the sections between the current base and the target).
3. `git switch -C custom-next <target>`, then `git cherry-pick` each of our commits (`git log --reverse --format=%h <current base>..custom`) in order. Never touch the `custom` branch, `docker-compose.override.yml` or `local/`. Never push, never run `docker compose`.
   - A commit that upstream already contains (empty or fully redundant): `git cherry-pick --skip`.
   - Locale conflicts (`web/src/locales/*.json`, `messages.json`): take upstream's file, re-add our strings, `node scripts/i18n/extract.mjs --write`. This counts as mechanical.
4. Walk through every item in `FEATURES.md`, including its "Fragile after an upgrade" checks: the selectors exist on the elements users actually see, and our rules come after upstream's.
5. Check: `cd web && npm ci && npx tsc --noEmit -p . && npx vitest run --maxWorkers=4`, then `node scripts/i18n-check.mjs` and `make web-lint` from the root. If a new locale is missing our strings, add them (mechanical).
6. Commit any fixes (identity: the repo's local git config; message trailer `Co-Authored-By: Claude <noreply@anthropic.com>`). The tree must be clean, then run `fork/build.sh`.
7. Write the result file (path given in the prompt) and stop.

## Clean, or needs the owner's judgement

**clean**, and the script deploys it, only if all of these hold:
- every one of our commits applied with no conflict, or with mechanical locale conflicts only;
- no commit of ours was dropped or skipped;
- every `FEATURES.md` check passed without new code;
- all tests, the type check, the i18n check and lint pass;
- the upgrade notes mention no destructive or non-additive migration, no new or changed required variable, and nothing marked breaking;
- `fork/build.sh` succeeded.

**needs_approval**: anything else you could still resolve and build. Examples: a hand-resolved code conflict, a dropped commit, a customization ported to new markup, a test you had to change, a risky upgrade note. Build it anyway.

**failed**: you could not get a build (tests you couldn't fix, a build error, an unresolvable conflict). Leave `custom-next` as it is for a person to look at.

## Result file

JSON, exactly these keys:

```json
{
  "status": "clean | needs_approval | failed",
  "target": "v1.12.0",
  "image": "opentodo:1.12.0-custom.abc1234",
  "summary": "Plain-language paragraph for the owner: what upstream changed that matters, what you did.",
  "judgement": ["each thing that needs the owner's decision, one line each; empty when clean"]
}
```

`image` is the tag `fork/build.sh` printed (empty if failed). If you changed or dropped a customization, also update `FEATURES.md` in the same build so it stays true.
