# 🧪 AI Coding Agent - Testing Guide

## Complete Step-by-Step Testing Instructions

This guide will walk you through testing every feature of the AI Coding Agent extension.

---

## 📋 Pre-Testing Checklist

Before you start testing, ensure the following:

### ✅ Step 1: Verify Ollama is Running

```bash
# Check if Ollama is installed and running
ollama --version

# List installed models
ollama list

# You should see deepseek-coder:1.3b in the list
# If not, install it:
ollama pull deepseek-coder:1.3b
```

**Expected Output**:
```
NAME                    ID              SIZE    MODIFIED
deepseek-coder:1.3b     abc123def       1.3 GB  X days ago
```

### ✅ Step 2: Verify Extension is Compiled

```bash
# Navigate to extension directory
cd d:/AI/ai-agent

# Verify compilation
npm run compile
```

**Expected Output**:
```
> ai-coding-agent@0.0.1 compile
> tsc -p ./

(No errors - compilation successful)
```

### ✅ Step 3: Check File Structure

Ensure these directories exist:
- ✅ `d:/AI/ai-agent/out/` (compiled JavaScript)
- ✅ `d:/AI/ai-agent/node_modules/` (dependencies)
- ✅ `d:/AI/ai-agent/src/` (source code)

---

## 🚀 Part 1: Launching the Extension

### Step 1: Open the Extension Project in VS Code

1. Open VS Code
2. File → Open Folder
3. Select `d:/AI/ai-agent`
4. Wait for VS Code to load the project

### Step 2: Launch Extension Development Host

**Method A: Using F5 Key**
1. Press `F5` on your keyboard
2. Select "VS Code Extension Development" if prompted
3. A new VS Code window will open with the title: **"[Extension Development Host]"**

**Method B: Using Debug Panel**
1. Click the Debug icon in the Activity Bar (left sidebar)
2. Select "Run Extension" from the dropdown
3. Click the green play button (▶️)

**Expected Result**:
- A new VS Code window opens
- Title bar shows: `[Extension Development Host]`
- Original window shows debug console at the bottom

### Step 3: Verify Extension Loaded

In the **Extension Development Host** window:

1. Press `Ctrl+Shift+P` to open Command Palette
2. Type "AI Agent"
3. You should see all extension commands:
   - ✅ AI Agent: Open Chat
   - ✅ AI Agent: Analyze Current File
   - ✅ AI Agent: Analyze Workspace
   - ✅ AI Agent: Generate Code
   - ✅ AI Agent: Explain Selected Code
   - ✅ AI Agent: Refactor Selected Code
   - ✅ AI Agent: Build Knowledge Base
   - ✅ AI Agent: View Knowledge Base
   - ✅ AI Agent: Configure Settings

**✅ PASS**: All commands are visible
**❌ FAIL**: Commands not showing → Check Debug Console for errors

---

## 🧪 Part 2: Testing Core Features

### Test 1: AI Chat Interface

#### Step 1: Open Chat Panel

**Method A: Keyboard Shortcut**
```
Press: Ctrl+Shift+A (Windows/Linux)
       Cmd+Shift+A (Mac)
```

**Method B: Command Palette**
1. Press `Ctrl+Shift+P`
2. Type "AI Agent: Open Chat"
3. Press Enter

**Method C: Activity Bar**
1. Look for the AI Coding Agent icon in the Activity Bar (left sidebar)
2. Click the icon
3. The sidebar should show three panels:
   - 💬 AI Chat
   - 📚 Knowledge Base
   - 🔍 Code Analysis

#### Step 2: Send a Test Message

1. In the chat input box at the bottom, type:
   ```
   Hello! Can you help me with coding?
   ```
2. Press Enter or click "Send"

**Expected Result**:
- ⏳ Brief loading indicator
- 🤖 AI response appears in chat
- Response should be relevant and helpful

**Example Response**:
```
🤖 AI Assistant:
Hello! Yes, I'd be happy to help you with coding. I can assist with:
- Explaining code
- Generating code snippets
- Debugging issues
- Refactoring code
- And much more!

What would you like help with?
```

**✅ PASS**: AI responds within 5-10 seconds
**❌ FAIL**: No response or error → Check:
- Ollama is running: `ollama list`
- Model is installed: `ollama pull deepseek-coder:1.3b`
- Check Debug Console for errors

#### Step 3: Test Conversation History

1. Send another message:
   ```
   What programming languages do you support?
   ```
2. Verify the previous message is still visible
3. AI should respond contextually

**✅ PASS**: Both messages visible, AI responds
**❌ FAIL**: Messages disappear → Report bug

