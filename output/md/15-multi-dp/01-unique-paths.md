---
id: "unique-paths"
title: "不同路径"
difficulty: "medium"
category: "multi-dp"
leetcode: 62
tags: ["动态规划", "组合数学", "数组"]
template: |
  function solution(m, n) {
    // m 行 n 列的网格
    // 从左上角 (0,0) 出发，到右下角 (m-1,n-1)
    // 每次只能向右或向下
    // 返回不同路径数
  }
testCases:
  - input: [3, 7]
    expected: 28
  - input: [3, 2]
    expected: 3
  - input: [1, 1]
    expected: 1
---

## 问题理解

**输入**：
- `m`: 网格行数
- `n`: 网格列数

**输出**：
- 从左上角到右下角的不同路径数

**约束**：
- 每次只能向右或向下移动一步
- 起点 (0,0)，终点 (m-1, n-1)

**边界条件**：
- m=1 或 n=1 → 只有一条路
- m=1, n=1 → 1

## 思路拆解

### 解法一：二维动态规划 ⭐ 最标准

**状态定义**：`dp[i][j]` 表示从 (0,0) 到 (i,j) 的不同路径数。

**转移方程**：到达 (i,j) 的最后一步只能从上方或左方来：
`dp[i][j] = dp[i-1][j] + dp[i][j-1]`

**初始化**：
- 第一行：`dp[0][j] = 1`（只能一直向右）
- 第一列：`dp[i][0] = 1`（只能一直向下）

```javascript
function solution(m, n) {
  const dp = Array.from({ length: m }, () => new Array(n).fill(0));

  // 第一行和第一列只有一种方式
  for (let j = 0; j < n; j++) dp[0][j] = 1;
  for (let i = 0; i < m; i++) dp[i][0] = 1;

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[i][j] = dp[i-1][j] + dp[i][j-1];
    }
  }

  return dp[m-1][n-1];
}
```

**空间优化**：`dp[i][j]` 只依赖于当前行和上一行，可以用一维数组。

```javascript
function solution(m, n) {
  const dp = new Array(n).fill(1); // 第一行全是 1

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[j] = dp[j] + dp[j-1];
      // dp[j] 是上一行的值（dp[i-1][j]）
      // dp[j-1] 是本行刚计算的值（dp[i][j-1]）
    }
  }

  return dp[n-1];
}
```

| 复杂度 | 二维 | 一维优化 |
|--------|------|---------|
| 时间 | O(m × n) | O(m × n) |
| 空间 | O(m × n) | O(n) |

### 解法二：组合数学

总共需要走 `(m-1) + (n-1) = m+n-2` 步，其中选择 `m-1` 步向下（或 `n-1` 步向右）。

路径数 = C(m+n-2, m-1) = (m+n-2)! / ((m-1)! × (n-1)!)

```javascript
function solution(m, n) {
  // C(m+n-2, m-1)
  const N = m + n - 2;
  const k = Math.min(m - 1, n - 1); // 选小的减少计算量
  let result = 1;

  for (let i = 1; i <= k; i++) {
    result = result * (N - k + i) / i;
  }

  return Math.round(result); // 浮点数可能有不精确
}
```

时间复杂度 O(min(m, n))，空间复杂度 O(1)。

## 易错点

### ❌ 错误 1：dp 维度搞反

```javascript
// m 是行数，n 是列数
// dp[m][n] 表示 dp[行数][列数]
// 确保创建正确尺寸：new Array(m).fill(...).map(() => new Array(n))
```

### ❌ 错误 2：空间优化时 dp[j] 的含义

```javascript
// 一维优化中，dp[j] = dp[j](上一行) + dp[j-1](本行左边)
// 必须从左到右更新
for (let j = 1; j < n; j++) {
  dp[j] = dp[j] + dp[j-1];
}
```

### ❌ 错误 3：组合数计算溢出

JavaScript 的 Number 是 64 位浮点数，大数运算可能有精度问题。对于大 m, n，组合数可能超出安全整数范围。但 LeetCode 的数据范围一般可控。

## 同类题拓展

- **不同路径 II**（第15章测验）：网格中有障碍物
- **最小路径和**（下一题）：加权路径
- **三角形最小路径和**：三角形网格的最短路径
- **骑士概率**：概率 DP 在网格上
