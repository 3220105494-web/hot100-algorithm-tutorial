---
id: "path-sum-iii"
title: "路径总和III"
difficulty: "medium"
category: "binary-tree"
leetcode: 437
tags: ["二叉树", "DFS", "前缀和", "哈希表", "回溯"]
template: |
  function pathSum(root, targetSum) {
    // root 是二叉树的根节点
    // 返回路径和等于 targetSum 的路径数量
  }
testCases:
  - input: [{val:10,left:{val:5,left:{val:3,left:{val:3,left:null,right:null},right:{val:-2,left:null,right:null}},right:{val:2,left:null,right:{val:1,left:null,right:null}}},right:{val:-3,left:null,right:{val:11,left:null,right:null}}}, 8]
    expected: 3
  - input: [{val:5,left:{val:4,left:{val:11,left:{val:7,left:null,right:null},right:{val:2,left:null,right:null}},right:null},right:{val:8,left:{val:13,left:null,right:null},right:{val:4,left:{val:5,left:null,right:null},right:{val:1,left:null,right:null}}}}, 22]
    expected: 3
  - input: [{val:1,left:null,right:null}, 0]
    expected: 0
---

## 问题理解

**路径定义**：
- 路径方向必须向下（从父节点到子节点）
- 不需要从根节点开始，也不需要在叶子节点结束
- 路径上的节点值之和等于 `targetSum`

```
输入: root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8

              10
             /  \
            5   -3
           / \    \
          3   2   11
         / \   \
        3  -2   1

满足和为 8 的路径:
1. 5 → 3         = 8
2. 5 → 2 → 1     = 8
3. -3 → 11       = 8
输出: 3
```

**关键**：路径可以停在树中间的任意位置。

## 思路拆解

### 解法一：双重 DFS（朴素） O(n^2)

**核心思路**：对每一个节点，以它为起点，计算向下的路径中和为 targetSum 的数量。

```javascript
function pathSum(root, targetSum) {
    if (root === null) return 0;

    // 以当前节点为起点的路径数
    let count = countFrom(root, targetSum);

    // 不以当前节点为起点的路径数（在左右子树中）
    count += pathSum(root.left, targetSum);
    count += pathSum(root.right, targetSum);

    return count;
}

// 以 node 为起点，向下有多少条路径和为 sum
function countFrom(node, sum) {
    if (node === null) return 0;

    let count = 0;

    // 当前节点自身就满足
    if (node.val === sum) {
        count++;
    }

    // 继续向下，目标和更新为 sum - node.val
    count += countFrom(node.left, sum - node.val);
    count += countFrom(node.right, sum - node.val);

    return count;
}
```

```
演示（节点 5 为起点）:
countFrom(5, 8):
  5 == 8? 否, count=0
  左: countFrom(3, 3): 3==3? 是, count=1 → 找到 [5,3]
    左: countFrom(3, 0): 3==0? 否
    右: countFrom(-2, 5): ...
  右: countFrom(2, 3): 2==3? 否
    左: (null)
    右: countFrom(1, 1): 1==1? 是 → 找到 [5,2,1]
  → 以 5 为起点共 2 条路径
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n^2) — 每个节点都启动一次 DFS |
| 空间 | O(h) — 递归栈深度 |

### 解法二：前缀和 + 哈希表 + 回溯 ⭐ O(n)

**核心思路**：将问题转化为「向下路径上的连续子数组和等于 targetSum」，即类 Two Sum / Subarray Sum Equals K 问题。

**定义**：前缀和是从根节点到当前节点路径上所有节点值的和。

**关键关系**：路径 `A → B` 的路径和 = `prefixSum(B) - prefixSum(A的父节点)`。

要找到和为 `targetSum` 的路径，等价于找两个前缀和，其差为 `targetSum`：
`prefixSum(当前) - prefixSum(祖先) = targetSum`

即：`prefixSum(祖先) = prefixSum(当前) - targetSum`

**计算过程**：DFS 时维护从根到当前节点路径上的前缀和及其出现次数。每到一个节点，检查当前前缀和 - targetSum 是否在哈希表中出现过，出现过多少次就找到多少条路径。

```
演示（targetSum = 8）:

