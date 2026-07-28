import type { ToolSchema } from '../llm';

export const toolSchemas: ToolSchema[] = [
    {
        type: 'function',
        function: {
            name: 'hide_waters',
            description: 'Hide all water molecules across loaded structures',
            parameters: { type: 'object', properties: {}, additionalProperties: false }
        }
    },
    {
        type: 'function',
        function: {
            name: 'hide_by_selection',
            description: 'Hide matching atoms by subtracting a PyMOL selection from all visible components (no new component is created).',
            parameters: {
                type: 'object',
                properties: {
                    selection: {
                        type: 'object',
                        properties: { language: { type: 'string', enum: ['pymol'], default: 'pymol' }, expression: { type: 'string' } },
                        required: ['expression']
                    },
                    structure_entry_id: { type: 'string' }
                },
                required: ['selection']
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'create_component_from_selection',
            description: 'Create a named component from a PyMOL selection expression',
            parameters: {
                type: 'object',
                properties: {
                    component_name: { type: 'string' },
                    selection: {
                        type: 'object',
                        properties: { language: { type: 'string', enum: ['pymol'], default: 'pymol' }, expression: { type: 'string' } },
                        required: ['expression']
                    },
                    representation: { type: 'string', enum: ['cartoon','ball-and-stick','spacefill','gaussian-surface'], default: 'cartoon' },
                    structure_entry_id: { type: 'string' }
                },
                required: ['component_name','selection']
            }
        }
    },
    {
        type: 'function',
        function: {
            name: 'set_component_visibility',
            description: 'Show or hide a component by its label',
            parameters: { type: 'object', properties: { label: { type: 'string' }, action: { type: 'string', enum: ['show','hide'] } }, required: ['label','action'] }
        }
    },
    {
        type: 'function',
        function: {
            name: 'toggle_structure_visibility',
            description: 'Show or hide a whole structure by entry_id (e.g. 1T9S)',
            parameters: { type: 'object', properties: { entry_id: { type: 'string' }, action: { type: 'string', enum: ['show','hide'] } }, required: ['entry_id','action'] }
        }
    },
    {
        type: 'function',
        function: {
            name: 'list_state',
            description: 'Return current structures and components',
            parameters: { type: 'object', properties: {}, additionalProperties: false }
        }
    }
];





