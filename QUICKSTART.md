# Quick Start Guide

## 🚀 Getting Started with AI Coding Agent

### Step 1: Prerequisites

Before using the extension, ensure you have:

1. **Ollama installed and running**
   ```bash
   # Check if Ollama is running
   ollama list
   ```

2. **DeepSeek Coder model installed**
   ```bash
   # Install the model
   ollama pull deepseek-coder:1.3b
   ```

### Step 2: Install the Extension

1. Open this project in VS Code
2. Press `F5` to launch a new VS Code window with the extension loaded
3. Or compile and package:
   ```bash
   npm install
   npm run compile
   ```

### Step 3: Verify Connection

1. Open the Command Palette (`Ctrl+Shift+P`)
2. Type "AI Agent: Open Chat"
3. Try sending a message like "Hello!"
4. If you get a response, you're all set! 🎉

### Step 4: Build Knowledge Base

1. Open a project/workspace in VS Code
2. Command Palette → "AI Agent: Build Knowledge Base"
3. Wait for the process to complete
4. View the knowledge base in the sidebar

### Step 5: Try Key Features

#### Chat with AI
- Press `Ctrl+Shift+A` to open chat
- Ask questions about your code
- Get coding help and explanations

#### Analyze Code
- Open a code file
- Command Palette → "AI Agent: Analyze Current File"
- View insights in the Analysis panel

#### Generate Code
- Place cursor where you want code
- Command Palette → "AI Agent: Generate Code"
- Describe what you want
- AI generates the code for you

#### Explain Code
- Select code in editor
- Right-click → "AI Agent: Explain Selected Code"
- Or press `Ctrl+Shift+E`
- Get detailed explanation

#### Refactor Code
- Select code to refactor
- Right-click → "AI Agent: Refactor Selected Code"
- Describe how to refactor
- AI provides refactored version

## 🎯 Common Use Cases

### 1. Understanding Unfamiliar Code
```
1. Select the code
2. Press Ctrl+Shift+E
3. Read the AI explanation
```

### 2. Getting Code Suggestions
```
1. Open chat (Ctrl+Shift+A)
2. Ask: "How can I improve the performance of this function?"
3. Add context with "Add Context" button
```

### 3. Debugging Help
```
1. Select problematic code
2. In chat, ask: "What's wrong with this code?"
3. Get AI analysis and suggestions
```

### 4. Learning New Patterns
```
1. Ask in chat: "Show me how to implement a singleton pattern in TypeScript"
2. Get code example
3. Ask follow-up questions
```

## ⚙️ Configuration Tips

### For Better Performance
```json
{
  "aiCodingAgent.temperature": 0.3,  // More focused responses
  "aiCodingAgent.maxTokens": 1024    // Faster responses
}
```

### For More Creative Responses
```json
{
  "aiCodingAgent.temperature": 0.9,  // More creative
  "aiCodingAgent.maxTokens": 2048    // Longer responses
}
```

### For Auto-Analysis
```json
{
  "aiCodingAgent.autoAnalyze": true  // Analyze files on open
}
```

## 🔧 Troubleshooting

### "Failed to connect to Ollama"
```bash
# Check if Ollama is running
ollama list

# Start Ollama if needed
ollama serve
```

### "Model not found"
```bash
# Install the model
ollama pull deepseek-coder:1.3b

# Verify installation
ollama list
```

### Slow Responses
- Use a smaller model
- Reduce maxTokens in settings
- Close other resource-intensive applications

### Extension Not Loading
1. Check VS Code version (requires 1.85.0+)
2. Reload VS Code window
3. Check Output panel for errors

## 📚 Next Steps

1. **Explore the Sidebar**: Click the AI icon in the Activity Bar
2. **Try All Commands**: Open Command Palette and search "AI Agent"
3. **Customize Settings**: Configure to your preferences
4. **Build Knowledge Base**: For better context-aware responses
5. **Use Keyboard Shortcuts**: Speed up your workflow

## 💡 Pro Tips

- Use "Add Context" in chat to include current code
- Build knowledge base regularly for better AI understanding
- Use specific, detailed prompts for better results
- Combine multiple features (analyze → chat → refactor)
- Experiment with temperature settings for different tasks

---

**Happy Coding! 🚀**

Need help? Check the [README.md](README.md) for detailed documentation.
