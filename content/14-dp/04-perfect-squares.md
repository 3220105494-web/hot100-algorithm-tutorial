---
id: "perfect-squares"
title: "完全平方数"
difficulty: "medium"
category: "dp"
leetcode: 279
tags: ["动态规划", "广度优先搜索", "数学"]
template: |
  function solution(n) {
    // n: 正整数
    // 返回和为 n 的最少完全平方数个数
    // 完全平方数：1, 4, 9, 16, 25, ...
  }
testCases:
  - input: [12]
    expected: 3
  - input: [13]
    expected: 2
  - input: [1]
    expected: 1
---

## 问题理解

**输入**：
- `n`: 正整数

**输出**：
- 最少需要多少个完全平方数（1, 4, 9, 16, ...）之和等于 n

**约束**：
- 完全平方数可以重复使用（每种无限个 — 完全背包）

**边界条件**：
- n = 1 时返回 1（1 = 1²）

## 思路拆解

### 解法一：动态规划（完全背包）⭐ 最直观

**状态定义**：`dp[i]` 表示和为 i 所需的最少完全平方数个数。

**转移方程**：对于每个 i，枚举所有可能的完全平方数 j²（j² ≤ i）：
`dp[i] = min(dp[i], dp[i - j²] + 1)`

**初始化**：`dp[0] = 0`（和为 0 需要 0 个数），其余 `dp[i] = Infinity`。

```javascript
function solution(n) {
  const dp = new Array(n + 1).fill(Infinity);
  dp[0] = 0;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j * j <= i; j++) {
      const square = j * j;
      dp[i] = Math.min(dp[i], dp[i - square] + 1);
    }
  }

  return dp[n];
}
```

**逐步示例**：n = 12

| i | j=1 (j²=1) | j=2 (j²=4) | j=3 (j²=9) | dp[i] |
|---|-------------|-------------|-------------|-------|
| 0 | — | — | — | 0 |
| 1 | dp[0]+1=1 | — | — | 1 |
| ... | ... | ... | ... | ... |
| 4 | dp[3]+1=4 | dp[0]+1=1 | — | 1 |
| ... | ... | ... | ... | ... |
| 9 | dp[8]+1=3 | dp[5]+1=3 | dp[0]+1=1 | 1 |
| ... | ... | ... | ... | ... |
| 12 | dp[11]+1=4 | dp[8]+1=3 | dp[3]+1=4 | 3 |

12 = 4 + 4 + 4 = 3 个完全平方数。注意 dp[8] = 2 (8 = 4+4)，所以 dp[12] = dp[8] + 1 = 3 ✓

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × √n) — 外层 n，内层 √n |
| 空间 | O(n) |

### 解法二：BFS（图的最短路径）

**思路**：将问题建模为图 — 从 0 出发，每次加上一个完全平方数到达新节点。求从 0 到 n 的最短路径。

```javascript
function solution(n) {
  // 生成所有 ≤ n 的完全平方数
  const squares = [];
  for (let i = 1; i * i <= n; i++) {
    squares.push(i * i);
  }

  const queue = [0];
  const visited = new Set([0]);
  let level = 0;

  while (queue.length > 0) {
    const size = queue.length;
    level++;

    for (let i = 0; i < size; i++) {
      const current = queue.shift();

      for (const square of squares) {
        const next = current + square;
        if (next === n) return level;
        if (next > n) break; // squares 递增，后面的更大
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }

  return level;
}
```

时间复杂度 O(n)，空间复杂度 O(n)。BFS 在 n 较小时可能比 DP 更快找到答案。

### 解法三：数学定理（Lagrange 四平方定理）

任何正整数最多由 4 个完全平方数组成。答案只能是 1, 2, 3, 4。

1. 检查 n 是否为完全平方数 → 1
2. 检查 n 是否满足 `n = 4^a * (8b + 7)` → 4
3. 检查 n 是否为两个完全平方数之和 → 2
4. 否则 → 3

```javascript
function solution(n) {
  // 1. 是平方数？
  const sqrt = Math.floor(Math.sqrt(n));
  if (sqrt * sqrt === n) return 1;

  // 2. 满足 4^a * (8b+7) 形式 → 4
  let m = n;
  while (m % 4 === 0) m /= 4;
  if (m % 8 === 7) return 4;

  // 3. 是两个平方数之和？
  for (let i = 1; i * i <= n; i++) {
    const rest = n - i * i;
    const restSqrt = Math.floor(Math.sqrt(rest));
    if (restSqrt * restSqrt === rest) return 2;
  }

  // 4. 否则为 3
  return 3;
}
```

时间复杂度 O(√n)，空间复杂度 O(1)。

## 易错点

### ❌ 错误 1：dp 初始化错误

```javascript
// 错误：dp[i] 初始化为 0
const dp = new Array(n + 1).fill(0);
```

如果初始化为 0，`Math.min(dp[i], dp[i-square]+1)` 永远返回 0。正确做法：初始化为 `Infinity`。

### ❌ 错误 2：内循环没有 `<=`

```javascript
// 错误：j * j < i（应该是 <=）
for (let j = 1; j * j < i; j++) { ... }
```

当 `i` 本身就是完全平方数时（如 i=4, j=2），`j² = i`，`dp[0] + 1 = 1`，这是最优解。如果 `<` 会遗漏。

### ❌ 错误 3：dp[0] 忘记初始化

`dp[0] = 0` 是必需的——它是 `dp[j²] = dp[0] + 1 = 1` 的基础。

## 同类题拓展

- **零钱兑换**（下一题）：同样是完全背包
- **平方数之和**：判断一个数是否为两个平方数之和
- **丑数 II**：类似 DP 生成
- **硬币找零 II**：求组合数（不是最少硬币数）
