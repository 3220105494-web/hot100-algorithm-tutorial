---
id: "longest-consecutive"
title: "最长连续序列"
difficulty: "medium"
category: "hash"
leetcode: 128
tags: ["数组", "哈希表", "并查集"]
template: |
  function solution(nums) {
    // 找出未排序数组中最长连续数字序列的长度
    // 要求时间复杂度 O(n)
  }
testCases:
  - input: [[100, 4, 200, 1, 3, 2]]
    expected: 4
  - input: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]]
    expected: 9
  - input: [[]]
    expected: 0
  - input: [[1, 2, 0, 1]]
    expected: 3
---

## 问题理解

**输入**：
- `nums`: 未排序的整数数组，可能包含重复元素

**输出**：
- 最长连续数字序列的长度（连续意味着 `x, x+1, x+2, ...`）

**示例分析**：
```
输入: [100, 4, 200, 1, 3, 2]
最长连续序列: [1, 2, 3, 4] → 长度 4
```

注意 100 和 200 虽然没有相邻元素，但它们各自是长度为 1 的连续序列。

**约束**：
- **时间复杂度必须为 O(n)**
- 重复元素不计入长度

**边界条件**：
- 空数组返回 0
- 全重复元素（如 `[1, 1, 1]`）返回 1
- 可能包含负数（如 `[-3, -2, -4]` 返回 3）

## 思路拆解

### 解法一：先排序再统计

**思路**：排序后，连续数字一定相邻，只需一次遍历检查相邻差值。

```javascript
function solution(nums) {
  if (nums.length === 0) return 0;

  nums.sort((a, b) => a - b);

  let maxLen = 1;
  let curLen = 1;

  for (let i = 1; i < nums.length; i++) {
    if (nums[i] === nums[i - 1]) {
      continue;           // 跳过重复
    } else if (nums[i] === nums[i - 1] + 1) {
      curLen++;           // 连续
    } else {
      maxLen = Math.max(maxLen, curLen);
      curLen = 1;         // 重新开始
    }
  }

  return Math.max(maxLen, curLen);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n log n) — 排序主导 |
| 空间 | O(1) 或 O(log n)（取决于排序算法的空间开销） |

**问题**：虽然代码简洁，但不满足题目要求的 O(n)。面试中这可以作为快速回答，但需要继续优化。

### 解法二：哈希集合 + 只从序列起点开始数 ⭐ O(n) 最优解

**关键洞察 1**：把数组放入 Set，查询某个数字是否存在只需 O(1)。

**关键洞察 2**：对于连续序列 `[x, x+1, x+2, x+3]`，如果我们从 `x` 开始数，就不需要再从 `x+1`、`x+2`、`x+3` 开始数——它们的连续序列一定是 `x` 开头的子集。

**如何判断"起点"？**
- `x` 是一个连续序列的起点，当且仅当 `x - 1` **不在** Set 中。
- 换句话说：只有当 `x` 比前一个数"小了 1"时，它才可能是一个序列的起点。

**思路**：
1. 将所有数字放入一个 Set（去重）
2. 遍历 Set 中的每个数字 `num`：
   - 如果 `num - 1` 在 Set 中 → 说明 `num` 不是序列起点，跳过
   - 如果 `num - 1` 不在 Set 中 → 说明 `num` 是序列起点，从 `num` 开始向后数：
     - 持续检查 `num + 1, num + 2, ...` 是否在 Set 中
     - 直到遇到不在 Set 中的数字，统计当前序列长度
3. 返回所有序列长度的最大值

**以 `[100, 4, 200, 1, 3, 2]` 为例**：

| 当前 num | num-1 在 Set？ | 动作 | 序列 |
|----------|----------------|------|------|
| 100 | 99 不在 → 起点 | 数 101... 不在 | [100] 长度 1 |
| 4 | 3 在 | 跳过 | - |
| 200 | 199 不在 → 起点 | 数 201... 不在 | [200] 长度 1 |
| 1 | 0 不在 → 起点 | 数 2→3→4→5(不在) | [1,2,3,4] 长度 4 |
| 3 | 2 在 | 跳过 | - |
| 2 | 1 在 | 跳过 | - |

最大长度：4

```javascript
function solution(nums) {
  if (nums.length === 0) return 0;

  const set = new Set(nums);  // 去重 + O(1) 查找
  let maxLen = 0;

  for (const num of set) {
    // 只有当 num 是序列起点时才开始数
    if (set.has(num - 1)) {
      continue;  // 不是起点，跳过
    }

    // 从起点开始向后数
    let curNum = num;
    let curLen = 1;
    while (set.has(curNum + 1)) {
      curNum++;
      curLen++;
    }

    maxLen = Math.max(maxLen, curLen);
  }

  return maxLen;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个数字最多被访问两次（一次在 for，一次在 while） |
| 空间 | O(n) — Set 存储所有元素 |

**为什么是 O(n)？**

关键：虽然有两层循环（for + while），但 while 循环只从序列**起点**开始执行，而且每个序列中每个元素只被访问一次。所有 while 循环的总执行次数不会超过 n 次。

换句话说：for 遍历 n 个元素，while 也总共访问 n 个元素，总体是 O(2n) = O(n)。

## 易错点

### ❌ 错误 1：先排序，时间复杂度不达标

```javascript
// 排序解法是 O(n log n)，不是 O(n)
function solution(nums) {
  nums.sort((a, b) => a - b);
  // ...
}
```

如果面试官要求 O(n)，排序解法会被直接否决。必须使用 Set + 起点判断。

### ❌ 错误 2：从每个数字都开始数

```javascript
// 错误！从每个数都开始数，时间复杂度变为 O(n²)
for (const num of set) {
  let curLen = 1;
  while (set.has(num + curLen)) {
    curLen++;  // 每个数字都数一遍，大量重复
  }
  maxLen = Math.max(maxLen, curLen);
}
```

例如 `[1, 2, 3, 4, 5]`：
- 从 1 开始数到 5（5 次）
- 从 2 开始数到 5（4 次）
- 从 3 开始数到 5（3 次）
- ...

总共 O(n²) 次检查！

**修正**：加入 `if (set.has(num - 1)) continue;` 这一行，确保只有序列起点才进行 while 扩展。

### ❌ 错误 3：忘记处理重复元素

```javascript
// 没有处理重复元素的意识
const set = new Set(nums);  // 必须先 Set 去重
```

如果不去重，`[1, 2, 0, 1]` 中重复的 1 可能导致逻辑出错或额外开销。Set 天然去重，这恰好是我们需要的，因为连续序列中重复元素不增加长度。

### ❌ 错误 4：在数组上直接遍历而非 Set

```javascript
// 直接用数组遍历，每次 has 检查是 O(n)
for (const num of nums) {
  if (nums.includes(num - 1)) { ... }  // O(n²) 总复杂度
}
```

**修正**：将数组转为 Set 后才能享受 O(1) 查找。

## 同类题拓展

- **矩阵中的最长递增路径**（LeetCode 329）：在二维矩阵中找最长递增路径，结合 DFS + 记忆化
- **最长递增子序列**（LeetCode 300）：不要求连续，但要求递增；经典动态规划题
- **最长和谐子序列**（LeetCode 594）：子序列中最大值和最小值差为 1，需要统计频次
- **连续子数组的和**（前缀和 + 哈希）：利用哈希表找和为特定值的连续子数组
