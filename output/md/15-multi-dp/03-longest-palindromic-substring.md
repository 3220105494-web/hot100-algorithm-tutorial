---
id: "longest-palindromic-substring"
title: "最长回文子串"
difficulty: "medium"
category: "multi-dp"
leetcode: 5
tags: ["动态规划", "双指针", "字符串"]
template: |
  function solution(s) {
    // s: 字符串
    // 返回 s 中最长的回文子串
    // 如果有多个，返回任意一个
  }
testCases:
  - input: ["babad"]
    expected: "bab"
  - input: ["cbbd"]
    expected: "bb"
  - input: ["a"]
    expected: "a"
---

## 问题理解

**输入**：
- `s`: 字符串

**输出**：
- 最长的回文子串（正读反读相同）

**约束**：
- 子串必须连续
- 如果有多个最长回文子串，返回任意一个

**边界条件**：
- 长度为 0 → ""
- 长度为 1 → s 本身
- 所有字符相同时 → 整个字符串

## 思路拆解

### 解法一：中心扩展法 ⭐ 最优解 O(n²) 时间 O(1) 空间

**关键洞察**：回文串是关于中心对称的。从每个位置（或两个位置之间）向两边扩展。

回文有两种形式：
- **奇数长度**：中心是一个字符，如 "aba"
- **偶数长度**：中心是两个字符之间，如 "abba"

```javascript
function solution(s) {
  if (s.length < 2) return s;

  let start = 0, maxLen = 0;

  // 扩展函数
  function expand(left, right) {
    while (left >= 0 && right < s.length && s[left] === s[right]) {
      left--;
      right++;
    }
    // while 结束后 left 和 right 都在回文边界外
    const len = right - left - 1;
    if (len > maxLen) {
      maxLen = len;
      start = left + 1;
    }
  }

  for (let i = 0; i < s.length; i++) {
    expand(i, i);     // 奇数长度
    expand(i, i + 1); // 偶数长度
  }

  return s.substring(start, start + maxLen);
}
```

**逐步示例**：`s = "babad"`

| i | expand(i,i) | 回文 | expand(i,i+1) | 回文 | maxLen |
|---|-------------|------|---------------|------|--------|
| 0 | (0,0)→"b" | "b" | (0,1) ba≠bb | "" | 1 |
| 1 | (1,1)→"aba" | "aba" | (1,2) ab≠aa | "" | 3 |
| 2 | (2,2)→"bab" | "bab" | (2,3) ba≠bb | "" | 3 |
| 3 | (3,3)→"a" | "a" | (3,4)→"d" | "d" | 3 |
| 4 | (4,4)→"d" | "d" | — | — | 3 |

结果："bab" 或 "aba"。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 每个中心扩展最多 O(n) |
| 空间 | O(1) |

### 解法二：动态规划（区间 DP）

**状态定义**：`dp[i][j]` 表示 `s[i..j]` 是否为回文子串。

**转移方程**：`dp[i][j] = (s[i] === s[j]) && (j - i < 3 || dp[i+1][j-1])`

- 长度 1（i=j）：总是回文
- 长度 2（j=i+1）：`s[i] === s[j]`
- 长度 >= 3：两端相等且内部也是回文

```javascript
function solution(s) {
  const n = s.length;
  if (n < 2) return s;

  const dp = Array.from({ length: n }, () => new Array(n).fill(false));
  let start = 0, maxLen = 1;

  // 长度为 1 的都是回文
  for (let i = 0; i < n; i++) dp[i][i] = true;

  // 按长度从小到大填充
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;

      if (s[i] === s[j]) {
        if (len <= 3) {
          dp[i][j] = true; // "a", "aa", "aba"
        } else {
          dp[i][j] = dp[i+1][j-1];
        }
      }

      if (dp[i][j] && len > maxLen) {
        maxLen = len;
        start = i;
      }
    }
  }

  return s.substring(start, start + maxLen);
}
```

| 复杂度（DP） | 值 |
|--------|-----|
| 时间 | O(n²) |
| 空间 | O(n²) |

### 解法三：Manacher 算法 O(n)

马拉车算法可以在 O(n) 时间内解决，但属于进阶内容。面试中中心扩展法已经足够。

```javascript
function solution(s) {
  // 插入分隔符 "#a#b#a#"
  const T = '#' + s.split('').join('#') + '#';
  const n = T.length;
  const P = new Array(n).fill(0);
  let C = 0, R = 0, maxLen = 0, center = 0;

  for (let i = 0; i < n; i++) {
    const mirror = 2 * C - i;
    if (i < R) P[i] = Math.min(R - i, P[mirror]);

    while (i - P[i] - 1 >= 0 && i + P[i] + 1 < n
           && T[i - P[i] - 1] === T[i + P[i] + 1]) {
      P[i]++;
    }

    if (i + P[i] > R) {
      C = i;
      R = i + P[i];
    }

    if (P[i] > maxLen) {
      maxLen = P[i];
      center = i;
    }
  }

  const start = Math.floor((center - maxLen) / 2);
  return s.substring(start, start + maxLen);
}
```

## 易错点

### ❌ 错误 1：中心扩展忘记 while 后的边界调整

```javascript
// while 结束后，left 和 right 都在回文串边界之外
// 正确的长度 = right - left - 1
// 正确的起始 = left + 1
```

### ❌ 错误 2：DP 遍历顺序错误

```javascript
// 区间 DP 必须按长度从小到大填充
// 因为 dp[i][j] 依赖 dp[i+1][j-1]（更短的长度）
// 如果按 i 从 0 到 n-1，j 从 0 到 n-1 会出错
```

### ❌ 错误 3：DP 中 len <= 3 的特殊处理

当 `len=2`（"aa"）或 `len=3`（"aba"）时，`dp[i+1][j-1]` 可能访问未定义的区域或不正确的值。应该直接用 `s[i] === s[j]` 判断。

## 同类题拓展

- **回文子串的个数**（LeetCode 647）：统计有多少个回文子串
- **最长回文子序列**：子序列不要求连续
- **分割回文串**：将字符串分割为回文子串（回溯）
- **最短回文串**：在字符串开头添加最少字符使其成为回文
