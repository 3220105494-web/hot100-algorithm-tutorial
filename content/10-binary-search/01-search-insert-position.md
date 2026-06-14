---
id: "search-insert-position"
title: "搜索插入位置"
difficulty: "easy"
category: "binary-search"
leetcode: 35
tags: ["数组", "二分查找"]
template: |
  function solution(nums, target) {
    // 给定排序数组 nums 和目标值 target
    // 找到目标值返回索引，否则返回插入位置
  }
testCases:
  - input: [[1, 3, 5, 6], 5]
    expected: 2
  - input: [[1, 3, 5, 6], 2]
    expected: 1
  - input: [[1, 3, 5, 6], 7]
    expected: 4
  - input: [[1, 3, 5, 6], 0]
    expected: 0
---

## 问题理解

**输入**：
- `nums`: 升序排列的整数数组，无重复元素
- `target`: 要搜索的目标值

**输出**：
- 如果 `target` 存在于数组中，返回其索引
- 如果 `target` 不存在，返回它应该被插入的索引（保持数组有序）

**约束**：
- `1 <= nums.length <= 10^4`
- `-10^4 <= nums[i] <= 10^4`
- `nums` 为无重复元素的升序数组
- `-10^4 <= target <= 10^4`

**边界条件**：
- `target` 小于数组中所有元素 → 插入位置为 0
- `target` 大于数组中所有元素 → 插入位置为 `nums.length`
- 数组中有重复元素（本题说明无重复，但仍需考虑）

## 思路拆解

### 解法一：标准二分查找 ⭐ 最优解

**思路**：使用标准二分查找模板 `while (left <= right)`。

当 `nums[mid] === target` 时，直接返回 `mid`。当循环结束时（`left > right`），`left` 恰好指向 `target` 应该被插入的位置。

**为什么循环结束后 `left` 就是插入位置？**

循环结束时 `left = right + 1`。此时 `right` 指向最后一个小于 `target` 的元素，`left` 指向第一个大于 `target` 的元素。所以 `left` 就是 `target` 应该插入的位置。

```javascript
function solution(nums, target) {
    let left = 0, right = nums.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);

        if (nums[mid] === target) {
            return mid;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    // target 不在数组中，left 就是插入位置
    return left;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) — 每次把搜索范围缩小一半 |
| 空间 | O(1) — 只使用常数额外空间 |

### 解法二：线性扫描（对比用）

**思路**：从头遍历数组，找到第一个大于等于 `target` 的元素，其索引就是答案。

时间复杂度 O(n)，不是最优解，仅用于理解问题。

```javascript
function solution(nums, target) {
    for (let i = 0; i < nums.length; i++) {
        if (nums[i] >= target) {
            return i;
        }
    }
    return nums.length;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 最坏情况扫描整个数组 |
| 空间 | O(1) |

## 易错点

### ❌ 错误 1：未找到时返回错误值

```javascript
// 错误！循环结束后返回 right 而不是 left
function solution(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return right; // ← 错误！
}
```

当 `nums = [1, 3, 5, 6], target = 2` 时：
- 循环结束：`left = 1, right = 0`
- `right = 0` → 返回 0，但正确答案是 1

**原因**：循环结束时 `right < left`。`left` 指向第一个大于 `target` 的位置，`right` 指向最后一个小于 `target` 的位置。插入位置应取 `left`。

**修正**：`return left;`

### ❌ 错误 2：使用 `left < right` 而非 `left <= right`

```javascript
// 错误！使用 left < right
function solution(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left < right) {  // ← 错误！
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    // left === right 时跳出，可能漏掉这个元素
    return nums[left] >= target ? left : left + 1;
}
```

当 `nums = [1, 3, 5, 6], target = 5` 时：
- `left = 0, right = 3` → `mid = 1` → `nums[1] = 3 < 5` → `left = 2`
- `left = 2, right = 3` → `mid = 2` → `nums[2] = 5 === 5` → 返回 2（这次碰巧对了）

当 `nums = [1, 3, 5, 6], target = 2` 时：
- 最后一轮 `left = 1, right = 1`，不进入循环
- `nums[1] = 3 >= 2`，返回 1（正确但逻辑不够清晰）

**原因**：`left < right` 会在还剩一个元素时退出循环，需要额外处理该元素。使用 `left <= right` 更干净。

**修正**：统一使用 `while (left <= right)`。

### ❌ 错误 3：区间更新用 `left = mid` 或 `right = mid`

```javascript
// 错误！区间缩小不彻底
function solution(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        else if (nums[mid] < target) left = mid;   // ← 应该是 mid + 1
        else right = mid;                           // ← 应该是 mid - 1
    }
    return left;
}
```

当 `nums = [1, 3, 5, 6], target = 7` 时：
- `left = 0, right = 3, mid = 1` → `nums[1] = 3 < 7` → `left = 1`（未变化！）
- 进入无限循环，因为 `left` 仍为 1，`right` 仍为 3

**原因**：`mid` 已被检查过不等于 `target`，应该被排除在搜索范围之外。

**修正**：`left = mid + 1`，`right = mid - 1`。

## 同类题拓展

- **搜索二维矩阵**（本章第 2 题）：二维场景下的二分查找
- **第 k 个缺失的正整数**（LeetCode 1539）：二分查找统计缺失数量
- **在排序数组中查找第一个和最后一个位置**（本章第 3 题）：二分查找变体，找左右边界
