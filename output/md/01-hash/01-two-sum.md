---
id: "two-sum"
title: "两数之和"
difficulty: "easy"
category: "hash"
leetcode: 1
tags: ["数组", "哈希表"]
template: |
  function solution(nums, target) {
    // 在数组中找出和为 target 的两个数的索引
    // 返回 [index1, index2]
    // 假设每个输入只有一个答案，且不能重复使用同一个元素
  }
testCases:
  - input: [[2, 7, 11, 15], 9]
    expected: [0, 1]
  - input: [[3, 2, 4], 6]
    expected: [1, 2]
  - input: [[3, 3], 6]
    expected: [0, 1]
---

## 问题理解

**输入**：
- `nums`: 整数数组，长度 ≥ 2
- `target`: 目标和

**输出**：
- 两个下标 `[i, j]`，满足 `nums[i] + nums[j] = target`，且 `i ≠ j`

**约束**：
- 保证只有一个答案
- 可以按任意顺序返回下标
- 同一个元素不能使用两次

**边界条件**：
- 数组中可能有重复元素（如 `[3, 3]`）
- 数组中可能有负数

## 思路拆解

### 解法一：暴力双循环

**思路**：枚举所有数对 `(i, j)`，检查 `nums[i] + nums[j] == target`。

时间复杂度 O(n²)，空间复杂度 O(1)。数组大时会超时。

```javascript
function solution(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
}
```

### 解法二：哈希表一次遍历 ⭐ 最优解

**关键洞察**：对于每个 `nums[i]`，我们需要找的是 `target - nums[i]`。

**思路**：
1. 创建一个空的 Map
2. 遍历数组，对于每个元素 `nums[i]`：
   - 计算 `complement = target - nums[i]`
   - 如果 `complement` 已经在 Map 中 → 找到了！返回 `[map.get(complement), i]`
   - 否则，把 `(nums[i], i)` 存入 Map

**为什么这样可以避免重复使用元素？**
- 我们**先查找，后插入**。每次检查 `complement` 时，Map 里只有之前遍历过的元素，不包含当前元素本身。

```javascript
function solution(nums, target) {
  const map = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];

    if (map.has(complement)) {
      return [map.get(complement), i];
    }

    map.set(nums[i], i);
  }

  return [];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(n) — 最坏情况下 Map 存 n 个元素 |

## 易错点

### ❌ 错误 1：内循环从 i 开始

```javascript
// 错误！j 从 i 开始会导致 i === j 时自己加自己
for (let j = i; j < nums.length; j++) { ... }
```

当 `nums = [3, 2, 4]`, `target = 6` 时，`i=0, j=0` 时 `3 + 3 = 6`，错误返回 `[0, 0]`。

### ❌ 错误 2：先插入后查找

```javascript
// 错误！先 set 再检查
map.set(nums[i], i);
if (map.has(complement)) { ... }
```

当 `target = 6`, `nums[0] = 3` 时，complement 也是 3，map 中刚存入 3，错误返回 `[0, 0]`。

**修正**：先 `has`，后 `set`。

## 同类题拓展

- **三数之和**（第2章）：三个数加起来为 0
- **四数之和**：四个数加起来为 target
- **和为 K 的子数组**（第3章）：连续子数组的和
