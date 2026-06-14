# Hot100 速通教学系统 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个三栏布局的交互式算法教学系统，覆盖 LeetCode Hot 100 全部题目，支持在线编码、自动判题、AI 教学引导。

**Architecture:** 纯前端 SPA（index.html）+ Monaco Editor CDN + Web Worker 判题沙箱 + Vercel Serverless AI 分析函数。代码在浏览器内执行判题，失败时调用远端 AI 做代码逻辑分析。

**Tech Stack:** HTML/CSS/JS, Monaco Editor (CDN), marked.js (CDN), highlight.js (CDN), Web Worker, Vercel Functions + Anthropic API

---

## 文件结构图

```
hot100速成/
├── index.html                    # 主 SPA 入口
├── assets/
│   ├── css/
│   │   └── style.css             # Dark Tech 主题
│   └── js/
│       ├── app.js                # 主应用：路由、状态、UI 协调
│       ├── chapters.js           # 章节索引数据（静态 JSON 内联）
│       ├── judge-worker.js       # Web Worker：沙箱执行判题
│       ├── judge.js              # 判题引擎主线程 API
│       ├── editor.js             # Monaco Editor 封装
│       ├── ai-tutor.js           # AI 分析调用 + 三级反馈渲染
│       ├── storage.js            # localStorage 进度持久化
│       └── markdown.js           # MD 渲染（marked.js 封装）
├── content/
│   ├── chapters.json             # 全16章元数据
│   ├── 01-hash/
│   │   ├── intro.md
│   │   ├── 01-two-sum.md
│   │   ├── 02-group-anagrams.md
│   │   ├── 03-longest-consecutive.md
│   │   └── quiz.json
│   ├── ...                       # 02-16 同理
├── api/
│   └── analyze.js                # Vercel Function: AI 代码分析
├── scripts/
│   └── build.py                  # MD → 独立 HTML 构建脚本
└── output/
    ├── md/                       # 完整 MD 教程
    └── html/                     # 独立 HTML 教程
```

---

## Phase 1: 基础设施 — 单文件 MVP

### Task 1: 创建主 HTML 骨架 + Dark Tech 主题 CSS

**Files:**
- Create: `assets/css/style.css`
- Create: `index.html`（包含完整三栏布局骨架）

- [ ] **Step 1: 编写 style.css — Dark Tech 主题变量和基础样式**

```css
/* assets/css/style.css */
:root {
  --bg-primary: #0a0e27;
  --bg-secondary: #0f172a;
  --bg-code: #020617;
  --bg-card: #1e293b;
  --text-primary: #e2e8f0;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --accent-blue: #38bdf8;
  --accent-green: #34d399;
  --accent-amber: #f59e0b;
  --accent-red: #ef4444;
  --accent-purple: #a78bfa;
  --border: #1e293b;
  --radius: 8px;
  --font-mono: 'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace;
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-sans);
  height: 100vh;
  overflow: hidden;
}

/* 三栏布局 */
.app-container {
  display: flex;
  height: 100vh;
}

.panel {
  height: 100vh;
  overflow-y: auto;
  border-right: 1px solid var(--border);
}

.panel-left {
  width: 25%;
  background: var(--bg-secondary);
}

.panel-center {
  width: 40%;
  display: flex;
  flex-direction: column;
}

.panel-right {
  width: 35%;
  background: var(--bg-secondary);
}

/* 顶部导航栏 */
.topbar {
  height: 48px;
  background: var(--bg-code);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 12px;
}

.topbar-title {
  font-weight: 700;
  font-size: 14px;
  color: var(--accent-blue);
}

.topbar-select {
  background: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 13px;
  cursor: pointer;
}

/* 题目描述区 */
.problem-content {
  padding: 16px;
  font-size: 14px;
  line-height: 1.7;
}

.problem-content h2 { font-size: 20px; margin-bottom: 8px; }
.problem-content h3 { font-size: 15px; margin: 16px 0 8px; color: var(--accent-blue); }
.problem-content code {
  background: var(--bg-code);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: var(--font-mono);
  font-size: 13px;
}
.problem-content pre {
  background: var(--bg-code);
  padding: 12px;
  border-radius: var(--radius);
  overflow-x: auto;
  margin: 8px 0;
  border: 1px solid var(--border);
}

/* 编辑器区 */
.editor-header {
  height: 36px;
  background: var(--bg-card);
  display: flex;
  align-items: center;
  padding: 0 12px;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
}

.editor-lang {
  font-size: 12px;
  color: var(--text-muted);
}

.btn {
  padding: 6px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.btn-run {
  background: var(--accent-blue);
  color: #000;
}

.btn-submit {
  background: var(--accent-green);
  color: #000;
}

.btn-reset {
  background: var(--bg-card);
  color: var(--text-secondary);
  border: 1px solid var(--border);
}

.btn:hover { opacity: 0.85; }

.editor-container {
  flex: 1;
  min-height: 0;
}

/* 结果区 */
.result-panel {
  padding: 12px;
}

.result-status {
  padding: 10px 12px;
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: 13px;
  margin-bottom: 12px;
}

.result-pass {
  background: rgba(52, 211, 153, 0.1);
  border: 1px solid rgba(52, 211, 153, 0.3);
  color: var(--accent-green);
}

.result-fail {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  color: var(--accent-red);
}

/* AI 教学区 */
.tutor-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 12px;
  margin-bottom: 8px;
}

.tutor-card h4 {
  font-size: 13px;
  margin-bottom: 6px;
  color: var(--accent-amber);
}

.tutor-code-block {
  background: var(--bg-code);
  padding: 10px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 12px;
  white-space: pre-wrap;
  border-left: 3px solid var(--accent-blue);
  margin: 8px 0;
}

/* 进度条 */
.progress-bar {
  height: 4px;
  background: var(--border);
  border-radius: 2px;
  margin: 8px 0;
}

.progress-fill {
  height: 100%;
  background: var(--accent-green);
  border-radius: 2px;
  transition: width 0.3s;
}

/* 难度标签 */
.tag-easy { color: var(--accent-green); }
.tag-medium { color: var(--accent-amber); }
.tag-hard { color: var(--accent-red); }

/* 滚动条 */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: var(--bg-primary); }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
```