#### Step 4: Test Clear Chat

1. Click the "Clear" button
2. Verify all messages are removed
3. Empty state should show with suggestions

**✅ PASS**: Chat cleared, suggestions visible
**❌ FAIL**: Messages remain → Report bug

---

### Test 2: Code Analysis

#### Step 1: Create a Test File

1. In Extension Development Host, create a new file:
   - Press `Ctrl+N`
   - Save as `test.ts` (TypeScript file)
   
2. Add this sample code:
   ```typescript
   function calculateSum(a: number, b: number): number {
       return a + b;
   }

   class Calculator {
       multiply(x: number, y: number): number {
           return x * y;
       }
       
       divide(x: number, y: number): number {
           return x / y; // Potential division by zero!
       }
   }

   const result = calculateSum(5, 10);
   console.log(result);
   ```

#### Step 2: Analyze the File

1. With `test.ts` open, press `Ctrl+Shift+P`
2. Type "AI Agent: Analyze Current File"
3. Press Enter

**Expected Result**:
- ⏳ Progress notification: "Analyzing code..."
- ✅ Success notification: "Code analysis complete!"
- 📊 Analysis panel updates with results

#### Step 3: Review Analysis Results

Click on the "Code Analysis" panel in the sidebar.

**Check for**:
1. **File Information**:
   - ✅ File Name: test.ts
   - ✅ Language: typescript
   - ✅ Lines of Code: ~15
   - ✅ Complexity: LOW or MEDIUM

2. **Metrics**:
   - ✅ Functions: 3
   - ✅ Classes: 1
   - ✅ Imports: 0
   - ✅ Comments: 1

3. **Issues** (may vary):
   - ⚠️ Warning: Division by zero not handled
   - ℹ️ Info: Consider adding error handling

4. **Suggestions**:
   - 💡 Add input validation
   - 💡 Add JSDoc comments
   - 💡 Handle edge cases

**✅ PASS**: Analysis shows reasonable results
**❌ FAIL**: No analysis or errors → Check Debug Console

---

### Test 3: Code Generation

#### Step 1: Generate Code

1. Open `test.ts` or create a new file
2. Place cursor on a blank line
3. Press `Ctrl+Shift+P`
4. Type "AI Agent: Generate Code"
5. Press Enter

#### Step 2: Enter Prompt

When prompted, type:
```
Create a function to sort an array of numbers in ascending order
```

**Expected Result**:
- ⏳ Progress: "Generating code..."
- ✨ Code appears at cursor position

**Example Generated Code**:
```typescript
function sortNumbers(numbers: number[]): number[] {
    return numbers.sort((a, b) => a - b);
}
```

**✅ PASS**: Code generated and inserted
**❌ FAIL**: No code or error → Check Ollama connection

#### Step 3: Test Different Prompts

Try these prompts:
1. `Create a class for managing a todo list`
2. `Write a function to validate email addresses`
3. `Generate a TypeScript interface for a user object`

**✅ PASS**: All prompts generate relevant code
**❌ FAIL**: Irrelevant or no code → Model may need adjustment

---

### Test 4: Code Explanation

#### Step 1: Select Code

In your `test.ts` file, select this code:
```typescript
class Calculator {
    multiply(x: number, y: number): number {
        return x * y;
    }
}
```

#### Step 2: Explain Code

**Method A: Keyboard Shortcut**
```
Press: Ctrl+Shift+E
```

**Method B: Context Menu**
1. Right-click on selected code
2. Select "AI Agent: Explain Selected Code"

**Expected Result**:
- ⏳ Progress: "Explaining code..."
- 📄 New panel opens with explanation

**Example Explanation**:
```
Selected Code:
class Calculator {
    multiply(x: number, y: number): number {
        return x * y;
    }
}

Explanation:
This code defines a Calculator class with a multiply method.
The method takes two parameters (x and y) of type number and
returns their product. This is a simple implementation of
multiplication functionality that can be reused throughout
your application.
```

**✅ PASS**: Explanation is clear and accurate
**❌ FAIL**: No explanation → Check selection and Ollama

---

### Test 5: Code Refactoring

#### Step 1: Select Code to Refactor

Select this code:
```typescript
function divide(x: number, y: number): number {
    return x / y;
}
```

#### Step 2: Request Refactoring

1. Right-click → "AI Agent: Refactor Selected Code"
2. When prompted, enter:
   ```
   Add error handling for division by zero
   ```

**Expected Result**:
- ⏳ Progress: "Refactoring code..."
- ✨ Code is replaced with refactored version

