# Ultimate Harness landing — software

**Concept: Follow the run record.** The record is the subject because Ultimate Harness keeps the mission, runtime result, verification and promotion inspectable on disk, even after the agent exits.

Avoid the default dark hero with a glow, framed code screenshot, icon cards and logo strip. Use a continuous, ruled surface: the transcript is the hero's foreground, the lifecycle reads as a single working record, and the evidence screen turns the same attention on a check that can pass or fail. Voice: technical and plain; name the command, the file, the responsible actor and the limit. No anonymous metrics or invented proof.

## What a visitor needs to know

1. `uh` is a CLI for engineers shipping work done with coding agents. It controls runs; it does not write code (`README.md`, `docs/VISION.md`, `PRODUCT.md`).
2. A schema-backed mission defines the job and its checks (`system/lifecycle.md`, `examples/missions/hello-uh/mission.yaml`).
3. An adapter runs the mission; a git worktree is the default sandbox. Operational tools include `uh ps`, `uh wait`, `uh report` and `uh steer` in 0.11 (`system/lifecycle.md`, `start/mental-model.md`, `CHANGELOG.md`).
4. Run artifacts include `events.ndjson`, `diff.patch` and `runtime-result.yaml`; `uh verify` records its verdict in `verification.yaml` and a failed deterministic check cannot be overruled by the model (`system/artifacts.md`, `system/lifecycle.md`).
5. `uh promote` records an approval decision, requires passed verification for promotion, and does not merge (`system/lifecycle.md`).
6. The 0.11 tree has ten adapters. Tool-call interception is limited to the three hook-capable adapters; Claude Code integration is incomplete and native Anthropic's manifest is experimental (`system/adapters.md`, `system/supervision.md`).
7. npm stable is 0.9.0. The no-credentials `hello-uh` walkthrough works on stable; a live agent run needs its own runtime and credentials (`start/install.md`, `examples/missions/hello-uh/README.md`).
8. The source tree is `0.11.0-rc.1`, MIT. Before 1.0: live acceptance, v1 contracts and platform checks (`package.json`, `release/plan.md`, `docs/ROADMAP.md`). The npm registry reports only `latest: 0.9.0`. The landing does not advertise an `@next` install; the existing guides are unchanged.

`start/`, `system/` and `release/` above refer to `src/content/docs/`. The hero shows the `rev-b1` result from `tests/fixtures/runtime-turns/claude-code.ndjson` (a public `UH_RESULT` excerpt, reflowed and labeled as a run fixture). The verification comparison uses two captures from npm stable's `uh verify hello-uh`: marker present and marker wrong. Both are excerpts; machine paths and timings are omitted. These are different missions: the verification walkthrough writes the marker from the shell and never launches an agent. It pins the public packet to repository revision `24f15be`. A separate disclosure supplies the first live-agent run, with configured Codex and a new disposable directory; it links to the guide for the normal sandbox workflow.

## Storyboard

| Screen | Subject and composition | Single motion idea |
| --- | --- | --- |
| Run control | Staggered display lines, a readable `UH_RESULT` and a separate verdict impression over a docked spec rail. The record carries the weight that the motorcycle carries in Superbike Showroom. | The file header registers once with a short rule sweep; the heading and output are painted from frame one. Motionsites’ masked-line entrance and Annnimate’s Crossover Text inform the placement and edge. |
| Lifecycle | A four-stage rail under one heading, with the YAML source handing into the filenames it produces. Vertical rail on a phone. | Process Rail: one orange trace moves with native scroll along the stages and stops when scroll stops. |
| Verification | Evidence Ice sheet; one large file receipt with the result as its stamp. Both verdicts are reachable with native radio controls. | Canvas UI Laser and Annnimate Pixel Wipe: a hard scan edge registers the receipt on entry. Split Flap Board informs the single changed verdict when the reader switches records; never scramble literal output. |
| Adapters | An open, numbered inventory; each row holds the real identifier and transport. The hook exceptions are spelled out. | Still. Focus Text and Word Stream inform the selection hierarchy, not the motion; every name stays readable. |
| First mission | One copyable stable walkthrough in a shell block, with the separately copyable Codex run in a disclosure. | Still until input. Apple Liquid Glass rim and pointer specular, with Larga exposición’s press and clipboard feedback. |
| Release | Oversized `1.0` and a ruled excerpt of the release gates. | Still. Motionsites' editorial corner anchors and Section Stack's full-screen hold. |

## Reference decisions

