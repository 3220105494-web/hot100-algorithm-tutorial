---
id: "climbing-stairs"
title: "爬楼梯"
difficulty: "easy"
category: "dp"
leetcode: 70
tags: ["动态规划", "记忆化搜索", "数学"]
template: |
  function solution(n) {
    // n: 楼梯阶数
    // 返回有多少种不同的方法爬到楼顶
    // 每次可以爬 1 或 2 阶
  }
testCases:
  - input: [2]
    expected: 2
  - input: [3]
    expected: 3
  - input: [4]
    expected: 5
---

## 问题理解

**输入**：
- `n`: 正整数，楼梯总阶数

**输出**：
- 爬到第 n 阶的不同方法数

**约束**：
- 每次可以爬 1 阶或 2 阶
- 方法数 = 从 0 到 n 的不同路径数

**边界条件**：
- n = 1 时返回 1
- n = 2 时返回 2（1+1 或 2）

## 思路拆解

### 解法一：动态规划 ⭐ 最优解

**状态定义**：`dp[i]` 表示爬到第 i 阶的方法数。

**转移方程**：到达第 i 阶的最后一步有两种可能：
- 从 i-1 跨 1 阶上来 → `dp[i-1]` 种方式到达 i-1
- 从 i-2 跨 2 阶上来 → `dp[i-2]` 种方式到达 i-2

因此：`dp[i] = dp[i-1] + dp[i-2]`

这正是 Fibonacci 数列。

```javascript
function solution(n) {
  if (n <= 2) return n;

  const dp = new Array(n + 1);
  dp[1] = 1;
  dp[2] = 2;

  for (let i = 3; i <= n; i++) {
    dp[i] = dp[i-1] + dp[i-2];
  }

  return dp[n];
}
```

**空间优化**：我们只需要 dp[i-1] 和 dp[i-2]。

```javascript
function solution(n) {
  if (n <= 2) return n;

  let prev2 = 1; // dp[i-2]
  let prev1 = 2; // dp[i-1]

  for (let i = 3; i <= n; i++) {
    const current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}
```

| 复杂度 | 数组法 | 滚动变量法 |
|--------|--------|-----------|
| 时间 | O(n) | O(n) |
| 空间 | O(n) | O(1) |

### 解法二：记忆化递归

```javascript
function solution(n) {
  const memo = new Map();

  function climb(i) {
    if (i <= 2) return i;
    if (memo.has(i)) return memo.get(i);

    const result = climb(i - 1) + climb(i - 2);
    memo.set(i, result);
    return result;
  }

  return climb(n);
}
```

时间复杂度 O(n)，空间复杂度 O(n)（递归栈 + memo）。

## 易错点

### ❌ 错误 1：dp[0] 的定义混淆

```javascript
// 有些写法用 dp[0] = 1, dp[1] = 1
dp[0] = 1;
dp[1] = 1;
for (let i = 2; i <= n; i++) {
  dp[i] = dp[i-1] + dp[i-2];
}
return dp[n]; // n=3 → dp[3]=3 ✓
```

这是正确的。`dp[0]` 表示"爬到第 0 阶的方法数"（1 种，即不爬）。关键是保持定义一致性。

### ❌ 错误 2：n=1 时数组越界

```javascript
// 错误：n=1 时，dp[2] = 2 会越界
const dp = new Array(n + 1);
dp[1] = 1;
dp[2] = 2; // 当 n=1 时越界！
```

**修正**：添加 `if (n <= 2) return n;` 保卫子句。

### ❌ 错误 3：滚动变量初始顺序搞反

```javascript
// prev1 和 prev2 的含义要明确：prev1 = dp[i-1], prev2 = dp[i-2]
// 对于 i=3，prev1 初值=dp[2]=2, prev2 初值=dp[1]=1
```

## 同类题拓展

- **爬楼梯含成本**（LeetCode 746）：每阶有花费，求最小总花费
- **斐波那契数**（LeetCode 509）：标准 Fibonacci
- **不同的二叉搜索树**（第15章）：Catalan 数
- **解码方法**：字符串解码方案计数