**Example Refactored Code**:
```typescript
function divide(x: number, y: number): number {
    if (y === 0) {
        throw new Error('Division by zero is not allowed');
    }
    return x / y;
}
```

**✅ PASS**: Code refactored with error handling
**❌ FAIL**: No changes → Check prompt clarity

---

### Test 6: Knowledge Base

#### Step 1: Create a Test Project

1. In Extension Development Host, create a new folder structure:
   ```
   test-project/
   ├── src/
   │   ├── utils.ts
   │   ├── models.ts
   │   └── services.ts
   └── index.ts
   ```

2. Add some sample code to each file

**Example `utils.ts`**:
```typescript
export function formatDate(date: Date): string {
    return date.toISOString();
}

export class Logger {
    log(message: string): void {
        console.log(message);
    }
}
```

#### Step 2: Build Knowledge Base

1. Press `Ctrl+Shift+P`
2. Type "AI Agent: Build Knowledge Base"
3. Press Enter

**Expected Result**:
- ⏳ Progress: "Building knowledge base..."
- 📊 Progress shows file count: "Processing utils.ts (1/4)"
- ✅ Success: "Knowledge base built successfully!"

#### Step 3: View Knowledge Base

1. Click "Knowledge Base" panel in sidebar
2. Verify the statistics:
   - ✅ Total Items: > 0
   - ✅ Files: 4
   - ✅ Functions: Shows count
   - ✅ Classes: Shows count
   - ✅ Languages: typescript

#### Step 4: Search Knowledge

1. In the search box, type: `Logger`
2. Verify search results show the Logger class

**✅ PASS**: Knowledge base built and searchable
**❌ FAIL**: No items → Check workspace folder

#### Step 5: Filter Knowledge

1. Click filter buttons:
   - "Files" → Shows only files
   - "Functions" → Shows only functions
   - "Classes" → Shows only classes
   - "All" → Shows everything

**✅ PASS**: Filters work correctly
**❌ FAIL**: Filters don't work → Report bug

---

### Test 7: Workspace Analysis

#### Step 1: Analyze Workspace

1. With test-project open, press `Ctrl+Shift+P`
2. Type "AI Agent: Analyze Workspace"
3. Press Enter

**Expected Result**:
- ⏳ Progress: "Analyzing workspace..."
- 📊 Shows progress for each file
- ✅ Success: "Workspace analysis complete!"

#### Step 2: Review Workspace Analysis

Check Analysis panel for:
- ✅ File Name: "Workspace Analysis"
- ✅ Total lines across all files
- ✅ Total functions count
- ✅ Total classes count
- ✅ Combined issues and suggestions

**✅ PASS**: Workspace analyzed successfully
**❌ FAIL**: Analysis fails → Check file permissions

---

## 🔧 Part 3: Testing Configuration

### Test 8: Extension Settings

#### Step 1: Open Settings

1. Press `Ctrl+Shift+P`
2. Type "AI Agent: Configure Settings"
3. Press Enter

**Expected Result**:
- ⚙️ Settings page opens
- Shows "AI Coding Agent" settings

#### Step 2: Verify Default Settings

Check these settings exist:
- ✅ Ollama Url: `http://localhost:11434`
- ✅ Model Name: `deepseek-coder:1.3b`
- ✅ Temperature: `0.7`
- ✅ Max Tokens: `2048`
- ✅ Auto Analyze: `false`
- ✅ Knowledge Base Path: `.ai-agent/knowledge`

#### Step 3: Test Setting Changes

1. Change Temperature to `0.5`
2. Send a chat message
3. Verify AI responds (may be more focused)

4. Change Temperature to `0.9`
5. Send another message
6. Verify AI responds (may be more creative)

**✅ PASS**: Settings can be changed and affect behavior
**❌ FAIL**: Changes don't apply → Reload window

---

## 🎯 Part 4: Edge Cases & Error Handling

### Test 9: Ollama Connection Issues

#### Step 1: Stop Ollama

```bash
# Stop Ollama service (method varies by OS)
# On Windows: Close Ollama application
# On Linux/Mac: pkill ollama
```

#### Step 2: Try to Use Extension

1. Open chat
2. Send a message

**Expected Result**:
- ❌ Error message: "Failed to generate response: ..."
- Error is user-friendly, not a crash

**✅ PASS**: Graceful error handling
**❌ FAIL**: Extension crashes → Report bug

#### Step 3: Restart Ollama

```bash
ollama serve
```

Verify extension works again.

---

### Test 10: Empty/Invalid Inputs

#### Test 10.1: Empty Chat Message

1. Open chat
2. Try to send empty message
3. Verify nothing happens (no error)

