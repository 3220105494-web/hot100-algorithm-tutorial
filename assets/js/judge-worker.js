// assets/js/judge-worker.js
// Executes user code in a Web Worker for isolation and timeout control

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
