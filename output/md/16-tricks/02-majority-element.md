---
id: "majority-element"
title: "多数元素"
difficulty: "easy"
category: "tricks"
leetcode: 169
tags: ["数组", "计数", "分治", "Boyer-Moore"]
template: |
  function solution(nums) {
    // nums: 非空数组
    // 返回多数元素（出现次数 > n/2）
    // 题目保证多数元素一定存在
    // 要求 O(n) 时间，O(1) 空间
  }
testCases:
  - input: [[3,2,3]]
    expected: 3
  - input: [[2,2,1,1,1,2,2]]
    expected: 2
  - input: [[1]]
    expected: 1
---

## 问题理解

**输入**：
- `nums`: 非空整数数组

**输出**：
- 多数元素（出现次数超过 n/2 的元素）

**约束**：
- 多数元素一定存在（即出现次数严格大于 n/2）
- O(n) 时间，O(1) 空间

**边界条件**：
- n = 1 → 直接返回该元素

## 思路拆解

### 解法一：Boyer-Moore 投票算法 ⭐ 最优解

**关键洞察**：多数元素的出现次数超过 n/2，意味着它的票数减去所有其他元素的票数后仍然为正。

维护一个 `candidate` 和一个 `count`：
1. 当 `count === 0` 时，将当前元素设为新的候选人
2. 如果当前元素等于候选人，`count++`；否则 `count--`
3. 最终存活的候选人就是多数元素

**为什么正确？**
- 多数元素出现 > n/2 次，可以抵消所有其他元素后还有剩余
- 即使候选人在中途被换掉，多数元素最终会赢回来

```javascript
function solution(nums) {
  let candidate = null;
  let count = 0;

  for (const num of nums) {
    if (count === 0) {
      candidate = num;
    }
    count += (num === candidate) ? 1 : -1;
  }

  return candidate;
}
```

**逐步示例**：`nums = [2, 2, 1, 1, 1, 2, 2]`

| i | num | count before | candidate | action | count after |
|---|-----|-------------|-----------|--------|-------------|
| 0 | 2 | 0 | → 2 | +1 | 1 |
| 1 | 2 | 1 | 2 | +1 | 2 |
| 2 | 1 | 2 | 2 | -1 | 1 |
| 3 | 1 | 1 | 2 | -1 | 0 |
| 4 | 1 | 0 | → 1 | +1 | 1 |
| 5 | 2 | 1 | 1 | -1 | 0 |
| 6 | 2 | 0 | → 2 | +1 | 1 |

最终 candidate = 2，多数元素确实是 2（出现 4 次 > 7/2）。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) |

### 解法二：哈希表统计

```javascript
function solution(nums) {
  const map = new Map();
  const threshold = Math.floor(nums.length / 2);

  for (const num of nums) {
    map.set(num, (map.get(num) || 0) + 1);
    if (map.get(num) > threshold) {
      return num;
    }
  }

  return -1; // 不会执行到这儿
}
```

时间复杂度 O(n)，空间复杂度 O(n)。不满足 O(1) 空间要求。

### 解法三：排序取中位数

```javascript
function solution(nums) {
  nums.sort((a, b) => a - b);
  return nums[Math.floor(nums.length / 2)];
}
```

多数元素出现次数 > n/2，排序后必定占据中位数位置。

时间复杂度 O(n log n)，空间复杂度取决于排序实现。

## 易错点

### ❌ 错误 1：忘记初始化 count === 0 时更新 candidate

```javascript
// 错误：只在 count === 0 时更新 candidate，但 count 的检查必须在判断 +1/-1 之前
for (const num of nums) {
  count += (num === candidate) ? 1 : -1;
  if (count === 0) candidate = num; // 应该在前面检查！
}
```

逻辑顺序：先检查 count 是否为 0（更新 candidate），再根据当前 num 调整 count。

### ❌ 错误 2：在不确定多数元素一定存在时直接返回 candidate

Boyer-Moore 算法只有在题目**保证多数元素存在**时才可以直接返回 candidate。如果不保证，需要第二次遍历验证 candidate 是否真正出现超过 n/2 次。

```javascript
// 如果不保证多数元素存在，需要验证：
function majorityElementWithVerify(nums) {
  let candidate = null, count = 0;
  for (const num of nums) {
    if (count === 0) candidate = num;
    count += (num === candidate) ? 1 : -1;
  }

  // 验证
  count = 0;
  for (const num of nums) {
    if (num === candidate) count++;
  }
  return count > nums.length / 2 ? candidate : -1;
}
```

## 同类题拓展

- **多数元素 II**：找出所有出现次数 > n/3 的元素
- **主要元素**：类似，但需要验证
- **数组中出现次数超过一半的数字**：同一题
- **根据身高重建队列**（第16章测验）：排序 + 贪心插队