- [ ] **Step 2: 编写 index.html — 三栏布局骨架**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hot100 速通 — 算法教学系统</title>
  <link rel="stylesheet" href="assets/css/style.css">
  <!-- Monaco Editor -->
  <link rel="stylesheet" data-name="vs/editor/editor.main" href="https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/editor/editor.main.css">
  <!-- marked.js for MD rendering -->
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <!-- highlight.js for code blocks -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/atom-one-dark.min.css">
  <script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js"></script>
</head>
<body>
  <div class="app-container">
    <!-- 左栏：题目 + 章节导航 -->
    <div class="panel panel-left" id="panel-left">
      <div class="topbar">
        <span class="topbar-title">📘 Hot100</span>
        <select class="topbar-select" id="chapter-select">
          <option value="">加载中...</option>
        </select>
      </div>
      <div class="problem-content" id="problem-content">
        <p style="color: var(--text-muted); text-align: center; margin-top: 40px;">
          选择一个题目开始学习
        </p>
      </div>
    </div>

    <!-- 中栏：代码编辑器 -->
    <div class="panel panel-center">
      <div class="topbar">
        <span class="topbar-title" id="current-problem">选择题目</span>
        <div style="display: flex; gap: 8px; margin-left: auto;">
          <button class="btn btn-reset" onclick="resetCode()">↺ 重置</button>
          <button class="btn btn-run" onclick="runCode()">▶ 运行</button>
          <button class="btn btn-submit" onclick="submitCode()">✓ 提交</button>
        </div>
      </div>
      <div class="editor-container" id="editor-container"></div>
    </div>

    <!-- 右栏：结果 + AI 教学 -->
    <div class="panel panel-right" id="panel-right">
      <div class="topbar">
        <span class="topbar-title">📊 结果 & 指导</span>
      </div>
      <div style="padding: 12px;" id="result-area">
        <p style="color: var(--text-muted); text-align: center; margin-top: 40px;">
          提交代码后查看测试结果
        </p>
      </div>
    </div>
  </div>

  <!-- JS 模块 -->
  <script src="assets/js/chapters.js"></script>
  <script src="assets/js/storage.js"></script>
  <script src="assets/js/judge.js"></script>
  <script src="assets/js/editor.js"></script>
  <script src="assets/js/markdown.js"></script>
  <script src="assets/js/ai-tutor.js"></script>
  <script src="assets/js/app.js"></script>
</body>
</html>
```

- [ ] **Step 3: 打开 index.html 验证三栏布局渲染**

在浏览器打开 `index.html`，确认：
- 三栏正确显示（25%/40%/35%）
- 顶栏按钮可见
- 配色为 Dark Tech 深蓝黑风格

---

### Task 2: 创建核心 JS 模块

**Files:**
- Create: `assets/js/storage.js`
- Create: `assets/js/chapters.js`
- Create: `assets/js/markdown.js`
- Create: `assets/js/editor.js`

- [ ] **Step 1: storage.js — localStorage 进度管理**

```javascript
// assets/js/storage.js
const Storage = {
  KEY: 'hot100_progress',

  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {};
    } catch {
      return {};
    }
  },

  markCompleted(problemId, success) {
    const p = this.getProgress();
    p[problemId] = { completed: success, time: Date.now() };
    localStorage.setItem(this.KEY, JSON.stringify(p));
  },

  isCompleted(problemId) {
    return !!this.getProgress()[problemId]?.completed;
  },

  getStats() {
    const p = this.getProgress();
    const completed = Object.values(p).filter(v => v.completed).length;
    return { completed, total: 80, percent: Math.round((completed / 80) * 100) };
  }
};
```

- [ ] **Step 2: chapters.js — 章节和题目索引**

```javascript
// assets/js/chapters.js
const CHAPTERS = [
  { id: '01-hash', title: '哈希 (Hash)', count: 3, problems: [
    { id: 'two-sum', title: '两数之和', difficulty: 'easy', file: 'content/01-hash/01-two-sum.md' },
    { id: 'group-anagrams', title: '字母异位词分组', difficulty: 'medium', file: 'content/01-hash/02-group-anagrams.md' },
    { id: 'longest-consecutive', title: '最长连续序列', difficulty: 'medium', file: 'content/01-hash/03-longest-consecutive.md' },
  ]},
  { id: '02-two-pointers', title: '双指针 (Two Pointers)', count: 4, problems: [
    { id: 'move-zeroes', title: '移动零', difficulty: 'easy', file: 'content/02-two-pointers/01-move-zeroes.md' },
    { id: 'container-with-most-water', title: '盛最多水的容器', difficulty: 'medium', file: 'content/02-two-pointers/02-container-with-most-water.md' },
    { id: 'three-sum', title: '三数之和', difficulty: 'medium', file: 'content/02-two-pointers/03-three-sum.md' },
    { id: 'trapping-rain-water', title: '接雨水', difficulty: 'hard', file: 'content/02-two-pointers/04-trapping-rain-water.md' },
  ]},
  // 后续章节在 Task 10-14 中补充完整
];

