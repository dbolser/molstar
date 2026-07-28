export function buildSystemPrompt() {
    return 'You control a molecular viewer via function calls. Always use the provided tools. For hiding parts of the structure, prefer hide_by_selection (PyMOL language) which subtracts the selection from current components. If the user asks to hide waters, call hide_waters. If the user explicitly asks to create a component, use create_component_from_selection then set_component_visibility. Use structure_entry_id when the user mentions a specific PDB entry (e.g., 1T9S). Keep replies short.';
}





