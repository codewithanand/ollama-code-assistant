# 🔄 Testing Flowchart

## Visual Testing Flow for AI Coding Agent

```
┌─────────────────────────────────────────────────────────────┐
│                    START TESTING                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: Pre-Flight Checks                                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ☐ Ollama running? → ollama list                      │   │
│  │ ☐ Model installed? → deepseek-coder:1.3b present    │   │
│  │ ☐ Extension compiled? → npm run compile             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: Launch Extension                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. Open d:/AI/ai-agent in VS Code                   │   │
│  │ 2. Press F5                                          │   │
│  │ 3. Wait for Extension Development Host window       │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
                 ┌────┴────┐
                 │ Success? │
                 └────┬────┘
                      │
           ┌──────────┴──────────┐
           │                     │
          YES                   NO
           │                     │
           ▼                     ▼
    ┌──────────┐         ┌─────────────┐
    │ Continue │         │ Check Debug │
    │ Testing  │         │ Console     │
    └────┬─────┘         └─────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: Test Core Features                                 │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 1: AI Chat                                   │     │
│  │  ├─ Ctrl+Shift+A → Open chat                       │     │
│  │  ├─ Send: "Hello"                                  │     │
│  │  └─ ✓ AI responds in 5-10 sec                      │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 2: Code Analysis                             │     │
│  │  ├─ Create test.ts                                 │     │
│  │  ├─ Add sample code                                │     │
│  │  ├─ Run "Analyze Current File"                     │     │
│  │  └─ ✓ Analysis panel shows results                 │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 3: Code Generation                           │     │
│  │  ├─ Run "Generate Code"                            │     │
│  │  ├─ Prompt: "Sort function"                        │     │
│  │  └─ ✓ Code inserted                                │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 4: Code Explanation                          │     │
│  │  ├─ Select code                                    │     │
│  │  ├─ Ctrl+Shift+E                                   │     │
│  │  └─ ✓ Explanation panel opens                      │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 5: Knowledge Base                            │     │
│  │  ├─ Run "Build Knowledge Base"                     │     │
│  │  ├─ Wait for completion                            │     │
│  │  └─ ✓ Knowledge panel populated                    │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
                 ┌────┴────┐
                 │All Pass?│
                 └────┬────┘
                      │
           ┌──────────┴──────────┐
           │                     │
          YES                   NO
           │                     │
           ▼                     ▼
    ┌──────────┐         ┌─────────────┐
    │ Advanced │         │  Document   │
    │ Testing  │         │  Failures   │
    └────┬─────┘         └─────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 4: Advanced Tests                                     │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 6: Refactoring                               │     │
│  │  └─ ✓ Code refactored with instructions            │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 7: Workspace Analysis                        │     │
│  │  └─ ✓ Multiple files analyzed                      │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 8: Settings                                  │     │
│  │  └─ ✓ Configuration changes apply                  │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 5: Error Handling Tests                               │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 9: Ollama Disconnection                      │     │
│  │  ├─ Stop Ollama                                    │     │
│  │  ├─ Try to use extension                           │     │
│  │  └─ ✓ Graceful error message                       │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 10: Invalid Inputs                           │     │
│  │  ├─ Empty messages                                 │     │
│  │  ├─ No selection                                   │     │
│  │  └─ ✓ Handled gracefully                           │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 6: Performance Tests                                  │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 11: Response Times                           │     │
│  │  └─ ✓ All operations < 15 seconds                  │     │
│  └────────────────────────────────────────────────────┘     │
│           │                                                  │
│           ▼                                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │  TEST 12: Large Files                              │     │
│  │  └─ ✓ 500+ line files handled                      │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
                 ┌────┴────┐
                 │All Pass?│
                 └────┬────┘
                      │
           ┌──────────┴──────────┐
           │                     │
          YES                   NO
           │                     │
           ▼                     ▼
    ┌──────────┐         ┌─────────────┐
    │ SUCCESS! │         │   Debug &   │
    │    🎉    │         │   Fix       │
    └────┬─────┘         └─────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────┐
│  FINAL STEP: Documentation                                  │
│                                                              │
│  ┌────────────────────────────────────────────────────┐     │
│  │  ✓ Fill out test report                           │     │
│  │  ✓ Document any issues found                      │     │
│  │  ✓ Note performance metrics                       │     │
│  │  ✓ List improvement suggestions                   │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              TESTING COMPLETE! 🎊                           │
│                                                              │
│  Extension is ready for:                                    │
│  ✓ Daily use                                                │
│  ✓ User feedback                                            │
│  ✓ Production deployment                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Quick Decision Tree

```
                    Extension Not Loading?
                           │
              ┌────────────┴────────────┐
              │                         │
        Check Debug Console      Reload Window (Ctrl+R)
              │                         │
              ▼                         ▼
        Look for errors           Still not working?
              │                         │
              ▼                         ▼
        Fix errors              Recompile: npm run compile


                    AI Not Responding?
                           │
              ┌────────────┴────────────┐
              │                         │
        Check Ollama Running      Check Model Installed
              │                         │
              ▼                         ▼
        ollama list              ollama pull deepseek-coder:1.3b
              │                         │
              ▼                         ▼
        Restart if needed         Try again


                    Slow Performance?
                           │
              ┌────────────┴────────────┐
              │                         │
        Check System Resources    Try Smaller Model
              │                         │
              ▼                         ▼
        Close other apps          Reduce maxTokens
              │                         │
              ▼                         ▼
        Monitor CPU/RAM           Adjust temperature
```

---

## Testing Priority Matrix

```
┌─────────────────────────────────────────────────────┐
│  HIGH PRIORITY (Must Pass)                          │
│  ┌───────────────────────────────────────────────┐  │
│  │ ✓ Extension loads                             │  │
│  │ ✓ Chat works                                  │  │
│  │ ✓ Code analysis works                         │  │
│  │ ✓ No crashes                                  │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  MEDIUM PRIORITY (Should Pass)                      │
│  ┌───────────────────────────────────────────────┐  │
│  │ ✓ Code generation works                       │  │
│  │ ✓ Knowledge base builds                       │  │
│  │ ✓ Settings accessible                         │  │
│  │ ✓ Error handling works                        │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  LOW PRIORITY (Nice to Have)                        │
│  ┌───────────────────────────────────────────────┐  │
│  │ ✓ Fast performance                            │  │
│  │ ✓ Advanced features work                      │  │
│  │ ✓ UI polish                                   │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## Time Estimates

| Test Phase | Estimated Time | Priority |
|------------|----------------|----------|
| Pre-flight checks | 2 minutes | HIGH |
| Launch extension | 30 seconds | HIGH |
| Core features (5 tests) | 5 minutes | HIGH |
| Advanced tests (3 tests) | 3 minutes | MEDIUM |
| Error handling (2 tests) | 2 minutes | MEDIUM |
| Performance tests (2 tests) | 2 minutes | LOW |
| **TOTAL** | **~15 minutes** | - |

---

**Quick Start**: Follow the flowchart from top to bottom for systematic testing!

**For Details**: See [TESTING_GUIDE.md](TESTING_GUIDE.md)