function getProblemById(id) {
  for (const ch of CHAPTERS) {
    for (const p of ch.problems) {
      if (p.id === id) return p;
    }
  }
  return null;
}
```

- [ ] **Step 3: markdown.js — MD 加载与渲染**

```javascript
// assets/js/markdown.js
const MarkdownRenderer = {
  async loadProblem(filePath) {
    try {
      const resp = await fetch(filePath);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const raw = await resp.text();
      return this.parseFrontmatter(raw);
    } catch (e) {
      console.error('Failed to load problem:', e);
      return { error: e.message };
    }
  },

  parseFrontmatter(raw) {
    const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) return { body: marked.parse(raw), meta: {} };
    
    const meta = {};
    match[1].split('\n').forEach(line => {
      const [key, ...rest] = line.split(':');
      if (key && rest.length) {
        let val = rest.join(':').trim();
        try { val = JSON.parse(val); } catch {}
        meta[key.trim()] = val;
      }
    });

    const body = marked.parse(match[2]);
    return { meta, body };
  },

  renderTo(html, container) {
    container.innerHTML = html;
    // 代码块语法高亮
    container.querySelectorAll('pre code').forEach(block => {
      hljs.highlightElement(block);
    });
  }
};
```

- [ ] **Step 4: editor.js — Monaco Editor 封装**

```javascript
// assets/js/editor.js
let monacoEditor = null;

const Editor = {
  async init(container) {
    require.config({
      paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }
    });

    return new Promise((resolve) => {
      require(['vs/editor/editor.main'], () => {
        monaco.editor.defineTheme('dark-tech', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
            { token: 'keyword', foreground: '38bdf8' },
            { token: 'string', foreground: '34d399' },
            { token: 'number', foreground: 'f59e0b' },
            { token: 'type', foreground: 'a78bfa' },
            { token: 'function', foreground: '38bdf8' },
          ],
          colors: {
            'editor.background': '#020617',
            'editor.foreground': '#e2e8f0',
            'editor.lineHighlightBackground': '#0f172a',
            'editor.selectionBackground': '#1e3a5f',
            'editor.inactiveSelectionBackground': '#1e293b',
          }
        });

        monacoEditor = monaco.editor.create(container, {
          value: '// 选择一个题目开始\nfunction solution() {\n  \n}',
          language: 'javascript',
          theme: 'dark-tech',
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Cascadia Code', monospace",
          minimap: { enabled: false },
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
        });

        resolve(monacoEditor);
      });
    });
  },

  getValue() {
    return monacoEditor ? monacoEditor.getValue() : '';
  },

  setValue(code) {
    if (monacoEditor) monacoEditor.setValue(code);
  },

  getLanguage() {
    return monacoEditor ? monacoEditor.getModel().getLanguageId() : 'javascript';
  }
};
```

- [ ] **Step 5: 在浏览器打开 index.html，检查控制台无 JS 报错**

预期：Monaco Editor 初始化成功，显示默认代码。

---

### Task 3: 判题引擎 (Web Worker + 主线程 API)

**Files:**
- Create: `assets/js/judge-worker.js`
- Create: `assets/js/judge.js`

- [ ] **Step 1: judge-worker.js — Web Worker 沙箱执行**

```javascript
// assets/js/judge-worker.js
// 在 Web Worker 中执行用户代码，实现隔离和超时控制

self.onmessage = function(e) {
  const { code, testCases, timeout } = e.data;
  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      const result = executeWithTimeout(code, tc.input, timeout);
      results.push({
        index: i,
        passed: deepEqual(result, tc.expected),
        input: tc.input,
        expected: tc.expected,
        actual: result,
        error: null
      });
      // 遇到失败就停止
      if (!results[results.length - 1].passed) break;
    } catch (err) {
      results.push({
        index: i,
        passed: false,
        input: tc.input,
        expected: tc.expected,
        actual: null,
        error: err.message
      });
      break;
    }
  }

  self.postMessage({ results });
};

