---
id: "maximum-subarray"
title: "最大子数组和"
difficulty: "medium"
category: "array"
tags: ["动态规划", "分治", "Kadane"]
template: "deep-mode"
testCases:
  - input: "nums = [-2,1,-3,4,-1,2,1,-5,4]"
    output: "6"
    explanation: "子数组 [4,-1,2,1] 的和最大，为 6"
  - input: "nums = [1]"
    output: "1"
    explanation: "只有一个元素，最大和就是它本身"
  - input: "nums = [5,4,-1,7,8]"
    output: "23"
    explanation: "整个数组的和就是最大和"
---

# 最大子数组和

## 问题理解

给定一个整数数组 `nums`，找出一个具有**最大和**的**连续子数组**（子数组最少包含一个元素），返回其最大和。

```
输入: nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
输出: 6
解释: 连续子数组 [4, -1, 2, 1] 的和最大，为 6
```

### 关键约束

- 子数组必须是**连续的**（不能跳着选元素）
- 子数组至少包含**一个元素**
- 数组中可能有**负数**

### 暴力思路（帮助理解）

枚举所有可能的子数组起点和终点，计算每个子数组的和，取最大值。

- 起点有 n 种选择，终点有 O(n) 种选择，计算和需要 O(n)
- 总时间复杂度：O(n³)——不可接受

优化到 O(n²)：固定起点，向右扩展时累加，避免重复计算。仍然不够。

我们需要 **O(n)** 的解法。

## 思路拆解

### 核心洞察

假设我们正在遍历数组，当前走到了位置 `i`。我们面临一个选择：

- **选项 A**：以 `nums[i]` 作为新子数组的起点（扔掉之前的所有元素）
- **选项 B**：把 `nums[i]` 接在前面的子数组后面

怎么选？**看哪种选择能得到更大的和**。

如果前面的子数组和是**负数**，那加上它只会拖累当前元素——果断扔掉，重新开始。
如果前面的子数组和是**正数**，那加上它是划算的——延续之前的子数组。

这就是 Kadane 算法的核心思想。

### 动态规划视角

定义状态：

> **`dp[i]`**：以第 `i` 个元素**结尾**的连续子数组的最大和。

关键：`dp[i]` 不是"前 i 个元素的最大子数组和"，而是**必须包含 `nums[i]`** 的最大和。为什么这样定义？因为只有强制包含 `nums[i]`，`dp[i]` 和 `dp[i-1]` 之间才能建立递推关系。

状态转移方程：

```
dp[i] = max(nums[i], dp[i-1] + nums[i])
```

翻译成人话：以 `i` 结尾的最大子数组，要么就是 `nums[i]` 自己（前面的扔了），要么是前面以 `i-1` 结尾的最大子数组加上 `nums[i]`（延续）。

最终答案：`max(dp[0], dp[1], ..., dp[n-1])`

### 解法一：DP 数组（O(n) 空间）

```python
def maxSubArray(nums: list[int]) -> int:
    n = len(nums)
    dp = [0] * n
    dp[0] = nums[0]
    max_sum = nums[0]

    for i in range(1, n):
        dp[i] = max(nums[i], dp[i-1] + nums[i])
        max_sum = max(max_sum, dp[i])

    return max_sum


# 示例运行
if __name__ == "__main__":
    nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
    print(maxSubArray(nums))  # 输出: 6
```

**手动模拟**（nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]）：

| i | nums[i] | dp[i-1] + nums[i] | dp[i] | max_sum |
|---|---------|--------------------|-------|---------|
| 0 | -2 | - | -2 | -2 |
| 1 | 1 | -2 + 1 = -1 | **1** (选自己) | 1 |
| 2 | -3 | 1 + (-3) = -2 | **-2** (接前面更好) | 1 |
| 3 | 4 | -2 + 4 = 2 | **4** (选自己) | 4 |
| 4 | -1 | 4 + (-1) = 3 | **3** (接前面更好) | 4 |
| 5 | 2 | 3 + 2 = 5 | **5** (接前面更好) | 5 |
| 6 | 1 | 5 + 1 = 6 | **6** (接前面更好) | 6 |
| 7 | -5 | 6 + (-5) = 1 | **1** (接前面更好) | 6 |
| 8 | 4 | 1 + 4 = 5 | **5** (接前面更好) | 6 |

最终答案：6，对应子数组 [4, -1, 2, 1]。

### 解法二：单变量优化（O(1) 空间）

观察解法一：`dp[i]` 只依赖 `dp[i-1]`，不需要存整个数组。用一个变量 `current_sum` 代替 `dp[i-1]`。

```python
def maxSubArray(nums: list[int]) -> int:
    current_sum = nums[0]
    max_sum = nums[0]

    for i in range(1, len(nums)):
        # dp[i] = max(nums[i], dp[i-1] + nums[i])
        current_sum = max(nums[i], current_sum + nums[i])
        max_sum = max(max_sum, current_sum)

    return max_sum


# 示例运行
if __name__ == "__main__":
    nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
    print(maxSubArray(nums))  # 输出: 6
```

