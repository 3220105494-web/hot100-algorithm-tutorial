---
id: "jump-game-ii"
title: "跳跃游戏 II"
difficulty: "medium"
category: "greedy"
leetcode: 45
tags: ["贪心", "数组", "BFS"]
template: |
  function solution(nums) {
    // nums[i] 表示在位置 i 能跳跃的最大长度
    // 返回到达最后一个位置的最小跳跃次数
    // 输入保证可以到达终点
  }
testCases:
  - input: [[2,3,1,1,4]]
    expected: 2
  - input: [[2,3,0,1,4]]
    expected: 2
  - input: [[1]]
    expected: 0
---

## 问题理解

**输入**：
- `nums`: 非负整数数组，`nums[i]` 表示在位置 i 最多能跳 `nums[i]` 步

**输出**：
- 从下标 0 跳到下标 `n-1` 的**最小跳跃次数**

**约束**：
- 保证可以到达终点
- 每次可以跳 1 到 `nums[i]` 步

**边界条件**：
- n = 1 时，不需要跳，返回 0

## 思路拆解

### 解法一：贪心分层跳跃（BFS 思想）⭐ 最优解

**关键洞察**：把每次跳跃想象成 BFS 的一层。当前跳跃覆盖的范围 `[start, end]` 是"这一层"的所有可达位置。在遍历这一层时，我们计算"下一层"的最远边界。

每一跳结束后，进入下一层（更新范围），跳跃次数 +1。

```javascript
function solution(nums) {
  const n = nums.length;
  if (n <= 1) return 0;

  let jumps = 0;          // 跳跃次数
  let currentEnd = 0;     // 当前跳跃范围的终点
  let farthest = 0;       // 下一跳能到达的最远位置

  for (let i = 0; i < n - 1; i++) {
    // 在遍历当前层时，不断扩展下一跳的最远边界
    farthest = Math.max(farthest, i + nums[i]);

    // 走到了当前层的终点，必须起跳
    if (i === currentEnd) {
      jumps++;
      currentEnd = farthest;

      // 如果下一跳的终点已经覆盖最后一个位置，结束
      if (currentEnd >= n - 1) {
        break;
      }
    }
  }

  return jumps;
}
```

**逐步示例**：`nums = [2, 3, 1, 1, 4]`

初始：`jumps=0, currentEnd=0, farthest=0`

| i | nums[i] | i+nums[i] | farthest | i===currentEnd? | jumps | currentEnd |
|---|---------|-----------|----------|-----------------|-------|------------|
| 0 | 2 | 2 | 2 | **是** → 起跳 | 1 | 2 |
| 1 | 3 | 4 | 4 | 否 | 1 | 2 |
| 2 | 1 | 3 | 4 | **是** → 起跳 | 2 | 4 |

`currentEnd = 4 >= n-1 = 4`，结束。共 2 跳。

**解释**：
- 第 1 跳：从位置 0 出发，可以到达 {1, 2}
- 第 2 跳：从 {1, 2} 出发，可以到达位置 4（终点）

### 解法二：动态规划

**思路**：`dp[i]` 表示到达位置 i 的最少跳跃次数。

```javascript
function solution(nums) {
  const n = nums.length;
  const dp = new Array(n).fill(Infinity);
  dp[0] = 0;

  for (let i = 0; i < n; i++) {
    // 从位置 i 可以跳到哪些位置
    for (let j = i + 1; j <= i + nums[i] && j < n; j++) {
      dp[j] = Math.min(dp[j], dp[i] + 1);
    }
  }

  return dp[n - 1];
}
```

| 复杂度 | 贪心 | DP |
|--------|------|-----|
| 时间 | O(n) | O(n²) |
| 空间 | O(1) | O(n) |

| 复杂度（贪心） | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) — 常量级变量 |

## 易错点

### ❌ 错误 1：遍历到 n-1 而不是 n-2

```javascript
// 错误：遍历到 n-1 会让 lastIndex 处的起跳也被计入
for (let i = 0; i < n; i++) { ... }
```

如果 i 到了 `n-1`（最后一个位置），就不需要再起跳了。循环应在 `n-2` 处停止。或者用 `i < n - 1`。

### ❌ 错误 2：farthest 每次重新计算

```javascript
// 错误：在 i === currentEnd 时重置 farthest
if (i === currentEnd) {
  jumps++;
  currentEnd = farthest;
  farthest = 0; // 不需要重置！它应该继续增长
}
```

`farthest` 应该是全局的——它表示"在当前层和下一层中，能到达的最远距离"。重置为 0 会丢失信息。

### ❌ 错误 3：忘记 n=1 的特殊情况

当 `nums = [1]` 时，已经到达终点，不需要跳。返回 0。

## 同类题拓展

- **跳跃游戏**（上一题）：只需判断能否到达
- **跳跃游戏 III**：可以左右跳，BFS 求最短路径
- **单词接龙**：BFS 分层思想类似
- **最小覆盖子串**：滑动窗口的最短覆盖