function executeWithTimeout(code, input, timeoutMs) {
  // 构造执行函数：将用户代码包装，暴露参数
  const wrappedCode = `
    "use strict";
    ${code}
    return solution(${JSON.stringify(input).slice(1, -1)});
  `;

  const fn = new Function(wrappedCode);
  const start = performance.now();
  const result = fn();
  const elapsed = performance.now() - start;

  if (elapsed > timeoutMs) {
    throw new Error(`执行超时：${elapsed.toFixed(0)}ms（限制 ${timeoutMs}ms）`);
  }

  return result;
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
```

- [ ] **Step 2: judge.js — 主线程判题 API**

```javascript
// assets/js/judge.js
const Judge = {
  _worker: null,

  _getWorker() {
    if (!this._worker) {
      this._worker = new Worker('assets/js/judge-worker.js');
    }
    return this._worker;
  },

  run(code, testCases, timeoutMs = 2000) {
    return new Promise((resolve) => {
      const worker = this._getWorker();
      
      const timeout = setTimeout(() => {
        resolve({
          results: [{
            index: 0, passed: false,
            input: null, expected: null, actual: null,
            error: `全局超时：代码执行超过 ${timeoutMs}ms`
          }]
        });
      }, timeoutMs + 500);

      worker.onmessage = (e) => {
        clearTimeout(timeout);
        resolve(e.data);
      };

      worker.postMessage({ code, testCases, timeout: timeoutMs });
    });
  },

  reset() {
    if (this._worker) {
      this._worker.terminate();
      this._worker = null;
    }
  }
};
```

- [ ] **Step 3: 手动测试判题引擎**

在浏览器控制台执行：
```javascript
const code = `function solution(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const c = target - nums[i];
    if (map.has(c)) return [map.get(c), i];
    map.set(nums[i], i);
  }
  return [];
}`;
const tests = [
  { input: [[2,7,11,15], 9], expected: [0,1] },
  { input: [[3,2,4], 6], expected: [1,2] },
];
Judge.run(code, tests).then(r => console.log(r));
```
预期输出：`{ results: [{ index: 0, passed: true }, { index: 1, passed: true }] }`

---

### Task 4: 主应用逻辑 — 题目加载 + 判题流程

**Files:**
- Create: `assets/js/app.js`
- Create: `assets/js/ai-tutor.js`

- [ ] **Step 1: ai-tutor.js — AI 分析模块（先创建占位，Phase 3 实现）**

```javascript
// assets/js/ai-tutor.js
const AITutor = {
  API_URL: '/api/analyze',  // Vercel Function URL (Phase 3 配置)

  async analyze(code, problemMeta, testResults) {
    const failedTests = testResults.filter(r => !r.passed);

    // 如果全部通过，不需要分析
    if (failedTests.length === 0) {
      return { level: 'pass', message: '🎉 全部测试通过！做得很好！' };
    }

    const firstFail = failedTests[0];

    // Level 1: 直接显示测试失败信息（无需 API）
    if (!this.API_URL || this.API_URL === '/api/analyze') {
      return this._localAnalysis(code, problemMeta, firstFail);
    }

    // Level 2/3: 调用 AI API
    try {
      const resp = await fetch(this.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, problem: problemMeta, testResults })
      });
      return await resp.json();
    } catch {
      return this._localAnalysis(code, problemMeta, firstFail);
    }
  },

  _localAnalysis(code, problemMeta, firstFail) {
    return {
      level: 'local',
      analysis: `测试用例 ${firstFail.index + 1} 失败`,
      detail: `输入: ${JSON.stringify(firstFail.input)}\n期望: ${JSON.stringify(firstFail.expected)}\n实际: ${JSON.stringify(firstFail.actual)}`,
      error: firstFail.error || '输出不匹配',
      hint: '请检查你的代码逻辑，特别注意边界条件。'
    };
  },

  renderFeedback(container, analysis) {
    if (analysis.level === 'pass') {
      container.innerHTML = `<div class="result-status result-pass">${analysis.message}</div>`;
      return;
    }

    let html = `<div class="result-status result-fail">❌ ${analysis.analysis}</div>`;

    if (analysis.detail) {
      html += `<div class="tutor-card">
        <h4>📋 失败详情</h4>
        <pre style="font-size:12px;color:var(--text-secondary)">${analysis.detail}</pre>
      </div>`;
    }

    if (analysis.error) {
      html += `<div class="tutor-card">
        <h4>⚠️ 运行错误</h4>
        <pre style="font-size:12px;color:var(--accent-red)">${analysis.error}</pre>
      </div>`;
    }

    if (analysis.hint) {
      html += `<div class="tutor-card">
        <h4>💡 提示</h4>
        <p style="font-size:13px;color:var(--text-secondary)">${analysis.hint}</p>
      </div>`;
    }

    container.innerHTML = html;
  }
};
```

- [ ] **Step 2: app.js — 主应用逻辑**

```javascript
// assets/js/app.js
// 全局状态
const App = {
  currentProblemId: null,
  currentProblemMeta: null,
  currentTestCases: [],
  template: '',
  submitCount: 0
};

// 初始化
async function initApp() {
  // 渲染章节选择器
  const select = document.getElementById('chapter-select');
  select.innerHTML = '<option value="">📂 选择章节</option>';
  CHAPTERS.forEach(ch => {
    const opt = document.createElement('option');
    opt.value = ch.id;
    opt.textContent = `${ch.title} (${ch.count}题)`;
    select.appendChild(opt);
  });

  select.addEventListener('change', (e) => {
    const ch = CHAPTERS.find(c => c.id === e.target.value);
    if (ch) renderProblemList(ch);
  });

  // 初始化 Monaco Editor
  const container = document.getElementById('editor-container');
  await Editor.init(container);
  console.log('Monaco Editor initialized');
}

// 渲染题目列表
function renderProblemList(chapter) {
  const content = document.getElementById('problem-content');
  let html = `<h2>${chapter.title}</h2><p style="color:var(--text-muted);margin-bottom:16px;">${chapter.count} 道题目</p>`;

  chapter.problems.forEach(p => {
    const completed = Storage.isCompleted(p.id);
    const diffClass = `tag-${p.difficulty}`;
    const icon = completed ? '✅' : '▸';
    html += `
      <div style="padding:10px;margin:4px 0;background:var(--bg-card);border-radius:6px;cursor:pointer;
        border-left:3px solid ${completed ? 'var(--accent-green)' : 'var(--border)'};"
        onclick="loadProblem('${p.id}')">
        <span>${icon}</span>
        <span>${p.title}</span>
        <span class="${diffClass}" style="float:right;font-size:12px;">${p.difficulty}</span>
      </div>`;
  });

  content.innerHTML = html;
}

// 加载题目
async function loadProblem(problemId) {
  const problem = getProblemById(problemId);
  if (!problem) return;

  App.currentProblemId = problemId;
  App.submitCount = 0;

  // 更新标题
  document.getElementById('current-problem').textContent = problem.title;

  // 加载 MD 内容
  const data = await MarkdownRenderer.loadProblem(problem.file);
  if (data.error) {
    document.getElementById('problem-content').innerHTML = `<p style="color:red">加载失败: ${data.error}</p>`;
    return;
  }

  // 渲染左栏题目
  MarkdownRenderer.renderTo(data.body, document.getElementById('problem-content'));

  // 保存元数据供判题使用
  App.currentProblemMeta = data.meta;
  App.currentTestCases = data.meta.testCases || [];

  // 设置代码模板
  const template = data.meta.template || 'function solution() {\n  // 在这里写代码\n}';
  App.template = template;
  Editor.setValue(template);
}

// 运行/提交代码
async function runCode() {
  await executeAndJudge();
}

async function submitCode() {
  App.submitCount++;
  await executeAndJudge();
}

