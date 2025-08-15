## Tracking Issue: MVP – Chat-to-Viewer

Reference: `docs/docs/ai-chat/plan.md`, `docs/docs/ai-chat/tool-schemas.md`.

### Overview
Ship an in-page chat that drives Mol* via tool-calling. Focus on selections, visibility, focus, H-bonds, alignment, and loading.

### Checklist
- [ ] Implement `ChatTools` adapter with:
  - [ ] load_structure
  - [ ] create_component_from_selection
  - [ ] hide_component / show_component / remove_component
  - [ ] focus_selection
  - [ ] align_structures
  - [ ] show_interactions (hydrogen-bond)
  - [ ] list_state
- [ ] Add Chat UI panel in Viewer (input, transcript, settings)
- [ ] Connect to one LLM provider (API key via settings)
- [ ] Provide few-shot examples and system prompt template
- [ ] Validation and clarifying-question flow
- [ ] Basic telemetry/logging and a “copy last tool call” helper
- [ ] Documentation (plan, schemas) kept in sync with implementation

### Nice-to-have
- [ ] color_by tool
- [ ] MCP extraction of the same tools

### Testing scenarios
- [ ] Load 1abc, hide chain B
- [ ] Load 2xyz and align with 1abc
- [ ] Focus on NAG and show hydrogen bonds within 4 Å
- [ ] Select residues 10–20 in chain A, create component, color by chain, focus


