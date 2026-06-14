---
id: "maximum-product-subarray"
title: "乘积最大子数组"
difficulty: "medium"
category: "dp"
leetcode: 152
tags: ["动态规划", "数组"]
template: |
  function solution(nums) {
    // nums: 整数数组（可能包含负数）
    // 返回乘积最大的连续子数组的乘积
    // 子数组至少包含一个元素
  }
testCases:
  - input: [[2,3,-2,4]]
    expected: 6
  - input: [[-2,0,-1]]
    expected: 0
  - input: [[-2,3,-4]]
    expected: 24
---

## 问题理解

**输入**：
- `nums`: 整数数组，包含正数、负数和 0

**输出**：
- 乘积最大的连续子数组的乘积值

**约束**：
- 子数组必须连续
- 子数组至少包含一个元素
- 乘积可能超出 32 位整数范围（JS 中 Number 安全）

**关键难点**：
- 负数乘以负数变成正数 → 最小的乘积可能在下一步变成最大的

**边界条件**：
- 数组包含 0 时，乘积为 0（0 是分段点）
- 全是负数时 → 取单个最大的负数或偶数个负数的乘积

## 思路拆解

### 解法一：DP 同时维护最大和最小 ⭐ 最优解

**关键洞察**：负号会翻转大小关系。一个负数乘以最小值（很负）可能变成最大值。因此需要同时跟踪到当前位置的**最大乘积**和**最小乘积**。

**状态定义**：
- `maxProd[i]`：以 `nums[i]` 结尾的子数组的**最大乘积**
- `minProd[i]`：以 `nums[i]` 结尾的子数组的**最小乘积**

**转移方程**：
```
maxProd[i] = max(nums[i], maxProd[i-1] * nums[i], minProd[i-1] * nums[i])
minProd[i] = min(nums[i], maxProd[i-1] * nums[i], minProd[i-1] * nums[i])
```

三种情况：
1. 从当前元素重新开始（前面的子数组太差）
2. 前面的最大乘积乘以当前元素
3. 前面的最小乘积乘以当前元素（负负得正）

```javascript
function solution(nums) {
  let maxProd = nums[0];
  let minProd = nums[0];
  let result = nums[0];

  for (let i = 1; i < nums.length; i++) {
    const num = nums[i];

    // 需要暂存，因为 maxProd 会被更新的值影响 minProd 的计算
    const prevMax = maxProd;
    const prevMin = minProd;

    maxProd = Math.max(num, prevMax * num, prevMin * num);
    minProd = Math.min(num, prevMax * num, prevMin * num);

    result = Math.max(result, maxProd);
  }

  return result;
}
```

**逐步示例**：`nums = [2, 3, -2, 4]`

| i | num | prevMax | prevMin | maxProd | minProd | result |
|---|-----|---------|---------|---------|---------|--------|
| 0 | 2 | — | — | 2 | 2 | 2 |
| 1 | 3 | 2 | 2 | max(3, 6, 6)=6 | min(3, 6, 6)=3 | 6 |
| 2 | -2 | 6 | 3 | max(-2, -12, -6)=-2 | min(-2, -12, -6)=-12 | 6 |
| 3 | 4 | -2 | -12 | max(4, -8, -48)=4 | min(4, -8, -48)=-48 | 6 |

最大乘积为 6（子数组 `[2, 3]`）。

**示例**：`nums = [-2, 3, -4]`

| i | num | prevMax | prevMin | maxProd | minProd | result |
|---|-----|---------|---------|---------|---------|--------|
| 0 | -2 | — | — | -2 | -2 | -2 |
| 1 | 3 | -2 | -2 | max(3, -6, -6)=3 | min(3, -6, -6)=-6 | 3 |
| 2 | -4 | 3 | -6 | max(-4, -12, 24)=24 | min(-4, -12, 24)=-12 | 24 |

最大乘积为 24（整个数组：-2 × 3 × -4 = 24）。注意 `minProd[1] = -6`（来自 `3 × -2`），乘以 `-4` 得到 `24`，体现了负负得正的威力。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) — 常数个变量 |

### 解法二：两遍扫描

**思路**：从左到右累乘，从右到左累乘。遇到 0 时重置为 1。取所有累乘中间值的最大值。

```javascript
function solution(nums) {
  let result = -Infinity;
  let product = 1;

  // 从左到右
  for (let i = 0; i < nums.length; i++) {
    product *= nums[i];
    result = Math.max(result, product);
    if (product === 0) product = 1; // 0 作为分段点
  }

  // 从右到左
  product = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    product *= nums[i];
    result = Math.max(result, product);
    if (product === 0) product = 1;
  }

  return result;
}
```

这个解法更简洁，但需要理解为什么两遍扫描能覆盖所有情况（负号翻转的问题被两次不同方向的扫描自然覆盖了）。

## 易错点

### ❌ 错误 1：忘记暂存 prevMax 和 prevMin

```javascript
// 错误！maxProd 被更新后，minProd 的计算使用了新的 maxProd
maxProd = Math.max(num, maxProd * num, minProd * num);
minProd = Math.min(num, maxProd * num, minProd * num); // 这里的 maxProd 已经被修改了！
```

**修正**：先用变量保存旧值，再用旧值计算。

### ❌ 错误 2：result 初始化为 0

```javascript
let result = 0; // 如果全是负数且乘积为负，max(0, 负数) = 0，错误！
```

正确做法：`let result = nums[0];`

### ❌ 错误 3：Math.max/min 只接受两个参数的想法

```javascript
// Math.max 和 Math.min 可以接受多个参数
Math.max(a, b, c); // 正确
```

在 JavaScript 中 `Math.max(num, a, b)` 是合法的。

## 同类题拓展

- **最大子数组和**（Kadane 算法）：只维护最大值（因为没有负负得正）
- **环形子数组最大和**：环形数组的 Kadane
- **最大子矩阵和**：二维 Kadane
- **打家劫舍**：一维选或不选的 DP