async function executeAndJudge() {
  const code = Editor.getValue();
  const testCases = App.currentTestCases;

  if (!testCases.length) {
    document.getElementById('result-area').innerHTML =
      '<p style="color:var(--accent-amber)">⚠️ 本题暂无测试用例</p>';
    return;
  }

  // 显示运行中状态
  document.getElementById('result-area').innerHTML =
    '<p style="color:var(--text-secondary)">⏳ 正在执行测试...</p>';

  // 判题
  const { results } = await Judge.run(code, testCases);
  const allPassed = results.every(r => r.passed);

  // 保存进度
  if (allPassed) {
    Storage.markCompleted(App.currentProblemId, true);
  }

  // AI 分析
  const analysis = await AITutor.analyze(code, App.currentProblemMeta, results);

  // 连续 3 次失败 → 脚手架模式
  if (!allPassed && App.submitCount >= 3) {
    analysis.level = 'scaffold';
    analysis.scaffoldHint = generateScaffold(App.currentProblemId, results);
  }

  // 渲染结果
  AITutor.renderFeedback(document.getElementById('result-area'), analysis);

  // 刷新题目列表的完成状态
  const ch = CHAPTERS.find(c => c.problems.some(p => p.id === App.currentProblemId));
  if (ch) renderProblemList(ch);
}

function resetCode() {
  if (confirm('确定要重置代码为模板吗？')) {
    Editor.setValue(App.template);
    document.getElementById('result-area').innerHTML =
      '<p style="color:var(--text-muted);text-align:center;">代码已重置</p>';
    App.submitCount = 0;
  }
}

function generateScaffold(problemId, results) {
  // Phase 3 实现完整的脚手架生成逻辑
  return '连续多次未通过。建议回顾题解中的"思路拆解"部分，理解核心算法后再尝试。';
}

// 启动
document.addEventListener('DOMContentLoaded', initApp);
```

- [ ] **Step 3: 浏览器打开 index.html，检查功能**

验证：
- 章节选择器可用
- 点击题目加载 MD 内容
- 代码编辑器显示模板
- 控制台无 JS 报错

---

## Phase 2: 内容生产 — 前 4 章

### Task 5: 章节总索引 chapters.json

**Files:**
- Create: `content/chapters.json`

- [ ] **Step 1: 创建完整的 16 章索引**

```json
{
  "title": "LeetCode Hot 100 速通教程",
  "description": "16个题型分类，80+道经典算法题，从入门到面试速通",
  "chapters": [
    { "id": "01-hash", "title": "哈希", "order": 1, "count": 3 },
    { "id": "02-two-pointers", "title": "双指针", "order": 2, "count": 4 },
    { "id": "03-sliding-window", "title": "滑动窗口", "order": 3, "count": 5 },
    { "id": "04-array", "title": "普通数组", "order": 4, "count": 5 },
    { "id": "05-matrix", "title": "矩阵", "order": 5, "count": 4 },
    { "id": "06-linked-list", "title": "链表", "order": 6, "count": 12 },
    { "id": "07-binary-tree", "title": "二叉树", "order": 7, "count": 14 },
    { "id": "08-graph", "title": "图论", "order": 8, "count": 4 },
    { "id": "09-backtracking", "title": "回溯", "order": 9, "count": 7 },
    { "id": "10-binary-search", "title": "二分查找", "order": 10, "count": 5 },
    { "id": "11-stack", "title": "栈", "order": 11, "count": 5 },
    { "id": "12-heap", "title": "堆", "order": 12, "count": 3 },
    { "id": "13-greedy", "title": "贪心算法", "order": 13, "count": 4 },
    { "id": "14-dp", "title": "动态规划", "order": 14, "count": 10 },
    { "id": "15-multi-dp", "title": "多维动态规划", "order": 15, "count": 4 },
    { "id": "16-tricks", "title": "技巧", "order": 16, "count": 5 }
  ]
}
```

---

### Task 6: 第1章 — 哈希 (Hash)

**Files:**
- Create: `content/01-hash/intro.md`
- Create: `content/01-hash/01-two-sum.md`
- Create: `content/01-hash/02-group-anagrams.md`
- Create: `content/01-hash/03-longest-consecutive.md`
- Create: `content/01-hash/quiz.json`

- [ ] **Step 1: intro.md — 章节引入**

```markdown
# 第1章：哈希表 (Hash Table)

## 什么是哈希表

哈希表是一种**键值对**数据结构，核心操作是：
- **插入**：key → hash(key) → 存储位置 → O(1)
- **查找**：key → hash(key) → 取出值 → O(1)
- **删除**：key → hash(key) → 移除 → O(1)

## 哈希表在算法题中的核心作用

> **核心思维：用空间换时间，将"查找"操作从 O(n) 降到 O(1)**

### 什么时候想到哈希表？

看到以下关键词，马上想哈希表：
1. **"查找"** — 在集合中快速查找元素
2. **"去重"** — 判断元素是否出现过
3. **"计数"** — 统计每个元素出现了几次
4. **"映射"** — 建立元素之间的对应关系
5. **"两数之和"类** — 一边遍历一边查找互补值

### JavaScript 中的哈希表

```javascript
// Map — 推荐（key 可以是任意类型）
const map = new Map();
map.set('key', 'value');
map.get('key');      // 'value'
map.has('key');      // true
map.delete('key');

// Set — 只存 key（用于去重）
const set = new Set();
set.add(1);
set.has(1);          // true
set.delete(1);

// 普通对象 — key 只能是字符串
const obj = {};
obj['key'] = 'value';
```

## 本章路线图

| 题号 | 题目 | 难度 | 核心技巧 |
|------|------|------|----------|
| 1 | 两数之和 | 简单 | Map 存互补值 |
| 2 | 字母异位词分组 | 中等 | 排序后做 key |
| 3 | 最长连续序列 | 中等 | Set + 只从起点开始数 |
```

- [ ] **Step 2: 01-two-sum.md — 两数之和（含完整模板）**

```markdown
---
id: "two-sum"
title: "两数之和"
difficulty: "easy"
category: "hash"
leetcode: 1
tags: ["数组", "哈希表"]
template: |
  function solution(nums, target) {
    // 在数组中找出和为 target 的两个数的索引
    // 返回 [index1, index2]
    // 假设每个输入只有一个答案，且不能重复使用同一个元素
  }
