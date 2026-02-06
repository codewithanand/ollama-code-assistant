# 🎨 AI Coding Agent - Visual Guide

## 🖥️ Extension Interface

### Activity Bar Icon
When you install the extension, you'll see a new icon in the Activity Bar (left sidebar):
- **Icon**: AI brain with code brackets
- **Click**: Opens the AI Coding Agent sidebar

### Sidebar Panels

#### 1️⃣ AI Chat Panel
```
┌─────────────────────────────┐
│  AI Chat              [Clear]│
├─────────────────────────────┤
│                             │
│  👤 You:                    │
│  How do I create a class?   │
│                             │
│  🤖 AI Assistant:           │
│  Here's how to create a     │
│  class in TypeScript...     │
│                             │
├─────────────────────────────┤
│ [Ask me anything...]   [Send]│
└─────────────────────────────┘
```

**Features**:
- Real-time chat with AI
- Message history
- Add code context
- Suggested prompts

#### 2️⃣ Knowledge Base Panel
```
┌─────────────────────────────┐
│  📚 Knowledge Base          │
├─────────────────────────────┤
│  [Search knowledge...]      │
│  [All][Files][Funcs][Classes]│
├─────────────────────────────┤
│  Stats:                     │
│  Total Items: 156           │
│  Files: 42                  │
│  Functions: 89              │
│  Classes: 25                │
├─────────────────────────────┤
│  📄 extension.ts            │
│  ⚡ activate                │
│  🏛️ OllamaService           │
│  ⚡ generateCode             │
└─────────────────────────────┘
```

**Features**:
- Search functionality
- Filter by type
- Project statistics
- Quick navigation

#### 3️⃣ Code Analysis Panel
```
┌─────────────────────────────┐
│  🔍 Code Analysis           │
├─────────────────────────────┤
│  File: extension.ts         │
│  Language: TypeScript       │
│  Lines: 245                 │
│  Complexity: [MEDIUM]       │
├─────────────────────────────┤
│  📊 Metrics                 │
│  Functions: 12              │
│  Classes: 3                 │
├─────────────────────────────┤
│  ⚠️ Issues (2)              │
│  [WARNING] Consider adding  │
│  error handling...          │
├─────────────────────────────┤
│  💡 Suggestions (3)         │
│  • Add JSDoc comments       │
│  • Extract helper function  │
└─────────────────────────────┘
```

**Features**:
- File metrics
- Complexity analysis
- Issues detection
- AI suggestions

## 🎯 Command Palette

Press `Ctrl+Shift+P` and type "AI Agent":

```
> AI Agent: Open Chat
> AI Agent: Analyze Current File
> AI Agent: Analyze Workspace
> AI Agent: Generate Code
> AI Agent: Explain Selected Code
> AI Agent: Refactor Selected Code
> AI Agent: Build Knowledge Base
> AI Agent: View Knowledge Base
> AI Agent: Configure Settings
```

## 🖱️ Context Menu

Right-click in the editor:

