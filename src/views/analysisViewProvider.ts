import * as vscode from 'vscode';
import { CodeAnalyzerService, CodeAnalysis } from '../services/codeAnalyzerService';

export class AnalysisViewProvider implements vscode.WebviewViewProvider {
    private _view?: vscode.WebviewView;
    private currentAnalysis?: CodeAnalysis;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private codeAnalyzerService: CodeAnalyzerService
    ) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
    }

    public updateAnalysis(analysis: CodeAnalysis) {
        this.currentAnalysis = analysis;
        if (this._view) {
            this._view.webview.postMessage({
                type: 'updateAnalysis',
                analysis: analysis
            });
        }
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code Analysis</title>
    <style>
        :root {
            --card-bg: var(--vscode-editor-background);
            --border-radius: 8px;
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
            padding: var(--spacer);
            font-size: var(--vscode-font-size);
            line-height: 1.5;
            overflow-x: hidden;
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

        .header {
            margin-bottom: 24px;
            padding-bottom: 12px;
            border-bottom: 1px solid var(--vscode-panel-border);
            display: flex;
            align-items: center;
            justify-content: space-between;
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

        .section {
            margin-bottom: 32px;
            animation: fadeIn 0.4s ease-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .section-title {
            font-size: 11px;
            font-weight: 700;
            color: var(--vscode-descriptionForeground);
            margin-bottom: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .card {
            background-color: var(--card-bg);
            border: 1px solid var(--vscode-panel-border);
            padding: 16px;
            border-radius: var(--border-radius);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }

        .info-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
            font-size: 13px;
        }

        .info-row:last-child { margin-bottom: 0; }

        .info-label { opacity: 0.7; }
        .info-value { font-weight: 600; color: var(--vscode-textLink-foreground); }

        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
        }

        .metric-item {
            background-color: var(--card-bg);
            border: 1px solid var(--vscode-panel-border);
            padding: 16px;
            border-radius: var(--border-radius);
            text-align: center;
            transition: transform 0.2s, border-color 0.2s;
        }

        .metric-item:hover {
            transform: translateY(-2px);
            border-color: var(--vscode-focusBorder);
        }

        .metric-value {
            font-size: 20px;
            font-weight: 700;
            color: var(--vscode-charts-blue);
            margin-bottom: 4px;
        }

        .metric-label {
            font-size: 10px;
            opacity: 0.6;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .complexity-badge {
            padding: 2px 10px;
            border-radius: 12px;
            font-size: 10px;
            font-weight: 800;
            text-transform: uppercase;
        }

        .complexity-low { background-color: var(--vscode-charts-green); color: white; }
        .complexity-medium { background-color: var(--vscode-charts-yellow); color: black; }
        .complexity-high { background-color: var(--vscode-charts-red); color: white; }

        .issue-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .issue-card {
            background-color: var(--card-bg);
            border: 1px solid var(--vscode-panel-border);
            padding: 12px;
            border-radius: var(--border-radius);
            border-left: 4px solid transparent;
            font-size: 12px;
            transition: all 0.2s;
        }

        .issue-card:hover { transform: translateX(4px); }

        .issue-error { border-left-color: var(--vscode-errorForeground); }
        .issue-warning { border-left-color: var(--vscode-editorWarning-foreground); }
        .issue-info { border-left-color: var(--vscode-editorInfo-foreground); }

        .issue-meta {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
            font-size: 10px;
            font-weight: 700;
            opacity: 0.6;
            text-transform: uppercase;
        }

        .summary-content {
            background-color: var(--vscode-textCodeBlock-background);
            padding: 16px;
            border-radius: var(--border-radius);
            line-height: 1.6;
            font-size: 13px;
            border: 1px solid var(--vscode-panel-border);
            color: var(--vscode-foreground);
        }

        .empty-state {
            text-align: center;
            padding: 48px 24px;
            background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.02) 100%);
            border-radius: 12px;
            border: 1px dashed var(--vscode-panel-border);
        }

        .empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.8; }
        .empty-text { font-size: 12px; color: var(--vscode-descriptionForeground); margin-bottom: 24px; line-height: 1.6; }

        .btn-analyze {
            width: 100%;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 10px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            transition: all 0.2s;
        }

        .btn-analyze:hover {
            background-color: var(--vscode-button-hoverBackground);
            transform: scale(1.02);
        }

        .btn-analyze:active { transform: scale(0.98); }
    </style>
</head>
<body>
    <div class="header">
        <h3>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="opacity: 0.8;"><path d="M14.5 13.5l-3.72-3.72a5.5 5.5 0 1 0-.78.78l3.72 3.72.78-.78zM2.5 7.5a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0z"/></svg>
            Code Analysis
        </h3>
    </div>

    <div id="analysisContainer">
        <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <div class="empty-text">No analysis results yet. Select a file and click below to get deep insights into your code.</div>
            <button class="btn-analyze" onclick="analyze()">Analyze Current File</button>
        </div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();

        window.addEventListener('message', event => {
            const message = event.data;
            if (message.type === 'updateAnalysis') {
                renderAnalysis(message.analysis);
            }
        });

        function analyze() {
            vscode.postMessage({ type: 'analyze' });
        }

        function renderAnalysis(analysis) {
            const container = document.getElementById('analysisContainer');
            
            container.innerHTML = \`
                <div class="section">
                    <div class="section-title">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13.5 1h-11l-.5.5v13l.5.5h11l.5-.5v-13l-.5-.5zM13 14H3V2h10v12z"/><path d="M4 4h8v1H4V4zm0 3h8v1H4V7zm0 3h5v1H4v-1z"/></svg>
                        File Overview
                    </div>
                    <div class="card">
                        <div class="info-row">
                            <span class="info-label">Name</span>
                            <span class="info-value">\${analysis.fileName}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Lines</span>
                            <span class="info-value">\${analysis.lineCount}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Complexity</span>
                            <span class="info-value">
                                <span class="complexity-badge complexity-\${analysis.complexity}">
                                    \${analysis.complexity}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                \${analysis.metrics ? \`
                    <div class="section">
                        <div class="section-title">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M1 9h2v5H1V9zm4-4h2v9H5V5zm4-3h2v12H9V2zm4 5h2v7h-2V7z"/></svg>
                            Metrics
                        </div>
                        <div class="metrics-grid">
                            <div class="metric-item">
                                <div class="metric-value">\${analysis.metrics.functions}</div>
                                <div class="metric-label">Functions</div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-value">\${analysis.metrics.classes}</div>
                                <div class="metric-label">Classes</div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-value">\${analysis.metrics.imports}</div>
                                <div class="metric-label">Imports</div>
                            </div>
                            <div class="metric-item">
                                <div class="metric-value">\${analysis.metrics.comments}</div>
                                <div class="metric-label">Comments</div>
                            </div>
                        </div>
                    </div>
                \` : ''}

                \${analysis.issues && analysis.issues.length > 0 ? \`
                    <div class="section">
                        <div class="section-title">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 13a6 6 0 1 1 0-12 6 6 0 0 1 0 12z"/><path d="M7 4h2v5H7V4zm0 6h2v2H7v-2z"/></svg>
                            Intelligence Issues
                        </div>
                        <div class="issue-list">
                            \${analysis.issues.map(issue => \`
                                <div class="issue-card issue-\${issue.severity}">
                                    <div class="issue-meta">
                                        <span>\${issue.severity}</span>
                                        \${issue.line ? \`<span>Line \${issue.line}</span>\` : ''}
                                    </div>
                                    <div class="issue-message">\${issue.message}</div>
                                </div>
                            \`).join('')}
                        </div>
                    </div>
                \` : ''}

                \${analysis.summary ? \`
                    <div class="section">
                        <div class="section-title">
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 13a6 6 0 1 1 0-12 6 6 0 0 1 0 12z"/><path d="M11 5H5v1h6V5zm0 2H5v1h6V7zm-6 2h4v1H5V9z"/></svg>
                            AI Executive Summary
                        </div>
                        <div class="summary-content">\${analysis.summary}</div>
                    </div>
                \` : ''}
                
                <button class="btn-analyze" style="margin-top: 20px;" onclick="analyze()">Re-analyze File</button>
            \`;
        }
    </script>
</body>
</html>`;
    }
}
