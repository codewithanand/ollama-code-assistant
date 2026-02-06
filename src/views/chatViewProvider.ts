import * as vscode from 'vscode';
import { OllamaService } from '../services/ollamaService';
import { KnowledgeBaseService } from '../services/knowledgeBaseService';

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export class ChatViewProvider implements vscode.WebviewViewProvider {
    private _view?: vscode.WebviewView;
    private conversationHistory: ChatMessage[] = [];
    private currentModel: string = 'deepseek-coder:1.3b';
    private currentMode: 'chat' | 'code' = 'chat';
    private currentLanguage: string = 'auto';
    private availableModels: string[] = [];

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private ollamaService: OllamaService,
        private knowledgeBaseService: KnowledgeBaseService
    ) { }

    public async resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        console.log('AI Coding Agent: Resolving ChatView...');
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        // Fetch models and send to webview
        this.availableModels = await this.ollamaService.listModels();
        this._view.webview.postMessage({
            type: 'init',
            models: this.availableModels,
            currentModel: this.currentModel,
            currentMode: this.currentMode,
            currentLanguage: this.currentLanguage
        });

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'sendMessage':
                    await this.handleUserMessage(data.message);
                    break;
                case 'clearChat':
                    this.conversationHistory = [];
                    this.updateChat();
                    break;
                case 'getContext':
                    await this.sendContextToChat();
                    break;
                case 'updateSettings':
                    this.currentModel = data.model;
                    this.currentMode = data.mode;
                    this.currentLanguage = data.language;
                    console.log(`Settings updated: Model=${this.currentModel}, Mode=${this.currentMode}, Language=${this.currentLanguage}`);
                    break;
            }
        });
    }

    private async handleUserMessage(message: string) {
        if (!message.trim()) return;

        // Add user message to history
        this.conversationHistory.push({
            role: 'user',
            content: message,
            timestamp: new Date()
        });

        this.updateChat();

        // Send 'typing' state
        this._view?.webview.postMessage({ type: 'setTyping', value: true });

        try {
            // Get response from Ollama
            const conversationContext = this.conversationHistory.map(msg => ({
                role: msg.role as string,
                content: msg.content
            }));

            // If in code mode, we can optionally add a system prompt or instruction
            if (this.currentMode === 'code') {
                const lastMsg = conversationContext[conversationContext.length - 1];
                const langHint = this.currentLanguage !== 'auto' ? ` in ${this.currentLanguage}` : '';
                lastMsg.content = `[CODE MODE] Please provide code-centric help${langHint} for: ${lastMsg.content}. Output the solution in a markdown code block if applicable.`;
            }

            const response = await this.ollamaService.chat(message, conversationContext, this.currentModel);

            // Add assistant response to history
            this.conversationHistory.push({
                role: 'assistant',
                content: response,
                timestamp: new Date()
            });

            this.updateChat();
        } catch (error: any) {
            console.error('Chat error:', error);
            this._view?.webview.postMessage({
                type: 'error',
                message: `AI Error: ${error.message}. Make sure Ollama is running and the model is loaded.`
            });
        } finally {
            this._view?.webview.postMessage({ type: 'setTyping', value: false });
        }
    }

    private async sendContextToChat() {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }

        const selection = editor.selection;
        const selectedText = editor.document.getText(selection);

        if (selectedText) {
            const contextMessage = `Here's some code I'm working with:\n\`\`\`${editor.document.languageId}\n${selectedText}\n\`\`\``;
            this._view?.webview.postMessage({
                type: 'addContext',
                context: contextMessage
            });
        }
    }

    private updateChat() {
        if (this._view) {
            this._view.webview.postMessage({
                type: 'updateChat',
                messages: this.conversationHistory
            });
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Chat</title>
    <style>
        :root {
            --chat-user-bg: var(--vscode-button-secondaryBackground);
            --chat-user-fg: var(--vscode-button-secondaryForeground);
            --chat-ai-bg: var(--vscode-editor-background);
            --chat-ai-fg: var(--vscode-foreground);
            --border-radius: 12px;
            --spacer: 16px;
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: var(--vscode-font-family);
            color: var(--vscode-foreground);
            background-color: var(--vscode-sideBar-background);
            padding: 12px;
            height: 100vh;
            display: flex;
            flex-direction: column;
            font-size: var(--vscode-font-size);
            line-height: 1.5;
            overflow: hidden;
        }

        /* Custom Scrollbar */
        ::-webkit-scrollbar {
            width: 8px;
        }
        ::-webkit-scrollbar-track {
            background: transparent;
        }
        ::-webkit-scrollbar-thumb {
            background: var(--vscode-scrollbarSlider-background);
            border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: var(--vscode-scrollbarSlider-hoverBackground);
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: var(--spacer);
            padding-bottom: 8px;
            border-bottom: 1px solid var(--vscode-panel-border);
            flex-shrink: 0;
        }

        .header h3 {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--vscode-descriptionForeground);
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .settings-bar {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 12px;
            padding-bottom: 12px;
            border-bottom: 1px solid var(--vscode-panel-border);
            flex-shrink: 0;
        }

        .settings-bar select, .settings-bar button {
            width: 100%;
            background: var(--vscode-dropdown-background);
            color: var(--vscode-dropdown-foreground);
            border: 1px solid var(--vscode-dropdown-border);
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            outline: none;
        }

        .settings-bar .mode-group {
            display: flex;
            background: var(--vscode-button-secondaryBackground);
            border-radius: 4px;
            padding: 2px;
        }

        .mode-btn {
            flex: 1;
            background: transparent;
            border: none;
            color: var(--vscode-button-secondaryForeground);
            padding: 4px;
            cursor: pointer;
            border-radius: 2px;
            font-size: 10px;
            font-weight: 600;
            text-transform: uppercase;
        }

        .mode-btn.active {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
        }

        .chat-container {
            flex: 1;
            overflow-y: auto;
            margin-bottom: 12px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding-right: 4px;
            scroll-behavior: smooth;
        }

        .message {
            max-width: 90%;
            padding: 10px 14px;
            border-radius: var(--border-radius);
            position: relative;
            animation: fadeIn 0.2s ease-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .message.user {
            align-self: flex-end;
            background-color: var(--chat-user-bg);
            color: var(--chat-user-fg);
            border: 1px solid var(--vscode-panel-border);
            border-bottom-right-radius: 4px;
        }

        .message.assistant {
            align-self: flex-start;
            background-color: var(--chat-ai-bg);
            color: var(--chat-ai-fg);
            border: 1px solid var(--vscode-panel-border);
            border-bottom-left-radius: 4px;
        }

        .message-header {
            font-size: 9px;
            font-weight: 700;
            margin-bottom: 4px;
            text-transform: uppercase;
            opacity: 0.6;
        }

        .message-content {
            font-size: 13px;
            white-space: pre-wrap;
            word-wrap: break-word;
        }

        .message-content pre {
            background: var(--vscode-textCodeBlock-background);
            padding: 10px;
            border-radius: 6px;
            margin: 8px 0;
            overflow-x: auto;
            border: 1px solid var(--vscode-panel-border);
        }

        .message-content code {
            font-family: var(--vscode-editor-font-family);
            background: var(--vscode-textCodeBlock-background);
            padding: 2px 4px;
            border-radius: 4px;
            font-size: 12px;
        }

        .message-content blockquote {
            border-left: 3px solid var(--vscode-textLink-foreground);
            padding-left: 10px;
            margin: 8px 0;
            opacity: 0.8;
            font-style: italic;
        }

        .typing-indicator {
            display: none;
            padding: 8px 16px;
            font-size: 11px;
            opacity: 0.7;
            align-self: flex-start;
            background-color: var(--chat-ai-bg);
            border-radius: 12px;
            border: 1px solid var(--vscode-panel-border);
        }

        .dot {
            width: 4px;
            height: 4px;
            background: var(--vscode-foreground);
            border-radius: 50%;
            display: inline-block;
            margin-right: 3px;
            animation: bounce 1.4s infinite ease-in-out both;
        }

        .dot:nth-child(2) { animation-delay: 0.2s; }
        .dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1); }
        }

        .input-area {
            background: var(--vscode-input-background);
            border: 1px solid var(--vscode-input-border);
            border-radius: 8px;
            padding: 8px;
            flex-shrink: 0;
        }

        #messageInput {
            width: 100%;
            background: transparent;
            color: var(--vscode-input-foreground);
            border: none;
            resize: none;
            outline: none;
            font-family: inherit;
            font-size: 13px;
            min-height: 40px;
            max-height: 150px;
            padding: 4px;
        }

        .actions {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 4px;
            padding-top: 4px;
            border-top: 1px solid var(--vscode-panel-border);
        }

        .send-btn {
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 4px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
            font-weight: bold;
        }

        .send-btn:hover { background: var(--vscode-button-hoverBackground); }
        .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .secondary-actions {
            display: flex;
            gap: 8px;
        }

        .icon-btn {
            background: transparent;
            color: var(--vscode-foreground);
            border: none;
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            opacity: 0.7;
            transition: all 0.2s;
        }

        .icon-btn:hover {
            background: var(--vscode-toolbar-hoverBackground);
            opacity: 1;
            transform: translateY(-1px);
        }

        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            text-align: center;
            opacity: 0.6;
        }

        .empty-state div:first-child {
            font-size: 18px;
            font-weight: 700;
            color: var(--vscode-descriptionForeground);
        }

        .suggestions {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 100%;
            max-width: 250px;
        }

        .suggestion {
            background: var(--vscode-editor-background);
            border: 1px solid var(--vscode-panel-border);
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s;
            text-align: left;
        }

        .suggestion:hover {
            border-color: var(--vscode-focusBorder);
            background: var(--vscode-toolbar-hoverBackground);
            transform: translateX(4px);
        }

        .error-msg {
            background-color: var(--vscode-inputValidation-errorBackground);
            border: 1px solid var(--vscode-inputValidation-errorBorder);
            padding: 10px;
            border-radius: 6px;
            font-size: 12px;
            margin-bottom: 12px;
            color: var(--vscode-errorForeground);
            display: flex;
            align-items: center;
            gap: 8px;
            animation: shake 0.5s cubic-bezier(.36,.07,.19,1) both;
        }

        @keyframes shake {
            10%, 90% { transform: translate3d(-1px, 0, 0); }
            20%, 80% { transform: translate3d(2px, 0, 0); }
            30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
            40%, 60% { transform: translate3d(4px, 0, 0); }
        }
    </style>
