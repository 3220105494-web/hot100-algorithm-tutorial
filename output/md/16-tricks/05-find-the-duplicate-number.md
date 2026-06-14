---
id: "find-the-duplicate-number"
title: "寻找重复数"
difficulty: "medium"
category: "tricks"
leetcode: 287
tags: ["数组", "双指针", "二分查找", "位运算"]
template: |
  function solution(nums) {
    // nums: n+1 个整数，范围 [1, n]
    // 只有一个重复的数（但可能重复多次）
    // 返回重复的那个数
    // 要求不修改数组，O(1) 额外空间
  }
testCases:
  - input: [[1,3,4,2,2]]
    expected: 2
  - input: [[3,1,3,4,2]]
    expected: 3
  - input: [[1,1]]
    expected: 1
---

## 问题理解

**输入**：
- `nums`: 包含 n+1 个整数，每个整数在 [1, n] 范围内

**输出**：
- 重复出现的那个数（只有一个重复数，但可能重复多次）

**约束**：
- 不能修改数组（不能排序）
- O(1) 额外空间（不能用哈希表）
- 时间复杂度要求 O(n)（或 O(n log n)）

**边界条件**：
- n = 1 → 两个元素都是 1
- 重复数可能出现超过两次

## 思路拆解

### 解法一：Floyd 判圈算法（快慢指针）⭐ 最优解

**关键洞察**：把数组看成链表！`nums[i]` 的值指向下一个节点的索引。

因为：
- 有 n+1 个位置（索引 0 到 n）
- 每个值在 [1, n] 范围内（指向合法的 1 到 n）
- 必然存在两个不同的索引指向同一个值 → 链表中存在**环**

问题转化为：在链表中找环的入口节点（重复数就是环的入口值）。

**算法**：
1. **阶段 1**：快慢指针找到相遇点（在环内）
   - slow = nums[slow]（每次走一步）
   - fast = nums[nums[fast]]（每次走两步）
2. **阶段 2**：slow 回到起点，两个指针等速前进，再次相遇处就是环入口

```javascript
function solution(nums) {
  // 阶段1：找到相遇点
  let slow = nums[0];
  let fast = nums[0];

  do {
    slow = nums[slow];         // 走一步
    fast = nums[nums[fast]];   // 走两步
  } while (slow !== fast);

  // 阶段2：找环的入口
  slow = nums[0];
  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[fast];
  }

  return slow;
}
```

**逐步示例**：`nums = [1, 3, 4, 2, 2]`

数组→链表：`0→1→3→2→4→2→4→2→...`（环在 2 和 4 之间）

**阶段 1**：

| 步骤 | slow | fast |
|------|------|------|
| 初始 | nums[0]=1 | nums[0]=1 |
| 第1步 | nums[1]=3 | nums[nums[1]]=nums[3]=2 |
| 第2步 | nums[3]=2 | nums[nums[2]]=nums[4]=2 |
| 第3步 | nums[2]=4 | nums[nums[2]]=nums[4]=2 |
| 第4步 | nums[4]=2 | nums[nums[2]]=nums[4]=2 |

相遇在 2。

**阶段 2**：slow 回到 nums[0]=1，等速前进。

| 步骤 | slow | fast |
|------|------|------|
| 初始 | 1 | 2 |
| 第1步 | nums[1]=3 | nums[2]=4 |
| 第2步 | nums[3]=2 | nums[4]=2 |

再次相遇在 2 → 重复数是 2。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(1) |

### 解法二：二分查找

**思路**：对值域 [1, n] 二分。统计数组中 ≤ mid 的元素个数 `count`。
- 如果 `count > mid`：重复数在 [1, mid] 内
- 如果 `count <= mid`：重复数在 [mid+1, n] 内

```javascript
function solution(nums) {
  let left = 1, right = nums.length - 1;

  while (left < right) {
    const mid = (left + right) >>> 1;

    // 统计 ≤ mid 的元素个数
    let count = 0;
    for (const num of nums) {
      if (num <= mid) count++;
    }

    if (count > mid) {
      right = mid; // 重复数在左半部分
    } else {
      left = mid + 1; // 重复数在右半部分
    }
  }

  return left;
}
```

| 复杂度（二分） | 值 |
|--------|-----|
| 时间 | O(n log n) |
| 空间 | O(1) |

### 解法三：位运算

```javascript
function solution(nums) {
  const n = nums.length - 1;
  let result = 0;

  for (let bit = 0; bit < 32; bit++) {
    const mask = 1 << bit;
    let numsCount = 0, rangeCount = 0;

    for (const num of nums) {
      if (num & mask) numsCount++;
    }
    for (let i = 1; i <= n; i++) {
      if (i & mask) rangeCount++;
    }

    if (numsCount > rangeCount) {
      result |= mask;
    }
  }

  return result;
}
```

时间复杂度 O(n log m) 其中 m 是最大值，空间 O(1)。

## 易错点

### ❌ 错误 1：slow 从 0 开始而不是 nums[0]

```javascript
// 正确：slow 和 fast 的"位置"是 nums 中的值，不是索引
let slow = 0; // 错误！应该从 nums[0] 开始
```

数组到链表的映射是 `nums[i]` 指向下一个节点的索引。因此 slow 的值应该是 `nums[slow]`。起点是 `nums[0]`。

### ❌ 错误 2：阶段 2 slow 回到 0 而不是 nums[0]

```javascript
// 阶段2：slow 应该回到起点
slow = 0; // 错误！链表起点是 nums[0]，但 slow 变量保存的是"值"，不是"索引"
slow = nums[0]; // 正确
```

`slow` 变量保存的是节点值（即下一个要跳转的索引），链表起点对应的值是 `nums[0]`。

### ❌ 错误 3：二分法中 count > mid 的判断

```javascript
// 如果 count > mid：说明 1..mid 中至少有一个数出现了超过一次
// 如果 count <= mid：说明 1..mid 中每个数最多出现一次，重复数在更大的区间
```

## 同类题拓展

- **环形链表**：经典的快慢指针找环
- **环形链表 II**：找环的入口（与本题算法完全相同）
- **缺失的第一个正数**：原地哈希
- **寻找重复的子树**：树 + 序列化