**时间复杂度**：O(n)，每个元素访问一次。
**空间复杂度**：O(1)，只用了两个变量。

### 解法三：分治法（了解即可）

分治法将数组从中间分成左右两半。最大子数组有三种可能：

1. 完全在左半部分
2. 完全在右半部分
3. 跨越中点（包含左右各一部分）

前两种递归求解，第三种从中间向两侧扩展寻找。时间复杂度 O(n log n)。

```python
def maxSubArrayDivideAndConquer(nums: list[int]) -> int:
    def helper(left: int, right: int) -> int:
        if left == right:
            return nums[left]

        mid = (left + right) // 2

        # 左半部分的最大子数组和
        left_max = helper(left, mid)
        # 右半部分的最大子数组和
        right_max = helper(mid + 1, right)

        # 跨越中点的最大子数组和
        # 从中点向左扩展
        cross_left_sum = float('-inf')
        temp_sum = 0
        for i in range(mid, left - 1, -1):
            temp_sum += nums[i]
            cross_left_sum = max(cross_left_sum, temp_sum)

        # 从中点+1向右扩展
        cross_right_sum = float('-inf')
        temp_sum = 0
        for i in range(mid + 1, right + 1):
            temp_sum += nums[i]
            cross_right_sum = max(cross_right_sum, temp_sum)

        cross_max = cross_left_sum + cross_right_sum

        return max(left_max, right_max, cross_max)

    return helper(0, len(nums) - 1)


# 示例运行
if __name__ == "__main__":
    nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
    print(maxSubArrayDivideAndConquer(nums))  # 输出: 6
```

虽然 Kadane 算法更优，但分治思想在「线段树维护区间最大子段和」等高级场景中有用。

## 易错点

### 错误 1：初始值设为 0

```python
# 错误写法
max_sum = 0  # 数组全是负数时会出错！
current_sum = 0
for num in nums:
    current_sum = max(num, current_sum + num)
    max_sum = max(max_sum, current_sum)
return max_sum  # 输入 [-1] 会返回 0，正确答案是 -1
```

**正确做法**：初始值设为 `nums[0]`（或 `float('-inf')`），确保至少包含一个元素。

### 错误 2：sum 为负时重置为 0

```python
# 错误写法
max_sum = nums[0]
current_sum = nums[0]
for num in nums[1:]:
    if current_sum < 0:
        current_sum = 0  # 错误：重置为 0 后再加 num
    current_sum += num
    max_sum = max(max_sum, current_sum)
```

这个写法在大多数情况下碰巧正确，但逻辑混乱。`current_sum = max(num, current_sum + num)` 更清晰地表达了状态转移。

### 错误 3：误以为子数组不能只包含一个元素

题目说的是"子数组最少包含一个元素"，所以 `[4]` 也是合法子数组。不要认为子数组必须包含至少两个元素。

### 错误 4：混淆"子数组"和"子序列"

- 子数组（subarray）：**连续**的一段
- 子序列（subsequence）：不要求连续，保持原顺序即可

如果是子序列，那么所有正数加起来就是答案。子数组要求连续，这才是本题的难点。

## 同类题拓展

| 题目 | 关键区别 | 难度 |
|------|----------|------|
| 152. 乘积最大子数组 | 乘法有符号翻转问题，需同时维护最大/最小值 | Medium |
| 918. 环形子数组的最大和 | 数组是环形的，需要考虑跨越首尾的情况 | Medium |
| 1749. 任意子数组和的绝对值的最大值 | 结合 Kadane 和最小子数组和 | Medium |
| 2321. 拼接数组的最大分数 | 交换两个数组的子数组，最大化某个数组的和 | Hard |
| 53 变体：返回子数组本身 | 在求最大和的同时记录子数组的起止位置 | Medium |

### 变体速通：返回最大子数组本身

```python
def maxSubArrayWithIndices(nums: list[int]) -> tuple[int, int, int]:
    """返回 (最大和, 起始索引, 结束索引)"""
    current_sum = nums[0]
    max_sum = nums[0]
    start = end = 0       # 最终答案的起止位置
    temp_start = 0        # 当前子数组的起始位置

    for i in range(1, len(nums)):
        if current_sum < 0:
            # 重新开始
            current_sum = nums[i]
            temp_start = i
        else:
            # 延续
            current_sum += nums[i]

        if current_sum > max_sum:
            max_sum = current_sum
            start = temp_start
            end = i

    return max_sum, start, end


if __name__ == "__main__":
    nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]
    max_val, start, end = maxSubArrayWithIndices(nums)
    print(f"最大和: {max_val}, 子数组: {nums[start:end+1]}")
    # 输出: 最大和: 6, 子数组: [4, -1, 2, 1]
```

## 总结

Kadane 算法是动态规划的经典入门案例。记住两件事：

1. **状态定义**：`dp[i]` 是以 `i` 结尾的最大子数组和（不是前 i 个的最大）
2. **状态转移**：`dp[i] = max(nums[i], dp[i-1] + nums[i])`

这个模式会反复出现——凡是遇到"最大/最小子数组"问题，先想想 Kadane。
