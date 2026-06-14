---
id: "single-number"
title: "只出现一次的数字"
difficulty: "easy"
category: "tricks"
leetcode: 136
tags: ["位运算", "数组"]
template: |
  function solution(nums) {
    // nums: 非空整数数组
    // 除了一个元素只出现一次外，其他元素都出现两次
    // 返回那个只出现一次的元素
    // 要求 O(n) 时间，O(1) 空间
  }
testCases:
  - input: [[2,2,1]]
    expected: 1
  - input: [[4,1,2,1,2]]
    expected: 4
  - input: [[1]]
    expected: 1
---

## 问题理解

**输入**：
- `nums`: 非空整数数组，除一个元素外，每个元素恰好出现两次

**输出**：
- 那个只出现一次的元素

**约束**：
- 线性时间复杂度 O(n)
- 常数空间复杂度 O(1)
- 不能使用额外空间（如哈希表）

**边界条件**：
- 只有一个元素 → 直接返回

## 思路拆解

### 解法一：异或（XOR）运算 ⭐ 最优解

**关键洞察**：XOR 运算有以下性质：
- `a ^ a = 0`（相同数字异或结果为 0）
- `a ^ 0 = a`（与 0 异或等于自身）
- 满足**交换律**和**结合律**（顺序无关）

因此，对所有元素执行 XOR：
- 成对出现的元素各自异或为 0
- 所有 0 异或仍为 0
- 唯一的落单元素与 0 异或，等于其自身

```javascript
function solution(nums) {
  let result = 0;

  for (const num of nums) {
    result ^= num;
  }

  return result;
}
```

**逐步示例**：`nums = [4, 1, 2, 1, 2]`

| 步骤 | num | result（二进制） | result（十进制） |
|------|-----|------------------|-----------------|
| 初始 | — | 0 | 0 |
| 1 | 4 | 0 ^ 4 = 4 | 4 |
| 2 | 1 | 4 ^ 1 = 5 | 5 |
| 3 | 2 | 5 ^ 2 = 7 | 7 |
| 4 | 1 | 7 ^ 1 = 6 | 6 |
| 5 | 2 | 6 ^ 2 = 4 | **4** |

结果 4。因为 `4 ^ 1 ^ 2 ^ 1 ^ 2 = 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4`。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) |

### 解法二：哈希表（不满足 O(1) 空间要求）

```javascript
function solution(nums) {
  const set = new Set();

  for (const num of nums) {
    if (set.has(num)) {
      set.delete(num); // 第二次出现 → 删除
    } else {
      set.add(num);    // 第一次出现 → 加入
    }
  }

  return [...set][0]; // 最后剩下的就是落单的
}
```

虽然直观且时间复杂度 O(n)，但空间复杂度也是 O(n)，不满足题目要求。

### 解法三：数学法

`2 × sum(uniqueNums) - sum(allNums) = 落单元素`

```javascript
function solution(nums) {
  const uniqueSum = [...new Set(nums)].reduce((a, b) => a + b, 0);
  const totalSum = nums.reduce((a, b) => a + b, 0);
  return 2 * uniqueSum - totalSum;
}
```

同样 O(n) 时间但 O(n) 空间。

## 易错点

### ❌ 错误 1：result 初始化为 1 或 -1

```javascript
let result = 1; // 错误！应该初始化为 0（XOR 的单位元）
```

### ❌ 错误 2：使用额外的数组或对象

如果面试要求 O(1) 空间，就不能用哈希表或 Set。

### ❌ 错误 3：忘记 XOR 支持负数

```javascript
// XOR 对负整数同样有效
// JavaScript 中按位异或操作符 ^ 会将数字转为 32 位有符号整数
// 但 nums 的范围在 [-3×10⁴, 3×10⁴] 内，安全
```

## 同类题拓展

- **只出现一次的数字 II**：所有元素出现三次，只有一个出现一次
- **只出现一次的数字 III**：有两个元素各出现一次
- **缺失数字**（第16章测验）：0 到 n 中缺失一个数
- **汉明距离**（第16章测验）：两个数的二进制不同位数
