---
id: "sliding-window-maximum"
title: "滑动窗口最大值"
difficulty: "hard"
category: "sliding-window"
leetcode: 239
tags: ["队列", "滑动窗口", "单调队列"]
template: |
  function solution(nums, k) {
    // 返回每个长度为 k 的滑动窗口中的最大值组成的数组
  }
testCases:
  - input: [[1, 3, -1, -3, 5, 3, 6, 7], 3]
    expected: [3, 3, 5, 5, 6, 7]
  - input: [[1], 1]
    expected: [1]
  - input: [[1, -1], 1]
    expected: [1, -1]
  - input: [[7, 2, 4], 2]
    expected: [7, 4]
---

## 问题理解

**输入**：
- `nums`: 整数数组
- `k`: 滑动窗口的大小

**输出**：
- 一个数组，第 i 个元素是窗口 `nums[i..i+k-1]` 中的最大值

**示例**：
```
输入: nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3
输出: [3, 3, 5, 5, 6, 7]

窗口位置                    窗口内容         最大值
[1, 3, -1], -3, 5, 3, 6, 7   [1, 3, -1]    3
1, [3, -1, -3], 5, 3, 6, 7   [3, -1, -3]   3
1, 3, [-1, -3, 5], 3, 6, 7   [-1, -3, 5]   5
1, 3, -1, [-3, 5, 3], 6, 7   [-3, 5, 3]    5
1, 3, -1, -3, [5, 3, 6], 7   [5, 3, 6]     6
1, 3, -1, -3, 5, [3, 6, 7]   [3, 6, 7]     7
```

**核心挑战**：如果每个窗口都遍历 k 个元素找最大值，总复杂度是 O(n*k)。n = 10^5 时会超时。我们需要 O(1) 地获取每个窗口的最大值。

## 思路拆解

### 解法一：暴力（理解问题）

```javascript
function solution(nums, k) {
  const result = [];
  for (let i = 0; i <= nums.length - k; i++) {
    let max = -Infinity;
    for (let j = i; j < i + k; j++) {
      max = Math.max(max, nums[j]);
    }
    result.push(max);
  }
  return result;
}
```

O(n*k)，数据量大时不可用。

### 解法二：单调递减双端队列 ⭐ 最优解

**关键洞察**：维护一个双端队列（deque），队列中的元素索引对应的值是**单调递减**的，队首就是当前窗口的最大值。

**队列维护规则**：
1. **入队**：新元素 `nums[right]` 到来时，从队尾开始弹出所有 **比它小的元素**（因为它们不可能是后续任何窗口的最大值——新元素更靠右且更大，它们被"覆盖"了）。
2. **出队**：窗口滑动时，如果队首元素已经滑出窗口范围（索引 < left），将其弹出。
3. **取最大值**：每个窗口形成后，队首对应的值就是该窗口的最大值。

**步骤图解**：`nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3`

```
初始化: deque = []

right=0, val=1:
  队空，直接入队索引 0
  deque = [0(1)]  窗口未满 k

right=1, val=3:
  3 > nums[deque队尾=0]=1 → 弹出索引 0
  队空，入队索引 1
  deque = [1(3)]  窗口未满 k

right=2, val=-1:
  -1 < nums[deque队尾=1]=3 → 保留队尾，入队索引 2
  deque = [1(3), 2(-1)]  窗口已满! [0,2] 最大值 = nums[队首1] = 3
  result = [3]

right=3, val=-3:
  队首索引 1 是否 < left=1？否，保留
  -3 < nums[队尾=2]=-1 → 入队索引 3
  deque = [1(3), 2(-1), 3(-3)]  窗口 [1,3] 最大值 = nums[1] = 3
  result = [3, 3]

right=4, val=5:
  队首索引 1 是否 < left=2？否，保留
  5 > nums[队尾=3]=-3 → 弹出 3
  5 > nums[队尾=2]=-1 → 弹出 2
  5 > nums[队尾=1]=3  → 弹出 1
  队空，入队索引 4
  deque = [4(5)]  窗口 [2,4] 最大值 = nums[4] = 5
  result = [3, 3, 5]

right=5, val=3:
  3 < nums[队尾=4]=5 → 入队索引 5
  deque = [4(5), 5(3)]  窗口 [3,5] 最大值 = nums[4] = 5
  result = [3, 3, 5, 5]

right=6, val=6:
  6 > nums[队尾=5]=3 → 弹出 5
  6 > nums[队尾=4]=5 → 弹出 4
  队空，入队索引 6
  deque = [6(6)]  窗口 [4,6] 最大值 = nums[6] = 6
  result = [3, 3, 5, 5, 6]

right=7, val=7:
  7 > nums[队尾=6]=6 → 弹出 6
  队空，入队索引 7
  deque = [7(7)]  窗口 [5,7] 最大值 = nums[7] = 7
  result = [3, 3, 5, 5, 6, 7]
```