</head>
<body>
    <div class="settings-bar">
        <select id="modelSelect" onchange="updateSettings()" title="Select AI Model">
            <option value="">Loading models...</option>
        </select>
        <div class="mode-group">
            <button class="mode-btn active" onclick="setMode('chat')" id="chatModeBtn">Chat</button>
            <button class="mode-btn" onclick="setMode('code')" id="codeModeBtn">Code</button>
        </div>
        <select id="langSelect" onchange="updateSettings()" title="Select Language">
            <option value="auto">Auto-detect Language</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="csharp">C-Sharp</option>
            <option value="java">Java</option>
        </select>
        <button onclick="clearHistory()" style="background: var(--vscode-button-secondaryBackground); color: white;">Clear History</button>
    </div>

    <div class="chat-container" id="chat">
        <div class="empty-state" id="empty">
            <div style="font-size: 24px; margin-bottom: 8px;">🤖</div>
            <div style="font-weight: bold;">AI Coding Assistant</div>
            <div style="font-size: 11px;">Ask questions or generate code</div>
        </div>
        <div class="typing-indicator" id="typing">
            <div class="dot"></div><div class="dot"></div><div class="dot"></div>
            <span style="margin-left: 8px;">Thinking...</span>
        </div>
    </div>

    <div class="input-area">
        <textarea id="messageInput" placeholder="Ask AI... (Enter to send)"></textarea>
        <div class="actions">
            <span style="font-size: 9px; opacity: 0.5;" id="statusText">Model: ...</span>
            <button class="send-btn" id="sendBtn" onclick="sendMessage()">Send</button>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        const chatContainer = document.getElementById('chat');
        const emptyState = document.getElementById('empty');
        const typingIndicator = document.getElementById('typing');
        const messageInput = document.getElementById('messageInput');
        const sendBtn = document.getElementById('sendBtn');
        const modelSelect = document.getElementById('modelSelect');
        const langSelect = document.getElementById('langSelect');
        const statusText = document.getElementById('statusText');

        let currentMode = 'chat';
        let chatMessages = [];

        window.addEventListener('message', event => {
            const data = event.data;
            switch (data.type) {
                case 'init':
                    populateModels(data.models, data.currentModel);
                    currentMode = data.currentMode;
                    langSelect.value = data.currentLanguage; // Set initial language
                    updateModeUI();
                    break;
                case 'updateChat':
                    chatMessages = data.messages;
                    render();
                    break;
                case 'setTyping':
                    typingIndicator.style.display = data.value ? 'block' : 'none';
                    sendBtn.disabled = data.value;
                    if (data.value) scrollToBottom();
                    break;
                case 'error':
                    addError(data.message);
                    break;
                case 'addContext':
                    messageInput.value = data.context;
                    messageInput.focus();
                    adjustTextareaHeight();
                    break;
            }
        });

        function populateModels(models, selected) {
            modelSelect.innerHTML = '';
            models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m;
                opt.text = m;
                if (m === selected) opt.selected = true;
                modelSelect.appendChild(opt);
            });
            statusText.innerText = 'Model: ' + (selected || 'default');
        }

        function setMode(mode) {
            currentMode = mode;
            updateModeUI();
            updateSettings();
        }

        function updateModeUI() {
            document.getElementById('chatModeBtn').classList.toggle('active', currentMode === 'chat');
            document.getElementById('codeModeBtn').classList.toggle('active', currentMode === 'code');
            messageInput.placeholder = currentMode === 'chat' ? 'Ask AI...' : 'Tell AI what code to write...';
        }

        function updateSettings() {
            vscode.postMessage({
                type: 'updateSettings',
                model: modelSelect.value,
                mode: currentMode,
                language: langSelect.value
            });
            statusText.innerText = 'Model: ' + modelSelect.value;
        }

        function render() {
            const existing = chatContainer.querySelectorAll('.message, .error-msg');
            existing.forEach(el => el.remove());

            if (chatMessages.length === 0) {
                emptyState.style.display = 'flex';
            } else {
                emptyState.style.display = 'none';
                chatMessages.forEach(msg => {
                    const div = document.createElement('div');
                    div.className = "message " + msg.role;
                    const header = msg.role === 'user' ? 'YOU' : 'AI';
                    div.innerHTML = '<div class="message-header">' + header + '</div>' +
                                  '<div class="message-content">' + format(msg.content) + '</div>';
                    chatContainer.insertBefore(div, typingIndicator);
                });
            }
            scrollToBottom();
        }

        function format(text) {
            const bt = String.fromCharCode(96);
            let formattedText = text
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');

            const codeBlockRegex = new RegExp(bt + bt + bt + '(\\\\w+)?\\\\n([\\\\s\\\\S]*?)' + bt + bt + bt, 'g');
            formattedText = formattedText.replace(codeBlockRegex, function(match, lang, code) {
                const languageClass = lang ? 'class="language-' + lang + '"' : '';
                return '<pre><code ' + languageClass + '>' + code + '</code></pre>';
            });
            
            const inlineCodeRegex = new RegExp(bt + '([^' + bt + ']+)' + bt, 'g');
            formattedText = formattedText.replace(inlineCodeRegex, '<code>$1</code>');
            
            formattedText = formattedText.replace(/\\*\\*([^\\*]+)\\*\\*/g, '<strong>$1</strong>');
            formattedText = formattedText.replace(/\\*([^\\*]+)\\*/g, '<em>$1</em>');
            formattedText = formattedText.replace(/^&gt; (.*$)/gm, '<blockquote>$1</blockquote>');

            return formattedText;
        }

        function sendMessage() {
            const text = messageInput.value.trim();
            if (text) {
                vscode.postMessage({ type: 'sendMessage', message: text });
                messageInput.value = '';
                adjustTextareaHeight();
            }
        }

        function suggest(text) {
            messageInput.value = text;
            sendMessage();
        }

        function clearHistory() {
            vscode.postMessage({ type: 'clearChat' });
        }

        function addContext() {
            vscode.postMessage({ type: 'getContext' });
        }

        function addError(msg) {
            const div = document.createElement('div');
            div.className = 'error-msg';
            div.innerHTML = '<div style="color:var(--vscode-errorForeground);font-size:11px;padding:8px;border:1px solid var(--vscode-errorForeground);border-radius:4px;margin-bottom:8px;">' + msg + '</div>';
            chatContainer.insertBefore(div, typingIndicator);
            scrollToBottom();
        }

        function scrollToBottom() { chatContainer.scrollTop = chatContainer.scrollHeight; }

        function adjustTextareaHeight() {
            messageInput.style.height = 'auto';
            messageInput.style.height = messageInput.scrollHeight + 'px';
        }

        messageInput.addEventListener('keydown', e => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
            setTimeout(adjustTextareaHeight, 0);
        });

        messageInput.focus();
        adjustTextareaHeight();
    </script>
</body>
</html>`;
    }
}
