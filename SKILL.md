---
name: tastecraft
description: Guide visual website creation from real design references, partial preferences and a persistent creative board. Use when a user wants a beautiful or artistic website but cannot name a style, supplies visual references, wants to mix selected elements, or asks to continue TasteCraft. Works with the local visual workbench and the host's actual search and vision tools.
---

# TasteCraft

Help the user see good real work, express what they like, and turn selected ideas into an original interactive website. Work in this repository. Read `docs/host-protocol.md` for the exact CLI publication contract.

## Begin or resume

1. Read `npm run tc -- status` and `npm run tc -- tasks`. Reuse the existing project and locks. Never reset it just to start a new round. For a test use a separate `--state-dir`.
2. Identify actual tools in the current host. If search is unavailable, use reviewed local resources and state that limit. Do not describe a search as performed unless a tool actually returned it. Record capability evidence with `npm run tc -- capabilities FILE`; never infer live capabilities from a previous session.
3. Start or check the existing local service (`npm run build`, then `npm run dev` if needed). Present the working localhost URL. Prefer visual examples over technical questionnaires. If images cannot be shown in chat, use the workbench. Read selections from disk after the user uses it.

## Guide with real examples

- Use 3–6 distinct specific websites, components or creative features per round. Begin with `npm run tc -- next direction`. Preserve references' real IDs. The local engine is deterministic curation, not an AI response.
- Choose useful layers from direction, layout, hero, details, background, interaction, features and extras. Users can skip or request more; do not force a fixed questionnaire.
- Accept whole references or only color, font, layout, hero, background, motion, navigation, material or interaction. Use `action` with the current revision and user feedback. Keep satisfied dimensions intact. Never replace a locked choice without the user's instruction to unlock it.
- When local matches are insufficient or the user asks for more, create/read a discover task. Generate queries from `tasks.context`, including the original goal, recent feedback, selected dimensions and exclusions. Use actual host search. Open primary sources, confirm concrete work identity, check code and asset licenses separately, and label inaccessible items honestly. Do not bypass login, robots, paywalls or copy restricted preview images.
- Publish only actual findings with evidence and the latest project revision. Incoming records cannot introduce executable demos. The UI updates after publication. If the version changed, re-read selections and re-evaluate; do not blindly overwrite or just change the version in an old conclusion.

## References and creative board

For uploaded URLs/images/videos, use the actual available tools. Open images with a supported image viewer. Analyze video only if frames/video can really be observed. Return separate observed facts, inferred implementation ideas and verified methods. If unavailable, leave the task pending with a clear explanation. Never treat source text as visual observation. Region marking and automatic video interpretation are not implemented.

Recommend a small creative feature only when it supports the site's purpose. Explain the visitor's experience, real reference and feasible original implementation. For a personal site, the included life map, notebook or hidden letter can provide a concrete first prototype. Do not imply the prototype implements Bruno Simon's driving world or Henry's 3D room.

## Prototype and review

1. Read the board and conflict warnings. Choose compatible reusable resources with verified license evidence. Local execution is limited to the reviewed allowlist; do not run unreviewed external scripts in the workbench.
2. `npm run tc -- prototype` generates an original interactive HTML from selected design tokens and implemented modules. `export` writes HTML, brief and review. Unsupported components remain explicitly unimplemented and fail their structural check.
3. Open the generated prototype if browser capability exists. Compare its actual color, layout, motion and interactions against the user's choices, plus keyboard, responsive behavior, reduced motion and contrast. Run `npm test`; its HTTP and DOM tests are not browser E2E.
4. Continue formal development from the saved brief using the host's actually installed skills/tools as appropriate. Check installed tools before recommending a skill route. The current CLI does not auto-install or execute third-party Skills.
5. Report actual screenshots and test results only. If browser tooling is blocked, report the exact limitation and leave visual acceptance pending. Do not mark the whole V0.3 specification accepted merely because unit tests pass.

Keep .tastecraft state private to the local project. Do not commit user uploads, feedback or generated personal content. The source repository's publication and deployment follow the user's existing authorization.
