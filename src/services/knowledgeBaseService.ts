import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface KnowledgeItem {
    id: string;
    type: 'file' | 'function' | 'class' | 'module' | 'concept';
    name: string;
    description: string;
    filePath?: string;
    language?: string;
    code?: string;
    dependencies?: string[];
    tags?: string[];
    lastUpdated: Date;
}

export interface KnowledgeBase {
    version: string;
    projectName: string;
    items: KnowledgeItem[];
    relationships: Map<string, string[]>;
    metadata: {
        totalFiles: number;
        totalFunctions: number;
        totalClasses: number;
        languages: string[];
        lastBuilt: Date;
    };
}

export class KnowledgeBaseService {
    private knowledgeBase: KnowledgeBase;
    private knowledgeBasePath: string;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.knowledgeBasePath = this.getKnowledgeBasePath();
        this.knowledgeBase = this.loadKnowledgeBase();
    }

    private getKnowledgeBasePath(): string {
        const config = vscode.workspace.getConfiguration('aiCodingAgent');
        const relativePath = config.get('knowledgeBasePath', '.ai-agent/knowledge');

        if (vscode.workspace.workspaceFolders) {
            return path.join(vscode.workspace.workspaceFolders[0].uri.fsPath, relativePath);
        }

        return path.join(this.context.globalStorageUri.fsPath, 'knowledge');
    }

    private loadKnowledgeBase(): KnowledgeBase {
        const kbFile = path.join(this.knowledgeBasePath, 'knowledge-base.json');

        if (fs.existsSync(kbFile)) {
            try {
                const data = fs.readFileSync(kbFile, 'utf8');
                const parsed = JSON.parse(data);
                return {
                    ...parsed,
                    relationships: new Map(Object.entries(parsed.relationships || {})),
                    items: parsed.items.map((item: any) => ({
                        ...item,
                        lastUpdated: new Date(item.lastUpdated)
                    })),
                    metadata: {
                        ...parsed.metadata,
                        lastBuilt: new Date(parsed.metadata.lastBuilt)
                    }
                };
            } catch (error) {
                console.error('Failed to load knowledge base:', error);
            }
        }

        return this.createEmptyKnowledgeBase();
    }

    private createEmptyKnowledgeBase(): KnowledgeBase {
        return {
            version: '1.0.0',
            projectName: vscode.workspace.name || 'Unknown',
            items: [],
            relationships: new Map(),
            metadata: {
                totalFiles: 0,
                totalFunctions: 0,
                totalClasses: 0,
                languages: [],
                lastBuilt: new Date()
            }
        };
    }

    private saveKnowledgeBase(): void {
        try {
            if (!fs.existsSync(this.knowledgeBasePath)) {
                fs.mkdirSync(this.knowledgeBasePath, { recursive: true });
            }

            const kbFile = path.join(this.knowledgeBasePath, 'knowledge-base.json');
            const data = {
                ...this.knowledgeBase,
                relationships: Object.fromEntries(this.knowledgeBase.relationships)
            };

            fs.writeFileSync(kbFile, JSON.stringify(data, null, 2), 'utf8');
        } catch (error) {
            console.error('Failed to save knowledge base:', error);
            throw error;
        }
    }

    async buildKnowledgeBase(
        progress: vscode.Progress<{ message?: string; increment?: number }>,
        token: vscode.CancellationToken
    ): Promise<void> {
        if (!vscode.workspace.workspaceFolders) {
            throw new Error('No workspace folder open');
        }

        this.knowledgeBase = this.createEmptyKnowledgeBase();
        const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;

        progress.report({ message: 'Scanning files...', increment: 0 });

        // Find all code files
        const files = await this.findCodeFiles(workspaceRoot);
        const totalFiles = files.length;

        for (let i = 0; i < files.length; i++) {
            if (token.isCancellationRequested) {
                break;
            }

            const file = files[i];
            progress.report({
                message: `Processing ${path.basename(file)} (${i + 1}/${totalFiles})`,
                increment: (100 / totalFiles)
            });

            await this.processFile(file, workspaceRoot);
        }

        this.knowledgeBase.metadata.lastBuilt = new Date();
        this.saveKnowledgeBase();
    }

    private async findCodeFiles(rootPath: string): Promise<string[]> {
        const files: string[] = [];
        const excludePatterns = ['node_modules', '.git', 'out', 'dist', 'build', '.vscode-test'];

        const walk = (dir: string) => {
            const entries = fs.readdirSync(dir, { withFileTypes: true });

            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);

                if (entry.isDirectory()) {
                    if (!excludePatterns.some(pattern => entry.name.includes(pattern))) {
                        walk(fullPath);
                    }
                } else if (entry.isFile()) {
                    const ext = path.extname(entry.name);
                    if (this.isCodeFile(ext)) {
                        files.push(fullPath);
                    }
                }
            }
        };

        walk(rootPath);
        return files;
    }

    private isCodeFile(extension: string): boolean {
        const codeExtensions = [
            '.ts', '.js', '.tsx', '.jsx',
            '.py', '.java', '.cpp', '.c', '.h',
            '.cs', '.go', '.rs', '.rb', '.php',
            '.swift', '.kt', '.scala', '.r'
        ];
        return codeExtensions.includes(extension.toLowerCase());
    }

    private async processFile(filePath: string, workspaceRoot: string): Promise<void> {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const relativePath = path.relative(workspaceRoot, filePath);
            const language = this.getLanguageFromExtension(path.extname(filePath));

            // Add file as knowledge item
            const fileItem: KnowledgeItem = {
                id: this.generateId(relativePath),
                type: 'file',
                name: path.basename(filePath),
                description: `File: ${relativePath}`,
                filePath: relativePath,
                language,
                lastUpdated: new Date()
            };

            this.knowledgeBase.items.push(fileItem);
            this.knowledgeBase.metadata.totalFiles++;

            // Extract functions and classes
            await this.extractCodeStructures(content, language, relativePath);

            // Update language statistics
            if (!this.knowledgeBase.metadata.languages.includes(language)) {
                this.knowledgeBase.metadata.languages.push(language);
            }
        } catch (error) {
            console.error(`Failed to process file ${filePath}:`, error);
        }
    }

    private async extractCodeStructures(content: string, language: string, filePath: string): Promise<void> {
        // Simple regex-based extraction (can be enhanced with proper parsers)

        // Extract functions
        const functionPatterns: { [key: string]: RegExp } = {
            'typescript': /(?:export\s+)?(?:async\s+)?function\s+(\w+)/g,
            'javascript': /(?:export\s+)?(?:async\s+)?function\s+(\w+)/g,
            'python': /def\s+(\w+)/g,
            'java': /(?:public|private|protected)?\s*(?:static\s+)?(?:\w+\s+)?(\w+)\s*\(/g,
            'cpp': /(?:\w+\s+)?(\w+)\s*\([^)]*\)\s*{/g
        };

        const functionPattern = functionPatterns[language];
        if (functionPattern) {
            let match;
            while ((match = functionPattern.exec(content)) !== null) {
                const functionName = match[1];
                if (functionName && !this.isCommonKeyword(functionName)) {
                    const functionItem: KnowledgeItem = {
                        id: this.generateId(`${filePath}:${functionName}`),
                        type: 'function',
                        name: functionName,
                        description: `Function in ${filePath}`,
                        filePath,
                        language,
                        lastUpdated: new Date()
                    };
                    this.knowledgeBase.items.push(functionItem);
                    this.knowledgeBase.metadata.totalFunctions++;
                }
            }
        }

        // Extract classes
        const classPatterns: { [key: string]: RegExp } = {
            'typescript': /(?:export\s+)?class\s+(\w+)/g,
            'javascript': /(?:export\s+)?class\s+(\w+)/g,
            'python': /class\s+(\w+)/g,
            'java': /(?:public|private|protected)?\s*class\s+(\w+)/g,
            'cpp': /class\s+(\w+)/g
        };

        const classPattern = classPatterns[language];
        if (classPattern) {
            let match;
            while ((match = classPattern.exec(content)) !== null) {
                const className = match[1];
                if (className) {
                    const classItem: KnowledgeItem = {
                        id: this.generateId(`${filePath}:${className}`),
                        type: 'class',
                        name: className,
                        description: `Class in ${filePath}`,
                        filePath,
                        language,
                        lastUpdated: new Date()
                    };
                    this.knowledgeBase.items.push(classItem);
                    this.knowledgeBase.metadata.totalClasses++;
                }
            }
        }
    }

    private isCommonKeyword(name: string): boolean {
        const keywords = ['if', 'for', 'while', 'switch', 'return', 'new', 'delete', 'this', 'super'];
        return keywords.includes(name.toLowerCase());
    }

    private getLanguageFromExtension(ext: string): string {
        const languageMap: { [key: string]: string } = {
            '.ts': 'typescript',
            '.tsx': 'typescript',
            '.js': 'javascript',
            '.jsx': 'javascript',
            '.py': 'python',
            '.java': 'java',
            '.cpp': 'cpp',
            '.c': 'c',
            '.h': 'c',
            '.cs': 'csharp',
            '.go': 'go',
            '.rs': 'rust',
            '.rb': 'ruby',
            '.php': 'php',
            '.swift': 'swift',
            '.kt': 'kotlin'
        };
        return languageMap[ext.toLowerCase()] || 'unknown';
    }

    private generateId(input: string): string {
        return Buffer.from(input).toString('base64').replace(/[^a-zA-Z0-9]/g, '');
    }

    getKnowledgeBase(): KnowledgeBase {
        return this.knowledgeBase;
    }

    searchKnowledge(query: string): KnowledgeItem[] {
        const lowerQuery = query.toLowerCase();
        return this.knowledgeBase.items.filter(item =>
            item.name.toLowerCase().includes(lowerQuery) ||
            item.description.toLowerCase().includes(lowerQuery) ||
            item.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
        );
    }

    getItemsByType(type: KnowledgeItem['type']): KnowledgeItem[] {
        return this.knowledgeBase.items.filter(item => item.type === type);
    }

    getItemsByLanguage(language: string): KnowledgeItem[] {
        return this.knowledgeBase.items.filter(item => item.language === language);
    }

    addCustomKnowledge(item: Omit<KnowledgeItem, 'id' | 'lastUpdated'>): void {
        const newItem: KnowledgeItem = {
            ...item,
            id: this.generateId(`${item.type}:${item.name}:${Date.now()}`),
            lastUpdated: new Date()
        };
        this.knowledgeBase.items.push(newItem);
        this.saveKnowledgeBase();
    }

    getContextForFile(filePath: string): string {
        const items = this.knowledgeBase.items.filter(item => item.filePath === filePath);

        let context = `File: ${filePath}\n`;
        context += `Language: ${items[0]?.language || 'unknown'}\n\n`;

        const classes = items.filter(i => i.type === 'class');
        if (classes.length > 0) {
            context += `Classes: ${classes.map(c => c.name).join(', ')}\n`;
        }

        const functions = items.filter(i => i.type === 'function');
        if (functions.length > 0) {
            context += `Functions: ${functions.map(f => f.name).join(', ')}\n`;
        }

        return context;
    }
}
