import { LlmClient, ChatMessage } from '../llm';
import { toolSchemas } from './tools';
import { buildSystemPrompt } from './prompt';

export class ViewerAgent {
    constructor(private viewer: any, private llm: LlmClient) {}

    getTools() { return toolSchemas; }
    getSystemPrompt() { return buildSystemPrompt(); }

    async call(messages: ChatMessage[]) {
        return this.llm.callChat(messages, toolSchemas);
    }

    async handleToolCall(name: string, argsJson: string, appendLog: (text: string) => void) {
        const args = JSON.parse(argsJson || '{}');
        switch (name) {
            case 'hide_waters':
                await this.viewer.hideWaters();
                appendLog('Hid waters.');
                break;
            case 'hide_by_selection': {
                const expr = args.selection?.expression || '';
                const n = await this.viewer.hideSelectionByPyMol(expr, args.structure_entry_id);
                appendLog(n > 0 ? `Hid selection (${n} atoms).` : 'No atoms matched that selection.');
                break;
            }
            case 'create_component_from_selection': {
                const comp = args.component_name;
                const expr = args.selection?.expression || '';
                const repr = args.representation || 'cartoon';
                const count = await this.viewer.createComponentFromPyMolSelection(comp, expr, repr, args.structure_entry_id);
                appendLog(count > 0 ? `Created component "${comp}" (${count} atoms).` : 'Creation failed: selection matched 0 atoms.');
                break;
            }
            case 'set_component_visibility':
                await this.viewer.setComponentVisibilityByLabel(args.label, args.action);
                appendLog(`${args.action === 'hide' ? 'Hid' : 'Showed'} "${args.label}".`);
                break;
            case 'toggle_structure_visibility':
                this.viewer.hideStructureByEntryId(args.entry_id, args.action);
                appendLog(`${args.action === 'hide' ? 'Hid' : 'Showed'} structure ${args.entry_id}.`);
                break;
            case 'list_state': {
                const st = this.viewer.getListState();
                console.info('[Agent] list_state', st);
                appendLog('State available in console.');
                break;
            }
        }
    }
}





