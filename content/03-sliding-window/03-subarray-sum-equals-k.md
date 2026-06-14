---
id: "subarray-sum-equals-k"
title: "和为 K 的子数组"
difficulty: "medium"
category: "sliding-window"
leetcode: 560
tags: ["数组", "哈希表", "前缀和"]
template: |
  function solution(nums, k) {
    // 返回 nums 中和为 k 的连续子数组的个数
  }
testCases:
  - input: [[1, 1, 1], 2]
    expected: 2
  - input: [[1, 2, 3], 3]
    expected: 2
  - input: [[-1, -1, 1], 0]
    expected: 1
  - input: [[1], 0]
    expected: 0
---

## 问题理解

**输入**：
- `nums`: 整数数组（**可能包含负数**）
- `k`: 目标和

**输出**：
- 和为 k 的**连续子数组**的个数

**示例**：
```
输入: nums = [1, 1, 1], k = 2
输出: 2
解释: 子数组 [1, 1]（索引 0-1）和 [1, 1]（索引 1-2）和都为 2

输入: nums = [1, 2, 3], k = 3
输出: 2
解释: 子数组 [1, 2]（和=3）和 [3]（和=3）
```

**为什么这道题放在滑动窗口章节？**

因为很多人在面试中看到"子数组"就下意识用滑动窗口——然后因为**负数**的存在而翻车。这道题的核心教训是：**滑动窗口不是万能的**。理解它的适用范围和局限性，比记住模板更重要。

## 思路拆解

### 为什么滑动窗口不适用于这道题？

滑动窗口的核心假设是：**扩大窗口时，窗口的"值"单调变化**。

- 对于"无重复最长子串"：扩大窗口 → 可能引入重复（只会变差，不会变好），缩小窗口 → 可能消除重复（只会变好，不会变差）。这种**单调性**保证了 `while` 循环的正确性。
- 对于"和为 K 的子数组"（有负数）：扩大窗口 → 和可能增大也可能减小。当当前和 > k 时收缩窗口，万一后面有一个很大的负数把和拉回来呢？滑动窗口的 `while` 收缩逻辑无法处理这种"先缩小、后面再变大"的情况。

**具体反例**：`nums = [1, -2, 3, -1, 2]`, `k = 2`

```
如果用滑动窗口：
right=0: sum=1, <2 → continue
right=1: sum=-1, <2 → continue
right=2: sum=2, ==2 → 找到 [0,2] ✓
right=3: sum=1, <2 → continue
right=4: sum=3, >2 → 收缩 left... left=1, sum=2 → 找到 [1,4] ✓

看起来能工作？换一个例子：
nums = [10, -5, 12], k = 12
right=0: sum=10, <12
right=1: sum=5, <12
right=2: sum=17, >12 → 收缩! left=1, sum=7; left=2, sum=12 → 找到 [2,2] ✓
但漏掉了 [0,1]（10 + (-5) = 5 ≠ 12，确实不应该...）

再看这个反例：
nums = [1, 2, -3, 4], k = 3
right=0: sum=1
right=1: sum=3 → 找到 [0,1] ✓
right=2: sum=0 → 收缩?
如果因为 sum < k 不收缩，窗口继续扩大：
right=3: sum=4 → sum > k, 收缩... → 但正确的 [2,3] = (-3+4=1) 不是3
正确的应该是 [1,1]=2≠3, 和 [1,3]=3!

其实真正的反例：
nums = [5, -10, 5], k = 0
right=0: sum=5
right=1: sum=-5
right=2: sum=0 → 找到 [0,2] ✓
但如果 nums = [3, -2, 1], k=2:
right=0: sum=3 >2, 收缩 left=1, sum=0
right=1: sum=-2
right=2: sum=-1
漏掉了 [0,1] = 3+(-2)=1≠2，和 [1,2] = -2+1=-1≠2
正确答案应该是 0 个？不，[0,1]=1, [1,2]=-1, [0,2]=2! → 答案应该是 1，但滑动窗口找不到。
```

**结论**：当数组包含负数时，前缀和 + 哈希表是唯一正确的 O(n) 解法。

