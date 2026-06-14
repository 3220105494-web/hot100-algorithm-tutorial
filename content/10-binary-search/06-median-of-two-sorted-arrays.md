---
id: "median-of-two-sorted-arrays"
title: "寻找两个正序数组的中位数"
difficulty: "hard"
category: "binary-search"
leetcode: 4
tags: ["数组", "二分查找", "划分"]
template: |
  function solution(nums1, nums2) {
    // 给定两个正序数组 nums1 和 nums2
    // 返回这两个数组的中位数
  }
testCases:
  - input: [[1, 3], [2]]
    expected: 2.0
  - input: [[1, 2], [3, 4]]
    expected: 2.5
---

## 问题理解

**输入**：
- `nums1`: 正序（升序）整数数组，长度为 `m`
- `nums2`: 正序（升序）整数数组，长度为 `n`

**输出**：
- 两个数组的中位数（两个数组合并后，如果总长度为奇数，取中间元素；如果总长度为偶数，取中间两个元素的平均值）

**约束**：
- `0 <= m <= 1000`
- `0 <= n <= 1000`
- `1 <= m + n <= 2000`（至少有一个元素）
- `-10^6 <= nums1[i], nums2[i] <= 10^6`

**边界条件**：
- 其中一个数组为空 → 问题退化为单数组中位数
- 数组长度差距很大
- 两个数组没有重叠区间（例如 `nums1 = [1, 2], nums2 = [100, 200]`）
- 总长度为奇数 vs 偶数

## 思路拆解

### 解法一：划分法 + 二分查找 ⭐ 最优解

**关键洞察**：中位数将一个有序集合分成两个等长的部分（或差 1），左半部分的所有元素不超过右半部分的所有元素。

我们需要在 `nums1` 中选择一个划分位置 `i`，在 `nums2` 中选择一个划分位置 `j`，使得：
- `i + j = Math.floor((m + n + 1) / 2)`（总左半部分长度，多给左边一个）
- `nums1[i-1] <= nums2[j]` 且 `nums2[j-1] <= nums1[i]`

**二分搜索策略**：
- 在较短的数组上二分搜索划分位置 `i`
- `j = Math.floor((m + n + 1) / 2) - i`
- 如果 `nums1[i-1] > nums2[j]`，说明 `i` 太大了，向左移
- 如果 `nums2[j-1] > nums1[i]`，说明 `i` 太小了，向右移

```javascript
function solution(nums1, nums2) {
    // 确保 nums1 是较短的数组，这样在 nums1 上二分更快
    if (nums1.length > nums2.length) {
        [nums1, nums2] = [nums2, nums1];
    }

    const m = nums1.length;
    const n = nums2.length;
    const totalLeft = Math.floor((m + n + 1) / 2);

    let left = 0, right = m;

    while (left <= right) {
        // i: nums1 的划分位置（左半部分取 0..i-1，共 i 个元素）
        const i = Math.floor((left + right) / 2);
        // j: nums2 的划分位置（左半部分取 0..j-1，共 j 个元素）
        const j = totalLeft - i;

        // 边界情况：划分位置在数组两端
        const nums1Left = i === 0 ? -Infinity : nums1[i - 1];
        const nums1Right = i === m ? Infinity : nums1[i];
        const nums2Left = j === 0 ? -Infinity : nums2[j - 1];
        const nums2Right = j === n ? Infinity : nums2[j];

        // 判断划分是否正确
        if (nums1Left <= nums2Right && nums2Left <= nums1Right) {
            // 找到了正确的划分
            const maxLeft = Math.max(nums1Left, nums2Left);
            if ((m + n) % 2 === 1) {
                // 总长度为奇数，中位数就是左半部分的最大值
                return maxLeft;
            } else {
                // 总长度为偶数，中位数是左半最大值和右半最小值的平均
                const minRight = Math.min(nums1Right, nums2Right);
                return (maxLeft + minRight) / 2;
            }
        } else if (nums1Left > nums2Right) {
            // nums1 左半部分太大，i 需要左移
            right = i - 1;
        } else {
            // nums2Left > nums1Right，i 需要右移
            left = i + 1;
        }
    }

    // 理论上不会到这里
    return 0;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log(min(m, n))) — 在较短数组上二分 |
| 空间 | O(1) |

**算法图解**：

```
nums1: [1, 3 | 8, 9]      i=2, nums1Left=3, nums1Right=8
nums2: [2, 7 | 10, 11]    j=2, nums2Left=7, nums2Right=10

左半: [1, 3, 2, 7]       maxLeft = max(3, 7) = 7
右半: [8, 9, 10, 11]      minRight = min(8, 10) = 8

