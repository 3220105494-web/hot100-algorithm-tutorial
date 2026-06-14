---
id: "first-missing-positive"
title: "缺失的第一个正数"
difficulty: "hard"
category: "array"
tags: ["原地哈希", "索引映射", "O(1)空间"]
template: "deep-mode"
testCases:
  - input: "nums = [1,2,0]"
    output: "3"
    explanation: "最小的缺失正整数是 3"
  - input: "nums = [3,4,-1,1]"
    output: "2"
    explanation: "1 存在，2 缺失，所以答案是 2"
  - input: "nums = [7,8,9,11,12]"
    output: "1"
    explanation: "1 不存在，所以答案是 1"
---

# 缺失的第一个正数

## 问题理解

给定一个未排序的整数数组 `nums`，找出其中**没有出现**的**最小的正整数**。

```
输入: nums = [3, 4, -1, 1]
输出: 2
解释: 数组中有 1, 3, 4，缺少 2，所以答案是 2
```

### 约束

- 时间复杂度：**O(n)**
- 空间复杂度：**O(1)**（原地算法）

### 为什么这是 Hard 题？

最直观的思路：把所有数扔进一个 HashSet，然后从 1 开始依次检查 `1 in set? 2 in set? 3 in set?`... 直到找到第一个不在集合中的数。

```python
# O(n) 时间，O(n) 空间——不满足题意
def firstMissingPositive_set(nums):
    s = set(nums)
    i = 1
    while i in s:
        i += 1
    return i
```

这个解法是对的，但**空间 O(n)**，不符合题目 O(1) 空间的要求。

Hard 就 hard 在：必须 O(1) 空间。我们需要利用数组本身来"模拟"哈希表。

### 关键洞察：答案的范围

对于一个长度为 n 的数组，缺失的第一个正整数最大可能是多少？

- 最好情况：数组包含 1, 2, 3, ..., n，那么答案是 n+1
- 其他情况：答案一定在 [1, n] 范围内

因此，**我们只关心 [1, n] 范围内的数**。负数、0、大于 n 的数都不可能是答案，可以直接忽略。

## 思路拆解

### 原地哈希的核心思想

如果我们能把每个数 `x`（满足 `1 <= x <= n`）放到数组的第 `x-1` 个位置（即 `nums[x-1] = x`），那么：

- 遍历处理后的数组
- 第一个 `nums[i] != i+1` 的位置，`i+1` 就是缺失的最小正整数

```
目标状态（nums = [3, 4, -1, 1]，n=4）:
索引: 0    1    2    3
期望: 1    2    3    4
实际: 1    -1   3    4   （通过交换把1放到索引0，3放到索引2，4放到索引3）
检查: nums[1]=-1 != 2 → 答案是 2 ✓
```

### 解法：原地交换（O(n) 时间，O(1) 空间）

```python
def firstMissingPositive(nums: list[int]) -> int:
    n = len(nums)

    # 第一步：将每个数放到正确的位置
    for i in range(n):
        # 只要 nums[i] 在 [1, n] 范围内，且它不在正确的位置上
        # 就一直交换
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            # 将 nums[i] 交换到它应该在的位置: 索引 nums[i] - 1
            correct_idx = nums[i] - 1
            nums[i], nums[correct_idx] = nums[correct_idx], nums[i]

    # 第二步：找到第一个不匹配的位置
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1

    # 所有位置都匹配，答案是 n+1
    return n + 1


# 示例运行
if __name__ == "__main__":
    nums1 = [3, 4, -1, 1]
    print(firstMissingPositive(nums1))  # 输出: 2

    nums2 = [1, 2, 0]
    print(firstMissingPositive(nums2))  # 输出: 3

    nums3 = [7, 8, 9, 11, 12]
    print(firstMissingPositive(nums3))  # 输出: 1
```

### 手动模拟完整过程

**输入**：`nums = [3, 4, -1, 1]`，n = 4

**第一步：原地交换**

| 轮次 | i | nums | 操作 |
|------|---|------|------|
| 初始 | - | [3, 4, -1, 1] | - |
| i=0 | 0 | [3, 4, -1, 1] | nums[0]=3 在 [1,4] 内，应去索引 2。nums[2]=-1，不相等，交换 |
| 交换 | 0 | [-1, 4, 3, 1] | 3 和 -1 交换。现在 nums[0]=-1 |
| i=0 | 0 | [-1, 4, 3, 1] | nums[0]=-1 不在 [1,4] 内，跳过 |
| i=1 | 1 | [-1, 4, 3, 1] | nums[1]=4 在 [1,4] 内，应去索引 3。nums[3]=1，不相等，交换 |
| 交换 | 1 | [-1, 1, 3, 4] | 4 和 1 交换。现在 nums[1]=1 |
| i=1 | 1 | [-1, 1, 3, 4] | nums[1]=1 在 [1,4] 内，应去索引 0。nums[0]=-1，不相等，交换 |
| 交换 | 1 | [1, -1, 3, 4] | 1 和 -1 交换。现在 nums[1]=-1 |
| i=1 | 1 | [1, -1, 3, 4] | nums[1]=-1 不在 [1,4] 内，跳过 |
| i=2 | 2 | [1, -1, 3, 4] | nums[2]=3 在 [1,4] 内，应去索引 2。已经在索引 2，跳过 |
| i=3 | 3 | [1, -1, 3, 4] | nums[3]=4 在 [1,4] 内，应去索引 3。已经在索引 3，跳过 |

