---
id: "house-robber"
title: "打家劫舍"
difficulty: "medium"
category: "dp"
leetcode: 198
tags: ["动态规划", "数组"]
template: |
  function solution(nums) {
    // nums[i] 表示第 i 家的现金
    // 返回能偷到的最高金额
    // 不能偷相邻的两家
  }
testCases:
  - input: [[1,2,3,1]]
    expected: 4
  - input: [[2,7,9,3,1]]
    expected: 12
  - input: [[2,1,1,2]]
    expected: 4
---

## 问题理解

**输入**：
- `nums`: 非负整数数组，`nums[i]` 表示第 i 家的金额

**输出**：
- 能偷到的最大总金额

**约束**：
- 不能偷相邻的两家（触发警报）
- 可以跳过任意多家

**边界条件**：
- 空数组 → 0
- 只有一家 → nums[0]
- 只有两家 → max(nums[0], nums[1])

## 思路拆解

### 解法一：动态规划 ⭐ 最优解

**状态定义**：`dp[i]` 表示前 i 家（0-indexed）能偷到的最大金额。

**转移方程**：对于第 i 家，有两个选择：
- **不偷第 i 家**：收益 = `dp[i-1]`
- **偷第 i 家**：收益 = `dp[i-2] + nums[i]`（第 i-1 家不能偷）

`dp[i] = max(dp[i-1], dp[i-2] + nums[i])`

```javascript
function solution(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];

  const dp = new Array(n);
  dp[0] = nums[0];
  dp[1] = Math.max(nums[0], nums[1]);

  for (let i = 2; i < n; i++) {
    dp[i] = Math.max(dp[i-1], dp[i-2] + nums[i]);
  }

  return dp[n-1];
}
```

**空间优化**：只需要 dp[i-1] 和 dp[i-2]。

```javascript
function solution(nums) {
  const n = nums.length;
  if (n === 0) return 0;
  if (n === 1) return nums[0];

  let prev2 = nums[0];                  // dp[i-2]
  let prev1 = Math.max(nums[0], nums[1]); // dp[i-1]

  for (let i = 2; i < n; i++) {
    const current = Math.max(prev1, prev2 + nums[i]);
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}
```

**逐步示例**：`nums = [2, 7, 9, 3, 1]`

| i | nums[i] | dp[i-1] | dp[i-2]+nums[i] | dp[i] |
|---|---------|---------|-----------------|-------|
| 0 | 2 | — | — | 2 |
| 1 | 7 | — | — | max(2,7)=7 |
| 2 | 9 | 7 | 2+9=11 | max(7,11)=11 |
| 3 | 3 | 11 | 7+3=10 | max(11,10)=11 |
| 4 | 1 | 11 | 11+1=12 | max(11,12)=12 |

最优方案：偷第 1 家(7)和第 4 家(1)，或者偷第 1 家(7)和第 3 家(3) → 更优是 7+1=12？不对，按表格应该是偷 {1, 3, 5}？等等，检查：`dp[4]=12`，路径追溯：
- `dp[4]` 选 `dp[2]+nums[4]=11+1=12`，即偷第 {0, 2, 4} 家 = 2+9+1 = 12
- 或者偷第 {1, 3} 家 = 7+3 = 10

所以最优是偷 {0, 2, 4} 家，金额 = 2 + 9 + 1 = 12。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) — 滚动变量 |

### 解法二：打家劫舍的通用公式

更直观的理解——用两个变量：
- `rob`：偷当前家的最大收益
- `notRob`：不偷当前家的最大收益

```javascript
function solution(nums) {
  let rob = 0;    // 偷当前家
  let notRob = 0; // 不偷当前家

  for (const num of nums) {
    const prevRob = rob;
    rob = notRob + num;              // 偷当前 = 之前不偷 + 当前金额
    notRob = Math.max(prevRob, notRob); // 不偷当前 = 之前的最优解
  }

  return Math.max(rob, notRob);
}
```

## 易错点

### ❌ 错误 1：n=1 时 dp[1] 越界

```javascript
dp[0] = nums[0];
dp[1] = Math.max(nums[0], nums[1]); // n=1 时越界
```

**修正**：在设置 `dp[1]` 前检查 `n >= 2`。

### ❌ 错误 2：滚动变量初始值错误

```javascript
// 错误：prev2 应该是 nums[0]，prev1 应该是 max(nums[0], nums[1])
let prev2 = 0; // 错误！对于 [2,1,1,2] 会得到错误结果
```

### ❌ 错误 3：转移方程写反

```javascript
// 错误：用 dp[i-2] + nums[i-1]（索引偏移混乱）
dp[i] = Math.max(dp[i-1], dp[i-2] + nums[i-1]);
```

保持索引一致：`dp[i]` 对应 `nums[i]`，用 0-based。

## 同类题拓展

- **打家劫舍 II**（第14章测验）：房屋围成一圈
- **打家劫舍 III**：房屋排列成二叉树
- **删除并获得点数**：变形打家劫舍
- **最大子数组和**：另一类子序列 DP
