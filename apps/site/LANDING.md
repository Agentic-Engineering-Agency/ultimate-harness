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

| Screen | Subject and composition | Signature motion |
| --- | --- | --- |
| Run control | Same staggered headline, `UH_RESULT` fixture and verdict impression over the spec rail. | Echo Headline → Dual Scramble → Text Fill Wave; Zoom Through Text hands the word’s counter to the lifecycle. |
| Lifecycle | Same four stages and YAML excerpt, with the rail vertical on a phone. | Process Rail draws a bead, rings and masked labels; Word Stream lights the YAML keys before the values. |
| Verification | Same Evidence Ice sheet with two real receipt excerpts and native radio controls. | Color Shift leads into Pixel Wipe and the orange Laser registration; Split-Flap Board re-stamps on input. |
| Adapters | Same two-column inventory, transports and hook labels. | Crossover Text crosses the columns; Velocity Type leans and settles; Hover Index previews one sourced capability. |
| First mission | Same shell block, copy position and Codex disclosure. | The commands assemble once; the Apple Liquid Glass copy control bends a sample from those exact commands. |
| Release | Same giant `1.0` and three hairline rows. | Parting Text closes the number around the seam; Rising Cards becomes three masked ruled rows. |

## Reference decisions

- **Antialgorithm, including visuals:** layout comes from the artifact chain and its actual evidence, not from a generic dashboard, terminal window chrome, or visual metaphor. **Taste Skill** (`copy.md`, `copy-voice.md`, `copy-tells.md`): category-first headline, claims connected to artifacts, plain labels, matching edges, one subject per screen. Use the brief's own type, palette and effects constraints in place of the random kit deal.
- **Motionsites craft and techniques:** full-width scenes, asymmetric type anchors, stable typography, disciplined layering and short entrances. **Superbike Showroom**: giant type, foreground material and a spec strip; **AI Philosophy**: a central subject with quiet corners; **Dark Portfolio**: the evidence stays arranged around a primary reading plane instead of independent cards. No 3D, no photography stand-in.
- **Round 2:** Follow the running Annnimate sandboxes, not their source. The scene geometry and rest colors are those of round 1. Translate photographs, cards and shader-like visuals into the already present type and artifacts; don't borrow a new composition. No Pokémon Cards CSS, WebGL, or ambient loops.
- **Apple Liquid Glass:** [Apple’s material reference](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) and the owner-approved Noche control. A clipped two-zone projection of the actual shell text gives the rim a refraction cue without a full-page filter or an unrelated material.
- **Verification comparison:** the REA showcase informs the choice between real outcomes; [Canvas UI Laser](https://canvasui.dev/docs/components/laser) informs the optical registration line, not the renderer.

### Round 2 motion timings

Scroll ranges are fractions of viewport height unless specified. A range describes travel, not an animation duration; progress reverses with scroll.

| Move | Reference | UH mapping |
| --- | --- | --- |
| Echo Headline | [Echo Headline](https://annnimate.com/animations/echo-headline): scrubbed stack of receding copies | On load, two offset and skewed copies collapse over 840/920 ms, with the second headline line delayed 95 ms, expo-out. The real heading is painted throughout. |
| Run JSON | [Dual Scramble](https://annnimate.com/animations/dual-scramble): 800 ms two-color decode | Source-preserving monospace overlay; 52 ms per line, 44 ms between key and value, 580 ms per token, 30 updates/s. Fully literal by 915 ms. |
| Verdict band | [Text Fill Wave](https://annnimate.com/animations/text-fill-wave): traveling accent over a 2.5 s expo-out fill | 250 ms delay, then 1,100 ms power-out; a slanted orange/ice front carries the existing verdict color behind it. |
| Hero exit | [Zoom Through Text](https://annnimate.com/animations/zoom-through-text): scrubbed magnification through the letter gap | Lifecycle sheet at 89%→29%; exponential magnification through the “a” counter while the next sheet rises into it. |
| Lifecycle rail | [Process Rail](https://annnimate.com/animations/process-rail): bead and path share a scrubbed playhead | Rail top at 92%→its reading position; labels rise in masks at measured dot positions and the nearest ring expands. |
| YAML | [Word Stream](https://annnimate.com/animations/word-stream): dim reading band and staggered words | Packet top at 94%→its reading position; keys lead values by 35% of the range, with a 4.5% row stagger and power-out lighting. |
| Evidence theme | [Color Shift](https://annnimate.com/animations/color-shift): coordinated 405 px palette blend in a 900 px viewport | Incoming edge at 77%→23%; dark undercoat and light text copies crossfade to the existing ice ground and dark ink. |
| Receipt | [Pixel Wipe](https://annnimate.com/animations/pixel-wipe): stepped, reversible breakup | Edge at 49%→header; 28 deterministic pixel columns clear upward. The DOM-only Canvas UI Laser rides the middle 80% of the same stroke with a 29 px phosphor trail. |
| Restamp | [Split-Flap Board](https://annnimate.com/animations/split-flap-board): top drops, bottom catches, tiles cascade | Native verdict change triggers 115 ms top and 155 ms bottom, 68 ms per letter, 474 ms overall. Receipt text changes immediately. |
| Adapter lens | [Hover Index](https://annnimate.com/animations/hover-index): distance lighting and directional preview | Exponential distance falloff, 175 ms lighting, 280 ms directional capability slide. Keyboard focus gets the same preview. |
| Adapter entrance | [Crossover Text](https://annnimate.com/animations/crossover-text): opposed moving layers with a clipped seam | Opposed columns cross up to 155 px through a seam as the list arrives, power-out. |
| Adapter speed | [Velocity Type](https://annnimate.com/animations/velocity-type): inverse slant and width from signed velocity | Static Inter has no variation axes: up to ±8° skew and 7.2% optical width, quadratically damped to rest in 260 ms. |
| Quickstart | Motionsites typewriter and approved [Apple Liquid Glass](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/) | Command lines use 107 ms stagger and up to 405 ms stepped reveals. Copy presses in 95 ms and springs back in 455 ms. |
| Release number | [Parting Text](https://annnimate.com/animations/parting-text): opposite halves close around a seam | Number top at 84%→34%; halves converge from up to 145 px with power-out. |
| Release rows | [Rising Cards](https://annnimate.com/animations/rising-cards): 900 ms masked rises in the reference | Scroll staggers three rows through 68 px bottom-centered reveals. No card surfaces. |
| Chapter overlap | [Section Stack](https://annnimate.com/animations/section-stack): scrubbed sticky sheets | Next edge at 83%→header; previous sheet recedes to 94.7%, with small rounding, shade and an incoming shadow edge. |
| Footer | [Gradient Reveal](https://annnimate.com/animations/gradient-reveal): rising blurred bands | A prepainted CSS hill of Forge, Source and Ice bands rises through the final approach and clears at rest. No canvas or offscreen timer. |
| Navigation | [Floating Navbar](https://annnimate.com/animations/floating-navbar): observed 420 ms fold | 420 ms expo-out; fold past 49 px and reopen below 24 px; fixed header footprint. |
| Wheel and trackpad | [Lenis](https://lenis.dev/) | `lerp: 0.14`, `syncTouch: false`; no snap, no motion controller in reduced motion and no continuous RAF while idle. |

## Type, palette and budgets

Inter 400, a static English subset at optical size 22, from Inter under OFL; system UI mono for code and labels. Hero up to 192px, section display up to 134px, isolated `1.0` up to 288px, prose 16–20px, file labels and commands 11–15px. Forge `#0e0f17`, source `#11141d`, panel `#151823`, rule `#303546`, text `#f4f6fb`, muted `#aeb7ca`, evidence `#d4e2ff`; operational orange `#ff8a40` is reserved for the active trace, action or selected state. Phone composition uses short stack lines, a portrait run receipt and a vertical rail, with 44px controls and no forced horizontal document scrolling.

First-screen Brotli transfer ≤350 KB; mobile Lighthouse ≥95/100/100/100 (performance/accessibility/best practices/SEO); CLS 0 and LCP <1.5 s; p95 frame interval <34 ms at 1× and <60 ms at 4× Chromium CPU slowdown with `--disable-gpu`. Content, navigation, verification switch and manual command selection work without JavaScript. Lenis is bundled locally on `/`; no telemetry, third-party requests, or rendering contexts.

## On-page fact sources

| Surface | Source |
| --- | --- |
| Name, CLI, audience, role, and GitHub/npm links | `package.json`, `README.md`, `PRODUCT.md`, `docs/VISION.md`; site title, description, existing OG image and canonical domain from `astro.config.mjs`. |
| Hero result and the meaning of `UH_RESULT` | `tests/fixtures/runtime-turns/claude-code.ndjson` (`rev-b1`); terminal contract in `CHANGELOG.md` and `start/install.md`. The display verdict is a run status, not a verification verdict. |
| `.harness/`, Git worktree, license, stable versus source version | `README.md` → Current status and Durable artifacts; `package.json` → `license`, `version`; `start/mental-model.md`; npm `latest` cross-checked against the registry. |
| Lifecycle, declared marker check, stage commands, files, verification and promotion boundaries | `system/lifecycle.md`, `system/artifacts.md`, `examples/missions/hello-uh/mission.yaml`. |
| `hello-uh` PASS/FAIL terminal counts and YAML statuses | npm `uh@0.9.0 verify hello-uh` against the packet above with the correct marker and with the wrong marker; recipe and expected exit status in `examples/missions/hello-uh/README.md`. The source candidate counts the expected artifact as a separate check; the landing uses the stable counts so the receipt matches the paste. |
| Ten adapter identifiers, transport, hook coverage, hover capabilities and limitations | `system/adapters.md` → The ten adapters; `system/supervision.md`; `README.md` → Current status. Native Anthropic is experimental in its manifest. |
| Stable install and shell walkthrough | `README.md` → Install; `start/install.md`; `examples/missions/hello-uh/{README.md,mission.yaml}`. `curl` fetches the pinned public packet, and the script creates a fresh Git directory before writing the marker. |
| Authenticated Codex walkthrough | `docs/quickstart.md` and `start/install.md` (mission creation and invocation); `docs/orchestrator-guide.md` (add the Codex manifest); `reference/cli.md` (explicit `--no-sandbox`); `examples/missions/hello-uh/mission.yaml` (marker file and scope); `docs/runbooks/codex-e2e-smoke.md` (local runtime account and quota). |
| 1.0 gates and source-only `uh ps` / `uh wait` | `release/plan.md` → Phase 3 and Phase 4; `docs/ROADMAP.md`; `CHANGELOG.md` → 0.11.0-rc.1. |

## Review record

The resumed review compared the first three draft sheets, the fourth pass with the darker docked record and orange action, and the production proof. The first draft crowded the release gates into the quickstart. Later passes gave them their own chapter and pulled the packet into the lifecycle rail. The short phone proof revealed wrapped verdict controls and crowding at the bottom of the quickstart; the final composition keeps all six closed chapters within the viewport below the header. The production browser proof also checks equal copy-button widths before and after clipboard feedback.
