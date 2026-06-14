---
id: "find-first-and-last-position"
title: "在排序数组中查找第一个和最后一个位置"
difficulty: "medium"
category: "binary-search"
leetcode: 34
tags: ["数组", "二分查找"]
template: |
  function solution(nums, target) {
    // 在非递减数组 nums 中找出 target 的起始和结束位置
    // 返回 [start, end]，如果 target 不存在返回 [-1, -1]
  }
testCases:
  - input: [[5, 7, 7, 8, 8, 10], 8]
    expected: [3, 4]
  - input: [[5, 7, 7, 8, 8, 10], 6]
    expected: [-1, -1]
  - input: [[], 0]
    expected: [-1, -1]
---

## 问题理解

**输入**：
- `nums`: 非递减排列的整数数组（可以有重复元素）
- `target`: 要搜索的目标值

**输出**：
- 一个长度为 2 的数组 `[start, end]`，其中 `start` 是 `target` 第一次出现的位置，`end` 是最后一次出现的位置
- 如果 `target` 不存在，返回 `[-1, -1]`

**约束**：
- `0 <= nums.length <= 10^5`
- `-10^9 <= nums[i] <= 10^9`
- `nums` 是非递减数组
- `-10^9 <= target <= 10^9`

**边界条件**：
- 数组为空 → 返回 `[-1, -1]`
- `target` 不存在于数组中 → 返回 `[-1, -1]`
- `target` 只出现一次 → `start === end`
- 整个数组都是 `target` → `[0, nums.length - 1]`

## 思路拆解

### 解法一：两次二分查找分别找左右边界 ⭐ 最优解

**思路**：分别用二分查找找出 `target` 的左边界（第一次出现）和右边界（最后一次出现）。

**找左边界**：当 `nums[mid] >= target` 时，向左搜索（`right = mid - 1`）。最终 `left` 指向第一次出现的位置。

**找右边界**：当 `nums[mid] <= target` 时，向右搜索（`left = mid + 1`）。最终 `right` 指向最后一次出现的位置。

```javascript
function solution(nums, target) {
    if (nums.length === 0) return [-1, -1];

    // 查找左边界
    function findLeft() {
        let left = 0, right = nums.length - 1;
        let result = -1;

        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            if (nums[mid] === target) {
                result = mid;        // 记录当前位置
                right = mid - 1;     // 继续向左搜索
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return result;
    }

    // 查找右边界
    function findRight() {
        let left = 0, right = nums.length - 1;
        let result = -1;

        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            if (nums[mid] === target) {
                result = mid;        // 记录当前位置
                left = mid + 1;      // 继续向右搜索
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return result;
    }

    return [findLeft(), findRight()];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) — 两次独立的二分查找 |
| 空间 | O(1) — 只使用常数额外空间 |

### 解法二：一次二分查找 + 线性扩展（对比用）

**思路**：先用二分查找找到 `target` 的任意一个位置，然后向左、向右线性扩展找到边界。

但当整个数组都是 `target` 时，线性扩展需要 O(n) 时间。

```javascript
function solution(nums, target) {
    let left = 0, right = nums.length - 1;
    let index = -1;

    // 标准二分查找找到任意一个 target 位置
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) {
            index = mid;
            break;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    // 未找到
    if (index === -1) return [-1, -1];

    // 向左扩展找左边界
    let start = index;
    while (start > 0 && nums[start - 1] === target) {
        start--;
    }

    // 向右扩展找右边界
    let end = index;
    while (end < nums.length - 1 && nums[end + 1] === target) {
        end++;
    }

    return [start, end];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) 最好；O(n) 最坏（全数组都是 target） |
| 空间 | O(1) |

## 易错点

### ❌ 错误 1：找左边界时用 `left = mid` 而非 `right = mid - 1`

```javascript
// 错误！找左边界时，相等后没有缩小区间
function findLeft(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) {
            left = mid;  // ← 错误！mid 不需要再出现在区间中
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return left;
}
```

当 `nums = [8, 8], target = 8` 时：
- `left = 0, right = 1, mid = 0` → `nums[0] = 8 === target` → `left = 0`（未变化！）
- 无限循环

**原因**：`mid` 已经被检查过，需要在下一轮排除。搜索左边界时应该继续向左搜索，即 `right = mid - 1`。

**修正**：相等时使用 `result = mid; right = mid - 1;`（左边界）/ `result = mid; left = mid + 1;`（右边界）。

### ❌ 错误 2：没有处理数组为空的情况

```javascript
// 错误！数组为空时 right = -1，while 循环直接跳过
function solution(nums, target) {
    let left = 0, right = nums.length - 1;  // right = -1 当数组为空
    // ... 二分查找
    // findLeft 返回 -1，findRight 也返回 -1
    // 返回 [-1, -1] ← 结果碰巧正确，但逻辑不够清晰
}
```

虽然结果碰巧正确，但显式处理空数组是更好的实践。

**修正**：`if (nums.length === 0) return [-1, -1];`

### ❌ 错误 3：找右边界但返回错了指针对应关系

```javascript
// 错误！找右边界时，循环结束后返回 left 而非 right 或 result
function findRight() {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] <= target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return left;  // ← left 指向最后一个 target 的下一个位置
}
```

当 `nums = [5,7,7,8,8,10], target = 8` 时：
- 循环结束后 `left = 5, right = 4`
- 返回 `left = 5`，但 `8` 的最后一次出现位置是 `4`

**原因**：找右边界时循环结束时 `left` 指向最后一个等于 `target` 的元素的下一个位置，`right` 才是最后一个等于 `target` 的位置。

**修正**：使用 `result` 变量记录，或循环结束后返回 `right`（前提是确认数组非空且 target 存在）。

## 同类题拓展

- **搜索插入位置**（本章第 1 题）：标准二分查找
- **计算数组中某元素出现的次数**：右边界 - 左边界 + 1（当 `target` 存在时）
- **在排序数组中查找元素的第一个和最后一个位置 III**：元素出现次数很大时的优化
