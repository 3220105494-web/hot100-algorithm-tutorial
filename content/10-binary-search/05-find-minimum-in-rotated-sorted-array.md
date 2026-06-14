---
id: "find-minimum-in-rotated-sorted-array"
title: "寻找旋转排序数组中的最小值"
difficulty: "medium"
category: "binary-search"
leetcode: 153
tags: ["数组", "二分查找"]
template: |
  function solution(nums) {
    // nums 是旋转后的升序数组（无重复元素）
    // 返回数组中的最小元素
  }
testCases:
  - input: [[3, 4, 5, 1, 2]]
    expected: 1
  - input: [[4, 5, 6, 7, 0, 1, 2]]
    expected: 0
  - input: [[11, 13, 15, 17]]
    expected: 11
---

## 问题理解

**输入**：
- `nums`: 原本是升序数组，在某个未知的旋转点进行了旋转
- 数组中所有元素互不相同
- 旋转操作例如：`[0,1,2,4,5,6,7]` 旋转后变为 `[4,5,6,7,0,1,2]`

**输出**：
- 数组中的最小元素

**约束**：
- `n == nums.length`
- `1 <= n <= 5000`
- `-5000 <= nums[i] <= 5000`
- `nums` 中所有整数互不相同
- `nums` 是一个旋转过的升序数组

**边界条件**：
- 数组只有一个元素 → 返回该元素
- 数组没有旋转（旋转次数 k = 0）→ 返回 `nums[0]`
- 数组旋转了 `n-1` 次 → 返回 `nums[n-1]`

## 思路拆解

### 解法一：二分查找，与右边界比较 ⭐ 最优解

**关键洞察**：在旋转数组中，最小值就是旋转点。可以用二分查找找到它。

**核心规则**：比较 `nums[mid]` 与 `nums[right]`。

- 如果 `nums[mid] > nums[right]`：说明 `mid` 在旋转点的左边，最小值在 `mid` 的右侧。令 `left = mid + 1`。
- 如果 `nums[mid] < nums[right]`：说明 `mid` 在旋转点的右边（或就是旋转点），最小值在 `mid` 或 `mid` 的左侧。令 `right = mid`。

**为什么使用 `while (left < right)` 而非 `while (left <= right)`？**

因为当 `left === right` 时，区间只剩一个元素，它就是最小值。使用 `left <= right` 需要额外处理退出的边界。

**为什么比较 `nums[mid]` 与 `nums[right]` 而不是 `nums[left]`？**

因为与 `right` 比较可以统一处理"数组没有旋转"的情况：
- 如果数组未旋转（`[1,2,3,4,5]`），始终有 `nums[mid] < nums[right]`，`right = mid`，不断向左收缩，最终收敛到 `nums[0]` = 1（正确）
- 如果与 `left` 比较，在未旋转的情况下 `nums[mid] > nums[left]`，会导致向右搜索，得到错误答案

```javascript
function solution(nums) {
    let left = 0, right = nums.length - 1;

    while (left < right) {
        const mid = Math.floor((left + right) / 2);

        if (nums[mid] > nums[right]) {
            // mid 在左半部分（较大的那一段），最小值在 mid 右边
            left = mid + 1;
        } else {
            // mid 在右半部分（较小的那一段），最小值在 mid 或其左边
            right = mid;
        }
    }

    // left === right，指向最小值
    return nums[left];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log n) — 每次搜索范围减半 |
| 空间 | O(1) |

### 解法二：线性扫描（对比用）

**思路**：遍历数组找到最小值。旋转数组的最小值就是"第一个比前一个元素小的元素"。

但如果数组没有旋转，最小值就是第一个元素。

```javascript
function solution(nums) {
    let min = nums[0];
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] < min) {
            min = nums[i];
        }
    }
    return min;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 遍历整个数组 |
| 空间 | O(1) |

也可以利用"旋转数组中最小值是唯一满足 `nums[i] < nums[i-1]` 的位置"这一特性：

```javascript
function solution(nums) {
    for (let i = 1; i < nums.length; i++) {
        if (nums[i] < nums[i - 1]) {
            return nums[i];
        }
    }
    return nums[0];  // 数组没有旋转
}
```

时间复杂度仍然是 O(n)，但可以提前终止。

## 易错点

### ❌ 错误 1：与 `nums[left]` 比较而非 `nums[right]`

```javascript
// 错误！与左边界比较
function solution(nums) {
    let left = 0, right = nums.length - 1;
    while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] > nums[left]) {   // ← 错误！
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return nums[left];
}
```

当 `nums = [1, 2, 3, 4, 5]`（没有旋转）时：
- `left=0, right=4, mid=2` → `nums[2]=3 > nums[0]=1` → `left = 3`
- `left=3, right=4, mid=3` → `nums[3]=4 > nums[0]=1` → `left = 5`
- 循环结束，返回 `nums[5]` → `undefined`

**原因**：对于未旋转的升序数组，`nums[mid]` 始终大于 `nums[left]`，算法会一直向右移动 `left`，最终越界。

**修正**：始终与 `nums[right]` 比较。

### ❌ 错误 2：使用 `left <= right` 作为循环条件

```javascript
// 错误！使用 <= 可能导致无限循环或逻辑混乱
function solution(nums) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {  // ← 不正确
        const mid = Math.floor((left + right) / 2);
        if (nums[mid] > nums[right]) {
            left = mid + 1;
        } else {
            right = mid;
        }
    }
    return nums[left];
}
```

当 `nums = [3, 4, 5, 1, 2]` 时：
- `left=0, right=4, mid=2` → `nums[2]=5 > nums[4]=2` → `left=3`
- `left=3, right=4, mid=3` → `nums[3]=1 < nums[4]=2` → `right=3`
- `left=3, right=3, mid=3` → `nums[3]=1 < nums[3]=1` → `right=3`
- 无限循环

**原因**：在 `right = mid` 的情况下，区间可能不缩小（当 `left === right` 时），而 `<=` 的循环条件允许进入这个循环。

**修正**：使用 `while (left < right)`。

### ❌ 错误 3：`right = mid - 1` 而非 `right = mid`

```javascript
// 错误！将 mid 排除在外
} else {
    right = mid - 1;  // ← 可能跳过最小值！
}
```

当 `nums = [3, 4, 5, 1, 2]` 时：
- `left=0, right=4, mid=2` → `nums[2]=5 > nums[4]=2` → `left=3`
- `left=3, right=4, mid=3` → `nums[3]=1 < nums[4]=2` → `right = 2`（错误！）
- `left=3, right=2` → 循环结束，返回 `nums[3]=1`（碰巧正确）

当 `nums = [4, 5, 1, 2, 3]` 时：
- `left=0, right=4, mid=2` → `nums[2]=1 < nums[4]=3` → `right = 1`
- `left=0, right=1, mid=0` → `nums[0]=4 > nums[1]=5`? 不，`4 < 5` → `right = 0`
- 返回 `nums[0]=4`（错误！正确答案是 1）

**原因**：当 `nums[mid] < nums[right]` 时，`mid` 处对应的值可能就是最小值（在右半部分），不能用 `mid - 1` 将其排除。

**修正**：使用 `right = mid` 保留 `mid` 作为候选。

## 同类题拓展

- **寻找旋转排序数组中的最小值 II**（LeetCode 154）：数组可能包含重复元素。当 `nums[mid] === nums[right]` 时，无法判断最小值在哪一侧，需要 `right--`。
- **搜索旋转排序数组**（本章第 4 题）：在旋转数组中搜索目标值
- **旋转数组**（LeetCode 189）：将数组旋转 k 步
