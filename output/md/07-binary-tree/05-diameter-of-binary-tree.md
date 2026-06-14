---
id: "diameter-of-binary-tree"
title: "二叉树的直径"
difficulty: "easy"
category: "binary-tree"
leetcode: 543
tags: ["二叉树", "DFS", "后序遍历"]
template: |
  function diameterOfBinaryTree(root) {
    // root 是二叉树的根节点
    // 返回树的直径（任意两节点间的最长路径的边数）
  }
testCases:
  - input: [{val:1,left:{val:2,left:{val:4,left:null,right:null},right:{val:5,left:null,right:null}},right:{val:3,left:null,right:null}}]
    expected: 3  // 路径 [4,2,1,3] 或 [5,2,1,3], 3 条边
  - input: [null]
    expected: 0
  - input: [{val:1,left:{val:2,left:null,right:null},right:null}]
    expected: 1  // 路径 [2,1], 1 条边
---

## 问题理解

**直径**：树中任意两个节点之间的最长路径的长度（用边数衡量）。

**重要**：这条路径不一定经过根节点！

```
输入:
          1
         / \
        2   3
       / \
      4   5

直径 = 3（边数: 4-2-1-3 或 5-2-1-3）

注意: 路径不是 4-2-5（这只需要 2 条边）
      最长的是 4-2-1-3（或 5-2-1-3），需要 3 条边
```

**关键洞察**：对于任意节点，经过它的最长路径 = 左子树深度 + 右子树深度（边数）。

## 思路拆解

### 解法一：后序遍历 + 全局最大值 ⭐

**核心思路**：用后序遍历（自底向上），在每个节点处：
1. 递归计算左右子树的深度
2. 更新全局直径 = max(全局直径, 左深度 + 右深度)
3. 返回当前节点的深度 = max(左深度, 右深度) + 1

**为什么是后序遍历？**
因为我们需要先知道子树的信息（深度），才能计算当前节点的贡献（直径）。

```
演示（以节点 2 为例）：

节点 2:
  左子树深度（节点 4）= 1
  右子树深度（节点 5）= 1
  经过节点 2 的直径 = 1 + 1 = 2
  节点 2 的深度 = max(1, 1) + 1 = 2

节点 1:
  左子树深度（节点 2）= 2
  右子树深度（节点 3）= 1
  经过节点 1 的直径 = 2 + 1 = 3
  节点 1 的深度 = max(2, 1) + 1 = 3

全局最大直径 = max(0, 2, 3) = 3
```

```javascript
function diameterOfBinaryTree(root) {
    let maxDiameter = 0;

    function depth(node) {
        if (node === null) return 0;

        // 后序遍历：先知道左右子树的深度
        const leftDepth = depth(node.left);
        const rightDepth = depth(node.right);

        // 经过当前节点的路径长度 = 左深度 + 右深度
        maxDiameter = Math.max(maxDiameter, leftDepth + rightDepth);

        // 返回当前节点的深度（给父节点用）
        return Math.max(leftDepth, rightDepth) + 1;
    }

    depth(root);
    return maxDiameter;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(h) |

**不经过根节点的例子**：

```
输入:
           1
          /
         2
        / \
       4   5
      / \
     6   7

经过节点 2 的直径 = 2 + 2 = 4（路径 6-4-2-5 或 7-4-2-5）
经过节点 1 的直径 = 3 + 0 = 3
全局最大 = 4（不经过根节点！）
```

### 解法二：朴素做法（两次递归，不推荐）

```javascript
// 对每个节点，计算"左子树最大深度 + 右子树最大深度"
// 用 maxDiameter 记录最大值
// O(n²) 时间
```

不推荐，因为重复计算深度。

## 易错点

### 错误 1：直径定义混淆（边数 vs 节点数）

```javascript
// 直径 = 路径上的边数，不是节点数
// 路径经过 3 个节点，直径是 2（2 条边）
// 左右深度都是 1 时，maxDiameter = 1 + 1 = 2
```

### 错误 2：忘记更新全局最大值

```javascript
function depth(node) {
    if (node === null) return 0;
    const leftDepth = depth(node.left);
    const rightDepth = depth(node.right);
    // 没有更新 maxDiameter！
    return Math.max(leftDepth, rightDepth) + 1;
}
```

深度函数返回给父节点用的是"最大深度"，但每个节点本身是"和"（左深度 + 右深度），这两个值不同，需要分别处理。

### 错误 3：全局变量未初始化

```javascript
let maxDiameter; // 应该 let maxDiameter = 0;
```

如果树只有一个节点，路径长度为 0，未初始化的 `maxDiameter` 是 `undefined`。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 124. 二叉树中的最大路径和 | 困难 | 同样的"后序 + 全局最大值"模式，但计算的是节点值和 |
| 687. 最长同值路径 | 中等 | 同样的模式，但加上了"值相等"的条件 |
| 104. 二叉树的最大深度 | 简单 | 深度计算是直径问题的子步骤 |
| 1522. N 叉树的直径 | 中等 | N 叉树的推广 |
