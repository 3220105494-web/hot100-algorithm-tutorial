---
id: "partition-equal-subset-sum"
title: "分割等和子集"
difficulty: "medium"
category: "dp"
leetcode: 416
tags: ["动态规划", "背包问题"]
template: |
  function solution(nums) {
    // nums: 正整数数组
    // 返回是否可以将数组分割成两个和相等的子集
    // 每个元素只能用一次
  }
testCases:
  - input: [[1,5,11,5]]
    expected: true
  - input: [[1,2,3,5]]
    expected: false
  - input: [[1,2,5]]
    expected: false
---

## 问题理解

**输入**：
- `nums`: 只含正整数的数组

**输出**：
- 是否可以将数组分成两个子集，使它们的和相等

**等价问题**：
- 是否存在一个子集，其和 = 总和的一半（target = sum / 2）
- 这是经典的 **0/1 背包问题**（每个元素选或不选）

**约束**：
- 每个元素最多用一次
- 总和必须是偶数，否则直接返回 false

**边界条件**：
- 总和为奇数 → 不可能平分 → false
- 单个元素 > target → 不可能
- target = 0 → true（空集 vs 全集）

## 思路拆解

### 解法一：DP 布尔数组（0/1 背包）⭐ 最标准

**状态定义**：`dp[j]` 表示是否存在子集，其和为 j。

**转移方程**（倒序遍历）：
`dp[j] = dp[j] || dp[j - nums[i]]`

- `dp[j]`：不选 nums[i]
- `dp[j - nums[i]]`：选了 nums[i]，之前需要凑出 `j - nums[i]`

**为什么要倒序？** 倒序保证每个元素只被使用一次（0/1 背包）。正序会变成完全背包。

```javascript
function solution(nums) {
  const total = nums.reduce((sum, num) => sum + num, 0);

  // 总和为奇数，不可能平分
  if (total % 2 !== 0) return false;

  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true; // 空子集的和为 0

  for (const num of nums) {
    // 倒序遍历：保证每个 num 只用一次
    for (let j = target; j >= num; j--) {
      dp[j] = dp[j] || dp[j - num];
    }
  }

  return dp[target];
}
```

**逐步示例**：`nums = [1, 5, 11, 5]`，total = 22，target = 11

初始：`dp = [T, F, F, F, F, F, F, F, F, F, F, F]`

| num | 倒序遍历 j | dp 变化 |
|-----|-----------|---------|
| 1 | j=11..1 | j=1: dp[1] = T（dp[0] || dp[-]=T） |
| 5 | j=11..5 | j=5: T; j=6: T（dp[1] 被 5 选中） |
| 11 | j=11..11 | j=11: T（dp[0] 被 11 选中） → 找到！ |

`dp[11] = true` → 返回 true（子集 `{1, 5, 5}` 或 `{11}`）。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × target) |
| 空间 | O(target) — 一维 dp 数组 |

### 解法二：二维 DP

更直观的版本，但空间复杂度更高。

```javascript
function solution(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;

  const target = total / 2;
  const n = nums.length;

  // dp[i][j]：前 i 个元素能否凑出和 j
  const dp = Array.from({ length: n + 1 }, () => new Array(target + 1).fill(false));
  dp[0][0] = true;

  for (let i = 1; i <= n; i++) {
    const num = nums[i - 1];
    for (let j = 0; j <= target; j++) {
      if (j < num) {
        dp[i][j] = dp[i-1][j]; // 装不下
      } else {
        dp[i][j] = dp[i-1][j] || dp[i-1][j - num]; // 不选或选
      }
    }
  }

  return dp[n][target];
}
```

时间复杂度 O(n × target)，空间复杂度 O(n × target)。

### 解法三：记忆化 DFS

```javascript
function solution(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;

  const target = total / 2;
  const memo = new Map();

  function dfs(index, remaining) {
    if (remaining === 0) return true;
    if (index === nums.length || remaining < 0) return false;

    const key = `${index},${remaining}`;
    if (memo.has(key)) return memo.get(key);

    // 选或不选
    const result = dfs(index + 1, remaining - nums[index])
                || dfs(index + 1, remaining);
    memo.set(key, result);
    return result;
  }

  return dfs(0, target);
}
```

## 易错点

### ❌ 错误 1：正序遍历（变成完全背包）

```javascript
// 错误！正序会让同一个元素被多次使用
for (let j = num; j <= target; j++) {
  dp[j] = dp[j] || dp[j - num];
}
```

在 0/1 背包中必须倒序，确保每个元素只用一次。

### ❌ 错误 2：忘记检查 total 奇偶性

```javascript
// 如果 total 是奇数，target = total/2 是小数，dp 表没有意义
const target = total / 2; // 可能不是整数
```

### ❌ 错误 3：dp 长度不够

```javascript
const dp = new Array(target).fill(false); // 应该是 target + 1
```

因为需要索引 target，所以长度是 `target + 1`。

## 同类题拓展

- **最后一块石头的重量 II**：类似 0/1 背包，分割和尽量接近
- **目标和**：添加正负号使得和为 target
- **一和零**：二维 0/1 背包
- **零钱兑换 II**（测验题）：求组合数（完全背包）
