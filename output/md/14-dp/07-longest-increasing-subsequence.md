---
id: "longest-increasing-subsequence"
title: "最长递增子序列"
difficulty: "medium"
category: "dp"
leetcode: 300
tags: ["动态规划", "二分查找", "贪心"]
template: |
  function solution(nums) {
    // nums: 整数数组
    // 返回最长严格递增子序列的长度
    // 子序列不需要连续
  }
testCases:
  - input: [[10,9,2,5,3,7,101,18]]
    expected: 4
  - input: [[0,1,0,3,2,3]]
    expected: 4
  - input: [[7,7,7,7,7]]
    expected: 1
---

## 问题理解

**输入**：
- `nums`: 整数数组

**输出**：
- 最长严格递增子序列（LIS）的长度
- 子序列不要求连续

**约束**：
- 严格递增：后一个元素必须大于前一个
- 子序列保持原数组顺序

**边界条件**：
- 空数组 → 0
- 单元素 → 1
- 所有元素相等 → 1

## 思路拆解

### 解法一：动态规划 O(n²)

**状态定义**：`dp[i]` 表示以 `nums[i]` 结尾的最长递增子序列的长度。

**转移方程**：`dp[i] = max(dp[i], dp[j] + 1)`，对于所有 `j < i` 且 `nums[j] < nums[i]`。

```javascript
function solution(nums) {
  const n = nums.length;
  if (n === 0) return 0;

  const dp = new Array(n).fill(1);
  let maxLen = 1;

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) {
        dp[i] = Math.max(dp[i], dp[j] + 1);
      }
    }
    maxLen = Math.max(maxLen, dp[i]);
  }

  return maxLen;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) |
| 空间 | O(n) |

### 解法二：贪心 + 二分查找 O(n log n) ⭐ 最优解

**关键洞察**：维护一个数组 `tails`，`tails[k]` 表示长度为 `k+1` 的递增子序列的最小结尾值。

对于每个 `num`：
1. 如果 `num > tails[last]`，延长序列（`tails.push(num)`）
2. 否则，在 `tails` 中二分查找第一个 `>= num` 的位置，将其替换为 `num`

这称为"耐心排序"（Patience Sorting）。

```javascript
function solution(nums) {
  const tails = []; // tails[k] = 长度为 k+1 的 LIS 的最小结尾值

  for (const num of nums) {
    // 二分查找第一个 >= num 的位置
    let left = 0, right = tails.length;

    while (left < right) {
      const mid = (left + right) >>> 1;
      if (tails[mid] >= num) {
        right = mid;
      } else {
        left = mid + 1;
      }
    }

    if (left === tails.length) {
      tails.push(num); // 扩展序列
    } else {
      tails[left] = num; // 替换，降低结尾值
    }
  }

  return tails.length;
}
```

**逐步示例**：`nums = [10, 9, 2, 5, 3, 7, 101, 18]`

| num | tails 操作前 | 二分位置 | 操作 | tails 操作后 |
|-----|-------------|---------|------|-------------|
| 10 | [] | 0 | push | [10] |
| 9 | [10] | 0 | replace tails[0] | [9] |
| 2 | [9] | 0 | replace tails[0] | [2] |
| 5 | [2] | 1 | push | [2,5] |
| 3 | [2,5] | 1 | replace tails[1] | [2,3] |
| 7 | [2,3] | 2 | push | [2,3,7] |
| 101 | [2,3,7] | 3 | push | [2,3,7,101] |
| 18 | [2,3,7,101] | 3 | replace tails[3] | [2,3,7,18] |

最终 `tails` 长度为 4。对应的 LIS 可以是 `[2, 5, 7, 101]` 或 `[2, 3, 7, 18]` 等。

**注意**：`tails` 数组本身不一定是一个有效的 LIS（因为替换操作会改变顺序），但它的长度一定等于 LIS 的长度。

| 复杂度（二分） | 值 |
|--------|-----|
| 时间 | O(n log n) |
| 空间 | O(n) — tails 数组 |

## 易错点

### ❌ 错误 1：DP 解法忘记初始化 dp[i] = 1

```javascript
// 每个元素自身组成长度为 1 的 LIS
const dp = new Array(n).fill(1); // 必须初始化为 1
```

### ❌ 错误 2：二分查找用 > 而非 >=

```javascript
// 错误：如果 nums 中有重复元素
if (tails[mid] > num) { ... } // 应该用 >=
```

题目要求严格递增。对于相等元素，我们应该在找到的位置替换（不增加序列长度），所以用 `>=` 找到第一个大于等于 num 的位置。

### ❌ 错误 3：tails 数组意义的误解

`tails[k]` 是长度为 k+1 的递增子序列的最小可能结尾值，不是 LIS 本身。不要试图返回 `tails` 作为答案，返回 `tails.length`。

## 同类题拓展

- **最长递增子序列的个数**：求出最长递增子序列有几个
- **最长数对链**：二维 LIS
- **俄罗斯套娃信封问题**：二维 LIS
- **最长和谐子序列**：最大值和最小值差恰好为 1 的最长子序列
