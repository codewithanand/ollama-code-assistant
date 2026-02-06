# 🚀 Quick Testing Reference Card

## One-Page Quick Start for Testing

### 🎯 Prerequisites (2 minutes)
```bash
# 1. Check Ollama
ollama list

# 2. Ensure model is installed
ollama pull deepseek-coder:1.3b

# 3. Compile extension
cd d:/AI/ai-agent
npm run compile
```

---

### 🏃 Launch Extension (30 seconds)
1. Open `d:/AI/ai-agent` in VS Code
2. Press **F5**
3. New window opens → Extension Development Host

---

### ✅ Quick Feature Tests (5 minutes)

#### 1️⃣ Chat Test (1 min)
```
Ctrl+Shift+P → "AI Agent: Open Chat"
Type: "Hello, can you help me code?"
Expected: AI responds in 5-10 seconds
```

#### 2️⃣ Code Analysis (1 min)
```
Create test.ts with sample code
Ctrl+Shift+P → "AI Agent: Analyze Current File"
Expected: Analysis panel shows metrics
```

#### 3️⃣ Code Generation (1 min)
```
Ctrl+Shift+P → "AI Agent: Generate Code"
Prompt: "Create a function to sort numbers"
Expected: Code inserted at cursor
```

#### 4️⃣ Code Explanation (1 min)
```
Select some code
Ctrl+Shift+E (or right-click → Explain)
Expected: Explanation panel opens
```

#### 5️⃣ Knowledge Base (1 min)
```
Ctrl+Shift+P → "AI Agent: Build Knowledge Base"
Expected: Knowledge panel populates
```

---

### 🎹 Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+A` | Open Chat |
| `Ctrl+Shift+E` | Explain Code |
| `Ctrl+Shift+P` | Command Palette |
| `F5` | Launch Extension |

---

### 🐛 Quick Troubleshooting

| Problem | Quick Fix |
|---------|-----------|
| No AI response | `ollama list` → Check model |
| Commands missing | Reload: `Ctrl+R` in Dev Host |
| Extension won't load | Check Debug Console |
| Slow responses | Check system resources |

---

### ✅ 30-Second Smoke Test
```
1. Press F5 → New window opens ✓
2. Ctrl+Shift+A → Chat opens ✓
3. Type "Hello" → AI responds ✓
4. Extension works! ✓
```

---

### 📊 Full Test Checklist
- [ ] Chat works
- [ ] Analysis works
- [ ] Generation works
- [ ] Explanation works
- [ ] Refactoring works
- [ ] Knowledge base works
- [ ] Settings accessible
- [ ] Error handling works

---

### 🎯 Success Criteria
✅ All commands visible in palette
✅ AI responds to chat messages
✅ Code analysis shows results
✅ Code generation inserts code
✅ No crashes or errors

---

**For detailed testing:** See [TESTING_GUIDE.md](TESTING_GUIDE.md)

**Ready to test?** Press F5 and start! 🚀