testCases:
  - input: [[2, 7, 11, 15], 9]
    expected: [0, 1]
  - input: [[3, 2, 4], 6]
    expected: [1, 2]
  - input: [[3, 3], 6]
    expected: [0, 1]
---

## 问题理解

**输入**：
- `nums`: 整数数组，长度 ≥ 2
- `target`: 目标和

**输出**：
- 两个下标 `[i, j]`，满足 `nums[i] + nums[j] = target`，且 `i ≠ j`

**约束**：
- 保证只有一个答案
- 可以按任意顺序返回下标
- 同一个元素不能使用两次

**边界条件**：
- 数组中可能有重复元素（如 `[3, 3]`）
- 数组中可能有负数

## 思路拆解

### 解法一：暴力双循环

**思路**：枚举所有数对 `(i, j)`，检查 `nums[i] + nums[j] == target`。

```javascript
function solution(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 两层循环 |
| 空间 | O(1) — 无额外存储 |

**缺点**：数组很大时会超时（n = 10⁴ 时约需 5 千万次比较）。

### 解法二：哈希表一次遍历 ⭐ 最优解

**关键洞察**：对于每个 `nums[i]`，我们需要找的是 `target - nums[i]`。

**思路**：
1. 创建一个空的 Map
2. 遍历数组，对于每个元素 `nums[i]`：
   - 计算 `complement = target - nums[i]`
   - 如果 `complement` 已经在 Map 中 → 找到了！返回 `[map.get(complement), i]`
   - 否则，把 `(nums[i], i)` 存入 Map
3. 遍历结束仍未找到 → 返回 `[]`

```javascript
function solution(nums, target) {
  const map = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];

    if (map.has(complement)) {
      return [map.get(complement), i];
    }

    map.set(nums[i], i);
  }

  return []; // 按题目保证不会走到这里
}
```

**为什么这样可以避免重复使用元素？**
- 我们**先查找，后插入**。每次检查 `complement` 时，Map 里只有 `nums[0..i-1]` 的元素，不包含当前元素本身。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(n) — 最坏情况下 Map 存 n 个元素 |

## 易错点

### ❌ 错误 1：内循环从 i 开始

```javascript
// 错误！j 从 i 开始会导致 i === j 时自己加自己
for (let j = i; j < nums.length; j++) { ... }
```

**为什么错**：当 `nums = [3, 2, 4]`, `target = 6` 时，`i=0, j=0` 时 `3 + 3 = 6`，错误返回 `[0, 0]`。

**修正**：`j = i + 1`（暴力法）或使用哈希表方法。

### ❌ 错误 2：先插入后查找

```javascript
// 错误！先 set 再检查，会把当前元素当作 complement
map.set(nums[i], i);
if (map.has(complement)) { ... }
```

**为什么错**：当 `target = 6`, `nums[0] = 3` 时，complement 也是 3，map 中刚存入 3，`map.has(3)` 为 true，错误返回 `[0, 0]`。

**修正**：先 `has`，后 `set`。

## 同类题拓展

- **三数之和**（第2章）：三个数加起来为 0
- **四数之和**：四个数加起来为 target
- **和为 K 的子数组**（第3章）：连续子数组的和
```

- [ ] **Step 3: 02-group-anagrams.md — 字母异位词分组**

遵循相同模板，包含完整 frontmatter、问题理解、两种解法、易错点、同类题拓展。内容从 PDF 中提取并深度扩展。（为节省篇幅，此处展示结构，Task 中会完整编写）

- [ ] **Step 4: 03-longest-consecutive.md — 最长连续序列**

同上。

- [ ] **Step 5: quiz.json — 章末检验**

```json
{
  "chapterId": "01-hash",
  "title": "哈希 — 章末检验",
  "passThreshold": 3,
  "questions": [
    {
      "id": "q1",
      "type": "code",
      "title": "存在重复元素",
      "description": "给定整数数组，如果任何值出现至少两次则返回 true，否则返回 false。",
      "template": "function solution(nums) {\n  // 判断是否有重复\n}\n",
      "testCases": [
        { "input": [[1,2,3,1]], "expected": true },
        { "input": [[1,2,3,4]], "expected": false },
        { "input": [[1,1,1,1]], "expected": true }
      ],
      "hint": "想一想 Set 有什么特性？"
    },
    {
      "id": "q2",
      "type": "code",
      "title": "两个数组的交集",
      "description": "给定两个数组，返回它们的交集（结果中的每个元素必须唯一）。",
      "template": "function solution(nums1, nums2) {\n  // 返回两个数组的交集\n}\n",
      "testCases": [
        { "input": [[1,2,2,1], [2,2]], "expected": [2] },
        { "input": [[4,9,5], [9,4,9,8,4]], "expected": [4,9] }
      ],
      "hint": "先用 Set 去重，再检查哪些元素同时存在于两个 Set 中。"
    },
    {
      "id": "q3",
      "type": "code",
      "title": "快乐数",
      "description": "判断一个数是否为快乐数：将数字替换为其各位数字的平方和，重复直到数字变为 1（快乐数）或无限循环（非快乐数）。",
      "template": "function solution(n) {\n  // 判断 n 是否为快乐数\n}\n",
      "testCases": [
        { "input": [19], "expected": true },
        { "input": [2], "expected": false }
      ],
      "hint": "无限循环意味着和会重复出现。如何检测重复？"
    }
  ]
}
```

---

### Task 7: 第2章 — 双指针

