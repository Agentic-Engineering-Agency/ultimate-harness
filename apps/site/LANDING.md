# Ultimate Harness landing — software

**Follow the run record.** Ultimate Harness is a CLI for engineers shipping work done by coding agents. The page shows the artifacts the CLI leaves behind, not a dashboard mock. Voice: technical and plain; name the command, the file, who does the work, and what the CLI will not do.

The sequence remains Run control → Lifecycle → Evidence → Runtimes → Quickstart → Release → Footer. Equal edges, the original Inter/mono type and light/dark grounds, orange for actions and active marks. At rest, each section keeps its round-two subject and composition. Only the quickstart has a colour field.

## References → elements

| Reference | UH element | Visible behavior |
| --- | --- | --- |
| [Canvas UI Decrypt Reveal](https://canvasui.dev/docs/components/decrypt-reveal) | Hero `UH_RESULT` | An ice hex grid resolves diagonally into the fixture JSON, with orange on the active frontier. The actual HTML is the rest state. |
| [Canvas UI Glyph Rain](https://canvasui.dev/docs/components/glyph-rain) | Hero record ground | 8–14 slow trails use characters from that same excerpt. Pointer motion pushes nearby trails aside; the trails fade to rest after 3.8 seconds. |
| [Canvas UI ASCII Sweep](https://canvasui.dev/docs/components/ascii-sweep) | Lifecycle `mission.yaml` and seven stages | ASCII ink follows the actual text geometry. A downwards sweep exposes the source; moving the pointer opens a circular view of the text. |
| [Canvas UI Magnify](https://canvasui.dev/docs/components/magnify) | Receipt evidence column | A ring enlarges the actual evidence at the cursor. Tap to place or dismiss it on touch. |
| [Canvas UI Glitch](https://canvasui.dev/docs/components/glitch) | Receipt FAIL verdict | A 340 ms channel split and skew exposes displaced slices of FAIL, then the verdict rests clean. Native radios change the evidence immediately. |
| [Canvas UI Peel](https://canvasui.dev/docs/components/peel) | Receipt's YAML corner | Hover to expose the first lines beneath the paper; on touch the corner previews when the receipt first scrolls into view. Open the native disclosure to read the entire recorded file. |
| [Canvas UI Particle Reveal](https://canvasui.dev/docs/components/particle-reveal) / [Particle Scroll](https://canvasui.dev/docs/components/particle-scroll) | Release `1.0` | As the number scrolls in, low-resolution particles converge into glyphs sampled from the actual heading. The HTML number takes over at rest. |
| [Motionsites Dot Portrait](https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/noa-made-of-dots.mp4) | Hero `UH` and footer `uh` | Both marks use the same dot field. The dots scatter under a pointer sweep, tap, or drag, then settle. The dotted SVG remains the rest state, including without JavaScript or with reduced motion. |
| [Motionsites Card Story](https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/kinestra-card-story-v2.mp4) | Two-column adapter inventory | Ten thin leaves turn outward like a book on approach, then flatten into the existing two columns. Each leaf carries its transport, hook or status note, and capability in live text. |
| [ShaderGradient](https://www.shadergradient.co/) | Quickstart ground | On approach, a square grid of silk-filled dots opens from just below center over 1.1 seconds. The content lifts in over the silk while the page scrolls normally; Try the CLI jumps straight to the finished section. |
| [REA showcase](https://rea.tools/) | Quickstart terminal | Select a command or type it at the prompt to replay local CLI output. No shell, network, or adapter execution in the browser. |
| [Annnimate Morphing Island](https://annnimate.com/animations/morphing-island) | Header menu | The pill grows from its own bounding box into a panel with the exact install command, clipboard control, and navigation. |
| [Annnimate Ink Bloom](https://annnimate.com/animations/ink-bloom) | Hero → Lifecycle | Layered SVG dye diffuses from the incoming edge and clears. Chapters remain in normal document flow. |
| [Annnimate Focus Text](https://annnimate.com/animations/focus-text) | Release copy | The version note briefly pulls focus onto `uh ps` and `uh wait` as it enters, then returns the entire sentence to focus even if scrolling stops. |
| [Annnimate Echo Headline](https://annnimate.com/animations/echo-headline) | Hero H1 | Kept: two receding echoes collapse on load while the real heading stays in place. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) layout and copy | Whole page | One subject per screen, equal edges, real product artifacts, and prose tied to checkable facts. Keeps the brief's pre-existing layout and typography instead of dealing a new design. |
| [Lenis](https://lenis.dev/) | Wheel and trackpad | Kept: `lerp: 0.14`, native touch (`syncTouch: false`), no snap and no idle RAF. |
| UH controls | Header action, links, install copy | Solid orange keycaps have a 2 px edge; brackets blink one caret; copy confirmation reads `copied` and draws a check. |

The `passed` camera and display word are gone; `"status": "passed"` remains in the record. The dotted hero mark keeps the survey monogram's original silhouette and ice/orange palette. No optional dither image: the tracked Delivery Observatory images are mocks, not product screenshots. Card Story already exposes each capability, so there is no second adapter navigator or velocity animation. No Pokémon Cards effect.

## On-page fact sources

Paths starting with `start/`, `system/`, `reference/` and `release/` are under [`src/content/docs/`](src/content/docs/).

| Claim | Source | Status |
| --- | --- | --- |
| Ultimate Harness is a CLI control plane above coding agents; the agent writes the code. | [`package.json`](../../package.json), [`docs/VISION.md`](../../docs/VISION.md), `start/mental-model.md`, [old splash](https://github.com/Agentic-Engineering-Agency/ultimate-harness/blob/main/apps/site/src/content/docs/index.mdx). | Defined in the hero; exact brand line restored from the old splash. |
| Name, CLI, MIT license, GitHub, npm and canonical domain. | [`package.json`](../../package.json), [`astro.config.mjs`](astro.config.mjs). | Verified. |
| Hero `UH_RESULT` excerpt. | [`tests/fixtures/runtime-turns/claude-code.ndjson`](../../tests/fixtures/runtime-turns/claude-code.ndjson), mission `rev-b1`. | Verified; `passed` is a run status, not the `hello-uh` verification verdict. |
| Workflow profile → mission packet → adapter → supervised run → verification → independent review → promotion or land. Git worktrees are the default sandbox. | `start/mental-model.md`, `system/lifecycle.md`, `system/teams.md`, [`examples/missions/hello-uh/mission.yaml`](../../examples/missions/hello-uh/mission.yaml). | Seven stages shown; review and land describe 0.11. |
| Disk-backed lifecycle state; no daemon; versioned Zod schemas and a disk-backed `uh status`. | `start/mental-model.md`, `system/lifecycle.md`, `system/artifacts.md`, [`src/harness/status.ts`](../../src/harness/status.ts). | Qualified: state includes JSON as well as YAML and NDJSON; not every artifact has a schema version or appears in `uh status`. |
| Tool guard, fleet admission, route attestation, stall and loop probes. | `system/supervision.md`, `system/adapters.md`, [`src/harness/fleet-policy.ts`](../../src/harness/fleet-policy.ts). | Qualified by runtime support. Loop detection is not a promise to stop every loop. |
| Deterministic checks precede the optional judge; failed required checks cannot be overruled. PASS/FAIL excerpts and YAML. | `system/lifecycle.md`, [`src/harness/verify.ts`](../../src/harness/verify.ts), [`src/assets/landing-proof.json`](src/assets/landing-proof.json). | Verified; the marker walkthrough uses no judge. The model judge is 0.11: npm `0.9.0` `dist/harness/verify.js` has none, and the page says so. |
| Diffs, prompts, run receipts, verification and review evidence, sandbox and recorded approver. `uh promote` records without merging. | `system/artifacts.md`, `system/observability.md`, `system/lifecycle.md`, [`src/harness/promote.ts`](../../src/harness/promote.ts). | Verified as linked run and mission records, not a guarantee that every run has an attested model, sandbox, review or approver. |
| Ten source adapters, their transports, capabilities and three tool hooks. | [`src/adapters/`](../../src/adapters/), `system/adapters.md`, `system/supervision.md`, [`README.md`](../../README.md). | Verified; Claude Code integration is incomplete and the native Anthropic manifest is experimental. npm `0.9.0` ships seven adapters (no `command-code`, `claude-code`, `acp`) and no tool-guard extension (`dist/extensions/` holds only `honcho-memory`); the page marks those adapters and the hook as 0.11. |
| Runtime swaps preserve specs, missions, sandboxes, the audit trail and approval gates. | `start/mental-model.md`, `system/adapters.md`, `system/artifacts.md`. | Verified for project-owned artifacts, not portable native sessions. |
| Stable install, prerequisites, pinned packet and shell-written marker. | `start/install.md`, [`examples/missions/hello-uh/README.md`](../../examples/missions/hello-uh/README.md), [packet at `fdc7b0a`](https://github.com/Agentic-Engineering-Agency/ultimate-harness/blob/fdc7b0a/examples/missions/hello-uh/mission.yaml) (PR #299: the check requires the exact line). | The walkthrough pins both npm stable `0.9.0` and the packet revision. |
| Authenticated Codex walkthrough and worktree opt-out. | [`docs/quickstart.md`](../../docs/quickstart.md), `reference/cli.md`, [`docs/runbooks/codex-e2e-smoke.md`](../../docs/runbooks/codex-e2e-smoke.md). | Planning can be checked with `dry-run`; the live step requires the reader’s Codex account. |
| Project-root `uh ps`, `wait`, `steer`, `kill`, `queue`, `land` and hive. | `system/teams.md`, `system/supervision.md`, `system/surfaces.md`, [`src/cli.ts`](../../src/cli.ts). | Source-only relative to stable; steering requires native session recovery. |
| Stable `0.9.0`; source `0.11.0-rc.1`; no npm prerelease tag. | [`package.json`](../../package.json), [npm registry dist-tags](https://registry.npmjs.org/-/package/@agenticengineeringagency%2fultimate-harness/dist-tags). | Registry checked 2026-11-29: only `latest: 0.9.0`. |
| Live acceptance, v1 contracts and platform checks on the road to 1.0. | `release/plan.md` (Phases 3 and 4), `release/debt.md`. | Verified as outstanding gates, not shipped guarantees. |
| Docs index: mental model, architecture, code map/explorer, lifecycle, artifacts, adapters, release plan and debt register. | Routes under [`src/content/docs/`](src/content/docs/) and the bundled [`public/explorer/`](public/explorer/). | Existing destinations; the code map documents its source revision. |
| Landing title, description, canonical and Open Graph image. | [`src/pages/index.astro`](src/pages/index.astro), [`astro.config.mjs`](astro.config.mjs), [`public/og.png`](public/og.png). | Descriptive title replaces the duplicate brand; existing metadata and image retained. |

### Recorded terminal and receipts

`landing-proof.json` captures published UH 0.9.0 (tarball SHA-256 `4d349da71df547a04950f35f30ded9a8b7b01633cc5e1604fb7b2234ee3fbf53`) in a disposable Git directory, with the packet downloaded from the pinned `fdc7b0a` URL (SHA-256 `d4a28daa4856a5469ff27aebd1d8b9e1867a3e86bfd8a90f09219c55ede1dca3`). stdout and stderr are captured interleaved, as a terminal shows them. Only the disposable path prefix was replaced with `<workdir>`. Both raw `verification.yaml` files are unchanged.

1. `uh init` exits 0.
2. `uh adapter add codex` writes the Codex manifest and exits 0; both dry-runs need it.
3. `uh mission dry-run .harness/missions/hello-uh/mission.yaml --runtime codex` exits 1: the packet allows cheap runtimes, Codex is premium.
4. Adding `--no-sandbox --force` to that **dry-run** prints the command and exits 0. No live adapter ran. The short `dry-run` input replays the refusal, not the override.
5. `uh verify hello-uh` exits 0 with `hello-uh-ok` and 1 with `hello-uh-wrong`. Both markers were written by the shell; typed verification replays PASS and the separate control replays FAIL.

## Rendering and budgets

The HTML is the readable state without scripts; radio comparison, raw YAML, install and paste walkthrough still work. Quickstart scrolls in normal document flow. Crossing 45% of the viewport on the way down starts the reveal, and scrolling fully back above Quickstart re-arms it. Direct links and loads already in view skip the reveal, as do reduced motion and no JavaScript. Quickstart loads its field below the fold and draws the finished silk at up to 30 fps while visible. Without hardware WebGL2 or with data saving, the same timeline drives a CSS dot mask over the AVIF. No third-party page requests.

The quickstart still is the shader's opening frame: render an 800×480 buffer with full crop and orbit `(1, 0)`, upscale to 1600×960, and composite the same 1 px grain tile before encoding AVIF.

First screen ≤350 KB transfer; mobile Lighthouse 100/100/100/100; CLS 0. Scroll frame interval p95 with Chromium `--disable-gpu`: <34 ms at 1× and 4× CPU. With hardware graphics, the quickstart frame interval p95 target is ≤16.8 ms; Apple GPU draw p95 ≤1.5 ms. These are acceptance limits, not measured claims.
