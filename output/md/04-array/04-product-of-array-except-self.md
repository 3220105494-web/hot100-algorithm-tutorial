---
id: "product-of-array-except-self"
title: "除自身以外数组的乘积"
difficulty: "medium"
category: "array"
tags: ["前缀积", "后缀积", "原地计算"]
template: "deep-mode"
testCases:
  - input: "nums = [1,2,3,4]"
    output: "[24,12,8,6]"
    explanation: "answer[0]=2*3*4=24, answer[1]=1*3*4=12, answer[2]=1*2*4=8, answer[3]=1*2*3=6"
  - input: "nums = [-1,1,0,-3,3]"
    output: "[0,0,9,0,0]"
    explanation: "包含 0 时，除了 0 自身位置外其他位置的结果都是 0"
---

# 除自身以外数组的乘积

## 问题理解

给定一个整数数组 `nums`，返回数组 `answer`，其中 `answer[i]` 等于 `nums` 中除 `nums[i]` 之外其余各元素的乘积。

```
输入: nums = [1, 2, 3, 4]
输出: [24, 12, 8, 6]
解释:
  answer[0] = 2 × 3 × 4 = 24
  answer[1] = 1 × 3 × 4 = 12
  answer[2] = 1 × 2 × 4 = 8
  answer[3] = 1 × 2 × 3 = 6
```

### 约束

- 题目数据保证数组之中任意元素的全部**前缀元素**和**后缀元素**的乘积都在 32 位整数范围内
- **不能使用除法**，且在 O(n) 时间复杂度内完成

### 为什么不能用除法？

最简单的思路：先算出所有元素的乘积 `total`，然后 `answer[i] = total / nums[i]`。这样 O(n) 时间就解决了。

但题目禁止使用除法。原因有二：
1. 如果有 0，除法会出错（除以 0）
2. 除法在某些情况下可能导致精度问题

所以我们需要一种**不用除法、纯乘法**的 O(n) 解法。

## 思路拆解

### 核心洞察

对于位置 `i`，`answer[i]` = (i 左边所有元素的乘积) × (i 右边所有元素的乘积)。

```
answer[i] = prefix_product[i] × suffix_product[i]

其中:
  prefix_product[i]  = nums[0] × nums[1] × ... × nums[i-1]
  suffix_product[i]  = nums[i+1] × nums[i+2] × ... × nums[n-1]
```

以 `nums = [1, 2, 3, 4]` 为例：

| i | nums[i] | 左边乘积 (prefix) | 右边乘积 (suffix) | answer[i] |
|---|---------|-------------------|-------------------|-----------|
| 0 | 1 | 1（左边没有元素） | 2×3×4 = 24 | 24 |
| 1 | 2 | 1 | 3×4 = 12 | 12 |
| 2 | 3 | 1×2 = 2 | 4 | 8 |
| 3 | 4 | 1×2×3 = 6 | 1（右边没有元素） | 6 |

可以看到，如果我们能分别算出每个位置的 `prefix` 和 `suffix`，就能在 O(n) 时间内得到答案。

### 解法一：两个辅助数组（O(n) 空间）

明确分为两步：
1. 从左到右，计算每个位置的**前缀积**
2. 从右到左，计算每个位置的**后缀积**，并与前缀积相乘

```python
def productExceptSelf(nums: list[int]) -> list[int]:
    n = len(nums)
    answer = [1] * n

    # 第一步：计算前缀积，存入 answer
    # answer[i] 此时 = nums[0] * nums[1] * ... * nums[i-1]
    prefix = 1
    for i in range(n):
        answer[i] = prefix
        prefix *= nums[i]

    # 第二步：从右向左，乘以后缀积
    # answer[i] = answer[i] * (nums[i+1] * ... * nums[n-1])
    suffix = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= suffix
        suffix *= nums[i]

    return answer


# 示例运行
if __name__ == "__main__":
    nums = [1, 2, 3, 4]
    print(productExceptSelf(nums))  # 输出: [24, 12, 8, 6]

    nums2 = [-1, 1, 0, -3, 3]
    print(productExceptSelf(nums2))  # 输出: [0, 0, 9, 0, 0]
```

**手推过程**（nums = [1, 2, 3, 4]）：

第一步（从左到右，计算前缀积）：

