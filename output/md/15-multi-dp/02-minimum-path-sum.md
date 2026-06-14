---
id: "minimum-path-sum"
title: "最小路径和"
difficulty: "medium"
category: "multi-dp"
leetcode: 64
tags: ["动态规划", "数组", "矩阵"]
template: |
  function solution(grid) {
    // grid: m × n 非负整数矩阵
    // 从左上角到右下角，每次只能向右或向下
    // 返回路径上数字总和的最小值
  }
testCases:
  - input: [[[1,3,1],[1,5,1],[4,2,1]]]
    expected: 7
  - input: [[[1,2,3],[4,5,6]]]
    expected: 12
  - input: [[[1]]]
    expected: 1
---

## 问题理解

**输入**：
- `grid`: m × n 非负整数矩阵

**输出**：
- 从左上角到右下角的最小路径和

**约束**：
- 只能向右或向下移动
- 路径和 = 路径上所有数字之和

**边界条件**：
- 只有一个格子时返回 grid[0][0]

## 思路拆解

### 解法一：二维 DP 原地修改 ⭐ 最优解

**状态定义**：`dp[i][j]` 表示到达 (i, j) 的最小路径和。

**转移方程**：`dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])`

**优化**：直接在原 grid 上修改，空间 O(1)。

```javascript
function solution(grid) {
  const m = grid.length;
  const n = grid[0].length;

  // 填充第一行
  for (let j = 1; j < n; j++) {
    grid[0][j] += grid[0][j-1];
  }

  // 填充第一列
  for (let i = 1; i < m; i++) {
    grid[i][0] += grid[i-1][0];
  }

  // 填充剩余格子
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      grid[i][j] += Math.min(grid[i-1][j], grid[i][j-1]);
    }
  }

  return grid[m-1][n-1];
}
```

**逐步示例**：`grid = [[1,3,1],[1,5,1],[4,2,1]]`

第 1 步：填充第一行 `[1, 4, 5]`
第 2 步：填充第一列 `[1, 2, 6]`（原始第一列 `[1,1,4]` 累加）

```
初始:         第一行填充:    第一列填充:    最终:
[1,3,1]       [1,4,5]       [1,4,5]       [1,4,5]
[1,5,1]  →    [1,5,1]   →   [2,5,1]   →   [2,7,6]
[4,2,1]       [4,2,1]       [6,2,1]       [6,8,7]
```

最终 `grid[2][2] = 7`，对应路径：1 → 3 → 1 → 1 → 1（右下），和 = 7。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m × n) |
| 空间 | O(1) — 原地修改 |

### 解法二：新建 DP 数组

```javascript
function solution(grid) {
  const m = grid.length;
  const n = grid[0].length;
  const dp = Array.from({ length: m }, () => new Array(n).fill(0));

  dp[0][0] = grid[0][0];

  for (let j = 1; j < n; j++) dp[0][j] = dp[0][j-1] + grid[0][j];
  for (let i = 1; i < m; i++) dp[i][0] = dp[i-1][0] + grid[i][0];

  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      dp[i][j] = grid[i][j] + Math.min(dp[i-1][j], dp[i][j-1]);
    }
  }

  return dp[m-1][n-1];
}
```

空间复杂度 O(m × n)。在不能修改输入的场景下使用。

## 易错点

### ❌ 错误 1：忘记处理第一行/第一列

第一行和第一列只有一条路径（一直向右或一直向下），必须单独处理或初始化。

### ❌ 错误 2：原地修改时的顺序

```javascript
// 先处理第一行，再处理第一列，最后处理内部
// 注意：第一行填充时 grid[0][0] 保持原值
// 第一列填充时 grid[0][0] 已被修改（如果先填充第一行）
// 但 grid[0][0] 作为起点，只需要保持原始值
```

### ❌ 错误 3：边界条件 m=1 或 n=1

当只有一行或一列时，跳过双层循环，直接返回边界累积值。

## 同类题拓展

- **不同路径**（上一题）：无权网格的路径计数
- **不同路径 II**（测验题）：有障碍物
- **地下城游戏**：反方向 DP（从终点到起点）
- **三角形最小路径和**：三角形结构的路径
