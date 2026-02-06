import * as vscode from 'vscode';
import { OllamaService } from './services/ollamaService';
import { KnowledgeBaseService } from './services/knowledgeBaseService';
import { CodeAnalyzerService } from './services/codeAnalyzerService';
import { ChatViewProvider } from './views/chatViewProvider';
import { KnowledgeViewProvider } from './views/knowledgeViewProvider';
import { AnalysisViewProvider } from './views/analysisViewProvider';

export function activate(context: vscode.ExtensionContext) {
    console.log('AI Coding Agent: Activating...');
    vscode.window.showInformationMessage('AI Coding Agent is starting...');

    // Initialize services
    const ollamaService = new OllamaService();
    const knowledgeBaseService = new KnowledgeBaseService(context);
    const codeAnalyzerService = new CodeAnalyzerService(ollamaService, knowledgeBaseService);

    // Register view providers immediately
    console.log('AI Coding Agent: Starting view registration...');

    const chatViewProvider = new ChatViewProvider(context.extensionUri, ollamaService, knowledgeBaseService);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('ai-coding-agent-chat', chatViewProvider)
    );
    console.log('AI Coding Agent: Registered ai-coding-agent-chat');

    const knowledgeViewProvider = new KnowledgeViewProvider(context.extensionUri, knowledgeBaseService);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('ai-coding-agent-knowledge', knowledgeViewProvider)
    );
    console.log('AI Coding Agent: Registered ai-coding-agent-knowledge');

    const analysisViewProvider = new AnalysisViewProvider(context.extensionUri, codeAnalyzerService);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('ai-coding-agent-analysis', analysisViewProvider)
    );
    console.log('AI Coding Agent: Registered ai-coding-agent-analysis');

    console.log('AI Coding Agent: All view providers registered!');

    // Register commands
    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.analyzeCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active editor found');
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Analyzing code...',
                cancellable: false
            }, async () => {
                const analysis = await codeAnalyzerService.analyzeFile(editor.document);
                analysisViewProvider.updateAnalysis(analysis);
                vscode.window.showInformationMessage('Code analysis complete!');
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.analyzeWorkspace', async () => {
            if (!vscode.workspace.workspaceFolders) {
                vscode.window.showErrorMessage('No workspace folder open');
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Analyzing workspace...',
                cancellable: true
            }, async (progress, token) => {
                const analysis = await codeAnalyzerService.analyzeWorkspace(progress, token);
                analysisViewProvider.updateAnalysis(analysis);
                vscode.window.showInformationMessage('Workspace analysis complete!');
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.generateCode', async () => {
            const prompt = await vscode.window.showInputBox({
                prompt: 'What code would you like to generate?',
                placeHolder: 'e.g., Create a function to sort an array of objects by date'
            });

            if (!prompt) {
                return;
            }

            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active editor found');
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Generating code...',
                cancellable: false
            }, async () => {
                const context = await codeAnalyzerService.getFileContext(editor.document);
                const code = await ollamaService.generateCode(prompt, context);

                const position = editor.selection.active;
                editor.edit(editBuilder => {
                    editBuilder.insert(position, code);
                });
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.explainCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active editor found');
                return;
            }

            const selection = editor.selection;
            const selectedText = editor.document.getText(selection);

            if (!selectedText) {
                vscode.window.showWarningMessage('Please select code to explain');
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Explaining code...',
                cancellable: false
            }, async () => {
                const explanation = await ollamaService.explainCode(selectedText);

                const panel = vscode.window.createWebviewPanel(
                    'codeExplanation',
                    'Code Explanation',
                    vscode.ViewColumn.Beside,
                    {}
                );

                panel.webview.html = getExplanationHtml(selectedText, explanation);
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.refactorCode', async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showErrorMessage('No active editor found');
                return;
            }

            const selection = editor.selection;
            const selectedText = editor.document.getText(selection);

            if (!selectedText) {
                vscode.window.showWarningMessage('Please select code to refactor');
                return;
            }

            const instruction = await vscode.window.showInputBox({
                prompt: 'How would you like to refactor this code?',
                placeHolder: 'e.g., Make it more efficient, add error handling, use async/await'
            });

            if (!instruction) {
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Refactoring code...',
                cancellable: false
            }, async () => {
                const refactoredCode = await ollamaService.refactorCode(selectedText, instruction);

                editor.edit(editBuilder => {
                    editBuilder.replace(selection, refactoredCode);
                });
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.openChat', () => {
            console.log('AI Coding Agent: Focusing ai-coding-agent-chat');
            vscode.commands.executeCommand('ai-coding-agent-chat.focus');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.buildKnowledgeBase', async () => {
            if (!vscode.workspace.workspaceFolders) {
                vscode.window.showErrorMessage('No workspace folder open');
                return;
            }

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Building knowledge base...',
                cancellable: true
            }, async (progress, token) => {
                await knowledgeBaseService.buildKnowledgeBase(progress, token);
                knowledgeViewProvider.refresh();
                vscode.window.showInformationMessage('Knowledge base built successfully!');
            });
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.viewKnowledgeBase', () => {
            console.log('AI Coding Agent: Focusing ai-coding-agent-knowledge');
            vscode.commands.executeCommand('ai-coding-agent-knowledge.focus');
        })
    );

    context.subscriptions.push(
        vscode.commands.registerCommand('ai-coding-agent.configure', () => {
            vscode.commands.executeCommand('workbench.action.openSettings', 'aiCodingAgent');
        })
    );

    // Auto-analyze on file open if enabled
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(async (editor) => {
            const config = vscode.workspace.getConfiguration('aiCodingAgent');
            if (config.get('autoAnalyze') && editor) {
                const analysis = await codeAnalyzerService.analyzeFile(editor.document);
                analysisViewProvider.updateAnalysis(analysis);
            }
        })
    );

    // Show welcome message
    vscode.window.showInformationMessage('AI Coding Agent activated! Press Ctrl+Shift+A to open chat.');
}

function getExplanationHtml(code: string, explanation: string): string {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Code Explanation</title>
            <style>
                body {
                    font-family: var(--vscode-font-family);
                    color: var(--vscode-foreground);
                    background-color: var(--vscode-editor-background);
                    padding: 20px;
                    line-height: 1.6;
                }
                h2 {
                    color: var(--vscode-textLink-foreground);
                    border-bottom: 2px solid var(--vscode-textLink-foreground);
                    padding-bottom: 10px;
                }
                pre {
                    background-color: var(--vscode-textCodeBlock-background);
                    padding: 15px;
                    border-radius: 5px;
                    overflow-x: auto;
                }
                code {
                    font-family: var(--vscode-editor-font-family);
                }
                .explanation {
                    margin-top: 20px;
                    white-space: pre-wrap;
                }
            </style>
        </head>
        <body>
            <h2>Selected Code</h2>
            <pre><code>${escapeHtml(code)}</code></pre>
            <h2>Explanation</h2>
            <div class="explanation">${escapeHtml(explanation)}</div>
        </body>
        </html>
    `;
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

export function deactivate() {
    console.log('AI Coding Agent deactivated');
}
