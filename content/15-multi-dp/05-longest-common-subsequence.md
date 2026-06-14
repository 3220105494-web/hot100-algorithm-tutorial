---
id: "longest-common-subsequence"
title: "最长公共子序列"
difficulty: "medium"
category: "multi-dp"
leetcode: 1143
tags: ["动态规划", "字符串"]
template: |
  function solution(text1, text2) {
    // text1, text2: 两个字符串
    // 返回它们的最长公共子序列的长度
    // 子序列不要求连续，但保持相对顺序
  }
testCases:
  - input: ["abcde", "ace"]
    expected: 3
  - input: ["abc", "abc"]
    expected: 3
  - input: ["abc", "def"]
    expected: 0
---

## 问题理解

**输入**：
- `text1`, `text2`: 两个字符串

**输出**：
- 最长公共子序列（LCS）的长度

**约束**：
- 子序列不要求连续，但保持原始顺序
- 区分大小写

**边界条件**：
- 任一字符串为空 → 0
- 没有公共字符 → 0

## 思路拆解

### 解法一：二维动态规划 ⭐ 最标准

**状态定义**：`dp[i][j]` 表示 `text1[0..i-1]` 和 `text2[0..j-1]` 的最长公共子序列长度。

**转移方程**：
- 如果 `text1[i-1] === text2[j-1]`（字符匹配）：
  `dp[i][j] = dp[i-1][j-1] + 1`
- 否则（字符不匹配）：
  `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`
  即：要么跳过 text1 的这个字符，要么跳过 text2 的这个字符

```javascript
function solution(text1, text2) {
  const m = text1.length;
  const n = text2.length;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i-1] === text2[j-1]) {
        dp[i][j] = dp[i-1][j-1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);
      }
    }
  }

  return dp[m][n];
}
```

**逐步示例**：`text1 = "abcde"`, `text2 = "ace"`

DP 表：

| i\j | "" | a | c | e |
|-----|----|---|---|---|
| ""  | 0 | 0 | 0 | 0 |
| a   | 0 | 1 | 1 | 1 |
| b   | 0 | 1 | 1 | 1 |
| c   | 0 | 1 | 2 | 2 |
| d   | 0 | 1 | 2 | 2 |
| e   | 0 | 1 | 2 | **3** |

LCS = "ace"，长度为 3。

**追溯 LCS 内容**：从 `dp[m][n]` 倒推。

```javascript
function getLCS(text1, text2, dp) {
  let i = text1.length, j = text2.length;
  const lcs = [];

  while (i > 0 && j > 0) {
    if (text1[i-1] === text2[j-1]) {
      lcs.push(text1[i-1]);
      i--; j--;
    } else if (dp[i-1][j] >= dp[i][j-1]) {
      i--;
    } else {
      j--;
    }
  }

  return lcs.reverse().join('');
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m × n) |
| 空间 | O(m × n) |

**空间优化**：与编辑距离类似，只需两行。

```javascript
function solution(text1, text2) {
  const m = text1.length, n = text2.length;
  let prev = new Array(n + 1).fill(0);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i-1] === text2[j-1]) {
        curr[j] = prev[j-1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j-1]);
      }
    }
    [prev, curr] = [curr, prev];
  }

  return prev[n];
}
```

空间复杂度 O(n)。

### 解法二：记忆化递归

```javascript
function solution(text1, text2) {
  const memo = new Map();

  function dfs(i, j) {
    if (i === text1.length || j === text2.length) return 0;

    const key = `${i},${j}`;
    if (memo.has(key)) return memo.get(key);

    let result;
    if (text1[i] === text2[j]) {
      result = 1 + dfs(i + 1, j + 1);
    } else {
      result = Math.max(dfs(i + 1, j), dfs(i, j + 1));
    }

    memo.set(key, result);
    return result;
  }

  return dfs(0, 0);
}
```

## 易错点

### ❌ 错误 1：dp 大小定义

```javascript
// dp 大小为 (m+1)×(n+1)，其中 dp[i][j] 对应 text1[0..i-1] 和 text2[0..j-1]
// 注意字符索引差 1
if (text1[i-1] === text2[j-1]) { ... }
```

### ❌ 错误 2：不匹配时取 max 而非 dp[i-1][j-1]

```javascript
// 错误：不匹配时又回到了 dp[i-1][j-1]
dp[i][j] = dp[i-1][j-1]; // 这是错误的！
```

不匹配时，应该取 `max(dp[i-1][j], dp[i][j-1])`，即分别尝试跳过 text1 或 text2 的当前字符。

### ❌ 错误 3：dp[i][j] 的含义混淆

`dp[i][j]` 是"前 i 个字符"和"前 j 个字符"的 LCS 长度，不是以 i 和 j 结尾的 LCS 长度。

## 同类题拓展

- **最长公共子数组**：子数组要求连续，用 dp 但有细微差别
- **编辑距离**（上一题）：在 LCS 基础上加了插入/删除/替换
- **不相交的线**：与 LCS 完全等价（画出最大的不相交连线数）
- **最短公共超序列**：包含两个字符串的最短字符串长度
