---
id: "subsets"
title: "子集"
difficulty: "medium"
category: "backtracking"
leetcode: 78
tags: ["回溯", "子集", "位运算"]
template: |
  function solution(nums) {
    // 返回 nums 的所有可能子集（不能包含重复子集）
  }
testCases:
  - input: [[1, 2, 3]]
    expected: [[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]
  - input: [[0]]
    expected: [[],[0]]
---

## 问题理解

**输入**：
- `nums`: 不含重复元素的整数数组，长度 1 ≤ n ≤ 10

**输出**：
- 所有可能的子集（幂集），共 2^n 个，可以按任意顺序返回

**约束**：
- 解集不能包含重复子集
- `nums` 中元素互不相同

**边界条件**：
- `nums.length === 1` 时，返回 `[[], [nums[0]]]`
- 空集 `[]` 永远是一个有效子集

## 思路拆解

### 解法一：回溯（按 start 索引逐步构建）⭐ 最优解

**思路**：子集可以看作每个元素"选或不选"的问题。我们按索引顺序遍历，对于每个位置 i：
- 选择 `nums[i]`：加入 path，递归 i+1，弹出
- 不选择 `nums[i]`：for 循环自然走到下一个 i

关键技巧是**每一步都收集当前 path**，而不只是叶子节点。因为 path 的每一个状态都是一个有效子集。

```
决策树（n=3）：
                     []
              /       |       \
            [1]      [2]      [3]
           /   \      |
        [1,2]  [1,3]  [2,3]
         |
      [1,2,3]
```

```javascript
function solution(nums) {
  const result = [];

  function backtrack(start, path) {
    // 每个节点都是一个有效子集，立即收集
    result.push([...path]);

    // 从 start 开始选择，保证不回头选
    for (let i = start; i < nums.length; i++) {
      // 选择 nums[i]
      path.push(nums[i]);

      // 递归：i+1 保证每个元素只用一次
      backtrack(i + 1, path);

      // 撤销选择
      path.pop();
    }
  }

  backtrack(0, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × 2^n) — 共 2^n 个子集，每个拷贝 O(n) |
| 空间 | O(n) — 递归栈深度 + path 长度 |

### 解法二：迭代级联法

**思路**：利用数学性质 -- 添加一个新元素时，子集数量翻倍。每来一个数，把它追加到之前所有子集的后面，形成新的子集。

初始化 `result = [[]]`。遍历每个 `num`，把 `num` 追加到 `result` 中每个已有子集后面，形成新子集。

```
初始: [[]]
加入 1: [[], [1]]
加入 2: [[], [1], [2], [1,2]]
加入 3: [[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]
```

```javascript
function solution(nums) {
  const result = [[]];

  for (const num of nums) {
    const n = result.length;

    for (let i = 0; i < n; i++) {
      // 在已有子集的基础上追加 num
      result.push([...result[i], num]);
    }
  }

  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × 2^n) — 每个新子集需要拷贝 O(n) |
| 空间 | O(n × 2^n) — 存储所有子集 |

## 易错点

### ❌ 错误 1：只收集叶子节点

```javascript
// 错误！只在 path 长度到达 n 时收集
function backtrack(start, path) {
    if (start === nums.length) {  // 只收集了 [1,2,3]
        result.push([...path]);
        return;
    }
    // ...
}
```

这样只会收集全满的排列，丢失了 `[]`、`[1]`、`[1,2]` 等部分子集。

**修正**：在 `backtrack` 函数开头就收集 `result.push([...path])`，表示 path 的每个状态都是有效子集。

### ❌ 错误 2：使用 i 而不是 i+1 递归

```javascript
// 错误！传 i 而不是 i+1
backtrack(i, path);  // 无限递归！同一个元素被反复选择
```

这会导致程序陷入无限递归，栈溢出。子集问题中每个元素最多选一次，所以必须传 `i+1`。

**修正**：`backtrack(i + 1, path)`。

### ❌ 错误 3：忘记拷贝 path 或已有子集

```javascript
// 错误！直接 push 引用
result.push(path);  // 后续修改会破坏已收集的子集
```

```javascript
// 级联法中的错误
result.push(result[i]);  // 没有追加 num，而且引用同一个数组
```

**修正**：始终用 `[...path]` 或 `[...result[i], num]` 创建新数组。

## 同类题拓展

- **子集 II**（含重复元素）：先排序，回溯时 `if (i > start && nums[i] === nums[i-1]) continue;`
- **组合**：返回 1..n 中所有 k 个数的组合，本质是限制 path 长度的子集问题
- **划分为 K 个相等的子集**：进阶版子集划分问题