**Files:**
- Create: `content/02-two-pointers/intro.md`
- Create: `content/02-two-pointers/01-move-zeroes.md`
- Create: `content/02-two-pointers/02-container-with-most-water.md`
- Create: `content/02-two-pointers/03-three-sum.md`
- Create: `content/02-two-pointers/04-trapping-rain-water.md`
- Create: `content/02-two-pointers/quiz.json`

每道题遵循相同深度模板（问题理解 → 思路拆解 → 两种解法 → 复杂度 → 易错点 → 同类题）。

### Task 8: 第3章 — 滑动窗口

**Files:**
- Create: `content/03-sliding-window/` 下 intro.md + 5道题目 + quiz.json
- 题目：无重复最长子串、找到所有字母异位词、和为K的子数组、滑动窗口最大值、最小覆盖子串

### Task 9: 第4章 — 普通数组

**Files:**
- Create: `content/04-array/` 下 intro.md + 5道题目 + quiz.json
- 题目：最大子数组和、合并区间、轮转数组、除自身以外数组乘积、缺失第一个正数

---

## Phase 3: AI 教学集成

### Task 10: Vercel Serverless 函数

**Files:**
- Create: `api/analyze.js`
- Create: `api/package.json`

- [ ] **Step 1: api/package.json**

```json
{
  "name": "hot100-ai-analyzer",
  "version": "1.0.0",
  "dependencies": {
    "@anthropic-ai/sdk": "^0.30.0"
  }
}
```

- [ ] **Step 2: api/analyze.js — AI 代码分析函数**

```javascript
// api/analyze.js — Vercel Serverless Function
// 接收用户代码 + 错误信息 → 调用 Claude API → 返回教学引导

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { code, problem, testResults } = req.body;
    const failedTests = testResults.filter(t => !t.passed);

    if (failedTests.length === 0) {
      return res.json({ level: 'pass', message: '全部测试通过！' });
    }

    const analysis = await analyzeWithClaude(code, problem, failedTests, testResults.length);
    return res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    return res.json({
      level: 'local',
      analysis: 'AI 分析暂时不可用',
      detail: testResults ? JSON.stringify(testResults.filter(t => !t.passed)[0] || {}) : '',
      hint: '请检查你的代码逻辑，特别注意边界条件处理。'
    });
  }
}

async function analyzeWithClaude(code, problem, failedTests, totalTests) {
  const Anthropic = require('@anthropic-ai/sdk');
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const prompt = `你是一位算法教学助手，正在指导一位正在做 LeetCode 题目的学生。

## 题目信息
- 标题: ${problem.title || '未知'}
- 难度: ${problem.difficulty || '未知'}
- 标签: ${(problem.tags || []).join(', ')}

## 学生的代码
\`\`\`javascript
${code}
\`\`\`

## 测试结果
- 通过: ${totalTests - failedTests.length}/${totalTests}
- 失败: ${failedTests.length} 个

第一个失败的测试用例：
- 输入: ${JSON.stringify(failedTests[0].input)}
- 期望输出: ${JSON.stringify(failedTests[0].expected)}
- 实际输出: ${JSON.stringify(failedTests[0].actual)}
${failedTests[0].error ? `- 错误信息: ${failedTests[0].error}` : ''}

## 你的任务
1. **识别思路**: 分析学生的代码，理解他/她使用的是什么算法思路
2. **定位问题**: 指出代码中具体的逻辑问题在哪一行，以及为什么错
3. **引导方向**: 给出修改方向提示（但不要直接给出完整答案代码）

## 重要规则
- 不要写出正确答案的完整代码
- 用中文回复
- 鼓励学生自己改正

请用以下 JSON 格式回复（只返回 JSON，不要其他内容）：
{
  "思路识别": "学生使用的算法思路",
  "问题行": 关键问题所在行号,
  "错误原因": "具体的逻辑错误分析",
  "引导方向": "修改思路的提示，不给完整代码"
}`;

  const msg = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 800,
    system: '你是一个算法教学助手。你的目标是引导学生自己发现并修复错误，而不是直接给答案。用中文回复。只返回 JSON，不要其他内容。',
    messages: [{ role: 'user', content: prompt }]
  });

  const text = msg.content[0].text;
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

  return {
    level: 'deep',
    analysis: `❌ ${failedTests.length}/${totalTests} 测试未通过`,
    thoughtProcess: analysis['思路识别'] || '',
    errorLocation: analysis['问题行'] ? `第 ${analysis['问题行']} 行左右存在问题` : '',
    errorReason: analysis['错误原因'] || '',
    hint: analysis['引导方向'] || '请重新审视你的算法逻辑。',
    detail: `输入: ${JSON.stringify(failedTests[0].input)}\n期望: ${JSON.stringify(failedTests[0].expected)}\n实际: ${failedTests[0].actual !== null ? JSON.stringify(failedTests[0].actual) : '执行错误'}`
  };
}
```

- [ ] **Step 3: 更新 ai-tutor.js 的前端渲染以支持深度分析**

在 `AITutor.renderFeedback` 中增加对 `thoughtProcess`、`errorLocation`、`errorReason` 的渲染：

```javascript
// 在 ai-tutor.js 的 renderFeedback 函数中，detail 渲染后增加：
if (analysis.thoughtProcess) {
  html += `<div class="tutor-card">
    <h4>🧠 你的思路</h4>
    <p style="font-size:13px;color:var(--text-secondary)">${analysis.thoughtProcess}</p>
  </div>`;
}

if (analysis.errorLocation) {
  html += `<div class="tutor-card">
    <h4>📍 问题定位</h4>
    <p style="font-size:13px;color:var(--accent-red)">${analysis.errorLocation}</p>
  </div>`;
}

