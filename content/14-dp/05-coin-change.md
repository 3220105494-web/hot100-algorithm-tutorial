---
id: "coin-change"
title: "零钱兑换"
difficulty: "medium"
category: "dp"
leetcode: 322
tags: ["动态规划", "广度优先搜索", "背包问题"]
template: |
  function solution(coins, amount) {
    // coins: 不同面额的硬币数组
    // amount: 目标金额
    // 返回凑成总金额的最少硬币个数
    // 如果无法凑出，返回 -1
  }
testCases:
  - input: [[1,2,5], 11]
    expected: 3
  - input: [[2], 3]
    expected: -1
  - input: [[1], 0]
    expected: 0
---

## 问题理解

**输入**：
- `coins`: 不同面额的硬币数组（每种无限个 — 完全背包）
- `amount`: 目标金额

**输出**：
- 最少硬币数，凑不出返回 -1

**约束**：
- 硬币数量无限
- 硬币面额都是正整数
- amount 可以为 0

**边界条件**：
- amount = 0 → 返回 0
- 所有硬币面额都大于 amount → 返回 -1

## 思路拆解

### 解法一：动态规划（完全背包）⭐ 最标准

**状态定义**：`dp[a]` 表示凑成金额 a 所需的最少硬币数。

**转移方程**：`dp[a] = min(dp[a], dp[a - coin] + 1)`，对每种硬币尝试。

**初始化**：`dp[0] = 0`，其余 `dp[a] = Infinity`（或 amount+1 作为哨兵）。

```javascript
function solution(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (a >= coin) {
        dp[a] = Math.min(dp[a], dp[a - coin] + 1);
      }
    }
  }

  return dp[amount] > amount ? -1 : dp[amount];
}
```

**逐步示例**：`coins = [1, 2, 5], amount = 11`

| a | coin=1 | coin=2 | coin=5 | dp[a] |
|---|--------|--------|--------|-------|
| 0 | — | — | — | 0 |
| 1 | dp[0]+1=1 | a<coin | a<coin | 1 |
| 2 | dp[1]+1=2 | dp[0]+1=1 | a<coin | 1 |
| 3 | dp[2]+1=2 | dp[1]+1=2 | a<coin | 2 |
| 4 | dp[3]+1=3 | dp[2]+1=2 | a<coin | 2 |
| 5 | dp[4]+1=3 | dp[3]+1=3 | dp[0]+1=1 | 1 |
| ... | ... | ... | ... | ... |
| 11 | dp[10]+1=3 | dp[9]+1=4 | dp[6]+1=3 | 3 |

最优：`11 = 5 + 5 + 1`，共 3 枚硬币。另一种：`11 = 5 + 2 + 2 + 2`，需要 4 枚。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(amount × k) — k 为硬币种类数 |
| 空间 | O(amount) |

### 解法二：BFS（找最短路径）

**思路**：从 0 出发，每次加上一枚硬币的面额。求到达 amount 的最短步数。

```javascript
function solution(coins, amount) {
  if (amount === 0) return 0;

  const queue = [0];
  const visited = new Set([0]);
  let steps = 0;

  while (queue.length > 0) {
    const size = queue.length;
    steps++;

    for (let i = 0; i < size; i++) {
      const current = queue.shift();

      for (const coin of coins) {
        const next = current + coin;
        if (next === amount) return steps;
        if (next > amount || visited.has(next)) continue;

        visited.add(next);
        queue.push(next);
      }
    }
  }

  return -1;
}
```

### 解法三：另一种 DP 遍历顺序（先硬币后金额）

```javascript
function solution(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;

  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      dp[a] = Math.min(dp[a], dp[a - coin] + 1);
    }
  }

  return dp[amount] > amount ? -1 : dp[amount];
}
```

这种顺序（硬币外层、金额内层）利用了完全背包的优化。两种顺序答案相同。

## 易错点

### ❌ 错误 1：哨兵值选择不当

```javascript
// 错误：用 Infinity，但后续 +1 变成 Infinity（正确），但比较时要小心
// 推荐：用 amount + 1（比最大可能的 amount 还要大 1）
const dp = new Array(amount + 1).fill(amount + 1);
```

### ❌ 错误 2：忘记判断不可达

```javascript
// 错误：直接返回 dp[amount]
return dp[amount]; // 可能是 Infinity 或 amount+1
```

应该判断：`return dp[amount] > amount ? -1 : dp[amount];`

### ❌ 错误 3：amount = 0 的情况

```javascript
// 如果没有处理 amount=0 的情况
// dp[0] = 0, dp 长度是 amount+1 = 1，循环不会执行，返回 dp[0]=0 ✓
// 大多数实现能自然处理，但 BFS 需要特殊处理
```

## 同类题拓展

- **零钱兑换 II**（第14章测验）：求组合数，不是最少个数
- **完全平方数**（上一题）：硬币是平方数
- **组合总和 IV**：求排列数（顺序有关）
- **单词拆分**（下一题）：字符串上的完全背包
