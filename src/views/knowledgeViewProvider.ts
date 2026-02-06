import * as vscode from 'vscode';
import { KnowledgeBaseService, KnowledgeItem } from '../services/knowledgeBaseService';

export class KnowledgeViewProvider implements vscode.WebviewViewProvider {
    private _view?: vscode.WebviewView;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private knowledgeBaseService: KnowledgeBaseService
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

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'search':
                    this.handleSearch(data.query);
                    break;
                case 'filter':
                    this.handleFilter(data.filterType, data.value);
                    break;
                case 'refresh':
                    this.refresh();
                    break;
            }
        });

        this.refresh();
    }

    public refresh() {
        if (this._view) {
            const kb = this.knowledgeBaseService.getKnowledgeBase();
            this._view.webview.postMessage({
                type: 'updateKnowledge',
                data: {
                    items: kb.items,
                    metadata: kb.metadata
                }
            });
        }
    }

    private handleSearch(query: string) {
        const results = this.knowledgeBaseService.searchKnowledge(query);
        this._view?.webview.postMessage({
            type: 'searchResults',
            results: results
        });
    }

    private handleFilter(filterType: string, value: string) {
        let results: KnowledgeItem[] = [];

        switch (filterType) {
            case 'type':
                results = this.knowledgeBaseService.getItemsByType(value as any);
                break;
            case 'language':
                results = this.knowledgeBaseService.getItemsByLanguage(value);
                break;
        }

        this._view?.webview.postMessage({
            type: 'filterResults',
            results: results
        });
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Knowledge Base</title>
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
        }

        .header h3 {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: var(--vscode-descriptionForeground);
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
        }

        .stat-card {
            background-color: var(--card-bg);
            border: 1px solid var(--vscode-panel-border);
            padding: 12px;
            border-radius: var(--border-radius);
            text-align: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .stat-value {
            font-size: 20px;
            font-weight: 700;
            color: var(--vscode-textLink-foreground);
            display: block;
        }

        .stat-label {
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            opacity: 0.6;
            margin-top: 4px;
        }

        .search-container {
            margin-bottom: 16px;
            position: relative;
        }

        .search-icon {
            position: absolute;
            left: 10px;
            top: 50%;
            transform: translateY(-50%);
            opacity: 0.5;
            pointer-events: none;
        }

        #searchInput {
            width: 100%;
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border: 1px solid var(--vscode-input-border);
            padding: 8px 12px 8px 32px;
            border-radius: var(--border-radius);
            outline: none;
            font-size: 12px;
            transition: border-color 0.2s;
        }

        #searchInput:focus {
            border-color: var(--vscode-focusBorder);
        }

        .filters {
            display: flex;
            gap: 6px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }

        .filter-btn {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
            border: 1px solid var(--vscode-panel-border);
            padding: 4px 12px;
            cursor: pointer;
            border-radius: 12px;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            transition: all 0.2s;
        }

        .filter-btn:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
            transform: translateY(-1px);
        }

        .filter-btn.active {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border-color: transparent;
        }

        .section-title {
            font-size: 10px;
            font-weight: 700;
            color: var(--vscode-descriptionForeground);
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .items-container {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .knowledge-item {
            background-color: var(--card-bg);
            border: 1px solid var(--vscode-panel-border);
            padding: 14px;
            border-radius: var(--border-radius);
            cursor: pointer;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
            border-left: 4px solid var(--vscode-textLink-foreground);
            animation: itemSlideIn 0.3s ease-out;
        }

        @keyframes itemSlideIn {
            from { opacity: 0; transform: translateX(-10px); }
            to { opacity: 1; transform: translateX(0); }
        }

        .knowledge-item:hover {
            border-color: var(--vscode-focusBorder);
            transform: translateX(4px);
            box-shadow: 4px 4px 12px rgba(0,0,0,0.1);
        }

        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 6px;
        }

        .item-name {
            font-weight: 700;
            font-size: 13px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .item-type-pill {
            font-size: 8px;
            text-transform: uppercase;
            padding: 2px 8px;
            border-radius: 10px;
            background-color: var(--vscode-badge-background);
            color: var(--vscode-badge-foreground);
            font-weight: 800;
        }

        .item-description {
            font-size: 11px;
            opacity: 0.8;
            margin-bottom: 8px;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .item-meta {
            font-size: 10px;
            opacity: 0.5;
            display: flex;
            align-items: center;
            gap: 12px;
            border-top: 1px solid var(--vscode-panel-border);
            padding-top: 8px;
        }

        .meta-tag { display: flex; align-items: center; gap: 4px; }

        .empty-state {
            text-align: center;
            padding: 48px 24px;
            background-color: var(--card-bg);
            border-radius: var(--border-radius);
            border: 1px dashed var(--vscode-panel-border);
            opacity: 0.8;
        }

        .empty-icon { font-size: 40px; margin-bottom: 16px; }

        .btn-sync {
            width: 100%;
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 10px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-top: 24px;
            transition: all 0.2s;
        }

        .btn-sync:hover {
            background-color: var(--vscode-button-hoverBackground);
            transform: scale(1.02);
        }

        /* Type specific colors */
        .type-file { border-left-color: var(--vscode-charts-blue); }
        .type-function { border-left-color: var(--vscode-charts-yellow); }
        .type-class { border-left-color: var(--vscode-charts-green); }
        .type-module { border-left-color: var(--vscode-charts-purple); }
        .type-concept { border-left-color: var(--vscode-charts-red); }
    </style>
</head>
<body>
    <div class="header">
        <h3>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="opacity: 0.8;"><path d="M13.5 1h-11l-.5.5v13l.5.5h11l.5-.5v-13l-.5-.5zM13 14H3V2h10v12z"/><path d="M5 4h6v1H5V4zm0 3h6v1H5V7zm0 3h4v1H5v-1z"/></svg>
            Knowledge Base
        </h3>
        <div class="stats-grid" id="statsGrid">
            <div class="stat-card">
                <span class="stat-value" id="totalFiles">0</span>
                <span class="stat-label">Files</span>
            </div>
            <div class="stat-card">
                <span class="stat-value" id="totalFunctions">0</span>
                <span class="stat-label">Functions</span>
            </div>
        </div>
    </div>

    <div class="search-container">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M11.85 10.44l3 3-.71.71-3-3a5 5 0 1 1 .71-.71zM10 5a4 4 0 1 0-8 0 4 4 0 0 0 8 0z"/></svg>
        <input 
            type="text" 
            id="searchInput" 
            placeholder="Search indexing..." 
            oninput="handleSearch(event)"
        />
    </div>

    <div class="filters">
        <button class="filter-btn active" onclick="filterByType('all', event)">All</button>
        <button class="filter-btn" onclick="filterByType('file', event)">Files</button>
        <button class="filter-btn" onclick="filterByType('function', event)">Functions</button>
        <button class="filter-btn" onclick="filterByType('class', event)">Classes</button>
    </div>

    <div class="section-title">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M1 2.5l.5-.5h13l.5.5v11l-.5.5h-13l-.5-.5v-11zM2 3v10h12V3H2zm1 1h10v1H3V4zm0 3h10v1H3V7zm0 3h7v1H3v-1z"/></svg>
        Indexed Records
    </div>
    <div class="items-container" id="itemsContainer">
        <div class="empty-state">
            <div class="empty-icon">📂</div>
            <p>Database is empty.</p>
            <button class="btn-sync" style="max-width: 160px;" onclick="buildKnowledge()">Build Base</button>
        </div>
    </div>

    <button class="btn-sync" onclick="buildKnowledge()">Sync Knowledge Base</button>

    <script>
        const vscode = acquireVsCodeApi();
        let allItems = [];
        let currentFilter = 'all';

        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.type) {
                case 'updateKnowledge':
                    allItems = message.data.items;
                    updateStats(message.data.metadata);
                    renderItems(allItems);
                    break;
                case 'searchResults':
                case 'filterResults':
                    renderItems(message.results);
                    break;
            }
        });

        function updateStats(metadata) {
            document.getElementById('totalFiles').textContent = metadata.totalFiles || 0;
            document.getElementById('totalFunctions').textContent = metadata.totalFunctions || 0;
        }

        function renderItems(items) {
            const container = document.getElementById('itemsContainer');
            
            if (!items || items.length === 0) {
                container.innerHTML = \`
                    <div class="empty-state">
                        <div class="empty-icon">📭</div>
                        <h4>No Items Found</h4>
                        <p style="font-size: 11px; opacity: 0.6;">Try a different search or filter.</p>
                    </div>
                \`;
                return;
            }

            container.innerHTML = items.map(item => \`
                <div class="knowledge-item type-\${item.type}">
                    <div class="item-header">
                        <span class="item-name">\${getIcon(item.type)} \${item.name}</span>
                        <span class="item-type-pill">\${item.type}</span>
                    </div>
                    <div class="item-description">\${item.description}</div>
                    <div class="item-meta">
                        \${item.language ? \`
                            <span class="meta-tag">
                                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1L1 4v8l7 3 7-3V4L8 1zm6 10.66L8 14.23l-6-2.57V4.77l6-2.57 6 2.57v6.89z"/></svg>
                                \${item.language}
                            </span>
                        \` : ''}
                        \${item.filePath ? \`
                            <span class="meta-tag">
                                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M13.5 2h-11l-.5.5v11l.5.5h11l.5-.5v-11l-.5-.5zM13 13H3V3h10v10z"/></svg>
                                \${item.filePath.split(/[\\\\/]/).pop()}
                            </span>
                        \` : ''}
                    </div>
                </div>
            \`).join('');
        }

        function getIcon(type) {
            const icons = {
                file: '📄',
                function: '⚡',
                class: '🏛️',
                module: '📦',
                concept: '💡'
            };
            return icons[type] || '📌';
        }

        function handleSearch(event) {
            const query = event.target.value;
            if (query.trim()) {
                vscode.postMessage({
                    type: 'search',
                    query: query
                });
            } else {
                renderItems(allItems);
            }
        }

        function filterByType(type, event) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');

            currentFilter = type;
            
            if (type === 'all') {
                renderItems(allItems);
            } else {
                vscode.postMessage({
                    type: 'filter',
                    filterType: 'type',
                    value: type
                });
            }
        }

        function buildKnowledge() {
            vscode.postMessage({ type: 'refresh' });
        }
    </script>
</body>
</html>`;
    }
}
