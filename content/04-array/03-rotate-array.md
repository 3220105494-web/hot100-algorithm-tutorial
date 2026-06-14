---
id: "rotate-array"
title: "轮转数组"
difficulty: "medium"
category: "array"
tags: ["双指针", "原地修改", "反转"]
template: "deep-mode"
testCases:
  - input: "nums = [1,2,3,4,5,6,7], k = 3"
    output: "[5,6,7,1,2,3,4]"
    explanation: "向右轮转 3 步"
  - input: "nums = [-1,-100,3,99], k = 2"
    output: "[3,99,-1,-100]"
    explanation: "向右轮转 2 步"
  - input: "nums = [1,2], k = 3"
    output: "[2,1]"
    explanation: "k > n 时等效于 k % n = 1 步"
---

# 轮转数组

## 问题理解

给定一个整数数组 `nums`，将数组中的元素向右轮转 `k` 个位置，其中 `k` 是非负数。

```
输入: nums = [1,2,3,4,5,6,7], k = 3
输出: [5,6,7,1,2,3,4]
解释:
向右轮转 1 步: [7,1,2,3,4,5,6]
向右轮转 2 步: [6,7,1,2,3,4,5]
向右轮转 3 步: [5,6,7,1,2,3,4]
```

### 关键观察

**向右轮转 k 步**，等效于：

- 将**后 k 个元素**移到前面
- 将**前 n-k 个元素**移到后面

```
原始: [1, 2, 3, 4, | 5, 6, 7]    (k=3)
                      ↑后k个
轮转: [5, 6, 7, | 1, 2, 3, 4]
```

### k 可能大于 n

当 `k > n` 时，轮转 k 步等效于轮转 `k % n` 步。例如 `n=7, k=10`，轮转 10 步和轮转 3 步的效果一样。

### 原地修改要求

题目要求**原地**修改数组（O(1) 额外空间）。这是本题的核心难点。

## 思路拆解

### 解法一：额外数组（O(n) 空间）

最直观的方法：创建一个新数组，把每个元素放到它应该在的位置。

元素 `nums[i]` 轮转后的新位置是 `(i + k) % n`。

```python
def rotate_extra_space(nums: list[int], k: int) -> None:
    """使用额外数组，O(n) 空间"""
    n = len(nums)
    k = k % n
    if k == 0:
        return

    result = [0] * n
    for i in range(n):
        result[(i + k) % n] = nums[i]

    # 复制回原数组
    for i in range(n):
        nums[i] = result[i]


# 示例运行
if __name__ == "__main__":
    nums = [1, 2, 3, 4, 5, 6, 7]
    rotate_extra_space(nums, 3)
    print(nums)  # 输出: [5, 6, 7, 1, 2, 3, 4]
```

**复杂度**：
- 时间复杂度：O(n)
- 空间复杂度：O(n)（使用了额外数组）

这是大多数人的第一反应，但如果面试官要求 O(1) 空间呢？

### 解法二：三次反转（O(1) 空间，核心解法）

这是一个非常巧妙的技巧。观察轮转操作：

```
原始数组: [1, 2, 3, 4, 5, 6, 7], k = 3
目标数组: [5, 6, 7, 1, 2, 3, 4]
```

**三次反转法**：

1. **整体反转**：`[7, 6, 5, 4, 3, 2, 1]`
2. **反转前 k 个**：`[5, 6, 7, 4, 3, 2, 1]`
3. **反转后 n-k 个**：`[5, 6, 7, 1, 2, 3, 4]`

三步之后得到目标。为什么？

想象你把一个纸条分成两段，要交换这两段的位置。你先把整张纸翻转（第一段和第二段各自逆序），然后分别把每段再翻转回来——每段就恢复了原来的顺序，但两段的位置交换了。

```python
def rotate(nums: list[int], k: int) -> None:
    """原地轮转，O(1) 额外空间——三次反转法"""
    n = len(nums)
    k = k % n
    if k == 0:
        return

    # 辅助函数：反转 nums[start:end+1]（包含两端）
    def reverse(start: int, end: int) -> None:
        while start < end:
            nums[start], nums[end] = nums[end], nums[start]
            start += 1
            end -= 1

    # 第一步：反转整个数组
    reverse(0, n - 1)
    # 第二步：反转前 k 个元素
    reverse(0, k - 1)
    # 第三步：反转后 n-k 个元素
    reverse(k, n - 1)


# 示例运行
if __name__ == "__main__":
    nums = [1, 2, 3, 4, 5, 6, 7]
    rotate(nums, 3)
    print(nums)  # 输出: [5, 6, 7, 1, 2, 3, 4]

    # 测试 k > n
    nums2 = [1, 2]
    rotate(nums2, 3)  # k=3, n=2, 等效于 k=1
    print(nums2)  # 输出: [2, 1]
```

**手动模拟每一步**（nums = [1,2,3,4,5,6,7], k=3）：

