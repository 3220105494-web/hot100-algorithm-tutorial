---
id: "edit-distance"
title: "编辑距离"
difficulty: "medium"
category: "multi-dp"
leetcode: 72
tags: ["动态规划", "字符串"]
template: |
  function solution(word1, word2) {
    // 返回将 word1 转换成 word2 的最少操作数
    // 操作：插入一个字符、删除一个字符、替换一个字符
  }
testCases:
  - input: ["horse", "ros"]
    expected: 3
  - input: ["intention", "execution"]
    expected: 5
  - input: ["", "a"]
    expected: 1
---

## 问题理解

**输入**：
- `word1`, `word2`: 两个字符串

**输出**：
- 将 word1 转换为 word2 的最少操作数

**操作（各有成本 1）**：
1. **插入**一个字符
2. **删除**一个字符
3. **替换**一个字符

**约束**：
- 字符串可能为空

**边界条件**：
- word1 为空 → 插入 word2.length 个字符
- word2 为空 → 删除 word1.length 个字符

## 思路拆解

### 解法一：二维动态规划（双字符串 DP）⭐ 最标准

**状态定义**：`dp[i][j]` 表示将 word1 的前 i 个字符转换为 word2 的前 j 个字符所需的最少操作数。

**转移方程**：
- 如果 `word1[i-1] === word2[j-1]`：
  `dp[i][j] = dp[i-1][j-1]`（不需要操作）
- 否则，三种操作取最小：
  - **替换**：`dp[i-1][j-1] + 1`
  - **删除**：`dp[i-1][j] + 1`（删除 word1[i-1]）
  - **插入**：`dp[i][j-1] + 1`（在 word1 末尾插入 word2[j-1]）

```javascript
function solution(word1, word2) {
  const m = word1.length;
  const n = word2.length;

  // dp[i][j]：word1[0..i-1] → word2[0..j-1] 的最少操作数
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  // 初始化边界
  for (let i = 0; i <= m; i++) dp[i][0] = i; // 删除 i 次
  for (let j = 0; j <= n; j++) dp[0][j] = j; // 插入 j 次

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (word1[i-1] === word2[j-1]) {
        dp[i][j] = dp[i-1][j-1];
      } else {
        dp[i][j] = Math.min(
          dp[i-1][j-1] + 1, // 替换
          dp[i-1][j] + 1,   // 删除
          dp[i][j-1] + 1    // 插入
        );
      }
    }
  }

  return dp[m][n];
}
```

**逐步示例**：`word1 = "horse"`, `word2 = "ros"`

DP 表（dp[i][j]）：

| i\j | ""(0) | r(1) | o(2) | s(3) |
|-----|-------|------|------|------|
| ""  | 0 | 1 | 2 | 3 |
| h   | 1 | 1 | 2 | 3 |
| o   | 2 | 2 | 1 | 2 |
| r   | 3 | 2 | 2 | 2 |
| s   | 4 | 3 | 3 | 2 |
| e   | 5 | 4 | 4 | **3** |

最终答案 3。操作：horse → rorse（替换 h→r）→ rose（删除 r）→ ros（删除 e）。或者 horse → hors（删除 e）→ ros（替换 h→r，删除第二个 r?不，已经删了）。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m × n) |
| 空间 | O(m × n) |

**空间优化**：只保留两行。

```javascript
function solution(word1, word2) {
  const m = word1.length, n = word2.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      if (word1[i-1] === word2[j-1]) {
        curr[j] = prev[j-1];
      } else {
        curr[j] = Math.min(prev[j-1], prev[j], curr[j-1]) + 1;
      }
    }
    [prev, curr] = [curr, prev];
  }

  return prev[n];
}
```

空间复杂度 O(n)。

## 易错点

### ❌ 错误 1：dp 大小定义错误

```javascript
// dp 的大小应该是 (m+1) × (n+1)
// 因为需要表示空字符串的情况
const dp = Array.from({ length: m }, () => new Array(n).fill(0)); // 错误！少了空串行/列
```

### ❌ 错误 2：边界初始化遗漏

```javascript
// dp[i][0] = i（删除 i 个字符）
// dp[0][j] = j（插入 j 个字符）
// 这是递推的基础
```

### ❌ 错误 3：三种操作的含义混淆

- `dp[i-1][j] + 1`：**删除** word1[i-1] → 比较 word1[0..i-2] 与 word2[0..j-1]
- `dp[i][j-1] + 1`：**插入** word2[j-1] → 比较 word1[0..i-1] 与 word2[0..j-2]
- `dp[i-1][j-1] + 1`：**替换** word1[i-1] → word2[j-1]

## 同类题拓展

- **最长公共子序列**（下一题）：LCS 求最长公共部分
- **两个字符串的删除操作**（第15章测验）：只能删除
- **不同的子序列**：计算 word1 的子序列中有多少个 word2
- **正则表达式匹配**：`.` 和 `*` 的匹配 DP
