import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { OllamaService } from './ollamaService';
import { KnowledgeBaseService } from './knowledgeBaseService';

export interface CodeAnalysis {
    fileName: string;
    language: string;
    lineCount: number;
    complexity: 'low' | 'medium' | 'high';
    issues: CodeIssue[];
    suggestions: string[];
    summary: string;
    metrics?: CodeMetrics;
}

export interface CodeIssue {
    severity: 'error' | 'warning' | 'info';
    message: string;
    line?: number;
    suggestion?: string;
}

export interface CodeMetrics {
    functions: number;
    classes: number;
    imports: number;
    comments: number;
    codeToCommentRatio: number;
}

export class CodeAnalyzerService {
    constructor(
        private ollamaService: OllamaService,
        private knowledgeBaseService: KnowledgeBaseService
    ) { }

    async analyzeFile(document: vscode.TextDocument): Promise<CodeAnalysis> {
        const content = document.getText();
        const language = document.languageId;
        const fileName = path.basename(document.fileName);

        // Basic metrics
        const metrics = this.calculateMetrics(content, language);
        const lineCount = document.lineCount;
        const complexity = this.estimateComplexity(content, lineCount);

        // Get AI analysis
        const aiAnalysis = await this.getAIAnalysis(content, language);

        // Parse AI response for issues and suggestions
        const { issues, suggestions, summary } = this.parseAIAnalysis(aiAnalysis);

        return {
            fileName,
            language,
            lineCount,
            complexity,
            issues,
            suggestions,
            summary,
            metrics
        };
    }

    async analyzeWorkspace(
        progress: vscode.Progress<{ message?: string; increment?: number }>,
        token: vscode.CancellationToken
    ): Promise<CodeAnalysis> {
        if (!vscode.workspace.workspaceFolders) {
            throw new Error('No workspace folder open');
        }

        const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
        const files = await this.findCodeFiles(workspaceRoot);

        let totalLines = 0;
        let totalFunctions = 0;
        let totalClasses = 0;
        const allIssues: CodeIssue[] = [];
        const allSuggestions: string[] = [];

        for (let i = 0; i < Math.min(files.length, 20); i++) { // Limit to 20 files for performance
            if (token.isCancellationRequested) {
                break;
            }

            const file = files[i];
            progress.report({
                message: `Analyzing ${path.basename(file)}...`,
                increment: (100 / Math.min(files.length, 20))
            });

            try {
                const document = await vscode.workspace.openTextDocument(file);
                const analysis = await this.analyzeFile(document);

                totalLines += analysis.lineCount;
                totalFunctions += analysis.metrics?.functions || 0;
                totalClasses += analysis.metrics?.classes || 0;
                allIssues.push(...analysis.issues);
                allSuggestions.push(...analysis.suggestions);
            } catch (error) {
                console.error(`Failed to analyze ${file}:`, error);
            }
        }

        return {
            fileName: 'Workspace Analysis',
            language: 'multiple',
            lineCount: totalLines,
            complexity: this.estimateComplexity('', totalLines),
            issues: allIssues.slice(0, 50), // Limit issues
            suggestions: [...new Set(allSuggestions)].slice(0, 20), // Unique suggestions, limited
            summary: `Analyzed ${Math.min(files.length, 20)} files with ${totalLines} total lines, ${totalFunctions} functions, and ${totalClasses} classes.`,
            metrics: {
                functions: totalFunctions,
                classes: totalClasses,
                imports: 0,
                comments: 0,
                codeToCommentRatio: 0
            }
        };
    }

    async getFileContext(document: vscode.TextDocument): Promise<string> {
        const relativePath = vscode.workspace.asRelativePath(document.fileName);
        const knowledgeContext = this.knowledgeBaseService.getContextForFile(relativePath);

        let context = knowledgeContext;
        context += `\nCurrent file content (first 100 lines):\n`;

        const lines = document.getText().split('\n').slice(0, 100);
        context += lines.join('\n');

        return context;
    }

    private async getAIAnalysis(code: string, language: string): Promise<string> {
        try {
            // Limit code length for analysis
            const codeToAnalyze = code.length > 3000
                ? code.substring(0, 3000) + '\n... (truncated)'
                : code;

            return await this.ollamaService.analyzeCode(codeToAnalyze, language);
        } catch (error) {
            console.error('AI analysis failed:', error);
            return 'AI analysis unavailable. Please check your Ollama connection.';
        }
    }

