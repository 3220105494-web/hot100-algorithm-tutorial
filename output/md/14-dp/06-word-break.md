---
id: "word-break"
title: "单词拆分"
difficulty: "medium"
category: "dp"
leetcode: 139
tags: ["动态规划", "哈希表", "字符串", "字典树"]
template: |
  function solution(s, wordDict) {
    // s: 非空字符串
    // wordDict: 字符串列表（字典）
    // 返回 s 是否可以被空格拆分为字典中的单词
    // 字典中的单词可以重复使用
  }
testCases:
  - input: ["leetcode", ["leet","code"]]
    expected: true
  - input: ["applepenapple", ["apple","pen"]]
    expected: true
  - input: ["catsandog", ["cats","dog","sand","and","cat"]]
    expected: false
---

## 问题理解

**输入**：
- `s`: 非空字符串
- `wordDict`: 字典单词列表

**输出**：
- 布尔值，s 是否可完全拆分为字典中的单词

**约束**：
- 单词可重复使用
- 拆分必须覆盖整个字符串

**边界条件**：
- s 本身就在字典中 → true
- 字典中没有任何前缀 → false

## 思路拆解

### 解法一：动态规划 ⭐ 最优解

**状态定义**：`dp[i]` 表示 s 的前 i 个字符（`s[0..i-1]`）是否可被拆分。

**转移方程**：
`dp[i] = any(dp[j] && wordSet.has(s[j..i-1]))`，其中 `0 <= j < i`

意思是：前 i 个字符可拆分 = 存在切分点 j，使得前 j 个字符可拆分 + 剩下的子串在字典中。

```javascript
function solution(s, wordDict) {
  const n = s.length;
  const wordSet = new Set(wordDict);
  const dp = new Array(n + 1).fill(false);
  dp[0] = true; // 空字符串可拆分

  for (let i = 1; i <= n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && wordSet.has(s.substring(j, i))) {
        dp[i] = true;
        break; // 找到一个切分即可
      }
    }
  }

  return dp[n];
}
```

**逐步示例**：`s = "leetcode"`, `wordDict = ["leet", "code"]`

| i | j 枚举 | dp[j] | s[j..i-1] | in dict? | dp[i] |
|---|--------|-------|-----------|----------|-------|
| 1 | j=0 | T | "l" | no | F |
| 2 | j=0,1 | T,F | "le"/"e" | no | F |
| 3 | j=0,1,2 | T,F,F | "lee"/"ee"/"e" | no | F |
| 4 | j=0,1,2,3 | T,F,F,F | "leet"/"eet"/"et"/"t" | j=0 yes | T |
| 5 | j=0..4 | T,F,F,F,T | ... | no | F |
| 6 | j=0..5 | ... | ... | no | F |
| 7 | j=0..6 | ... | ... | no | F |
| 8 | j=0..7 | T at j=4 | "code" | yes | T |

结果：`dp[8] = true`（拆分为 "leet"+"code"）。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) |
| 空间 | O(n + k) — dp 数组 + wordSet |

**优化**：j 只需从最长单词长度范围检查。

```javascript
function solution(s, wordDict) {
  const n = s.length;
  const wordSet = new Set(wordDict);
  const maxLen = Math.max(...wordDict.map(w => w.length));
  const dp = new Array(n + 1).fill(false);
  dp[0] = true;

  for (let i = 1; i <= n; i++) {
    // j 从 i-1 往回走最多 maxLen 步
    for (let j = i - 1; j >= Math.max(0, i - maxLen); j--) {
      if (dp[j] && wordSet.has(s.substring(j, i))) {
        dp[i] = true;
        break;
      }
    }
  }

  return dp[n];
}
```

### 解法二：记忆化递归（DFS + Memo）

```javascript
function solution(s, wordDict) {
  const wordSet = new Set(wordDict);
  const memo = new Map();

  function canBreak(start) {
    if (start === s.length) return true;
    if (memo.has(start)) return memo.get(start);

    for (let end = start + 1; end <= s.length; end++) {
      if (wordSet.has(s.substring(start, end)) && canBreak(end)) {
        memo.set(start, true);
        return true;
      }
    }

    memo.set(start, false);
    return false;
  }

  return canBreak(0);
}
```

## 易错点

### ❌ 错误 1：dp[0] 初始化

```javascript
// 错误：dp[0] = false
dp[0] = false;
```

`dp[0]` 表示空字符串的拆分结果。空字符串不需要拆分即可满足条件，必须为 true。它是整个 DP 的基础。

### ❌ 错误 2：substring 边界

```javascript
// s.substring(j, i) 截取的是 s[j..i-1]
// dp[i] 对应 s[0..i-1]（前 i 个字符）
// dp[j] 对应 s[0..j-1]（前 j 个字符）
// s[j..i-1] 是从索引 j 到 i-1 的子串
```

### ❌ 错误 3：内循环方向导致提前 break 失败

```javascript
// 从 0 到 i-1 正序检查是可以的
// 但从 i-1 倒序检查（配合 maxLen 优化）通常更快
// 倒序不会导致正确性问题
```

## 同类题拓展

- **单词拆分 II**：返回所有可能的拆分方案（回溯+记忆化）
- **连接词**：找出列表中能由其他单词拼接而成的单词
- **字符串解码**：带数字的编码字符串解码
- **分割回文串**：将字符串分割为回文子串