```
┌─────────────────────────────┐
│  Cut                        │
│  Copy                       │
│  Paste                      │
├─────────────────────────────┤
│  AI Agent                   │
│    ├─ Explain Code          │
│    ├─ Refactor Code         │
│    └─ Generate Code         │
└─────────────────────────────┘
```

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+A` | Open AI Chat |
| `Ctrl+Shift+E` | Explain Selected Code |

*(Mac users: Use `Cmd` instead of `Ctrl`)*

## 🎬 Usage Workflows

### Workflow 1: Understanding Code
```
1. Select code in editor
2. Press Ctrl+Shift+E (or right-click → Explain Code)
3. Read AI explanation in new panel
```

### Workflow 2: Generating Code
```
1. Place cursor where you want code
2. Command Palette → "AI Agent: Generate Code"
3. Type description (e.g., "Create a sorting function")
4. AI generates and inserts code
```

### Workflow 3: Chat with Context
```
1. Open chat (Ctrl+Shift+A)
2. Click "Add Context" to include current code
3. Ask question about the code
4. Get context-aware response
```

### Workflow 4: Code Analysis
```
1. Open a code file
2. Command Palette → "AI Agent: Analyze Current File"
3. View results in Analysis panel
4. Review issues and suggestions
```

### Workflow 5: Building Knowledge
```
1. Open your project
2. Command Palette → "AI Agent: Build Knowledge Base"
3. Wait for indexing to complete
4. Browse knowledge in sidebar
5. Use search to find items
```

## 🎨 UI Color Coding

### Complexity Badges
- 🟢 **LOW** - Simple, straightforward code
- 🟡 **MEDIUM** - Moderate complexity
- 🔴 **HIGH** - Complex, needs attention

### Issue Severity
- 🔴 **ERROR** - Critical issues
- 🟡 **WARNING** - Potential problems
- 🔵 **INFO** - Informational notes

### Knowledge Item Types
- 📄 **File** - Green border
- ⚡ **Function** - Blue border
- 🏛️ **Class** - Orange border
- 📦 **Module** - Purple border
- 💡 **Concept** - Red border

## 📱 Responsive Design

All panels adapt to:
- Different VS Code themes (dark/light)
- Various sidebar widths
- Font size preferences

## 🎯 Quick Actions

### In Chat Panel
- **Send Message**: Type and press Enter or click Send
- **Clear Chat**: Click Clear button
- **Add Context**: Click Add Context button
- **Use Suggestion**: Click on suggested prompt

### In Knowledge Panel
- **Search**: Type in search box
- **Filter**: Click filter buttons (All, Files, Functions, Classes)
- **View Item**: Click on knowledge item

### In Analysis Panel
- **Auto-Update**: Analyzes when you run analysis command
- **View Details**: Scroll to see all metrics and suggestions

## 🔧 Settings UI

Access via Command Palette → "AI Agent: Configure Settings"

```
┌─────────────────────────────────────┐
│  AI Coding Agent Settings           │
├─────────────────────────────────────┤
│  Ollama Url                         │
│  [http://localhost:11434]           │
│                                     │
│  Model Name                         │
│  [deepseek-coder:1.3b]             │
│                                     │
│  Temperature (0-2)                  │
│  [0.7]                              │
│                                     │
│  Max Tokens                         │
│  [2048]                             │
│                                     │
│  Auto Analyze                       │
│  [ ] Enable                         │
│                                     │
│  Knowledge Base Path                │
│  [.ai-agent/knowledge]             │
└─────────────────────────────────────┘
```

## 🎭 Theme Compatibility

The extension automatically adapts to your VS Code theme:

### Dark Themes
- Dark backgrounds
- Light text
- Vibrant accent colors

### Light Themes
- Light backgrounds
- Dark text
- Subtle accent colors

### High Contrast Themes
- Maximum contrast
- Clear borders
- Accessible colors

## 📊 Visual Feedback

### Loading States
```
⠋ Analyzing code...
⠙ Building knowledge base...
⠹ Generating response...
```

### Success Messages
```
✅ Code analysis complete!
✅ Knowledge base built successfully!
✅ Code generated!
```

### Error Messages
```
❌ Failed to connect to Ollama
❌ Model not found
❌ Analysis failed
```

## 🎨 Design Principles

1. **Consistency**: Matches VS Code design language
2. **Clarity**: Clear labels and icons
3. **Feedback**: Visual feedback for all actions
4. **Accessibility**: Keyboard navigation support
5. **Responsiveness**: Adapts to different sizes

## 🖼️ Icon Legend

| Icon | Meaning |
|------|---------|
| 💬 | Chat/Message |
| 📚 | Knowledge/Documentation |
| 🔍 | Analysis/Search |
| ⚡ | Function |
| 🏛️ | Class |
| 📄 | File |
| 📦 | Module |
| 💡 | Suggestion/Concept |
| ⚠️ | Warning |
| 🐛 | Error/Bug |
| 🚀 | Action/Generate |
| ⚙️ | Settings |
| 🤖 | AI Assistant |
| 👤 | User |

---

**Tip**: Explore the extension by clicking around and trying different features. The UI is designed to be intuitive and self-explanatory!