根节点路径:
10: prefix=10, 找 10-8=2 → 无, map={0:1, 10:1}
  |
  5: prefix=15, 找 15-8=7 → 无, map={0:1, 10:1, 15:1}
    |
    3: prefix=18, 找 18-8=10 → 有！出现1次
       路径: 从节点5到节点3 的和 = 18-10 = 8（即 5+3=8）
       count += 1, map={0:1, 10:1, 15:1, 18:1}

       |
       3: prefix=21, 找 21-8=13 → 无, map={...21:1}
       |
      -2: prefix=19, 找 19-8=11 → 无, map={...19:1}

    回溯到 5:
    map 需要删除 18, 21, 19 的计数（因为它们不在当前路径上）

    2: prefix=17, 找 17-8=9 → 无, map={0:1, 10:1, 15:1, 17:1}
      |
      1: prefix=18, 找 18-8=10 → 有！出现1次
         路径: 从节点5到节点1 的和 = 18-10 = 8（即 5+2+1=8）
         count += 1

  回溯到 10:
  删除 15, 17, 18 的计数

  -3: prefix=7, 找 7-8=-1 → 无, map={0:1, 10:1, 7:1}
    |
    11: prefix=18, 找 18-8=10 → 有！出现1次
        路径: 从节点-3到节点11 的和 = 18-7 = 8（即 -3+11=8）
        count += 1

总计: 3 条路径 ✓
```

```javascript
function pathSum(root, targetSum) {
    const prefixMap = new Map();
    // 前缀和为 0 的路径有 1 条（空路径），用于处理「从根节点开始」的路径
    prefixMap.set(0, 1);

    let count = 0;

    function dfs(node, currentSum) {
        if (node === null) return;

        // 更新当前前缀和
        currentSum += node.val;

        // 查找有多少个祖先的前缀和 = currentSum - targetSum
        const target = currentSum - targetSum;
        if (prefixMap.has(target)) {
            count += prefixMap.get(target);
        }

        // 将当前前缀和加入 map（入栈）
        prefixMap.set(currentSum, (prefixMap.get(currentSum) || 0) + 1);

        // 递归左右子树
        dfs(node.left, currentSum);
        dfs(node.right, currentSum);

        // 回溯：离开当前节点，移除当前前缀和（出栈）
        prefixMap.set(currentSum, prefixMap.get(currentSum) - 1);
        if (prefixMap.get(currentSum) === 0) {
            prefixMap.delete(currentSum);
        }
    }

    dfs(root, 0);
    return count;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈 + 哈希表大小（路径长度） |

**为什么要在回溯时删除哈希表的条目？**

因为前缀和只对「当前路径」有效。如果不删除，左右兄弟分支之间的前缀和会互相干扰——A 分支的前缀和会影响 B 分支的匹配结果。

## 易错点

### 错误 1：解法一中忘记对子节点继续 DFS

```javascript
function pathSum(root, targetSum) {
    if (root === null) return 0;
    return countFrom(root, targetSum);
    // 忘记递归左右子树！
}
```

解法一的 `pathSum` 本身也在递归——它枚举所有可能的起点。缺少这一步就会遗漏「非根起点」的路径。

### 错误 2：解法二中前缀和 map 初始值遗漏

```javascript
const prefixMap = new Map();
// 忘记 prefixMap.set(0, 1);
```

如果忘记初始化 `{0: 1}`，所有「从根节点开始」的路径都无法匹配——因为 `currentSum - targetSum = 0` 时 map 中找不到 0。

### 错误 3：解法二中回溯删除写错键

```javascript
// 进入节点: prefixMap.set(currentSum, ...);
// 离开节点: prefixMap.set(currentSum, ...);

// 错误！离开时用同样的语句加 1 而不是减 1
prefixMap.set(currentSum, (prefixMap.get(currentSum) || 0) + 1);
```

正确是减 1，如果减到 0 则 delete。

### 错误 4：节点值可能为负数

```javascript
// countFrom 中 sum <= 0 就终止？错误！
if (sum < 0) return 0; // 节点值可能为负，sum 变负后可能再加一个正数又等于 targetSum
```

类似的，解法二中 `target = currentSum - targetSum` 也可能为负数，`prefixMap` 的 key 也可能为负，所以用 Map（支持任意 key）而不是 Array。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 112. 路径总和 | 简单 | 只判断是否存在根到叶的和等于 target |
| 113. 路径总和 II | 中等 | 返回所有根到叶且和等于 target 的路径 |
| 560. 和为 K 的子数组 | 中等 | 一维数组版前缀和 + 哈希，本题的数组版原型 |
| 124. 二叉树中的最大路径和 | 困难 | 类似的 DFS 后序模式，但计算的是最大和 |
