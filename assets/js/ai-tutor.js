// assets/js/ai-tutor.js
// AI teaching analysis — supports direct DeepSeek API or local fallback

const AITutor = {
  // Try localStorage key first, then fall back (never hardcoded)
  getApiKey() {
    return localStorage.getItem('deepseek_api_key') || '';
  },

  async analyze(code, problemMeta, testResults) {
    const failedTests = testResults.filter(r => !r.passed);

    if (failedTests.length === 0) {
      return { level: 'pass', message: '🎉 全部测试通过！做得很好！' };
    }

    const apiKey = this.getApiKey();
    if (apiKey) {
      try {
        return await this._callDeepSeek(apiKey, code, problemMeta, failedTests, testResults.length);
      } catch (e) {
        console.warn('DeepSeek API failed, using local analysis:', e.message);
      }
    }

    return this._localAnalysis(code, problemMeta, failedTests[0]);
  },

  async _callDeepSeek(apiKey, code, problem, failedTests, totalTests) {
    const firstFail = failedTests[0];

    const resp = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: '你是一个算法教学助手。你的目标是引导学生自己发现并修复错误，而不是直接给答案。用中文回复。只返回 JSON，不要其他内容。'
          },
          {
            role: 'user',
            content: `## 题目信息\n- 标题: ${problem.title || '未知'}\n- 难度: ${problem.difficulty || '未知'}\n- 标签: ${(problem.tags || []).join(', ')}\n\n## 学生的代码\n\`\`\`javascript\n${code}\n\`\`\`\n\n## 测试结果\n- 通过: ${totalTests - failedTests.length}/${totalTests}\n- 失败: ${failedTests.length} 个\n\n第一个失败的测试用例：\n- 输入: ${JSON.stringify(firstFail.input)}\n- 期望输出: ${JSON.stringify(firstFail.expected)}\n- 实际输出: ${JSON.stringify(firstFail.actual)}\n${firstFail.error ? '- 错误信息: ' + firstFail.error : ''}\n\n## 你的任务\n1. 识别思路: 分析学生使用的是什么算法思路\n2. 定位问题: 指出具体逻辑问题在哪，为什么错\n3. 引导方向: 给修改提示但不要给完整答案\n\n## 重要规则\n- 不要写出正确答案的完整代码\n- 用中文回复\n- 鼓励学生自己改正\n- 只返回 JSON：\n{"思路识别":"...","问题行":行号,"错误原因":"...","引导方向":"..."}`
          }
        ],
        max_tokens: 800,
        temperature: 0.3
      })
    });

    if (!resp.ok) {
      const err = await resp.text();
      throw new Error(`API ${resp.status}: ${err.slice(0, 100)}`);
    }

    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    return {
      level: 'deep',
      analysis: `❌ ${failedTests.length}/${totalTests} 测试未通过`,
      thoughtProcess: analysis['思路识别'] || '',
      errorLocation: analysis['问题行'] ? `第 ${analysis['问题行']} 行左右存在问题` : '',
      errorReason: analysis['错误原因'] || '',
      hint: analysis['引导方向'] || '请重新审视你的算法逻辑。',
      detail: `输入: ${JSON.stringify(firstFail.input)}\n期望: ${JSON.stringify(firstFail.expected)}\n实际: ${firstFail.actual !== null ? JSON.stringify(firstFail.actual) : '执行错误'}`
    };
  },

  _localAnalysis(code, problemMeta, firstFail) {
    return {
      level: 'local',
      analysis: `测试用例 ${firstFail.index + 1} 失败`,
      detail: `输入: ${JSON.stringify(firstFail.input)}\n期望: ${JSON.stringify(firstFail.expected)}\n实际: ${JSON.stringify(firstFail.actual)}`,
      error: firstFail.error || '输出不匹配',
      hint: this._getSmartHint(code, firstFail)
    };
  },

  // Smart local hints based on common error patterns
  _getSmartHint(code, firstFail) {
    if (firstFail.error && firstFail.error.includes('超时')) {
      return '代码执行超时。检查是否有死循环，或尝试更高效的算法降低时间复杂度。';
    }
    if (firstFail.error && firstFail.error.includes('solution is not defined')) {
      return '请确保你的函数命名为 `solution`。';
    }
    if (firstFail.error && firstFail.error.includes('undefined')) {
      return '代码中出现 undefined 值。检查变量是否在使用前正确初始化。';
    }
    if (JSON.stringify(firstFail.actual).includes('null')) {
      return '函数返回了 null。检查边界条件的处理。';
    }
    if (firstFail.expected && firstFail.actual) {
      const expStr = JSON.stringify(firstFail.expected);
      const actStr = JSON.stringify(firstFail.actual);
      if (expStr.length === actStr.length && expStr !== actStr) {
        return '输出长度正确但值不对。检查你的逻辑条件或索引计算。';
      }
    }
    return '请检查你的代码逻辑，特别注意边界条件和循环终止条件。';
  },

  renderFeedback(container, analysis) {
    if (analysis.level === 'pass') {
      container.innerHTML = `<div class="result-status result-pass">${analysis.message}</div>`;
      return;
    }

    let html = `<div class="result-status result-fail">❌ ${analysis.analysis}</div>`;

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

    if (analysis.level === 'scaffold' && analysis.scaffoldHint) {
      html += `<div class="tutor-card">
        <h4>🪜 脚手架模式</h4>
        <p style="font-size:13px;color:var(--text-secondary)">${analysis.scaffoldHint}</p>
      </div>`;
    }

    // API key not configured — show setup prompt
    if (analysis.level === 'local' && !AITutor.getApiKey()) {
      html += `<div class="tutor-card" style="border:1px dashed var(--accent-amber);">
        <h4>🔑 启用 AI 深度分析</h4>
        <p style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">
          配置 DeepSeek API Key 即可获得代码逻辑分析和个性化指导。<br>
          获取 Key: <a href="https://platform.deepseek.com" target="_blank" style="color:var(--accent-blue)">platform.deepseek.com</a>
        </p>
        <div style="display:flex;gap:8px;">
          <input id="api-key-input" type="password" placeholder="sk-..."
            style="flex:1;background:var(--bg-code);border:1px solid var(--border);color:var(--text-primary);padding:6px 10px;border-radius:4px;font-size:13px;">
          <button class="btn btn-run" onclick="AITutor.saveKey()">保存</button>
        </div>
        <p id="api-key-status" style="font-size:11px;color:var(--accent-green);margin-top:6px;display:none;">✅ Key 已保存</p>
      </div>`;
    }

    container.innerHTML = html;
  },

  saveKey() {
    const input = document.getElementById('api-key-input');
    const status = document.getElementById('api-key-status');
    if (input && input.value.trim()) {
      localStorage.setItem('deepseek_api_key', input.value.trim());
      if (status) { status.style.display = 'block'; status.textContent = '✅ Key 已保存（仅存储在本地浏览器）'; }
      setTimeout(() => { if (status) status.style.display = 'none'; }, 3000);
    }
  }
};