if (analysis.errorReason) {
  html += `<div class="tutor-card">
    <h4>🔍 错误原因</h4>
    <p style="font-size:13px;color:var(--text-secondary)">${analysis.errorReason}</p>
  </div>`;
}
```

---

## Phase 4: 内容完整覆盖

### Task 11: 第5-8章（矩阵、链表、二叉树前半、图论）

**Files:**
- Create: `content/05-matrix/` — intro.md + 4 题 + quiz.json
- Create: `content/06-linked-list/` — intro.md + 12 题 + quiz.json
- Create: `content/07-binary-tree/` — intro.md + 前 7 题
- Create: `content/08-graph/` — intro.md + 4 题 + quiz.json

### Task 12: 第7章后半 + 第9-11章（二叉树后半、回溯、二分、栈）

**Files:**
- Create: `content/07-binary-tree/` — 后 7 题 + quiz.json
- Create: `content/09-backtracking/` — intro.md + 7 题 + quiz.json
- Create: `content/10-binary-search/` — intro.md + 5 题 + quiz.json
- Create: `content/11-stack/` — intro.md + 5 题 + quiz.json

### Task 13: 第12-16章（堆、贪心、DP、多维DP、技巧）

**Files:**
- Create: `content/12-heap/` — 3 题
- Create: `content/13-greedy/` — 4 题
- Create: `content/14-dp/` — 10 题
- Create: `content/15-multi-dp/` — 4 题
- Create: `content/16-tricks/` — 5 题

### Task 14: 更新 chapters.js 补充完整题目索引

**Files:**
- Modify: `assets/js/chapters.js` — 补充第3-16章的所有题目数据

---

## Phase 5: 构建脚本与交付

### Task 15: MD → 独立 HTML 构建脚本

**Files:**
- Create: `scripts/build.py`

```python
#!/usr/bin/env python3
"""构建脚本：将 MD 内容编译为独立的静态 HTML 教程包"""
import json, os, shutil
from pathlib import Path

ROOT = Path(__file__).parent.parent
CONTENT = ROOT / 'content'
OUTPUT_MD = ROOT / 'output' / 'md'
OUTPUT_HTML = ROOT / 'output' / 'html'

TEMPLATE = '''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{title}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/styles/atom-one-dark.min.css">
  <script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.9.0/build/highlight.min.js"></script>
  <style>
    :root {{ --bg: #0a0e27; --text: #e2e8f0; --accent: #38bdf8; }}
    body {{ background: var(--bg); color: var(--text); font-family: -apple-system, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; line-height: 1.8; }}
    h2 {{ color: var(--accent); }}
    pre {{ background: #020617; padding: 16px; border-radius: 8px; overflow-x: auto; }}
    code {{ font-family: 'JetBrains Mono', monospace; font-size: 13px; }}
    .difficulty-easy {{ color: #34d399; }}
    .difficulty-medium {{ color: #f59e0b; }}
    .difficulty-hard {{ color: #ef4444; }}
    .toc {{ background: #0f172a; padding: 20px; border-radius: 8px; margin-bottom: 30px; }}
    .toc a {{ color: var(--accent); text-decoration: none; }}
  </style>
</head>
<body>
  <h1>{title}</h1>
  <div class="toc"><h3>📑 目录</h3>{toc}</div>
  {body}
  <script>hljs.highlightAll();</script>
</body>
</html>'''

def build():
    chapters = json.loads((CONTENT / 'chapters.json').read_text(encoding='utf-8'))

    # 构建 MD 输出
    OUTPUT_MD.mkdir(parents=True, exist_ok=True)
    md_content = [f"# {chapters['title']}\n\n{chapters['description']}\n\n---\n"]

    # 构建 HTML 输出
    OUTPUT_HTML.mkdir(parents=True, exist_ok=True)
    html_body = []
    toc_items = []

    for ch in chapters['chapters']:
        ch_dir = CONTENT / ch['id']
        intro = ch_dir / 'intro.md'
        if intro.exists():
            text = intro.read_text(encoding='utf-8')
            md_content.append(text + '\n\n---\n')
            html_body.append(f'<section id="{ch["id"]}">{marked_to_html(text)}</section>')
            toc_items.append(f'<li><a href="#{ch["id"]}">{ch["title"]}</a></li>')

    # 写入 MD
    (OUTPUT_MD / 'hot100-教程.md').write_text('\n'.join(md_content), encoding='utf-8')

    # 写入 HTML
    html = TEMPLATE.format(
        title=chapters['title'],
        toc='<ul>' + '\n'.join(toc_items) + '</ul>',
        body='\n'.join(html_body)
    )
    (OUTPUT_HTML / 'hot100-教程.html').write_text(html, encoding='utf-8')
    print('Build complete!')

def marked_to_html(text):
    # 简单 Markdown → HTML 转换（或用 marked.js CLI）
    import subprocess
    result = subprocess.run(['marked'], input=text, capture_output=True, text=True, shell=True)
    return result.stdout if result.returncode == 0 else f'<pre>{text}</pre>'

if __name__ == '__main__':
    build()
```

### Task 16: 部署验证 + 最终测试

- [ ] **Step 1: 本地完整验证**

启动本地服务器：
```bash
cd hot100速成 && npx serve .
```
访问 `http://localhost:3000`，验证：
- 所有章节可切换
- 所有题目可加载
- 代码编辑和判题正常
- 进度保存到 localStorage
- 失败时 AI 分析区正确显示（先用本地分析）

- [ ] **Step 2: 确认所有文件到位**

```bash
find . -name "*.md" | wc -l     # 应约 85+ 个 MD 文件
find . -name "*.js" | wc -l     # 应 9 个 JS 文件
find . -name "*.json" | wc -l   # 应 17+ 个 JSON 文件
```

---

## Self-Review Checklist

1. **Spec coverage**: 对照设计规格书的 8 个章节，确认每个要求都有对应 Task。
2. **Placeholder scan**: 确认所有代码块都是完整可运行的，无 TBD/TODO。
3. **File consistency**: 确认所有文件路径与目录结构一致，JS 模块间的函数调用名称匹配。