| 步骤 | 操作 | 数组状态 |
|------|------|----------|
| 初始 | - | [1, 2, 3, 4, 5, 6, 7] |
| 1 | 整体反转 reverse(0, 6) | [7, 6, 5, 4, 3, 2, 1] |
| 2 | 反转前 k=3 个 reverse(0, 2) | [5, 6, 7, 4, 3, 2, 1] |
| 3 | 反转后 4 个 reverse(3, 6) | [5, 6, 7, 1, 2, 3, 4] |

**复杂度**：
- 时间复杂度：O(n)，每个元素被访问常数次
- 空间复杂度：O(1)，只用了几个指针变量

### 为什么三次反转有效？（数学视角）

设数组 A = [a₁, a₂, ..., a_{n-k}, b₁, b₂, ..., b_k]，其中 b 部分是后 k 个元素。

目标是将 A 变为 B = [b₁, ..., b_k, a₁, ..., a_{n-k}]。

1. 反转 A：得到 `reverse(A) = [b_k, ..., b₁, a_{n-k}, ..., a₁]`
2. 反转前 k 个：得到 `reverse([b_k, ..., b₁]) = [b₁, ..., b_k]` + `[a_{n-k}, ..., a₁]`
3. 反转后 n-k 个：得到 `[b₁, ..., b_k]` + `reverse([a_{n-k}, ..., a₁])` = `[b₁, ..., b_k, a₁, ..., a_{n-k}]` = B

### 解法三：环状替换（另一种 O(1) 空间方法）

从位置 0 开始，把元素放到它该去的位置，然后处理被挤走的元素，继续放。形成环后换下一个起点。

```python
def rotate_cyclic(nums: list[int], k: int) -> None:
    """环状替换法"""
    n = len(nums)
    k = k % n
    if k == 0:
        return

    count = 0  # 已处理的元素数
    start = 0

    while count < n:
        current = start
        prev_value = nums[start]

        # 沿着环走
        while True:
            next_idx = (current + k) % n
            nums[next_idx], prev_value = prev_value, nums[next_idx]
            current = next_idx
            count += 1

            if current == start:
                break

        start += 1
```

三次反转法更简洁易懂，推荐优先使用。

## 易错点

### 错误 1：没有处理 k % n

```python
# 错误写法
def rotate(nums, k):
    n = len(nums)
    for _ in range(k):  # k 可能很大（比如 10^5），会超时
        nums.insert(0, nums.pop())
```

当 `k = 10^5, n = 10^5` 时，这个 O(n*k) 的写法直接超时。正确做法是 `k = k % n`。

### 错误 2：k = 0 时反转逻辑出错

`k % n == 0` 意味着轮转后数组不变。虽然三次反转在 k=0 时也能工作（前 0 个元素的反转是空操作），但显式判断可以避免边界问题。

```python
k = k % n
if k == 0:
    return  # 不需要轮转
```

### 错误 3：反转的起止索引搞混

```python
# 错误写法
reverse(0, n - 1)
reverse(0, k)      # 应该是 k-1！
reverse(k + 1, n - 1)  # 应该是 k！
```

反转区间 `reverse(start, end)` 是**包含两端**的。前 k 个的索引是 `0` 到 `k-1`，后 n-k 个的索引是 `k` 到 `n-1`。

### 错误 4：混淆左转和右转

- 向右轮转 k 步：后 k 个元素移到前面
- 向左轮转 k 步：前 k 个元素移到后面

三次反转法的步骤顺序不同：
- 右转 k 步：整体反转 → 反转前 k → 反转后 n-k
- 左转 k 步：反转前 n-k → 反转后 k → 整体反转

```python
# 左转 k 步的写法
def rotate_left(nums: list[int], k: int) -> None:
    n = len(nums)
    k = k % n
    def reverse(start, end):
        while start < end:
            nums[start], nums[end] = nums[end], nums[start]
            start += 1
            end -= 1
    reverse(0, n - k - 1)   # 反转前 n-k 个
    reverse(n - k, n - 1)   # 反转后 k 个
    reverse(0, n - 1)       # 整体反转
```

## 同类题拓展

| 题目 | 关键区别 | 难度 |
|------|----------|------|
| 61. 旋转链表 | 链表版本，O(1) 空间 | Medium |
| 796. 旋转字符串 | 判断一个字符串是否是另一个的旋转 | Easy |
| 33. 搜索旋转排序数组 | 在旋转后的有序数组中二分查找 | Medium |
| 81. 搜索旋转排序数组 II | 包含重复元素的旋转数组二分查找 | Medium |
| 153. 寻找旋转排序数组中的最小值 | 二分查找找最小值 | Medium |

## 总结

轮转数组的核心技巧是**三次反转法**——O(n) 时间、O(1) 空间的优雅解法。记住三步口诀：

> **整体反转 → 反转前 k → 反转后 n-k**

这个技巧不仅适用于数组轮转，在字符串旋转、句子翻转等问题中也有应用——它是"交换两个相邻块"的通用原地算法。
