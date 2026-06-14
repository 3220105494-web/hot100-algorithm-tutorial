---
id: "palindrome-partitioning"
title: "分割回文串"
difficulty: "medium"
category: "backtracking"
leetcode: 131
tags: ["回溯", "回文", "动态规划"]
template: |
  function solution(s) {
    // s: 字符串
    // 返回所有将 s 分割成回文子串的方案
  }
testCases:
  - input: ["aab"]
    expected: [["a","a","b"],["aa","b"]]
  - input: ["a"]
    expected: [["a"]]
---

## 问题理解

**输入**：
- `s`: 字符串，长度 1 ≤ n ≤ 16

**输出**：
- 所有将 `s` 分割为若干子串的方案，每个子串都是回文串
- 可以按任意顺序返回

**什么是回文串？**
- 正着读和反着读一样的字符串，如 "a"、"aa"、"aba"
- 单个字符永远是回文串

**约束**：
- 每个方案中的子串拼接起来必须等于原字符串
- n ≤ 16，所以回溯可行（最坏情况有 2^(n-1) 种分割方案）

**边界条件**：
- `s.length === 1` 时，返回 `[[s]]`
- 如果 s 本身是回文串，`[s]` 是一个有效方案

## 思路拆解

### 解法一：回溯 + 即时回文判断 ⭐ 直观解法

**思路**：把问题看作对字符串"切割位置"的选择问题。

从 `start` 位置出发，尝试所有可能的切割终点 `end`。如果 `s[start..end]` 是回文串，就把它加入 path，然后从 `end+1` 继续递归。

```
决策树（s = "aab"）：
                    start=0
               /               \
        "a" (回文)            "aa" (回文)         "aab" (不是回文，跳过)
           |                     |
        start=1               start=2
       /       \                |
  "a"(回文)  "ab"(非回文)    "b" (回文)
     |                         |
   start=2                   start=3 ✓
     |                       → ["aa","b"]
   "b"(回文)
     |
   start=3 ✓
   → ["a","a","b"]
```

```javascript
function solution(s) {
  const result = [];

  // 判断 s[l..r] 是否为回文串（包含两端）
  function isPalindrome(l, r) {
    while (l < r) {
      if (s[l] !== s[r]) return false;
      l++;
      r--;
    }
    return true;
  }

  function backtrack(start, path) {
    // 已经处理完整个字符串
    if (start === s.length) {
      result.push([...path]);
      return;
    }

    // 尝试所有可能的切割终点
    for (let end = start; end < s.length; end++) {
      if (isPalindrome(start, end)) {
        // 选择这段回文子串
        path.push(s.substring(start, end + 1));

        // 递归处理剩余部分
        backtrack(end + 1, path);

        // 回溯
        path.pop();
      }
    }
  }

  backtrack(0, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × 2^n) — 2^n 种分割方案，每次回文判断 O(n) |
| 空间 | O(n) — 递归栈深度 + path 长度 |

### 解法二：DP 预计算回文表 + 回溯 ⭐ 效率优化

**思路**：在解法一中，`isPalindrome` 每次都要 O(n) 遍历判断。我们可以先用 DP 预处理出一个二维表 `dp[i][j]`，表示 `s[i..j]` 是否为回文串。这样回溯时判断回文只需 O(1)。

**DP 回文表构建**：
- `dp[i][i] = true`（单个字符）
- `dp[i][i+1] = (s[i] === s[i+1])`（两个字符）
- `dp[i][j] = (s[i] === s[j]) && dp[i+1][j-1]`（长度 ≥ 3）

```javascript
function solution(s) {
  const n = s.length;
  const result = [];

  // 1. 构建回文 DP 表
  // dp[i][j] = true 表示 s[i..j] 是回文
  const dp = Array.from({ length: n }, () => new Array(n).fill(false));

  // 从短到长填充（必须按长度遍历，因为 dp[i][j] 依赖 dp[i+1][j-1]）
  for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;

      if (len === 1) {
        dp[i][j] = true;
      } else if (len === 2) {
        dp[i][j] = s[i] === s[j];
      } else {
        dp[i][j] = s[i] === s[j] && dp[i + 1][j - 1];
      }
    }
  }

  // 2. 回溯 + O(1) 回文查询
  function backtrack(start, path) {
    if (start === n) {
      result.push([...path]);
      return;
    }

    for (let end = start; end < n; end++) {
      if (dp[start][end]) {
        path.push(s.substring(start, end + 1));
        backtrack(end + 1, path);
        path.pop();
      }
    }
  }

  backtrack(0, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n² + n × 2^n) — DP 表 O(n²)，回溯 O(2^n) |
| 空间 | O(n²) — DP 表 |

当 `n` 较小时（本题 n ≤ 16），两种解法差异不大。面试中推荐先用解法一（简单易懂），再提到解法二的优化思路。

## 易错点

### ❌ 错误 1：substring 截取长度用错

```javascript
// 错误！substring(start, end) 不包含 end
path.push(s.substring(start, end));  // 漏掉了 s[end]
```

JavaScript 的 `substring(start, end)` 返回 `[start, end)` 区间，不包含 `end`。

**修正**：要用 `s.substring(start, end + 1)` 才能包含 end 位置的字符。或者用 `s.slice(start, end + 1)`。

### ❌ 错误 2：回溯时 start 传错

```javascript
// 错误！从 start+1 开始递归
backtrack(start + 1, path);  // 这样会漏掉中间字符
```

如果当前切割的是 `s[start..end]`，下一段应该从 `end + 1` 开始，而不是 `start + 1`。

**修正**：`backtrack(end + 1, path)`。

### ❌ 错误 3：DP 表遍历顺序错误

```javascript
// 错误！从 i=0,j=0 开始正序遍历
for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
        dp[i][j] = s[i] === s[j] && dp[i + 1][j - 1];  // dp[i+1][j-1] 还没计算！
    }
}
```

`dp[i][j]` 依赖 `dp[i+1][j-1]`（内部更短的子串）。如果按 `i` 从 0 到 n-1，`j` 从 i 到 n-1 的顺序遍历，当计算 `dp[i][j]` 时 `dp[i+1][j-1]` 可能还没算出来。

**修正**：必须**按长度从短到长**遍历：
```javascript
for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        // ...
    }
}
```

### ❌ 错误 4：忘记空串处理

```javascript
// 错误！start 超过 s.length
if (start > s.length) return;  // 条件写错了
```

`start === s.length` 时表示已处理完整个字符串，应该收集结果。`start > s.length` 不会发生（因为每次递归严格递增 end+1）。

**修正**：`if (start === s.length) { result.push([...path]); return; }`

## 同类题拓展

- **分割回文串 II**：求最少切割次数使所有子串为回文串 -- 使用 DP（不是回溯）
- **复原 IP 地址**：类似的分割回溯，但限制恰好 4 段且每段 0-255
- **单词拆分 II**：在字典中分割字符串，类似结构
