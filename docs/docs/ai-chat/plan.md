## Chat-to-Viewer MVP Plan

### Goal
Enable natural language control of the Mol* viewer via a simple in-page chatbot. The chatbot invokes a small set of well-defined tools that wrap Mol* APIs for common workflows: loading structures, creating selections/components, visibility, focusing/highlighting, alignment, and showing hydrogen bonds/interactions.

### Non-goals (MVP)
- Full MCP server deployment (we may extract later).
- Full coverage of every Mol* feature. Focus on the most frequent tasks.
- Complex multi-user state management or access control.

## Scope

### MVP features
- Load structure by PDB ID or URL.
- Select using PyMOL or MolScript expressions and create named components.
- Show/hide/remove components.
- Focus or highlight a selection.
- Show hydrogen-bond interactions (and optionally contacts) around or between selections.
- Align multiple loaded structures.
- List current state (structures, components, chains, ligands) for reliable tool calling.

### Success criteria
- A novice user can: load two PDBs, hide a chain, align structures, highlight a ligand, show H-bonds, all via chat, within 2 minutes.
- Tool calls are validated and errors are actionable (the chatbot asks clarifying questions when needed).
- The same toolset can later be exposed via MCP without changes to semantics.

## Architecture overview
- In-page chat panel inside the existing Viewer UI.
- Chat connects to a single LLM provider (OpenAI/Gemini/Anthropic; provider pluggable but only one configured in MVP).
- The LLM uses function/tool calling with a compact set of tools defined in this plan. Tools are implemented by a `ChatTools` module that adapts to Mol* APIs.
- Each chat turn includes a fresh `list_state` snapshot provided in system context to ground model decisions.

## Tools (high level)
- load_structure: Load by PDB ID or URL.
- create_component_from_selection: Build components from PyMOL/mol-script selections.
- hide_component / show_component / remove_component: Visibility and cleanup.
- focus_selection / highlight_selection: Camera and transient emphasis.
- align_structures: Align loaded structures to the first one (trace-only by default).
- show_interactions: Hydrogen bonds (and optionally contacts) between/around selections.
- color_by: Quick recoloring (chain/entity/model/element/structure).
- list_state: Machine-readable world state of structures, components, and known selection targets.

Detailed schemas: see `tool-schemas.md`.

## State exposure for the model
- On each turn, call `list_state` and include the JSON in the system prompt so the model avoids hallucinating IDs.
- `list_state` should include:
  - Structures: refs, labels, entry IDs, chains (auth_asym_id), ligands (by comp_id and residue numbers), assemblies.
  - Components: names, structure_ref, visibility.
  - Defaults: most recent structure/component.

## Selections strategy
- Accept PyMOL expressions by default (familiar and robust for LLMs), with optional MolScript.
- Internally convert to `Loci` via `Script.toLoci(language, expression)` and use selection managers to materialize components.
- Keep arguments explicit: `{ language: 'pymol'|'mol-script', expression: string }`.

## Alignment strategy
- Default: `alignAndSuperposeWithSIFTSMapping(structures, { traceOnly: true })` to align by sequence mapping.
- Fallback: `superpose`/`alignAndSuperpose` on specified atom selections if SIFTS overlap is missing.

## Interactions strategy (MVP)
- Compute and display hydrogen bonds using the existing interactions extension.
- Support: (a) between two selections; (b) around a selection within a radius; (c) around focused ligand.

## Validation and error handling
- All tools must validate inputs and resolve ambiguity with focused questions:
  - Missing `structure_ref` when multiple structures exist → ask which one.
  - Nonexistent chain/ligand/component → suggest valid alternatives from `list_state`.
  - Alignment with <2 structures → ask to load or select more.
- Return normalized, machine-readable results and concise, user-facing messages.

## UI integration
- Add a collapsible chat panel to the Viewer.
- Transcript view with tool-call/result annotations.
- Button to “copy last tool call” for debugging.
- Minimal settings: provider API key, model name, temperature.

## Prompting
- System prompt includes:
  - The tool schemas and a brief policy: always use tools; ask short clarifying questions when required; prefer PyMOL selections; confirm destructive actions.
  - The latest `list_state` JSON.
- Provide 5–10 few-shot examples reflecting core workflows:
  - “Load 1abc; hide chain B; load 2xyz; align; highlight NAG; show hydrogen bonds within 4 Å.”
  - “Select residues 10–20 in chain A; create component; color by chain; focus.”

## Milestones and timeline
- M1 (day 1–2): Implement `ChatTools` skeleton and in-page chat with one model provider; tools: `load_structure`, `create_component_from_selection`, `hide_component`, `show_component`, `focus_selection`, `list_state`.
- M2 (day 3–4): Add `show_interactions` (H-bonds), `align_structures`; strengthen validation; add few-shot examples.
- M3 (day 5): Polish UX, telemetry, docs; optional `color_by` and `highlight_selection`.
- M4 (optional, week 2): Extract tools behind an MCP server while keeping the same schemas.

## Task breakdown
- Tool adapter (`src/apps/viewer` or adjacent):
  - Implement `ChatTools` functions with input validation and consistent return shapes.
  - Wire to Mol* APIs: loaders, selection manager, focus/highlight, SIFTS alignment, interactions visuals.
- Chat UI:
  - Panel, transcript, input, settings.
  - Provider client using fetch; function-calling wire-up.
  - Error surfaces and clarifying-question flow.
- Prompting & grounding:
  - `list_state` builder.
  - Few-shot example set.
- Docs & tracking:
  - Keep this plan updated; maintain `tool-schemas.md`; mirror tasks in the GitHub issue.

## Open questions
- Provider selection: pick one for MVP (OpenAI/Gemini/Anthropic) or a simple router.
- Default structure targeting: most recent vs. first vs. prompt to choose.
- Interactions scope beyond hydrogen bonds: include contacts and customizable parameters?