### 解法一：暴力枚举（O(n²)）

```javascript
function solution(nums, k) {
  let count = 0;

  for (let i = 0; i < nums.length; i++) {
    let sum = 0;
    for (let j = i; j < nums.length; j++) {
      sum += nums[j];
      if (sum === k) count++;
    }
  }

  return count;
}
```

### 解法二：前缀和 + 哈希表 ⭐ 最优解

**关键洞察**：定义 `prefix[i]` = `nums[0] + nums[1] + ... + nums[i-1]`（前 i 个元素的和）。那么子数组 `nums[i..j]` 的和 = `prefix[j+1] - prefix[i]`。

我们要找的是 `prefix[j+1] - prefix[i] == k`，即 `prefix[i] == prefix[j+1] - k`。

**也就是说，对于每个位置 `j`，我们想知道前面有多少个 `prefix[i]` 等于 `prefix[j+1] - k`。**

```javascript
function solution(nums, k) {
  // map: 前缀和 → 出现次数
  const map = new Map();
  map.set(0, 1); // 空子数组的和为 0

  let prefixSum = 0;
  let count = 0;

  for (let num of nums) {
    prefixSum += num;

    // 查找前面有多少个前缀和为 prefixSum - k
    if (map.has(prefixSum - k)) {
      count += map.get(prefixSum - k);
    }

    // 将当前前缀和记入 map
    map.set(prefixSum, (map.get(prefixSum) || 0) + 1);
  }

  return count;
}
```

**示例执行**：`nums = [1, 1, 1], k = 2`

```
初始: prefixSum=0, map={0:1}, count=0

num=1: prefixSum=1
  prefixSum - k = 1 - 2 = -1, map 无 -1 → count 不变
  map={0:1, 1:1}

num=1: prefixSum=2
  prefixSum - k = 2 - 2 = 0, map 有 0 出现 1 次 → count=1
  map={0:1, 1:1, 2:1}

num=1: prefixSum=3
  prefixSum - k = 3 - 2 = 1, map 有 1 出现 1 次 → count=2
  map={0:1, 1:1, 2:1, 3:1}

最终 count = 2
```

**为什么 `map.set(0, 1)`？**

这个 `0` 代表"空前缀"的和。考虑 `nums = [2], k = 2`：
- `prefixSum = 2`，`prefixSum - k = 0`，`map.get(0) = 1`，count = 1 ✓
- 如果没有 `map.set(0, 1)`，这个子数组会被漏掉。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(n) — 最坏情况下 n 个不同的前缀和 |

## 易错点

### 错误 1：对含负数的数组使用滑动窗口

这是**最常见的面试翻车原因**。面试官给出 `[1, -1, 0]`，很多人会直接套滑动窗口模板。请记住——**看到负数，滑动窗口大概率不适用。**

### 错误 2：忘记 map.set(0, 1)

```javascript
// 错误！缺少 map.set(0, 1)
const map = new Map(); // 空 map
// ...
```

导致从索引 0 开始的子数组永远不会被计入。例如 `nums = [2], k = 2`，正确答案是 1，但会输出 0。

### 错误 3：前缀和相减的索引关系搞混

```javascript
// 错误！prefixSum 应该先查 map，再存入 map
// 但如果先存入再查，会出现什么情况？
map.set(prefixSum, (map.get(prefixSum) || 0) + 1);
if (map.has(prefixSum - k)) {
  // k = 0 时，prefixSum - k = prefixSum，会把自己也算进去！
}
```

**修正**：先查后存。这样每个 `prefixSum` 只用在它**之前的**前缀和来匹配。

## 同类题拓展

- **路径总和 III**（LeetCode 437）：二叉树版本，从"连续子数组"变为"任意路径"，同样用前缀和 + 哈希表
- **连续子数组和等于 K 的倍数**（LeetCode 974）：`(prefix[j] - prefix[i]) % k == 0`，需要处理取模
- **连续数组**（LeetCode 525）：把 0 当作 -1，转化为前缀和为 0 的问题
- **和为 K 的奇数长度子数组**（LeetCode 209）：没有负数时可以用滑动窗口
