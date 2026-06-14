// assets/js/ai-tutor.js
// ============================================================
// CONFIG: 改为你的 Vercel 部署 URL
// 部署 api/ 文件夹到 Vercel 后，把下面的 URL 换成你的实际地址
// 例如: 'https://hot100-analyzer.vercel.app/api/analyze'
// ============================================================
const AITutor = {
  API_URL: 'https://YOUR_VERCEL_APP.vercel.app/api/analyze',

  async analyze(code, problemMeta, testResults) {
    const failedTests = testResults.filter(r => !r.passed);

    if (failedTests.length === 0) {
      return { level: 'pass', message: '🎉 全部测试通过！做得很好！' };
    }

    const firstFail = failedTests[0];

    // Use local analysis (no API configured yet)
    if (!this.API_URL || this.API_URL === '/api/analyze') {
      return this._localAnalysis(code, problemMeta, firstFail);
    }

    // Level 2/3: Call AI API (Phase 3)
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

    // Deep analysis fields (used when AI API is connected)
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

    // Scaffold mode (3 consecutive failures)
    if (analysis.level === 'scaffold' && analysis.scaffoldHint) {
      html += `<div class="tutor-card">
        <h4>🪜 脚手架模式</h4>
        <p style="font-size:13px;color:var(--text-secondary)">${analysis.scaffoldHint}</p>
      </div>`;
    }

    container.innerHTML = html;
  }
};