**✅ PASS**: Empty messages ignored
**❌ FAIL**: Error shown → Minor issue

#### Test 10.2: No Code Selected

1. Don't select any code
2. Try "Explain Selected Code"

**Expected Result**:
- ⚠️ Warning: "Please select code to explain"

**✅ PASS**: Helpful warning shown
**❌ FAIL**: Crashes or unclear error → Report bug

#### Test 10.3: No Active Editor

1. Close all editor tabs
2. Try "Analyze Current File"

**Expected Result**:
- ⚠️ Warning: "No active editor found"

**✅ PASS**: Helpful warning shown
**❌ FAIL**: Crashes → Report bug

---

## 📊 Part 5: Performance Testing

### Test 11: Response Times

Measure response times for different operations:

| Operation | Expected Time | Actual Time | Status |
|-----------|---------------|-------------|--------|
| Chat message | 2-10 seconds | _____ | ⬜ |
| Code analysis | 3-15 seconds | _____ | ⬜ |
| Code generation | 3-10 seconds | _____ | ⬜ |
| Code explanation | 2-8 seconds | _____ | ⬜ |
| Knowledge base build | 5-30 seconds | _____ | ⬜ |

**✅ PASS**: All operations complete within expected time
**❌ FAIL**: Operations timeout → Check system resources

---

### Test 12: Large Files

#### Step 1: Create Large File

Create a file with 500+ lines of code.

#### Step 2: Analyze Large File

1. Run "Analyze Current File"
2. Verify it completes (may take longer)

**Expected Result**:
- ✅ Analysis completes
- ⚠️ Code may be truncated at 3000 characters (by design)

**✅ PASS**: Large files handled gracefully
**❌ FAIL**: Crashes or hangs → Report bug

---

## 🐛 Part 6: Debugging & Troubleshooting

### Checking Debug Console

In the **original VS Code window** (not Extension Development Host):

1. View → Output
2. Select "Extension Host" from dropdown
3. Look for errors or warnings

**Common Messages**:
- ✅ "AI Coding Agent is now active!" → Extension loaded
- ⚠️ "Failed to connect to Ollama" → Check Ollama
- ❌ "Error: ..." → Check specific error

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Commands not showing | Reload window (Ctrl+R in Dev Host) |
| No AI responses | Check Ollama: `ollama list` |
| Slow responses | Check system resources, try smaller model |
| Extension won't load | Check Debug Console for errors |
| Knowledge base empty | Ensure workspace folder is open |

---

## ✅ Testing Checklist Summary

Use this checklist to track your testing progress:

### Core Features
- [ ] Extension loads successfully
- [ ] All commands visible in Command Palette
- [ ] AI Chat works
- [ ] Code analysis works
- [ ] Code generation works
- [ ] Code explanation works
- [ ] Code refactoring works
- [ ] Knowledge base builds
- [ ] Knowledge base search works
- [ ] Workspace analysis works

### UI/UX
- [ ] Sidebar panels visible
- [ ] Chat interface responsive
- [ ] Analysis panel updates
- [ ] Knowledge panel updates
- [ ] Progress notifications show
- [ ] Success messages show
- [ ] Error messages are clear

### Configuration
- [ ] Settings accessible
- [ ] Settings changes apply
- [ ] Keyboard shortcuts work
- [ ] Context menu items work

### Error Handling
- [ ] Ollama disconnection handled
- [ ] Empty inputs handled
- [ ] No active editor handled
- [ ] Large files handled
- [ ] Invalid prompts handled

### Performance
- [ ] Responses within acceptable time
- [ ] No memory leaks (long session)
- [ ] Multiple operations work
- [ ] Extension doesn't slow VS Code

---

## 🎉 Testing Complete!

If all tests pass, your AI Coding Agent extension is working perfectly! 🚀

### Next Steps

1. **Use it daily** to find edge cases
2. **Gather feedback** from other users
3. **Report bugs** you find
4. **Suggest improvements**
5. **Contribute** to the project

---

## 📝 Test Report Template

After testing, fill out this report:

```
AI Coding Agent - Test Report
Date: ___________
Tester: ___________
VS Code Version: ___________
Ollama Version: ___________
Model: deepseek-coder:1.3b

RESULTS:
✅ Passed: ___ / 12 tests
⚠️ Warnings: ___ issues
❌ Failed: ___ tests

NOTES:
_________________________________
_________________________________
_________________________________

RECOMMENDATIONS:
_________________________________
_________________________________
_________________________________
```

---

**Happy Testing! 🧪**

For issues or questions, check the Debug Console or review the documentation.
