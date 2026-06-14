// assets/js/app.js
// Global application state and coordination

const App = {
  currentProblemId: null,
  currentProblemMeta: null,
  currentTestCases: [],
  template: '',
  submitCount: 0
};

// Initialize the application
async function initApp() {
  // Render chapter selector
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

  // Initialize Monaco Editor
  const container = document.getElementById('editor-container');
  await Editor.init(container);
  console.log('Hot100 learning system initialized');
}

// Render problem list for a chapter
function renderProblemList(chapter) {
  const content = document.getElementById('problem-content');
  let html = `<h2>${chapter.title}</h2><p style="color:var(--text-muted);margin-bottom:16px;">${chapter.count} 道题目</p>`;

  if (!chapter.problems.length) {
    html += '<p style="color:var(--text-muted)">题目即将添加...</p>';
  } else {
    chapter.problems.forEach(p => {
      const completed = Storage.isCompleted(p.id);
      const diffClass = `tag-${p.difficulty}`;
      const icon = completed ? '✅' : '▸';
      html += `<div style="padding:10px;margin:4px 0;background:var(--bg-card);border-radius:6px;cursor:pointer;
        border-left:3px solid ${completed ? 'var(--accent-green)' : 'var(--border)'};"
        onclick="loadProblem('${p.id}')">
        <span>${icon}</span>
        <span>${p.title}</span>
        <span class="${diffClass}" style="float:right;font-size:12px;">${p.difficulty}</span>
      </div>`;
    });
  }

  content.innerHTML = html;
}

// Load a specific problem
async function loadProblem(problemId) {
  const problem = getProblemById(problemId);
  if (!problem) return;

  App.currentProblemId = problemId;
  App.submitCount = 0;

  document.getElementById('current-problem').textContent = problem.title;

  const data = await MarkdownRenderer.loadProblem(problem.file);
  if (data.error) {
    document.getElementById('problem-content').innerHTML =
      `<p style="color:var(--accent-red)">加载失败: ${data.error}</p>`;
    return;
  }

  MarkdownRenderer.renderTo(data.body, document.getElementById('problem-content'));

  App.currentProblemMeta = data.meta;
  App.currentTestCases = data.meta.testCases || [];

  const template = data.meta.template || 'function solution() {\n  // 在这里写代码\n}';
  App.template = template;
  Editor.setValue(template);

  // Clear previous results
  document.getElementById('result-area').innerHTML =
    '<p class="placeholder-text">编写代码后点击"运行"或"提交"</p>';
}

// Run/Submit code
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
      '<p style="color:var(--accent-amber);padding:12px;">⚠️ 本题暂无测试用例，请参考题解自行验证。</p>';
    return;
  }

  document.getElementById('result-area').innerHTML =
    '<p style="color:var(--text-secondary);padding:12px;">⏳ 正在执行测试...</p>';

  // Run judge
  const { results } = await Judge.run(code, testCases);
  const allPassed = results.every(r => r.passed);

  // Save progress if all passed
  if (allPassed) {
    Storage.markCompleted(App.currentProblemId, true);
  }

  // Get AI analysis
  const analysis = await AITutor.analyze(code, App.currentProblemMeta, results);

  // Scaffold mode after 3 consecutive failures
  if (!allPassed && App.submitCount >= 3) {
    analysis.level = 'scaffold';
    analysis.scaffoldHint = '连续多次未通过。建议回顾左侧题解中的"思路拆解"部分，理解核心算法后再尝试。你也可以试试先写出暴力解法（哪怕会超时），再逐步优化。';
  }

  // Render results
  AITutor.renderFeedback(document.getElementById('result-area'), analysis);

  // Refresh problem list to show completion status
  if (allPassed) {
    const ch = CHAPTERS.find(c => c.problems.some(p => p.id === App.currentProblemId));
    if (ch) renderProblemList(ch);
  }
}

// Reset code to template
function resetCode() {
  if (confirm('确定要重置代码为模板吗？')) {
    Editor.setValue(App.template);
    document.getElementById('result-area').innerHTML =
      '<p class="placeholder-text">代码已重置</p>';
    App.submitCount = 0;
  }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
