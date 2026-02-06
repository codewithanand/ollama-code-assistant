# Changelog

All notable changes to the "AI Coding Agent" extension will be documented in this file.

## [0.0.1] - 2026-02-05

### Added
- 🎉 Initial release of AI Coding Agent
- 💬 Interactive AI chat interface with conversation history
- 🔍 Code analysis for files and workspaces
- 📚 Knowledge base builder for project indexing
- ✨ Code generation from natural language
- 📖 Code explanation feature
- 🔧 Code refactoring with AI assistance
- 📊 Code metrics calculation (functions, classes, complexity)
- 🎨 Three sidebar panels: Chat, Knowledge Base, and Analysis
- ⚙️ Configurable Ollama integration
- ⌨️ Keyboard shortcuts for common actions
- 🎯 Context menu integration
- 🔌 Support for custom AI model endpoints
- 📝 Multi-language support (TypeScript, Python, Java, C++, etc.)
- 🎨 Beautiful, VS Code-themed UI
- 📈 Real-time code complexity analysis
- 🔎 Knowledge base search and filtering
- 💡 AI-powered suggestions and insights
- 🚀 Auto-analyze option for files
- 📦 Complete TypeScript implementation

### Features in Detail

#### AI Chat
- Real-time conversation with AI
- Context injection from current file
- Message history
- Markdown formatting support
- Suggested prompts for quick start

#### Code Analysis
- File-level analysis with metrics
- Workspace-wide analysis
- Complexity scoring (low/medium/high)
- Issue detection (errors, warnings, info)
- AI-powered suggestions
- Visual metrics dashboard

#### Knowledge Base
- Automatic project indexing
- File, function, and class tracking
- Multi-language support
- Search functionality
- Type and language filtering
- Project statistics

#### Code Operations
- Generate code from descriptions
- Explain selected code
- Refactor with instructions
- Context-aware suggestions

### Configuration Options
- `aiCodingAgent.ollamaUrl` - Ollama API URL
- `aiCodingAgent.modelName` - AI model selection
- `aiCodingAgent.temperature` - Response creativity
- `aiCodingAgent.maxTokens` - Response length limit
- `aiCodingAgent.autoAnalyze` - Auto-analyze on file open
- `aiCodingAgent.knowledgeBasePath` - Knowledge storage location

### Commands
- AI Agent: Open Chat
- AI Agent: Analyze Current File
- AI Agent: Analyze Workspace
- AI Agent: Generate Code
- AI Agent: Explain Selected Code
- AI Agent: Refactor Selected Code
- AI Agent: Build Knowledge Base
- AI Agent: View Knowledge Base
- AI Agent: Configure Settings

### Keyboard Shortcuts
- `Ctrl+Shift+A` (Mac: `Cmd+Shift+A`) - Open Chat
- `Ctrl+Shift+E` (Mac: `Cmd+Shift+E`) - Explain Code

### Technical Details
- Built with TypeScript
- Uses Ollama API for AI inference
- Webview-based UI components
- Efficient file system operations
- Regex-based code parsing
- JSON-based knowledge storage

### Known Limitations
- Knowledge base uses simple regex parsing (can be enhanced with AST parsers)
- Limited to 20 files for workspace analysis (performance optimization)
- Code truncation at 3000 characters for AI analysis
- No streaming responses yet (planned for future)

---

## [Unreleased]

### Planned Features
- 🔄 Streaming AI responses
- 🌳 AST-based code parsing for better accuracy
- 🔗 Git integration for change tracking
- 📊 Advanced analytics and insights
- 🎨 Custom themes for UI
- 🔌 Plugin system for extensibility
- 🌐 Multi-model support (switch between models)
- 💾 Export/import knowledge base
- 🔍 Advanced search with regex
- 📝 Code documentation generation
- 🧪 Unit test generation
- 🐛 Bug detection and fixing
- 🔐 Security vulnerability scanning
- 📈 Code quality trends over time

---

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