```javascript
function solution(nums, k) {
  const result = [];
  const deque = []; // 存索引，对应的值单调递减

  for (let right = 0; right < nums.length; right++) {
    // 1. 入队：从队尾弹出所有小于当前值的元素
    while (deque.length > 0 && nums[deque[deque.length - 1]] < nums[right]) {
      deque.pop();
    }
    deque.push(right);

    // 2. 计算当前窗口的左边界
    const left = right - k + 1;

    // 3. 出队：队首索引已滑出窗口
    if (deque[0] < left) {
      deque.shift();
    }

    // 4. 窗口形成后（right >= k-1），记录最大值
    if (left >= 0) {
      result.push(nums[deque[0]]);
    }
  }

  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个元素入队一次、出队一次，共 2n 次操作 |
| 空间 | O(k) — 队列最多存 k 个元素 |

### 为什么这个解法是 O(n) 而不是 O(n*k)？

每个元素**最多入队一次，出队一次**。虽然内层 `while` 循环看起来是 O(k)，但**总共**每个元素只会被 `pop()` 一次，因此**平摊**下来是 O(1) 每元素。

## 易错点

### 错误 1：队列存值而不是索引

```javascript
// 错误！存值无法判断队首是否已滑出窗口
const deque = []; // 存值
deque.push(nums[right]); // 存值
if (deque[0] < left) { ... } // 值和索引比较，没有意义！
```

**修正**：队列中**必须存索引**。通过 `nums[deque[0]]` 获取值，通过 `deque[0] < left` 判断是否过期。

### 错误 2：用 `<` 还是 `<=` 弹出

```javascript
// 错误！用了 <=
while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[right]) {
  deque.pop();
}
// 这会把值相等的也弹出，虽然不影响结果正确性（因为新元素更靠右），
// 但用 < 保留了相等元素，在某些变体题中可能有差异
```

用 `<` 或 `<=` 在这里**结果都正确**。用 `<=` 更激进（队列更短），用 `<` 保留相等值。推荐用 `<`。

### 错误 3：用 `Array.prototype.shift()` 导致 O(n)

在 JavaScript 中，`Array.prototype.shift()` 是 O(n) 的（需要移动所有元素）。对于 n = 10^5 的输入，这会使总体复杂度变成 O(n*k)。

```javascript
// 慢！shift() 是 O(n)
if (deque[0] < left) {
  deque.shift();
}
```

**优化方案**：使用**数组模拟双端队列**，用 `head` 指针代替 `shift()`：

```javascript
function solution(nums, k) {
  const result = [];
  const deque = [];
  let head = 0; // 队首指针

  for (let right = 0; right < nums.length; right++) {
    // 从队尾弹出
    while (deque.length > head && nums[deque[deque.length - 1]] < nums[right]) {
      deque.pop();
    }
    deque.push(right);

    const left = right - k + 1;

    // 用 head 指针代替 shift()
    if (deque[head] < left) {
      head++;
    }

    if (left >= 0) {
      result.push(nums[deque[head]]);
    }
  }

  return result;
}
```

这样整个算法就是严格的 O(n)。

## 同类题拓展

- **队列的最大值**（LeetCode 剑指 Offer 59-II）：实现一个队列，支持 `max_value` 操作。需要维护一个辅助单调递减双端队列。
- **带限制的子序列和**（LeetCode 1425）：滑动窗口最大值的变体，在 DP 状态转移中使用单调队列优化。
- **绝对差不超过限制的最长连续子数组**（LeetCode 1438）：同时维护最大值和最小值的单调队列（需要两个队列），在子数组的 max-min <= limit 条件下求最长长度。
- **跳跃游戏 VI**（LeetCode 1696）：DP + 滑动窗口最大值优化。
