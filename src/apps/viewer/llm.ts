/** Minimal LLM client for OpenAI tool-calling with simple retry and localStorage key management. */

export type ChatRole = 'system' | 'user' | 'assistant' | 'tool';

export interface ChatMessage {
    role: ChatRole;
    content?: string;
    name?: string;
    tool_call_id?: string;
}

export interface ToolFunctionSchema {
    name: string;
    description?: string;
    parameters: any;
}

export interface ToolSchema {
    type: 'function';
    function: ToolFunctionSchema;
}

export interface ChatCompletionOptions {
    model?: string;
    maxRetries?: number;
    retryDelayMs?: number;
}

export class LlmClient {
    private apiKey: string = '';
    private readonly defaultModel: string;
    private readonly storageKey = 'molstar.openai.key';

    constructor(defaultModel: string = 'gpt-4o-mini') {
        this.defaultModel = defaultModel;
        try {
            const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(this.storageKey) : null;
            if (stored) this.apiKey = stored;
        } catch {
            // ignore storage errors
        }
    }

    setApiKey(key: string) {
        this.apiKey = key || '';
        try {
            if (typeof localStorage !== 'undefined') {
                if (this.apiKey) localStorage.setItem(this.storageKey, this.apiKey);
                else localStorage.removeItem(this.storageKey);
            }
        } catch {
            // ignore
        }
    }

    getApiKey() {
        return this.apiKey;
    }

    hasApiKey() {
        return !!this.apiKey;
    }

    async callChat(messages: ChatMessage[], tools?: ToolSchema[], options?: ChatCompletionOptions): Promise<any> {
        if (!this.apiKey) throw new Error('OpenAI API key missing');
        const model = options?.model || this.defaultModel;
        const body: any = { model, messages };
        if (tools && tools.length) {
            body.tools = tools;
            body.tool_choice = 'auto';
        }

        const maxRetries = options?.maxRetries ?? 2;
        const retryDelayMs = options?.retryDelayMs ?? 600;

        let attempt = 0;
        while (true) {
            attempt++;
            try { console.info('[LLM] callChat attempt', attempt, { model, messages, tools: (tools || []).map(t => t.function.name) }); } catch { }
            const res = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + this.apiKey
                },
                body: JSON.stringify(body)
            });
            if (res.ok) {
                const json = await res.json();
                try { console.info('[LLM] callChat success', { id: json?.id, created: json?.created, choices: json?.choices?.length }); } catch { }
                return json;
            }
            const errText = await res.text().catch(() => '');
            if (res.status === 429 && attempt <= maxRetries) {
                try { console.warn('[LLM] 429 rate limit, retrying', { attempt, retryDelayMs }); } catch { }
                await new Promise(r => setTimeout(r, retryDelayMs * attempt));
                continue;
            }
            try { console.error('[LLM] callChat error', res.status, errText); } catch { }
            throw new Error('OpenAI error: ' + res.status + (errText ? (' ' + errText) : ''));
        }
    }

    /** Simple validation call to verify the key and connectivity. */
    async ping(model?: string): Promise<string> {
        const data = await this.callChat([
            { role: 'system', content: 'Reply with OK' },
            { role: 'user', content: 'ping' }
        ], void 0, { model });
        const content = data?.choices?.[0]?.message?.content ?? '';
        return String(content || '').trim();
    }
}


