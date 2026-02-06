import * as vscode from 'vscode';
import axios from 'axios';

export interface OllamaConfig {
    url: string;
    model: string;
    temperature: number;
    maxTokens: number;
}

export interface OllamaResponse {
    model: string;
    created_at: string;
    response: string;
    done: boolean;
}

export class OllamaService {
    private client: ReturnType<typeof axios.create>;
    private config: OllamaConfig;

    constructor() {
        this.config = this.loadConfig();
        this.client = axios.create({
            baseURL: this.config.url,
            timeout: 60000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        // Listen for configuration changes
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('aiCodingAgent')) {
                this.config = this.loadConfig();
                this.client.defaults.baseURL = this.config.url;
            }
        });
    }

    private loadConfig(): OllamaConfig {
        const config = vscode.workspace.getConfiguration('aiCodingAgent');
        return {
            url: config.get('ollamaUrl', 'http://localhost:11434'),
            model: config.get('modelName', 'deepseek-coder:1.3b'),
            temperature: config.get('temperature', 0.7),
            maxTokens: config.get('maxTokens', 2048)
        };
    }

    /**
     * Test connection to Ollama server
     */
    async testConnection(): Promise<boolean> {
        try {
            const response = await this.client.get('/api/tags');
            return response.status === 200;
        } catch (error) {
            console.error('Failed to connect to Ollama:', error);
            return false;
        }
    }

    /**
     * List available models
     */
    async listModels(): Promise<string[]> {
        try {
            const response = await this.client.get('/api/tags');
            return (response.data as any).models?.map((m: any) => m.name) || [];
        } catch (error) {
            console.error('Failed to list models:', error);
            return [];
        }
    }

    /**
     * Generate completion from Ollama
     */
    async generate(prompt: string, systemPrompt?: string): Promise<string> {
        try {
            const messages = [];

            if (systemPrompt) {
                messages.push({
                    role: 'system',
                    content: systemPrompt
                });
            }

            messages.push({
                role: 'user',
                content: prompt
            });

            const response = await this.client.post('/api/chat', {
                model: this.config.model,
                messages: messages,
                stream: false,
                options: {
                    temperature: this.config.temperature,
                    num_predict: this.config.maxTokens
                }
            });

            return (response.data as any).message?.content || '';
        } catch (error: any) {
            console.error('Ollama generation error:', error);
            throw new Error(`Failed to generate response: ${error.message}`);
        }
    }

    /**
     * Generate code based on prompt and context
     */
    async generateCode(prompt: string, context?: string): Promise<string> {
        const systemPrompt = `You are an expert programming assistant. Generate clean, efficient, and well-documented code based on the user's request. Only return the code without explanations unless asked.`;

        let fullPrompt = prompt;
        if (context) {
            fullPrompt = `Context:\n${context}\n\nRequest: ${prompt}`;
        }

        const response = await this.generate(fullPrompt, systemPrompt);
        return this.extractCode(response);
    }

    /**
     * Explain code
     */
    async explainCode(code: string): Promise<string> {
        const systemPrompt = `You are an expert programming teacher. Explain code clearly and concisely, covering what it does, how it works, and any important details.`;
        const prompt = `Explain this code:\n\n${code}`;

        return await this.generate(prompt, systemPrompt);
    }

    /**
     * Refactor code based on instructions
     */
    async refactorCode(code: string, instruction: string): Promise<string> {
        const systemPrompt = `You are an expert code refactoring assistant. Refactor code according to the user's instructions while maintaining functionality. Only return the refactored code.`;
        const prompt = `Refactor this code: ${instruction}\n\nOriginal code:\n${code}`;

        const response = await this.generate(prompt, systemPrompt);
        return this.extractCode(response);
    }

    /**
     * Analyze code for issues, patterns, and improvements
     */
    async analyzeCode(code: string, language: string): Promise<string> {
        const systemPrompt = `You are an expert code reviewer. Analyze the code for potential issues, design patterns, performance concerns, and suggest improvements.`;
        const prompt = `Analyze this ${language} code:\n\n${code}`;

        return await this.generate(prompt, systemPrompt);
    }

    /**
     * Generate documentation for code
     */
    async generateDocumentation(code: string, language: string): Promise<string> {
        const systemPrompt = `You are a technical documentation expert. Generate comprehensive documentation for the provided code including purpose, parameters, return values, and usage examples.`;
        const prompt = `Generate documentation for this ${language} code:\n\n${code}`;

        return await this.generate(prompt, systemPrompt);
    }

    /**
     * Answer questions about code or programming concepts
     */
    async chat(message: string, conversationHistory: Array<{ role: string, content: string }> = [], modelName?: string): Promise<string> {
        try {
            const messages = [...conversationHistory];
            messages.push({
                role: 'user',
                content: message
            });

            const response = await this.client.post('/api/chat', {
                model: modelName || this.config.model,
                messages: messages,
                stream: false,
                options: {
                    temperature: this.config.temperature,
                    num_predict: this.config.maxTokens
                }
            });

            return (response.data as any).message?.content || '';
        } catch (error: any) {
            console.error('Ollama chat error:', error);
            throw new Error(`Failed to chat: ${error.message}`);
        }
    }

    /**
     * Extract code blocks from markdown response
     */
    private extractCode(response: string): string {
        // Try to extract code from markdown code blocks
        const codeBlockRegex = /```[\w]*\n([\s\S]*?)```/g;
        const matches = response.match(codeBlockRegex);

        if (matches && matches.length > 0) {
            // Remove the ``` markers and language identifier
            return matches[0].replace(/```[\w]*\n/, '').replace(/```$/, '').trim();
        }

        // If no code blocks found, return the whole response
        return response.trim();
    }

    /**
     * Stream generation (for future implementation)
     */
    async *streamGenerate(prompt: string, systemPrompt?: string): AsyncGenerator<string> {
        // This can be implemented later for streaming responses
        const response = await this.generate(prompt, systemPrompt);
        yield response;
    }
}
