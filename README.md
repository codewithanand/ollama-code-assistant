# AI Coding Agent - VS Code Extension

An intelligent VS Code extension that integrates with your local Ollama AI model to provide powerful coding assistance, code analysis, and knowledge base management.

## 🚀 Features

### 💬 AI Chat Assistant
- Interactive chat interface with your AI model
- Context-aware responses based on your codebase
- Conversation history management
- Quick access via `Ctrl+Shift+A` (or `Cmd+Shift+A` on Mac)

### 🔍 Code Analysis
- Analyze individual files or entire workspace
- Get AI-powered insights and suggestions
- Identify potential issues and code smells
- Calculate code metrics (functions, classes, complexity)
- Visual complexity indicators

### 📚 Knowledge Base
- Automatically build a knowledge base of your project
- Index files, functions, and classes
- Search and filter knowledge items
- Track project structure and dependencies
- Language-specific analysis

### ✨ Code Generation & Refactoring
- Generate code from natural language descriptions
- Explain selected code segments
- Refactor code with AI assistance
- Context-aware code suggestions

## 📋 Prerequisites

1. **Ollama** installed and running on your local machine
   - Download from: https://ollama.ai
   - Default URL: `http://localhost:11434`

2. **AI Model** installed in Ollama
   - Default: `deepseek-coder:1.3b`
   - Install with: `ollama pull deepseek-coder:1.3b`

## 🛠️ Installation

### From Source

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Compile the extension:
   ```bash
   npm run compile
   ```
4. Press `F5` to open a new VS Code window with the extension loaded

### From VSIX (Coming Soon)

1. Download the `.vsix` file
2. In VS Code, go to Extensions view
3. Click "..." menu → "Install from VSIX"
4. Select the downloaded file

## ⚙️ Configuration

Configure the extension in VS Code settings (`Ctrl+,`):

```json
{
  "aiCodingAgent.ollamaUrl": "http://localhost:11434",
  "aiCodingAgent.modelName": "deepseek-coder:1.3b",
  "aiCodingAgent.temperature": 0.7,
  "aiCodingAgent.maxTokens": 2048,
  "aiCodingAgent.autoAnalyze": false,
  "aiCodingAgent.knowledgeBasePath": ".ai-agent/knowledge"
}
```

### Settings Explained

- **ollamaUrl**: URL of your Ollama API server
- **modelName**: AI model to use (must be installed in Ollama)
- **temperature**: Controls randomness (0.0 = deterministic, 2.0 = very creative)
- **maxTokens**: Maximum length of AI responses
- **autoAnalyze**: Automatically analyze files when opened
- **knowledgeBasePath**: Where to store knowledge base data

## 🎯 Usage

### Commands

Access commands via Command Palette (`Ctrl+Shift+P`):

- **AI Agent: Open Chat** - Open the AI chat interface
- **AI Agent: Analyze Current File** - Analyze the active file
- **AI Agent: Analyze Workspace** - Analyze entire workspace
- **AI Agent: Generate Code** - Generate code from description
- **AI Agent: Explain Selected Code** - Get explanation of selected code
- **AI Agent: Refactor Selected Code** - Refactor with AI assistance
- **AI Agent: Build Knowledge Base** - Build/rebuild knowledge base
- **AI Agent: View Knowledge Base** - View knowledge base panel
- **AI Agent: Configure Settings** - Open extension settings

### Keyboard Shortcuts

- `Ctrl+Shift+A` (Mac: `Cmd+Shift+A`) - Open AI Chat
- `Ctrl+Shift+E` (Mac: `Cmd+Shift+E`) - Explain selected code

### Context Menu

Right-click in the editor to access:
- Explain Code (when text is selected)
- Refactor Code (when text is selected)
- Generate Code

### Sidebar Views

Click the AI Coding Agent icon in the Activity Bar to access:

1. **AI Chat** - Interactive chat with your AI assistant
2. **Knowledge Base** - Browse and search your project knowledge
3. **Code Analysis** - View analysis results and metrics

## 🔧 Using Your Own AI Model

To use a custom hosted AI model:

1. Ensure your model has an OpenAI-compatible API
2. Update the `ollamaUrl` setting to point to your API endpoint
3. Update the `modelName` to match your model identifier

Example for custom endpoint:
```json
{
  "aiCodingAgent.ollamaUrl": "https://your-api-endpoint.com",
  "aiCodingAgent.modelName": "your-model-name"
}
```

## 📊 Supported Languages

The extension works with most programming languages, with optimized support for:

- TypeScript/JavaScript
- Python
- Java
- C/C++
- C#
- Go
- Rust
- Ruby
- PHP
- Swift
- Kotlin

## 🐛 Troubleshooting

### Extension not connecting to Ollama

1. Verify Ollama is running: `ollama list`
2. Check the Ollama URL in settings
3. Ensure the model is installed: `ollama pull deepseek-coder:1.3b`

### Slow responses

1. Try a smaller model (e.g., `deepseek-coder:1.3b` instead of larger variants)
2. Reduce `maxTokens` in settings
3. Ensure Ollama has sufficient system resources

### Knowledge base not building

1. Check workspace folder is open
2. Verify file permissions
3. Check the Output panel for error messages

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## 📝 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Built with [Ollama](https://ollama.ai)
- Powered by DeepSeek Coder and other open-source AI models
- Inspired by the VS Code extension ecosystem

## 📧 Support

For issues and feature requests, please use the GitHub issue tracker.

---

**Enjoy coding with AI assistance! 🚀**