总长度 8 为偶数 → 中位数 = (7 + 8) / 2 = 7.5
```

### 解法二：归并两个数组（对比用）

**思路**：将两个有序数组合并为一个有序数组，然后直接取中位数。

```javascript
function solution(nums1, nums2) {
    const merged = [];
    let i = 0, j = 0;
    const m = nums1.length, n = nums2.length;

    // 归并两个有序数组
    while (i < m && j < n) {
        if (nums1[i] < nums2[j]) {
            merged.push(nums1[i]);
            i++;
        } else {
            merged.push(nums2[j]);
            j++;
        }
    }

    // 处理剩余元素
    while (i < m) merged.push(nums1[i++]);
    while (j < n) merged.push(nums2[j++]);

    // 取中位数
    const total = m + n;
    const mid = Math.floor(total / 2);
    if (total % 2 === 1) {
        return merged[mid];
    } else {
        return (merged[mid - 1] + merged[mid]) / 2;
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) — 归并遍历两个数组 |
| 空间 | O(m + n) — 新数组存储归并结果 |

**解法比较**：解法二简单直观，但时间复杂度 O(m+n) 不满足题目 O(log(m+n)) 的要求。面试中应给出解法一。

## 易错点

### ❌ 错误 1：没有处理 i = 0 或 i = m 的边界情况

```javascript
// 错误！没有处理划分位置在数组两端的情况
const nums1Left = nums1[i - 1];  // ← i = 0 时访问 nums1[-1]
const nums1Right = nums1[i];     // ← i = m 时访问 nums1[m]
const nums2Left = nums2[j - 1];  // ← j = 0 时访问 nums2[-1]
const nums2Right = nums2[j];     // ← j = n 时访问 nums2[n]
```

当 `i = 0` 时，`nums1[i-1]` 是 `undefined`，与 `nums2[j]` 比较结果不可预测。

**修正**：使用 `-Infinity` 和 `Infinity` 处理边界：
```javascript
const nums1Left = i === 0 ? -Infinity : nums1[i - 1];
const nums1Right = i === m ? Infinity : nums1[i];
const nums2Left = j === 0 ? -Infinity : nums2[j - 1];
const nums2Right = j === n ? Infinity : nums2[j];
```

### ❌ 错误 2：总长度奇数/偶数时中位数计算公式用错

```javascript
// 错误！统一用 (maxLeft + minRight) / 2
// 总长度为奇数时，中位数只有一个值
if ((m + n) % 2 === 1) {
    return (maxLeft + minRight) / 2;  // ← 错误！应该是 maxLeft
}
```

当 `nums1 = [1, 3], nums2 = [2]`，总长 3（奇数）：
- 正确划分：`i=1, j=1` → `maxLeft = max(1, 2) = 2`, `minRight = min(3, Inf) = 3`
- 正确中位数：2（maxLeft）
- 错误计算：(2+3)/2 = 2.5（错误！）

**修正**：
```javascript
if ((m + n) % 2 === 1) {
    return maxLeft;  // 奇数：取左半最大值
} else {
    return (maxLeft + minRight) / 2;  // 偶数：取两半边界的平均值
}
```

### ❌ 错误 3：j 的计算公式写错

```javascript
// 错误！j 的计算忘了 +1
const j = Math.floor((m + n) / 2) - i;  // ← 总长度为奇数时左半会少一个元素
```

`totalLeft = Math.floor((m + n + 1) / 2)` 保证了当总长度为奇数时，左半部分比右半部分多一个元素，中位数就藏在左半部分的最大值中。

如果不加 `+1`：
- 总长 3（奇数）：`totalLeft = Math.floor(3/2) = 1`，左半只有 1 个元素，而中位数需要是第 2 个元素

**修正**：`const totalLeft = Math.floor((m + n + 1) / 2); j = totalLeft - i;`

### ❌ 错误 4：没有在较短的数组上二分

```javascript
// 直接在 nums1 上二分，如果 nums1 很长会浪费
const i = Math.floor((left + right) / 2);
const j = totalLeft - i;  // j 可能为负数！
```

如果 `nums1` 比 `nums2` 长，且 `i` 取得较大，`j = totalLeft - i` 可能变成负数。

**修正**：先确保 `nums1` 是较短的数组：`if (nums1.length > nums2.length) [nums1, nums2] = [nums2, nums1];`

## 同类题拓展

- **寻找两个正序数组的第 K 小的元素**：中位数是 k = Math.floor((m+n+1)/2) 的特例
- **合并 K 个有序链表**（LeetCode 23）：可以用类似的归并思路（分治法）
- **分割数组的最大值**（LeetCode 410）：二分答案 + 贪心验证
