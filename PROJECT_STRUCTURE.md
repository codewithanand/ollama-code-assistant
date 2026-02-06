# AI Coding Agent - Project Structure

## 📁 Directory Structure

```
ai-agent/
├── .vscode/                    # VS Code configuration
│   ├── extensions.json        # Recommended extensions
│   ├── launch.json            # Debug configurations
│   └── tasks.json             # Build tasks
│
├── resources/                  # Extension resources
│   └── icon.svg               # Extension icon
│
├── src/                        # Source code
│   ├── extension.ts           # Main extension entry point
│   │
│   ├── services/              # Core services
│   │   ├── ollamaService.ts          # Ollama API integration
│   │   ├── knowledgeBaseService.ts   # Knowledge base management
│   │   └── codeAnalyzerService.ts    # Code analysis engine
│   │
│   └── views/                 # Webview providers
│       ├── chatViewProvider.ts       # AI chat interface
│       ├── knowledgeViewProvider.ts  # Knowledge base UI
│       └── analysisViewProvider.ts   # Analysis results UI
│
├── out/                        # Compiled JavaScript (generated)
├── node_modules/              # Dependencies (generated)
│
├── .eslintrc.json             # ESLint configuration
├── .gitignore                 # Git ignore rules
├── .vscodeignore              # VS Code extension ignore
├── CHANGELOG.md               # Version history
├── LICENSE                    # MIT License
├── package.json               # Extension manifest
├── package-lock.json          # Dependency lock file
├── QUICKSTART.md              # Quick start guide
├── README.md                  # Main documentation
└── tsconfig.json              # TypeScript configuration
```

## 🏗️ Architecture Overview

### Extension Entry Point
**File**: `src/extension.ts`
- Activates the extension
- Initializes all services
- Registers commands and view providers
- Sets up event listeners

### Services Layer

#### 1. OllamaService (`src/services/ollamaService.ts`)
**Purpose**: Communicate with Ollama API

**Key Methods**:
- `generate()` - Generate AI completions
- `chat()` - Interactive chat
- `generateCode()` - Code generation
- `explainCode()` - Code explanation
- `refactorCode()` - Code refactoring
- `analyzeCode()` - Code analysis
- `testConnection()` - Verify Ollama connection
- `listModels()` - Get available models

**Features**:
- Configurable model and parameters
- Error handling and retries
- Code extraction from markdown
- Support for custom endpoints

#### 2. KnowledgeBaseService (`src/services/knowledgeBaseService.ts`)
**Purpose**: Build and manage project knowledge base

**Key Methods**:
- `buildKnowledgeBase()` - Index entire workspace
- `searchKnowledge()` - Search knowledge items
- `getItemsByType()` - Filter by type
- `getItemsByLanguage()` - Filter by language
- `addCustomKnowledge()` - Add manual entries
- `getContextForFile()` - Get file context

**Data Structure**:
```typescript
interface KnowledgeItem {
    id: string;
    type: 'file' | 'function' | 'class' | 'module' | 'concept';
    name: string;
    description: string;
    filePath?: string;
    language?: string;
    dependencies?: string[];
    tags?: string[];
    lastUpdated: Date;
}
```

**Storage**: JSON file at `.ai-agent/knowledge/knowledge-base.json`

#### 3. CodeAnalyzerService (`src/services/codeAnalyzerService.ts`)
**Purpose**: Analyze code and provide insights

**Key Methods**:
- `analyzeFile()` - Analyze single file
- `analyzeWorkspace()` - Analyze entire workspace
- `getFileContext()` - Get context for AI
- `calculateMetrics()` - Compute code metrics
- `estimateComplexity()` - Calculate complexity score

**Analysis Output**:
```typescript
interface CodeAnalysis {
    fileName: string;
    language: string;
    lineCount: number;
    complexity: 'low' | 'medium' | 'high';
    issues: CodeIssue[];
    suggestions: string[];
    summary: string;
    metrics?: CodeMetrics;
}
```

### Views Layer

#### 1. ChatViewProvider (`src/views/chatViewProvider.ts`)
**Purpose**: Interactive AI chat interface

**Features**:
- Message history
- Context injection
- Markdown formatting
- Suggested prompts
- Error handling

**UI Components**:
- Chat message list
- Input textarea
- Clear/Add Context buttons
- Empty state with suggestions

#### 2. KnowledgeViewProvider (`src/views/knowledgeViewProvider.ts`)
**Purpose**: Display and search knowledge base

