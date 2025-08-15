## Chat Tools: Schemas and Examples

This document defines the JSON schemas for function/tool-calling and provides examples. Tools are implemented by the in-page `ChatTools` adapter and can be extracted to MCP later without semantic changes.

### Conventions
- All tools return `{ ok: boolean, message?: string, data?: any, warnings?: string[] }`.
- Selections use `{ language: 'pymol' | 'mol-script', expression: string }`. Default `language` is `'pymol'` if omitted.
- Ambiguities must be surfaced with actionable messages and suggestions from `list_state`.

### Shared definitions
```json
{
  "definitions": {
    "selection": {
      "type": "object",
      "properties": {
        "language": { "type": "string", "enum": ["pymol", "mol-script"], "default": "pymol" },
        "expression": { "type": "string" }
      },
      "required": ["expression"]
    }
  }
}
```

### load_structure
```json
{
  "name": "load_structure",
  "description": "Load a structure by PDB ID or URL",
  "parameters": {
    "type": "object",
    "properties": {
      "pdb_id": { "type": "string" },
      "url": { "type": "string" },
      "format": { "type": "string", "enum": ["mmcif", "bcif", "pdb", "sdf", "mol2"], "default": "mmcif" },
      "label": { "type": "string" }
    },
    "oneOf": [{ "required": ["pdb_id"] }, { "required": ["url"] }]
  }
}
```

Example calls:
```json
{ "tool": "load_structure", "arguments": { "pdb_id": "1abc" } }
{ "tool": "load_structure", "arguments": { "url": "https://example/2xyz.bcif", "format": "bcif", "label": "2xyz" } }
```

### create_component_from_selection
```json
{
  "name": "create_component_from_selection",
  "description": "Create a named component from a selection",
  "parameters": {
    "type": "object",
    "properties": {
      "component_name": { "type": "string" },
      "selection": { "$ref": "#/definitions/selection" },
      "structure_ref": { "type": "string", "description": "If omitted, use most recent or ask to pick." },
      "representation": { "type": "string", "enum": ["cartoon","ball-and-stick","spacefill","gaussian-surface"], "default": "cartoon" }
    },
    "required": ["component_name", "selection"]
  }
}
```

Examples:
```json
{ "tool": "create_component_from_selection", "arguments": { "component_name": "chain_A", "selection": { "expression": "chain A" } } }
{ "tool": "create_component_from_selection", "arguments": { "component_name": "lig_NAG", "selection": { "expression": "resn NAG" }, "representation": "ball-and-stick" } }
```

### hide_component / show_component / remove_component
```json
{
  "name": "hide_component",
  "parameters": { "type": "object", "properties": { "component_name": { "type": "string" } }, "required": ["component_name"] }
}
{
  "name": "show_component",
  "parameters": { "type": "object", "properties": { "component_name": { "type": "string" } }, "required": ["component_name"] }
}
{
  "name": "remove_component",
  "parameters": { "type": "object", "properties": { "component_name": { "type": "string" } }, "required": ["component_name"] }
}
```

### focus_selection
```json
{
  "name": "focus_selection",
  "description": "Focus camera and create focus representation for a selection",
  "parameters": {
    "type": "object",
    "properties": {
      "selection": { "$ref": "#/definitions/selection" },
      "structure_ref": { "type": "string" }
    },
    "required": ["selection"]
  }
}
```

### highlight_selection
```json
{
  "name": "highlight_selection",
  "parameters": {
    "type": "object",
    "properties": { "selection": { "$ref": "#/definitions/selection" }, "structure_ref": { "type": "string" } },
    "required": ["selection"]
  }
}
```

### align_structures
```json
{
  "name": "align_structures",
  "description": "Align all loaded or specific structures to the first one",
  "parameters": {
    "type": "object",
    "properties": {
      "structure_refs": { "type": "array", "items": { "type": "string" } },
      "trace_only": { "type": "boolean", "default": true }
    }
  }
}
```

### show_interactions
```json
{
  "name": "show_interactions",
  "description": "Show hydrogen bonds or contacts between/around selections",
  "parameters": {
    "type": "object",
    "properties": {
      "selection_a": { "$ref": "#/definitions/selection" },
      "selection_b": { "$ref": "#/definitions/selection" },
      "kind": { "type": "string", "enum": ["hydrogen-bond", "all"], "default": "hydrogen-bond" },
      "radius": { "type": "number", "default": 4.0 },
      "structure_ref": { "type": "string" }
    }
  }
}
```

Examples:
```json
{ "tool": "show_interactions", "arguments": { "selection_a": { "expression": "resn NAG" }, "kind": "hydrogen-bond", "radius": 4.0 } }
{ "tool": "show_interactions", "arguments": { "selection_a": { "expression": "chain A and resi 10-30" }, "selection_b": { "expression": "ligand" } } }
```

### color_by
```json
{
  "name": "color_by",
  "description": "Color representations by a categorical scheme",
  "parameters": {
    "type": "object",
    "properties": {
      "target": { "type": "string", "enum": ["structure","component"], "default": "structure" },
      "structure_ref": { "type": "string" },
      "component_name": { "type": "string" },
      "scheme": { "type": "string", "enum": ["chain","entity","model","element","uniform"], "default": "chain" },
      "color": { "type": "string", "description": "Hex or CSS color for 'uniform'" }
    },
    "required": ["scheme"]
  }
}
```

### list_state
```json
{
  "name": "list_state",
  "description": "Return the current structures, components, chains, ligands",
  "parameters": { "type": "object", "properties": {}, "additionalProperties": false }
}
```

Example result shape:
```json
{
  "ok": true,
  "data": {
    "structures": [
      {
        "ref": "S1",
        "label": "1ABC",
        "entry_id": "1ABC",
        "chains": ["A","B"],
        "ligands": [{ "comp_id": "NAG", "occurrences": 2 }]
      }
    ],
    "components": [
      { "name": "chain_A", "structure_ref": "S1", "visible": true },
      { "name": "lig_NAG", "structure_ref": "S1", "visible": true }
    ]
  }
}
```

## Few-shot examples

User: "Load 1abc and hide chain B."
```json
{ "tool": "load_structure", "arguments": { "pdb_id": "1abc" } }
{ "tool": "create_component_from_selection", "arguments": { "component_name": "chain_B", "selection": { "expression": "chain B" } } }
{ "tool": "hide_component", "arguments": { "component_name": "chain_B" } }
```

User: "Load 2xyz, align with 1abc, focus on NAG and show hydrogen bonds."
```json
{ "tool": "load_structure", "arguments": { "pdb_id": "2xyz" } }
{ "tool": "align_structures", "arguments": {} }
{ "tool": "focus_selection", "arguments": { "selection": { "expression": "resn NAG" } } }
{ "tool": "show_interactions", "arguments": { "selection_a": { "expression": "resn NAG" }, "kind": "hydrogen-bond", "radius": 4.0 } }
```