    private parseAIAnalysis(aiResponse: string): {
        issues: CodeIssue[];
        suggestions: string[];
        summary: string;
    } {
        const issues: CodeIssue[] = [];
        const suggestions: string[] = [];
        let summary = aiResponse;

        // Try to extract structured information from AI response
        const lines = aiResponse.split('\n');

        for (const line of lines) {
            const lowerLine = line.toLowerCase();

            // Detect issues
            if (lowerLine.includes('error') || lowerLine.includes('bug')) {
                issues.push({
                    severity: 'error',
                    message: line.trim()
                });
            } else if (lowerLine.includes('warning') || lowerLine.includes('potential issue')) {
                issues.push({
                    severity: 'warning',
                    message: line.trim()
                });
            }

            // Detect suggestions
            if (lowerLine.includes('suggest') || lowerLine.includes('recommend') || lowerLine.includes('consider')) {
                suggestions.push(line.trim());
            }
        }

        // If no structured data found, create a general info issue
        if (issues.length === 0 && aiResponse.length > 0) {
            issues.push({
                severity: 'info',
                message: 'AI analysis completed. See summary for details.'
            });
        }

        return { issues, suggestions, summary };
    }

    private calculateMetrics(content: string, language: string): CodeMetrics {
        const lines = content.split('\n');

        // Count functions
        const functionPatterns: { [key: string]: RegExp } = {
            'typescript': /function\s+\w+|=>\s*{|:\s*\([^)]*\)\s*=>/g,
            'javascript': /function\s+\w+|=>\s*{|:\s*\([^)]*\)\s*=>/g,
            'python': /def\s+\w+/g,
            'java': /\w+\s+\w+\s*\([^)]*\)\s*{/g
        };

        const functionPattern = functionPatterns[language] || /function\s+\w+/g;
        const functions = (content.match(functionPattern) || []).length;

        // Count classes
        const classPattern = /class\s+\w+/g;
        const classes = (content.match(classPattern) || []).length;

        // Count imports
        const importPatterns = /^import\s+|^from\s+.*import|^require\(|^#include/gm;
        const imports = (content.match(importPatterns) || []).length;

        // Count comments
        const commentPatterns = /\/\/.*|\/\*[\s\S]*?\*\/|#.*|"""[\s\S]*?"""|'''[\s\S]*?'''/g;
        const comments = (content.match(commentPatterns) || []).length;

        const codeLines = lines.filter(line => line.trim().length > 0).length;
        const codeToCommentRatio = comments > 0 ? codeLines / comments : codeLines;

        return {
            functions,
            classes,
            imports,
            comments,
            codeToCommentRatio
        };
    }

    private estimateComplexity(content: string, lineCount: number): 'low' | 'medium' | 'high' {
        // Simple complexity estimation based on various factors
        const cyclomaticIndicators = [
            /if\s*\(/g,
            /else\s+if/g,
            /for\s*\(/g,
            /while\s*\(/g,
            /switch\s*\(/g,
            /catch\s*\(/g,
            /\?\s*.*:/g  // ternary operators
        ];

        let complexityScore = 0;

        for (const pattern of cyclomaticIndicators) {
            const matches = content.match(pattern);
            complexityScore += matches ? matches.length : 0;
        }

        // Normalize by line count
        const normalizedComplexity = lineCount > 0 ? complexityScore / lineCount : 0;

        if (normalizedComplexity < 0.1) {
            return 'low';
        } else if (normalizedComplexity < 0.3) {
            return 'medium';
        } else {
            return 'high';
        }
    }

    private async findCodeFiles(rootPath: string): Promise<string[]> {
        const files: string[] = [];
        const excludePatterns = ['node_modules', '.git', 'out', 'dist', 'build', '.vscode-test'];

        const walk = (dir: string) => {
            try {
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
            } catch (error) {
                console.error(`Error reading directory ${dir}:`, error);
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
            '.swift', '.kt', '.scala'
        ];
        return codeExtensions.includes(extension.toLowerCase());
    }
}