**第二步：检查**

| i | nums[i] | i+1 | 匹配？ |
|---|---------|-----|--------|
| 0 | 1 | 1 | 是 |
| 1 | -1 | 2 | **否！返回 2** |

答案：2。正确。

### 为什么 while 循环不会导致 O(n²)？

虽然内部有 while 循环，但每次交换都会**将一个数放到它最终正确的位置**。每个数最多被交换一次（因为一旦到了正确位置，条件 `nums[nums[i] - 1] != nums[i]` 就不再满足）。因此，总交换次数不超过 n。

**均摊时间复杂度：O(n)**。

### 为什么需要 `nums[nums[i] - 1] != nums[i]` 这个条件？

这是为了避免**死循环**。考虑重复元素：

```python
nums = [1, 1]  # n=2

# 如果不检查 nums[nums[i]-1] != nums[i]:
i=0: nums[0]=1，应去索引0，nums[0]=1，相等
     如果不检查，会自己和自己无限交换

# 正确的条件:
i=0: nums[0]=1，在范围内，但 nums[1-1]=nums[0]=1 == nums[0]
     → 跳过（已经在正确位置，不需要交换）
```

## 易错点

### 错误 1：在 for 循环中使用 if 而不是 while

```python
# 错误写法
for i in range(n):
    if 1 <= nums[i] <= n:
        correct_idx = nums[i] - 1
        nums[i], nums[correct_idx] = nums[correct_idx], nums[i]
```

交换后，新的 `nums[i]` 可能也需要交换！例如上面模拟中，i=1 时交换了两次。必须用 `while` 保证当前位置最终放入正确的数（或不在范围内的数）。

### 错误 2：交换时索引写错

```python
# 错误写法
nums[i], nums[nums[i]] = nums[nums[i]], nums[i]  # 危险！
```

Python 的 `a, b = b, a` 是先计算右边再赋值。但这里 `nums[nums[i]]` 在 `nums[i]` 被修改后会指向错误的位置。

```python
# 正确做法：先把正确索引存下来
correct_idx = nums[i] - 1
nums[i], nums[correct_idx] = nums[correct_idx], nums[i]
```

### 错误 3：比较时用 `nums[i] != i` 而不是 `nums[i] != i + 1`

```python
# 错误写法
for i in range(n):
    if nums[i] != i:  # 索引 0 期望的是 0，但我们需要的是 1
        return i
```

我们的索引映射是 `值 x → 索引 x-1`，所以索引 `i` 期望的值是 `i+1`，不是 `i`。

### 错误 4：忽略了答案可能是 n+1

```python
# 错误写法
for i in range(n):
    if nums[i] != i + 1:
        return i + 1
# 没有 return 语句！
```

如果数组包含了 1 到 n 的所有数（如 `[1,2,3]`），for 循环不会触发 return，函数会返回 `None`。必须在循环后 `return n + 1`。

### 错误 5：范围判断不完整

```python
# 错误写法
while nums[i] > 0 and nums[nums[i] - 1] != nums[i]:
```

应该用 `1 <= nums[i] <= n`，而不仅仅是 `> 0`。大于 n 的数不需要处理，因为答案不可能超过 n+1。

## 同类题拓展

| 题目 | 关键区别 | 难度 |
|------|----------|------|
| 268. 丢失的数字 | 已知范围 [0, n]，用异或或求和 O(1) 空间 | Easy |
| 287. 寻找重复数 | 类似原地哈希思想，找到重复的那个数 | Medium |
| 442. 数组中重复的数据 | 所有数在 [1, n]，有些出现两次，找出所有重复的 | Medium |
| 448. 找到所有数组中消失的数字 | 所有数在 [1, n]，找出所有未出现的数 | Easy |
| 645. 错误的集合 | 一个数重复，一个数缺失 | Easy |
| 765. 情侣牵手 | 类似的"把元素放到正确位置"的交换思想 | Hard |

### 变体速通：找到所有数组中消失的数字（LeetCode 448）

```python
def findDisappearedNumbers(nums: list[int]) -> list[int]:
    """与第一题类似的原地标记法"""
    n = len(nums)

    # 将出现的数字对应索引位置标记为负数
    for num in nums:
        index = abs(num) - 1
        if nums[index] > 0:
            nums[index] = -nums[index]

    # 收集仍为正数的索引 + 1
    result = []
    for i in range(n):
        if nums[i] > 0:
            result.append(i + 1)

    return result


if __name__ == "__main__":
    print(findDisappearedNumbers([4,3,2,7,8,2,3,1]))
    # 输出: [5, 6]
```

## 总结

这道 Hard 题的核心是一个设计巧妙的**原地哈希**：

1. **答案范围**：答案一定在 [1, n+1]，所以只关心 [1, n] 内的数
2. **索引映射**：值 x 应该放在索引 x-1
3. **原地交换**：用 while 循环将每个数放到正确位置，避免嵌套循环
4. **扫描检查**：第一个 `nums[i] != i+1` 的位置即为答案

关键收获：**当题目要求 O(1) 空间时，考虑利用数组的索引作为"哈希键"**。这种"索引即哈希"的思想在许多空间受限的问题中都会出现。
