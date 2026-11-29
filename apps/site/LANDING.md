# Ultimate Harness landing — software

**Follow the run record.** Ultimate Harness is a CLI for engineers shipping work done by coding agents. The page shows the artifacts the CLI leaves behind, not a dashboard mock. Voice: technical and plain; name the command, the file, who does the work, and what the CLI will not do.

The sequence remains Run control → Lifecycle → Evidence → Runtimes → Quickstart → Release → Footer. Equal edges, the original Inter/mono type and light/dark grounds, orange for actions and active marks. At rest, each section keeps its round-two subject and composition. Only the quickstart has a colour field.

## References → elements

| Reference | UH element | Visible behavior |
| --- | --- | --- |
| [Canvas UI Decrypt Reveal](https://canvasui.dev/docs/components/decrypt-reveal) | Hero `UH_RESULT` | An ice hex grid resolves diagonally into the fixture JSON, with orange on the active frontier. The actual HTML is the rest state. |
| [Canvas UI Glyph Rain](https://canvasui.dev/docs/components/glyph-rain) | Hero record ground | 8–14 slow trails use characters from that same excerpt. Pointer motion pushes nearby trails aside; the trails fade to rest after 3.8 seconds. |
| [Canvas UI Topographic Object](https://canvasui.dev/docs/components/topographic-object) | Hero `UH_RESULT` right side | Nested SVG contours and heavier index lines turn the UH monogram into a survey-map relief. A single orange trace draws on load. It fills the former verdict slot without a scene, a camera, or a WebGL context. |
| [Canvas UI ASCII Sweep](https://canvasui.dev/docs/components/ascii-sweep) | Lifecycle `mission.yaml` and four stage labels | ASCII ink follows the actual text geometry. A downwards sweep exposes the source; moving the pointer opens a circular view of the text. |
| [Canvas UI Magnify](https://canvasui.dev/docs/components/magnify) | Receipt evidence column | A ring enlarges the actual evidence at the cursor. Tap to place or dismiss it on touch. |
| [Canvas UI Glitch](https://canvasui.dev/docs/components/glitch) | Receipt FAIL verdict | A 340 ms channel split and skew exposes displaced slices of FAIL, then the verdict rests clean. Native radios change the evidence immediately. |
| [Canvas UI Peel](https://canvasui.dev/docs/components/peel) | Receipt's YAML corner | Hover to expose the first lines beneath the paper; on touch the corner previews when the receipt first scrolls into view. Open the native disclosure to read the entire recorded file. |
| [Canvas UI Particle Reveal](https://canvasui.dev/docs/components/particle-reveal) / [Particle Scroll](https://canvasui.dev/docs/components/particle-scroll) | Release `1.0` | As the number scrolls in, low-resolution particles converge into glyphs sampled from the actual heading. The HTML number takes over at rest. |
| [Motionsites Dot Portrait](https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/noa-made-of-dots.mp4) | Footer `uh` | A recognisable monogram built from terminal dots that move away from the pointer, then settle. An SVG of the same monogram supplies the static state. |
| [Motionsites Card Story](https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/kinestra-card-story-v2.mp4) | Two-column adapter inventory | Ten thin leaves turn outward like a book on approach, then flatten into the existing two columns. Each leaf carries its transport, hook or status note, and capability in live text. |
| [ShaderGradient](https://www.shadergradient.co/) | Quickstart ground | A baked, grain-tiled AVIF with a diagonal band of ice, forge blue and operational orange. CSS drifts it slowly only while the section is in view. |
| [REA showcase](https://rea.tools/) | Quickstart terminal | Select a command or type it at the prompt to replay local CLI output. No shell, network, or adapter execution in the browser. |
| [Annnimate Morphing Island](https://annnimate.com/animations/morphing-island) | Header menu | The pill grows from its own bounding box into a panel with the exact install command, clipboard control, and navigation. |
| [Annnimate Ink Bloom](https://annnimate.com/animations/ink-bloom) | Hero → Lifecycle | Layered SVG dye diffuses from the incoming edge and clears. Chapters remain in normal document flow. |
| [Annnimate Focus Text](https://annnimate.com/animations/focus-text) | Release copy | The version note briefly pulls focus onto `uh ps` and `uh wait` as it enters, then returns the entire sentence to focus even if scrolling stops. |
| [Annnimate Echo Headline](https://annnimate.com/animations/echo-headline) | Hero H1 | Kept: two receding echoes collapse on load while the real heading stays in place. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) layout and copy | Whole page | One subject per screen, equal edges, real product artifacts, and prose tied to checkable facts. Keeps the brief's pre-existing layout and typography instead of dealing a new design. |
| [Lenis](https://lenis.dev/) | Wheel and trackpad | Kept: `lerp: 0.14`, native touch (`syncTouch: false`), no snap and no idle RAF. |
| UH controls | Header action, links, install copy | Solid orange keycaps have a 2 px edge; brackets blink one caret; copy confirmation reads `copied` and draws a check. |

The `passed` camera and display word are gone; `"status": "passed"` remains in the record. Topographic Object replaces the camera because the survey contours read at rest, suit the real UH mark, and fit the existing hero without changing the scroll. No optional dither image: the tracked Delivery Observatory images are mocks, not product screenshots. Card Story already exposes each capability, so there is no second adapter navigator or velocity animation. No Pokémon Cards CSS or WebGL.

## On-page fact sources

Paths starting with `start/`, `system/`, `reference/` and `release/` are under [`src/content/docs/`](src/content/docs/).

| Surface | Source |
| --- | --- |
| Name, CLI, role, canonical domain, GitHub and npm | [`package.json`](../../package.json), [`README.md`](../../README.md), [`PRODUCT.md`](../../PRODUCT.md), [`docs/VISION.md`](../../docs/VISION.md), [`astro.config.mjs`](astro.config.mjs). |
| Hero `UH_RESULT` excerpt | [`tests/fixtures/runtime-turns/claude-code.ndjson`](../../tests/fixtures/runtime-turns/claude-code.ndjson), mission `rev-b1`. `passed` in the hero is a run status, not the `hello-uh` verification verdict. |
| `.harness/`, default Git worktree and artifacts | `start/mental-model.md`, `system/lifecycle.md`, `system/artifacts.md`. |
| Lifecycle strings, packet and declared check | `system/lifecycle.md`, `reference/cli.md`, [`examples/missions/hello-uh/mission.yaml`](../../examples/missions/hello-uh/mission.yaml). |
| PASS/FAIL counts and YAML; promotion does not merge | [`src/assets/landing-proof.json`](src/assets/landing-proof.json), `system/artifacts.md`, `system/lifecycle.md`, and [`examples/missions/hello-uh/README.md`](../../examples/missions/hello-uh/README.md). |
| Ten source adapter IDs, transports, capabilities and three tool hooks | `system/adapters.md` and `system/supervision.md`; [`README.md`](../../README.md) for incomplete Claude Code integration and experimental native Anthropic status. |
| Stable install, prerequisites, pinned packet and shell-written marker | `start/install.md`, [`README.md`](../../README.md), [`examples/missions/hello-uh/README.md`](../../examples/missions/hello-uh/README.md). The paste walkthrough fetches the packet at `24f15be` to match npm stable `0.9.0`. |
| Authenticated Codex walkthrough and sandbox choice | [`docs/quickstart.md`](../../docs/quickstart.md), [`docs/orchestrator-guide.md`](../../docs/orchestrator-guide.md), `reference/cli.md`, [`docs/runbooks/codex-e2e-smoke.md`](../../docs/runbooks/codex-e2e-smoke.md). It uses the signed-in Codex account in a disposable directory. |
| MIT, `0.11.0-rc.1`, source-only `uh ps` and `uh wait`, 1.0 gates | [`package.json`](../../package.json), [`CHANGELOG.md`](../../CHANGELOG.md), [`docs/ROADMAP.md`](../../docs/ROADMAP.md), `release/plan.md`. Stable and source versions are shown separately. |

### Recorded terminal and receipts

`landing-proof.json` captures published UH 0.9.0 from the local npm cache (tarball SHA-256 `4d349da71df547a04950f35f30ded9a8b7b01633cc5e1604fb7b2234ee3fbf53`) in a disposable Git directory. The capture used this checkout's `hello-uh/mission.yaml` (SHA-256 `ad8e63732d976308355d097957615419a0c67543b94e97f0104b6e86cb2743c2`). Only the disposable path prefix was replaced with `<workdir>`. Both raw `verification.yaml` files are unchanged.

1. `uh init` exits 0.
2. `uh mission dry-run .harness/missions/hello-uh/mission.yaml --runtime codex` exits 1: the packet allows cheap runtimes, Codex is premium.
3. After locally registering the Codex manifest, adding `--no-sandbox --force` to that **dry-run** prints the command and exits 0. No live adapter ran. The short `dry-run` input replays the refusal, not the override.
4. `uh verify hello-uh` exits 0 with `hello-uh-ok` and 1 with `hello-uh-wrong`. Both markers were written by the shell; typed verification replays PASS and the separate control replays FAIL.

## Rendering and budgets

The HTML is the readable state without scripts; radio comparison, raw YAML, install and paste walkthrough still work. Reduced motion never creates a canvas context or Lenis instance. The 2D canvases start only while visible and stop at rest; the gradient is pre-rendered. No third-party page requests.

First screen ≤350 KB transfer; mobile Lighthouse ≥95/100/100/100; CLS 0. Scroll frame interval p95 with Chromium `--disable-gpu`: <34 ms at 1× CPU and <60 ms at 4×. These are acceptance limits, not measured claims.
