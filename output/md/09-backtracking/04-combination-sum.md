---
id: "combination-sum"
title: "组合总和"
difficulty: "medium"
category: "backtracking"
leetcode: 39
tags: ["回溯", "组合", "剪枝"]
template: |
  function solution(candidates, target) {
    // candidates: 无重复元素的正整数数组
    // target: 目标和
    // 返回所有和为 target 的唯一组合（同一个数字可以无限次使用）
  }
testCases:
  - input: [[2, 3, 6, 7], 7]
    expected: [[2,2,3],[7]]
  - input: [[2, 3, 5], 8]
    expected: [[2,2,2,2],[2,3,3],[3,5]]
---

## 问题理解

**输入**：
- `candidates`: 无重复元素的整数数组，长度 1 ≤ n ≤ 30，元素值 1 ≤ candidates[i] ≤ 200
- `target`: 目标和，1 ≤ target ≤ 500

**输出**：
- 所有和为 target 的组合，每个数字可以**无限次**使用
- 组合不能重复（`[2,2,3]` 和 `[2,3,2]` 算同一个组合）

**约束**：
- 同一个数字可以重复选择
- 解集不能包含重复组合
- 保证解的总数少于 150 个

**边界条件**：
- 如果没有解，返回 `[]`
- `target` 可能小于一些 `candidates[i]`

## 思路拆解

### 解法一：回溯（start 索引 + 允许重复选择）⭐ 最优解

**关键洞察**：和子集问题类似，用 `start` 索引控制选择顺序。区别是：每个数字可以被重复选择，所以递归时传 `i`（而不是 `i+1`）。

**为什么传 `i` 而不是 `i+1`？**
- 传 `i`：当前数字 `candidates[i]` 在下一层递归中仍然可以被选择 → 允许复用
- 传 `i+1`：当前数字只能用一次 → 不允许复用

**为什么 `start` 索引能防止重复组合？**
- 规定只能按非递减顺序选择索引。选了 `candidates[1]` 之后，只能选 `candidates[1]`、`candidates[2]`...而不能回头选 `candidates[0]`。
- 这样 `[2,3,2]` 不可能出现，只有 `[2,2,3]`。

```javascript
function solution(candidates, target) {
  const result = [];

  function backtrack(start, remaining, path) {
    // 找到一个解
    if (remaining === 0) {
      result.push([...path]);
      return;
    }

    // remaining < 0，剪枝
    if (remaining < 0) return;

    for (let i = start; i < candidates.length; i++) {
      const num = candidates[i];

      // 选择
      path.push(num);

      // 递归：传 i（不是 i+1！），允许重复使用当前数字
      backtrack(i, remaining - num, path);

      // 撤销
      path.pop();
    }
  }

  backtrack(0, target, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n^(T/M))，T = target，M = min(candidates)，本质上是指数级 |
| 空间 | O(T/M) — 递归栈最大深度约为 target/min(candidates) |

### 解法二：回溯 + 排序剪枝优化

**思路**：先对 candidates 排序。当 `candidates[i] > remaining` 时，后面的数字更大，不可能形成解，直接 break。

```javascript
function solution(candidates, target) {
  const result = [];

  // 排序以启用剪枝
  candidates.sort((a, b) => a - b);

  function backtrack(start, remaining, path) {
    if (remaining === 0) {
      result.push([...path]);
      return;
    }

    for (let i = start; i < candidates.length; i++) {
      const num = candidates[i];

      // 剪枝：当前数字已经大于 remaining，后面更大，直接跳出循环
      if (num > remaining) break;

      path.push(num);
      backtrack(i, remaining - num, path);
      path.pop();
    }
  }

  backtrack(0, target, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | 指数级，但排序剪枝后显著减少实际搜索次数 |
| 空间 | O(T/M) |

## 易错点

### ❌ 错误 1：递归传 i+1 导致无法复用

```javascript
// 错误！传 i+1 意味着每个数字只能用一次
backtrack(i + 1, remaining - num, path);
```

当 `candidates = [2,3,6,7]`, `target = 7` 时：
- 只能产生 `[7]` 一个结果
- `[2,2,3]` 无法产生（因为第一个 2 用过之后，第二个 2 就不能再选了）

**修正**：要允许复用，传 `i`：`backtrack(i, remaining - num, path)`。

### ❌ 错误 2：循环从 0 开始导致重复组合

```javascript
// 错误！每次都从 0 开始
for (let i = 0; i < candidates.length; i++) {
    // 这样会产生 [2,3,2] 和 [2,2,3] 两个重复组合
}
```

**修正**：用 `start` 参数，循环从 `start` 开始：`for (let i = start; i < candidates.length; i++)`。

### ❌ 错误 3：缺少 remaining < 0 的剪枝

```javascript
// 错误！没有剩余值溢出检查
function backtrack(start, remaining, path) {
    if (remaining === 0) {
        result.push([...path]);
        return;
    }
    // 缺少 if (remaining < 0) return;
    // 会无限递归，即使 remaining 已经是负数
    for (...) { ... }
}
```

**修正**：在 `remaining === 0` 判断后，立即加上 `if (remaining < 0) return;`。

### ❌ 错误 4：修改了 candidates 数组但没排序就用 break

```javascript
// 错误！没有排序就用 num > remaining 做 break
for (let i = start; i < candidates.length; i++) {
    if (candidates[i] > remaining) break;  // 如果数组未排序，这是错误的！
}
```

如果 `candidates = [3, 2, 6, 7]` 且 `remaining = 5`，第一个元素 `3 < 5` 符合条件，break 不会触发。但第二个元素 `2 < 5` 也符合。然而如果数组未排序，跳过第三个元素但第四个元素可能更小，break 会漏解。

**修正**：在剪枝前先排序 `candidates.sort((a, b) => a - b)`。

## 同类题拓展

- **组合总和 II**：每个数字只能用一次，且 candidates 可能含重复元素 -- 需要先排序并跳过同层重复
- **组合总和 III**：用 1-9 的数字，找 k 个数和为 n -- 额外的数量限制
- **零钱兑换 II**：本质是带备忘录的动态规划版本 -- 只求方案数不求具体组合