- **Antialgorithm, including visuals:** layout comes from the artifact chain and its actual evidence, not from a generic dashboard, terminal window chrome, or visual metaphor. **Taste Skill** (`copy.md`, `copy-voice.md`, `copy-tells.md`): category-first headline, claims connected to artifacts, plain labels, matching edges, one subject per screen. Use the brief's own type, palette and effects constraints in place of the random kit deal.
- **Motionsites craft and techniques:** full-width scenes, asymmetric type anchors, stable typography, disciplined layering and short entrances. **Superbike Showroom**: giant type, foreground material and a spec strip; **AI Philosophy**: a central subject with quiet corners; **Dark Portfolio**: the evidence stays arranged around a primary reading plane instead of independent cards. No 3D, no photography stand-in.
- **Annnimate** (catalogue, running sandboxes, strips): Process Rail's bead gives the lifecycle direction; Pixel Wipe and Text Fill Wave suggest a hard registration edge; Split Flap Board's settled result informs the verification switch; Section Stack suggests the hard chapter boundaries, without sticky overlap; Parting Text and Crossover Text informed type/subject separation, but never slice through readable output. Focus Text and Word Stream establish a stable reading order. Velocity Type and Dual Scramble demonstrate why identifiers should keep their shape and never show intermediate characters.
- **Lead’s reference analysis:** adopted the software-rendering baseline and saved-frame method. **Gradient Reveal / Horizon Gradient**: one sharp transition to the light receipt and a still reading hold; no animated gradient or horizon. **ShaderGradient**: large-scale tonal separation, without a shader, animated field or grain. **Canvas UI Laser**: a single moving registration line over the receipt, implemented in DOM/CSS; it never hides the evidence. **REA showcase**: let a visitor switch between real verdicts next to the check that produced them, instead of making an unsupported claim.
- **Larga exposición:** full-height chapters divided by hairlines, light-weight display, a bounded 0.97 press and reduced-motion fallback. The button material comes only from [Apple’s Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/): a light-catching directional rim and a moving specular tucked behind the label. No blur or refraction; the primary control takes UH’s operational orange. Native scrolling throughout: 0.14 easing applies to the visual trace on fine-pointer devices, not to document position. That preserves touch, OS wheel, anchors, Find and keyboard navigation without interception or snap.

## Type, palette and budgets

Inter 400, a static English subset at optical size 22, from Inter under OFL; system UI mono for code and labels. Hero up to 192px, section display up to 134px, isolated `1.0` up to 288px, prose 16–20px, file labels and commands 11–15px. Forge `#0e0f17`, source `#11141d`, panel `#151823`, rule `#303546`, text `#f4f6fb`, muted `#aeb7ca`, evidence `#d4e2ff`; operational orange `#ff8a40` is reserved for the active trace, action or selected state. Phone composition uses short stack lines, a portrait run receipt and a vertical rail, with 44px controls and no forced horizontal document scrolling.

First-screen Brotli transfer ≤350 KB; mobile Lighthouse ≥95/100/100/100 (performance/accessibility/best practices/SEO); CLS 0 and LCP <1.5 s; p95 frame interval <34 ms at 1× and <60 ms at 4× Chromium CPU slowdown with `--disable-gpu`. Resting states, content, navigation, verification switch and manual command selection work with no JavaScript. No runtime libraries, telemetry, third-party requests or rendering contexts on `/`.

## On-page fact sources

| Surface | Source |
| --- | --- |
| Name, CLI, audience, role, and GitHub/npm links | `package.json`, `README.md`, `PRODUCT.md`, `docs/VISION.md`; site title, description, existing OG image and canonical domain from `astro.config.mjs`. |
| Hero result and the meaning of `UH_RESULT` | `tests/fixtures/runtime-turns/claude-code.ndjson` (`rev-b1`); terminal contract in `CHANGELOG.md` and `start/install.md`. The display verdict is a run status, not a verification verdict. |
| `.harness/`, Git worktree, license, stable versus source version | `README.md` → Current status and Durable artifacts; `package.json` → `license`, `version`; `start/mental-model.md`; npm `latest` cross-checked against the registry. |
| Lifecycle, declared marker check, stage commands, files, verification and promotion boundaries | `system/lifecycle.md`, `system/artifacts.md`, `examples/missions/hello-uh/mission.yaml`. |
| `hello-uh` PASS/FAIL terminal counts and YAML statuses | npm `uh@0.9.0 verify hello-uh` against the packet above with the correct marker and with the wrong marker; recipe and expected exit status in `examples/missions/hello-uh/README.md`. The source candidate counts the expected artifact as a separate check; the landing uses the stable counts so the receipt matches the paste. |
| Ten adapter identifiers, transport, hook coverage and limitations | `system/adapters.md`, `system/supervision.md`, `README.md` → Current status. Native Anthropic is experimental in its manifest. |
| Stable install and shell walkthrough | `README.md` → Install; `start/install.md`; `examples/missions/hello-uh/{README.md,mission.yaml}`. `curl` fetches the pinned public packet, and the script creates a fresh Git directory before writing the marker. |
| Authenticated Codex walkthrough | `docs/quickstart.md` and `start/install.md` (mission creation and invocation); `docs/orchestrator-guide.md` (add the Codex manifest); `reference/cli.md` (explicit `--no-sandbox`); `examples/missions/hello-uh/mission.yaml` (marker file and scope); `docs/runbooks/codex-e2e-smoke.md` (local runtime account and quota). |
| 1.0 gates and source-only `uh ps` / `uh wait` | `release/plan.md` → Phase 3 and Phase 4; `docs/ROADMAP.md`; `CHANGELOG.md` → 0.11.0-rc.1. |

## Review record

The resumed review compared the first three draft sheets, the fourth pass with the darker docked record and orange action, and the production proof. The first draft crowded the release gates into the quickstart. Later passes gave them their own chapter and pulled the packet into the lifecycle rail. The short phone proof revealed wrapped verdict controls and crowding at the bottom of the quickstart; the final composition keeps all six closed chapters within the viewport below the header. The production browser proof also checks equal copy-button widths before and after clipboard feedback.
