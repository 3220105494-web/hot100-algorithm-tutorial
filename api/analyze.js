// api/analyze.js — Vercel Serverless Function
// Receives user code + test results → Calls DeepSeek API → Returns teaching guidance

export default async function handler(req, res) {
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

    const analysis = await analyzeWithDeepSeek(code, problem, failedTests, testResults.length);
    return res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    const firstFail = req.body?.testResults?.find(t => !t.passed) || {};
    return res.json({
      level: 'local',
      analysis: 'AI 分析暂时不可用',
      detail: JSON.stringify({ input: firstFail.input, expected: firstFail.expected, actual: firstFail.actual }),
      hint: '请检查你的代码逻辑，特别注意边界条件处理。'
    });
  }
}

async function analyzeWithDeepSeek(code, problem, failedTests, totalTests) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    const firstFail = failedTests[0];
    return {
      level: 'local',
      analysis: `测试用例 ${firstFail.index + 1} 失败`,
      detail: `输入: ${JSON.stringify(firstFail.input)}\n期望: ${JSON.stringify(firstFail.expected)}\n实际: ${JSON.stringify(firstFail.actual)}`,
      error: firstFail.error || '',
      hint: '（需要配置 DEEPSEEK_API_KEY 环境变量以启用 AI 深度分析）'
    };
  }

  const systemPrompt = `你是一个算法教学助手。你的目标是引导学生自己发现并修复错误，而不是直接给答案。用中文回复。只返回 JSON，不要其他内容。`;

  const userPrompt = `你是一位算法教学助手，正在指导一位正在做 LeetCode 题目的学生。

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
- 回复格式（只返回 JSON，不要其他内容）：
{
  "思路识别": "学生使用的算法思路",
  "问题行": 关键问题所在行号,
  "错误原因": "具体的逻辑错误分析",
  "引导方向": "修改思路的提示，不给完整代码"
}`;

  const resp = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 800,
      temperature: 0.3
    })
  });

  if (!resp.ok) {
    throw new Error(`DeepSeek API error: ${resp.status} ${await resp.text()}`);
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
    detail: `输入: ${JSON.stringify(failedTests[0].input)}\n期望: ${JSON.stringify(failedTests[0].expected)}\n实际: ${failedTests[0].actual !== null ? JSON.stringify(failedTests[0].actual) : '执行错误'}`
  };
}
