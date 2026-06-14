---
id: "jump-game"
title: "跳跃游戏"
difficulty: "medium"
category: "greedy"
leetcode: 55
tags: ["贪心", "数组", "动态规划"]
template: |
  function solution(nums) {
    // nums[i] 表示在位置 i 能跳跃的最大长度
    // 判断是否能到达最后一个下标
    // 返回 true 或 false
  }
testCases:
  - input: [[2,3,1,1,4]]
    expected: true
  - input: [[3,2,1,0,4]]
    expected: false
  - input: [[0]]
    expected: true
---

## 问题理解

**输入**：
- `nums`: 非负整数数组，`nums[i]` 表示在位置 i 最多能跳 `nums[i]` 步

**输出**：
- 是否能从下标 0 跳到下标 `n-1`

**约束**：
- 在位置 i，可以跳 1 到 `nums[i]` 步中的任意步数
- 跳跃方向固定向前

**边界条件**：
- 只有一个元素时，已经在终点，返回 true
- `nums[0] = 0` 且 n > 1 时，直接无法出发

## 思路拆解

### 解法一：贪心维护最远可达距离 ⭐ 最优解

**关键洞察**：不需要考虑每一步具体跳多少，只需要知道**当前能到达的最远位置**。

遍历每个位置 i 时：
1. 如果 i 超过了当前最远可达距离 → 无法到达位置 i → 返回 false
2. 否则，更新最远可达距离 = `max(当前最远, i + nums[i])`
3. 如果最远可达距离已经覆盖终点 → 返回 true

```javascript
function solution(nums) {
  const n = nums.length;
  let farthest = 0;

  for (let i = 0; i < n; i++) {
    // 当前位置无法到达
    if (i > farthest) {
      return false;
    }

    // 更新最远可达距离
    farthest = Math.max(farthest, i + nums[i]);

    // 已经可以到达终点
    if (farthest >= n - 1) {
      return true;
    }
  }

  return true;
}
```

**逐步示例**：`nums = [2, 3, 1, 1, 4]`

| i | nums[i] | i > farthest? | farthest | >= n-1? |
|---|---------|---------------|----------|---------|
| 0 | 2 | false | max(0, 0+2)=2 | false |
| 1 | 3 | false | max(2, 1+3)=4 | true ✓ |

结果为 true。

**示例**：`nums = [3, 2, 1, 0, 4]`

| i | nums[i] | i > farthest? | farthest | >= n-1? |
|---|---------|---------------|----------|---------|
| 0 | 3 | false | max(0, 0+3)=3 | false |
| 1 | 2 | false | max(3, 1+2)=3 | false |
| 2 | 1 | false | max(3, 2+1)=3 | false |
| 3 | 0 | false | max(3, 3+0)=3 | false |
| 4 | 4 | **true → false** | — | — |

结果为 false，因为卡在位置 3 无法到达位置 4。

### 解法二：动态规划

**思路**：`dp[i]` 表示能否到达位置 i。`dp[i] = any(dp[j] && j + nums[j] >= i)`。

```javascript
function solution(nums) {
  const n = nums.length;
  const dp = new Array(n).fill(false);
  dp[0] = true;

  for (let i = 1; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (dp[j] && j + nums[j] >= i) {
        dp[i] = true;
        break;
      }
    }
  }

  return dp[n - 1];
}
```

| 复杂度 | 贪心 | DP |
|--------|------|-----|
| 时间 | O(n) | O(n²) |
| 空间 | O(1) | O(n) |

贪心解法在时间和空间上都更优。

| 复杂度（贪心） | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) — 仅一个变量 |

## 易错点

### ❌ 错误 1：遍历范围不对

```javascript
// 错误！遍历到 n-1，但不需要（farthest 已经覆盖时可以直接返回）
// 更关键的是：如果 farthest 停在 n-1 之前，i 会超过 farthest 并返回 false
// 这个其实是正确的行为，只是不够早返回
```

### ❌ 错误 2：farthest 更新逻辑错误

```javascript
// 错误！farthest 应该基于当前位置 i
farthest = Math.max(farthest, nums[i]); // 应该是 i + nums[i]
```

`nums[i]` 只是跳的步数，跳完后落在 `i + nums[i]`。忘记了加上当前位置 i。

### ❌ 错误 3：忘记 n=1 的特殊情况

当 `nums = [0]` 时，已经在终点。如果不处理，`farthest = 0, n-1 = 0`，`farthest >= n-1` 为 true，返回 true —— 这个恰好正确。但逻辑上要清楚。

## 同类题拓展

- **跳跃游戏 II**（下一题）：求最小跳跃次数
- **跳跃游戏 III**：可以向左或向右跳，BFS/DFS
- **加油站**：环形路径，是否能绕一圈
- **用最少数量的箭引爆气球**：区间覆盖贪心