**Features**:
- Search functionality
- Type filtering (files, functions, classes)
- Language filtering
- Statistics dashboard
- Item details

**UI Components**:
- Search box
- Filter buttons
- Statistics panel
- Knowledge items list

#### 3. AnalysisViewProvider (`src/views/analysisViewProvider.ts`)
**Purpose**: Display code analysis results

**Features**:
- File information
- Code metrics
- Issues list (errors, warnings, info)
- Suggestions
- AI summary

**UI Components**:
- Info cards
- Complexity badge
- Metrics grid
- Issues list
- Suggestions list

## 🔧 Configuration

### Extension Settings
Defined in `package.json` under `contributes.configuration`:

```typescript
{
  ollamaUrl: string;           // Default: "http://localhost:11434"
  modelName: string;           // Default: "deepseek-coder:1.3b"
  temperature: number;         // Default: 0.7
  maxTokens: number;           // Default: 2048
  autoAnalyze: boolean;        // Default: false
  knowledgeBasePath: string;   // Default: ".ai-agent/knowledge"
}
```

### Commands
All commands are prefixed with `ai-coding-agent.`:

1. `analyzeCode` - Analyze current file
2. `analyzeWorkspace` - Analyze workspace
3. `generateCode` - Generate code
4. `explainCode` - Explain selected code
5. `refactorCode` - Refactor selected code
6. `openChat` - Open chat panel
7. `buildKnowledgeBase` - Build knowledge base
8. `viewKnowledgeBase` - View knowledge base
9. `configure` - Open settings

### Keyboard Shortcuts
- `Ctrl+Shift+A` (Mac: `Cmd+Shift+A`) - Open Chat
- `Ctrl+Shift+E` (Mac: `Cmd+Shift+E`) - Explain Code

## 🔄 Data Flow

### Code Generation Flow
```
User Input → Extension Command → OllamaService.generateCode()
    ↓
Get file context from KnowledgeBaseService
    ↓
Send to Ollama API with context
    ↓
Extract code from response
    ↓
Insert into editor
```

### Code Analysis Flow
```
User triggers analysis → CodeAnalyzerService.analyzeFile()
    ↓
Calculate basic metrics (lines, functions, classes)
    ↓
Send to OllamaService.analyzeCode() for AI insights
    ↓
Parse AI response for issues and suggestions
    ↓
Update AnalysisViewProvider with results
```

### Knowledge Base Build Flow
```
User triggers build → KnowledgeBaseService.buildKnowledgeBase()
    ↓
Scan workspace for code files
    ↓
For each file:
    - Extract file info
    - Parse functions and classes (regex-based)
    - Create knowledge items
    ↓
Save to JSON file
    ↓
Update KnowledgeViewProvider
```

### Chat Flow
```
User sends message → ChatViewProvider
    ↓
Add to conversation history
    ↓
Send to OllamaService.chat() with history
    ↓
Receive AI response
    ↓
Add to history and update UI
```

## 🧪 Development Workflow

### Setup
```bash
npm install          # Install dependencies
npm run compile      # Compile TypeScript
```

### Development
```bash
npm run watch        # Watch mode for auto-compilation
```
Then press `F5` in VS Code to launch extension development host.

### Testing
1. Open extension development host (F5)
2. Open a project in the new window
3. Test commands and features
4. Check Debug Console for logs

### Building for Distribution
```bash
npm run compile      # Compile
vsce package         # Create .vsix file (requires vsce)
```

## 🎨 UI Theming

All webviews use VS Code CSS variables for theming:
- `--vscode-foreground`
- `--vscode-editor-background`
- `--vscode-button-background`
- `--vscode-textLink-foreground`
- etc.

This ensures the extension UI matches the user's VS Code theme.

## 📊 Performance Considerations

### Knowledge Base
- Excludes common directories (node_modules, .git, dist, etc.)
- Uses efficient file system operations
- Stores in JSON for fast loading

### Code Analysis
- Limits workspace analysis to 20 files
- Truncates code at 3000 characters for AI
- Caches analysis results in view provider

### AI Requests
- Configurable timeout (60 seconds)
- Error handling and user feedback
- No streaming (planned for future)

## 🔐 Security

- No code is sent to external servers (only to local Ollama)
- Knowledge base stored locally
- No telemetry or tracking
- User controls all data

## 🚀 Future Enhancements

See [CHANGELOG.md](CHANGELOG.md) for planned features:
- Streaming responses
- AST-based parsing
- Git integration
- Advanced analytics
- Multi-model support
- And more!

---

**Last Updated**: 2026-02-05
