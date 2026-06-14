---
id: "search-in-rotated-sorted-array"
title: "搜索旋转排序数组"
difficulty: "medium"
category: "binary-search"
leetcode: 33
tags: ["数组", "二分查找"]
template: |
  function solution(nums, target) {
    // nums 是旋转后的升序数组（无重复元素）
    // 找到 target 返回索引，否则返回 -1
  }
testCases:
  - input: [[4, 5, 6, 7, 0, 1, 2], 0]
    expected: 4
  - input: [[4, 5, 6, 7, 0, 1, 2], 3]
    expected: -1
  - input: [[1], 0]
    expected: -1
---

## 问题理解

**输入**：
- `nums`: 原本是升序数组，在某个未知的旋转点进行了旋转
- 旋转操作：将数组的后部分移到前面。例如 `[0,1,2,4,5,6,7]` 在索引 3 旋转后变为 `[4,5,6,7,0,1,2]`
- 数组中元素**互不相同**
- `target`: 要搜索的目标值

**输出**：
- 如果 `target` 在数组中，返回其索引
- 否则返回 `-1`

**约束**：
- `1 <= nums.length <= 5000`
- `-10^4 <= nums[i] <= 10^4`
- `nums` 中所有值互不相同
- `nums` 是一个旋转过的升序数组

**边界条件**：
- 数组只有一个元素
- 旋转点 k = 0（即数组未旋转，但仍是旋转数组的特殊情况）
- `target` 不在数组中

## 思路拆解

### 解法一：利用部分有序性，一次二分查找 ⭐ 最优解

**关键洞察**：旋转数组虽然整体不再有序，但**以 `mid` 为界，至少有一半是有序的**。只需要判断 `target` 是否在有序的那一半中即可。

**判断哪一半有序**：
- 比较 `nums[mid]` 和 `nums[left]`
- 如果 `nums[left] <= nums[mid]`，说明左半部分有序（从 `left` 到 `mid` 是递增的）
- 否则，右半部分有序（从 `mid` 到 `right` 是递增的）

**具体步骤**：
1. 判断哪一半有序
2. 检查 `target` 是否在有序区间的范围内
3. 如果在，收缩到有序区间；否则收缩到另一半

```javascript
function solution(nums, target) {
    let left = 0, right = nums.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);

        if (nums[mid] === target) {
            return mid;
        }

        // 判断左半部分是否有序
        if (nums[left] <= nums[mid]) {
            // 左半部分有序
            // 检查 target 是否在左半部分 [nums[left], nums[mid]) 范围内
            if (nums[left] <= target && target < nums[mid]) {
                right = mid - 1;  // target 在左半部分
            } else {
                left = mid + 1;   // target 在右半部分
            }
        } else {
            // 右半部分有序
            // 检查 target 是否在右半部分 (nums[mid], nums[right]] 范围内
            if (nums[mid] < target && target <= nums[right]) {
                left = mid + 1;   // target 在右半部分
            } else {
                right = mid - 1;  // target 在左半部分
            }
        }
    }

    return -1;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) — 每次排除一半元素 |
| 空间 | O(1) |

### 解法二：先找旋转点（最小值索引），再在适当区间做标准二分

**思路**：
1. 用二分查找找出旋转点（最小值所在的索引）
2. 根据 `target` 与 `nums[0]` 和 `nums[n-1]` 的关系，确定 `target` 在旋转点的左边还是右边
3. 在对应区间执行标准二分查找

```javascript
function solution(nums, target) {
    const n = nums.length;

    // 步骤 1：找到最小值（旋转点）的索引
    let left = 0, right = n - 1;
    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] > nums[right]) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    const pivot = left;  // 最小值索引

    // 步骤 2：确定 target 在哪个有序区间
    // 重置 left 和 right
    left = 0;
    right = n - 1;

    // 如果 target 在右半部分（从 pivot 到 n-1）
    if (target >= nums[pivot] && target <= nums[n - 1]) {
        left = pivot;
    } else {
        // target 在左半部分（从 0 到 pivot-1）
        right = pivot - 1;
    }

    // 步骤 3：标准二分查找
    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] === target) return mid;
        else if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }

    return -1;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) — 两次二分查找，仍然是 log 级别 |
| 空间 | O(1) |

**解法比较**：解法一更直接，一次遍历就完成；解法二思路更清晰（分离"找旋转点"和"搜索"两个步骤），容易理解和调试。推荐解法一作为面试时的首选。

## 易错点

### ❌ 错误 1：判断有序时条件用错

```javascript
// 错误！用 nums[mid] > nums[left] 判断左半部分无序
if (nums[mid] > nums[left]) {
    // 认为左半有序
} else {
    // 认为右半有序
}
```

当 `nums = [3, 1], target = 1` 时：
- `left = 0, right = 1, mid = 0` → `nums[mid] = 3, nums[left] = 3`
- `nums[mid] > nums[left]` → `3 > 3` 为 `false` → 进入了 `else` 分支
- 实际上左半部分 `[3]` 是有序的（只有一个元素），但被错误地认为无序

**原因**：当 `mid === left` 时，`nums[mid] === nums[left]`，左半部分只有一个元素，它是有序的。条件应使用 `>=` 而不是 `>`。

**修正**：`if (nums[left] <= nums[mid])`

### ❌ 错误 2：边界判断遗漏等号

```javascript
// 错误！target 在左半部分的范围内判断遗漏了边界
if (nums[left] <= target && target < nums[mid]) { ... }
// 正确
```

实际上这里是对的。但常见错误的是：

```javascript
// 错误！target < nums[left] || target > nums[right] 范围搞反了
if (target >= nums[left] && target <= nums[mid]) {  // 右半部分的判断也容易出错
    right = mid - 1;
}
```

当 `nums = [4,5,6,7,0,1,2], target = 0` 时：
- 第一轮 `left=0, right=6, mid=3` → `nums[mid]=7`
- `nums[left]=4 <= nums[mid]=7` → 左半有序
- `target=0` 不在 `[4, 7)` 范围内 → `left = mid + 1 = 4`（正确！）

但如果把条件写成 `target >= nums[left] && target <= nums[mid]`（包含等号），不影响本题结果（因为元素互不相同且 mid 位置已检查不等于 target）。但为了严格，左半部分用 `< nums[mid]`，右半部分用 `> nums[mid]`。

**修正**：左半部分区间 `[nums[left], nums[mid])`，右半部分区间 `(nums[mid], nums[right]]`。因为 `mid` 位置的元素已被检查过不等于 `target`。

### ❌ 错误 3：忘记处理 `left === mid` 的情况

在只有两个元素时，`mid === left`。如果用 `nums[mid] > nums[left]` 判断（而非 `>=`），会导致错误的分类。

**修正**：始终使用 `nums[left] <= nums[mid]`，且判断 target 范围时注意开闭区间。

## 同类题拓展

- **搜索旋转排序数组 II**（LeetCode 81）：数组可能包含重复元素，需要额外处理 `nums[left] === nums[mid] === nums[right]` 的情况
- **寻找旋转排序数组中的最小值**（本章第 5 题）：找极值点而非搜索目标值
- **寻找旋转排序数组中的最小值 II**（LeetCode 154）：含重复元素版本
