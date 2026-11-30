---
title: Install and first run
description: Install the uh CLI, initialize a project and run a first mission end to end.
---

## Requirements

| Need | Version | Why |
|---|---|---|
| Node.js | 20 or newer | Every `uh` command except `uh tui` runs on plain Node. |
| Bun | 1.3.14 or newer | Package manager for the repo, and the runtime for `uh tui` (OpenTUI/Solid TSX). |
| git | any recent | Sandboxes are git worktrees by default. |
| A runtime CLI or key | per adapter | For example `codex`, `omp`, `cmd`, `hermes`, or `OPENROUTER_API_KEY` / `ANTHROPIC_API_KEY` in the environment. |

Runtime credentials never go into `.harness/`. API keys come from the environment; CLI runtimes keep their own login.

## Install

```sh
bun add -g @agenticengineeringagency/ultimate-harness@0.9.0
uh --help
```

npm `latest` is **0.9.0**; the registry has no prerelease dist-tag. This site also documents the **0.11.0-rc.1 source**. Use a source build for commands marked 0.11.

From a clone, for development:

```sh
bun install --frozen-lockfile
bun run build
node dist/cli.js --help      # the built CLI
bun run dev -- --help        # tsx, no build step
```

## First mission

Start with the credential-free [`hello-uh` walkthrough](/#start): it shows `uh verify` passing and failing without an agent. Then give an agent a real mission. This one uses Codex and your Codex account; install and sign in to the [Codex CLI](https://github.com/openai/codex) first. Run it in a throwaway Git directory:

```sh
mkdir m1-example && cd m1-example && git init -q
uh init                       # creates .harness/ with schema-backed state
uh adapter add codex          # writes .harness/adapters/codex.yaml
uh adapter check codex        # finds the codex binary; does not check your login

mkdir -p .harness/missions/m1-example
cat > .harness/missions/m1-example/mission.yaml <<'EOF'
schema_version: uh.mission.v0
id: m1-example
title: Example mission
workflow_profile: spec-first-feature
objective: Write hello-uh-ok to HELLO-UH.txt. Touch no other files.
expected_outputs:
  files: [HELLO-UH.txt]
verification:
  required_checks:
    - name: hello-marker
      command: grep -qx 'hello-uh-ok' HELLO-UH.txt
EOF
uh validate .harness/missions/m1-example/mission.yaml

uh mission dry-run .harness/missions/m1-example/mission.yaml --runtime codex --no-sandbox   # render, do not launch
uh mission run     .harness/missions/m1-example/mission.yaml --runtime codex --no-sandbox   # launch with your account

uh verify m1-example          # PASS only if the agent wrote the exact line
uh promote m1-example --approved-by "Your Name" --change HELLO-UH.txt
uh status --json
```

`dry-run` renders the exact prompt, command and runtime overrides without spending anything. Use it before every real run while you learn the system.

- **Checks make the mission verifiable.** `uh mission create` scaffolds a packet with no required checks, and `uh verify` reports `[BLOCKED]` until it has one. Add every requirement you want enforced as a check; `constraints` are guidance for the agent and `uh verify` warns that they are not enforced.
- **Where the agent works.** `--no-sandbox` runs Codex in this folder, inside Codex's own `workspace-write` sandbox. The `Worktree mode: true` line in the preview is the adapter setting, not a UH worktree. To isolate the work in a Git worktree instead, commit `.harness/` (the sandbox is a checkout of your last commit, so it needs `project.yaml`, `workflows/`, `adapters/` and the mission), then run `uh sandbox create sb1 --mission m1-example` and drop `--no-sandbox`: `dry-run`, `run` and `verify` route into the worktree. `uh sandbox discard sb1 --force` removes it. A worktree isolates the checkout, not the process.
- **Reading the result.** Each run keeps `prompt.md`, `events.ndjson`, `runtime-result.yaml` and `diff.patch` under `.harness/missions/m1-example/runs/<run-id>/`. In a fresh folder the patch also lists UH's own untracked `.harness/` files; in a real repository, commit `.harness/` first so the patch shows only the agent's change.
- **Memory.** 0.9.0 turns on Honcho memory whenever it finds a Honcho API key, in `HONCHO_API_KEY` or in `~/.honcho/config.json` (including one set up for pi), and then saves the mission exchange to Honcho. Set `HONCHO_ENABLED=false`, or `runtime_config.honcho_memory: false` in a mission, to keep it off.
- **`uh promote`** writes `promotion.yaml` with your name and decision. It does not merge anything.

## Watching runs (0.11)

```sh
uh ps                          # every run: liveness, turns, denials, last tool
uh wait <run-id>               # block until it settles; exit code says how
uh report <run-id>             # tools, files written, denials, efficiency
uh steer <run-id> "<message>"  # stop and resume with a new first instruction
uh kill <run-id>               # stop it and prove it is dead
```

`uh mission run` ends with a single `UH_RESULT {json}` line and exits `0` passed, `1` failed, `2` blocked, `130` cancelled, so scripts and orchestrators can drive it.

## Human surfaces

```sh
uh tui --once   # print one frame of Mission Control
uh tui          # interactive; needs Bun
```

The Hermes dashboard plugin (`apps/hermes-plugin`) and `uh mcp serve` (0.11) read the same `.harness/` files. See [Surfaces](/system/surfaces/).

## Next

- [Mental model](/start/mental-model/) for the vocabulary.
- [The lifecycle](/system/lifecycle/) for what each command does to disk.
- [Source quickstart](/source/docs/quickstart/) for the repository's own quickstart.