| i | nums[i] | 操作 | prefix（操作前） | answer[i] | prefix（操作后） |
|---|---------|------|-----------------|-----------|-----------------|
| 0 | 1 | answer[0] = prefix, prefix *= 1 | 1 | 1 | 1 |
| 1 | 2 | answer[1] = prefix, prefix *= 2 | 1 | 1 | 2 |
| 2 | 3 | answer[2] = prefix, prefix *= 3 | 2 | 2 | 6 |
| 3 | 4 | answer[3] = prefix, prefix *= 4 | 6 | 6 | 24 |

第一步结束后：`answer = [1, 1, 2, 6]`（各位置的前缀积）

第二步（从右到左，乘以后缀积）：

| i | suffix（操作前） | answer[i] *= suffix | suffix *= nums[i] | answer更新后 |
|---|-----------------|--------------------|-------------------|-------------|
| 3 | 1 | 6 × 1 = 6 | 1 × 4 = 4 | [1, 1, 2, **6**] |
| 2 | 4 | 2 × 4 = 8 | 4 × 3 = 12 | [1, 1, **8**, 6] |
| 1 | 12 | 1 × 12 = 12 | 12 × 2 = 24 | [1, **12**, 8, 6] |
| 0 | 24 | 1 × 24 = 24 | （结束） | [**24**, 12, 8, 6] |

最终：`answer = [24, 12, 8, 6]`。完美。

**复杂度**：
- 时间复杂度：O(n)，两次遍历
- 空间复杂度：O(1)（不计输出数组，输出数组不算额外空间）

### 解法二：更直观的双数组版本（帮助理解）

如果你觉得解法一的两步合并有点绕，这个版本用了两个独立的数组，逻辑更清晰：

```python
def productExceptSelf_two_arrays(nums: list[int]) -> list[int]:
    n = len(nums)
    prefix = [1] * n  # prefix[i] = nums[0] * ... * nums[i-1]
    suffix = [1] * n  # suffix[i] = nums[i+1] * ... * nums[n-1]

    # 计算前缀积
    for i in range(1, n):
        prefix[i] = prefix[i-1] * nums[i-1]

    # 计算后缀积
    for i in range(n - 2, -1, -1):
        suffix[i] = suffix[i+1] * nums[i+1]

    # 合并
    answer = [prefix[i] * suffix[i] for i in range(n)]
    return answer
```

空间 O(n)，不如解法一，但更易理解。先搞懂这个版本，再优化到 O(1) 空间。

## 易错点

### 错误 1：前缀积的初始值设为 0

```python
# 错误写法
prefix = 0  # 错误！0 乘以任何数都是 0
```

前缀积的初始值应该是 **1**（乘法单位元），不是 0。`prefix = 1`。

### 错误 2：把 nums[i] 自身乘进去了

```python
# 错误写法：answer[i] 包含了 nums[i] 自身
answer[i] = prefix * nums[i] * suffix
```

`answer[i]` 不应包含 `nums[i]`。正确做法是先赋值 `answer[i] = prefix`（此时 prefix 只包含了 i 左边的乘积），然后 `prefix *= nums[i]`（更新 prefix 供下一个位置使用）。

### 错误 3：遍历顺序反了

前缀积是**从左到右**（i 从 0 到 n-1），后缀积是**从右到左**（i 从 n-1 到 0）。搞反会导致前缀和后缀的定义混乱。

### 错误 4：数组中包含 0 时的处理

```python
# 错误思路：手动处理 0
if 0 in nums:
    # 特殊处理...
```

不需要特殊处理！标准的两次遍历方法在包含 0 时也完全正确。例如 `nums = [0, 0]`，算法会正常输出 `[0, 0]`。

## 同类题拓展

| 题目 | 关键区别 | 难度 |
|------|----------|------|
| 42. 接雨水 | 类似的前后缀最值思想（左边最高的柱子 × 右边最高的柱子） | Hard |
| 135. 分发糖果 | 两遍扫描：左到右 + 右到左，满足左右约束 | Hard |
| 152. 乘积最大子数组 | 基于前缀/后缀思想的 Kadane 变体（考虑符号） | Medium |
| 268. 丢失的数字 | 类似的"不考虑自身"思想，用异或或求和 | Easy |
| 287. 寻找重复数 | 原地处理思想的延伸 | Medium |
| 41. 缺失的第一个正数 | 下一道题，类似的原地索引映射思想 | Hard |

## 总结

这道题的核心思想——**将一个问题拆成左右两部分分别处理**——在很多题目中都有体现：

1. 第一遍从左到右，处理左边的信息
2. 第二遍从右到左，处理右边的信息
3. 在同一个输出数组上累积结果，做到 O(1) 额外空间

记住这个模式：**遇到"除自身外"、"左右约束"类问题，先想两遍扫描**。
