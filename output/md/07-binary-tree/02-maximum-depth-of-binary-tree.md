---
id: "maximum-depth-of-binary-tree"
title: "二叉树的最大深度"
difficulty: "easy"
category: "binary-tree"
leetcode: 104
tags: ["二叉树", "DFS", "BFS", "递归"]
template: |
  function maxDepth(root) {
    // root 是二叉树的根节点
    // 返回树的最大深度（根节点深度为 1）
  }
testCases:
  - input: [{val:3,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}]
    expected: 3
  - input: [null]
    expected: 0
  - input: [{val:1,right:{val:2,left:null,right:null},left:null}]
    expected: 2
---

## 问题理解

**最大深度**：从根节点到最远叶节点的路径上的节点数。

```
输入:
    3
   / \
  9  20
     / \
    15  7

最大深度 = 3（路径: 3→20→15 或 3→20→7）
```

**空树**深度为 0，只有根节点深度为 1。

## 思路拆解

### 解法一：递归 DFS ⭐ 最简洁

**核心思路**：树的最大深度 = 1 + max(左子树最大深度, 右子树最大深度)。

这是一个典型的**自底向上**递归：先知道子树的深度，再决定当前节点的深度。

```javascript
function maxDepth(root) {
    if (root === null) return 0;

    const leftDepth = maxDepth(root.left);
    const rightDepth = maxDepth(root.right);

    return Math.max(leftDepth, rightDepth) + 1;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈，最坏 O(n)，平均 O(log n) |

### 解法二：BFS 层序遍历

**思路**：层序遍历，每遍历一层深度 +1。当我们遍历到最后一层时，深度就是最大深度。

```javascript
function maxDepth(root) {
    if (root === null) return 0;

    const queue = [root];
    let depth = 0;

    while (queue.length > 0) {
        const levelSize = queue.length; // 当前层的节点数

        // 处理当前层的所有节点
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();

            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }

        depth++; // 每层结束后深度 +1
    }

    return depth;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(w) — w 为树的最大宽度（最坏 O(n)） |

### 两种解法对比

| 维度 | DFS 递归 | BFS 层序 |
|------|----------|----------|
| 代码量 | 3 行 | ~10 行 |
| 空间 | O(h) 栈深 | O(w) 队列宽 |
| 适合 | 深树 | 宽树 |
| 面试推荐 | **首选**（简洁） | 展示 BFS 思路 |

## 易错点

### 错误 1：深度从 0 开始但理解不一致

```javascript
// 如果空树返回 0，那么只有根节点的树返回 1
// "深度"通常指节点数，不是边数
// 所以 return 0 表示空树，叶子返回 Math.max(0, 0) + 1 = 1
```

### 错误 2：忘记处理 null

```javascript
// 错误！
function maxDepth(root) {
    return Math.max(maxDepth(root.left), maxDepth(root.right)) + 1;
    // 没有终止条件！无限递归！
}
```

**修正**：`if (root === null) return 0;`

### 错误 3：BFS 版忘记用 levelSize 分层

```javascript
// 没有 levelSize 的话，每处理一个节点就 depth++
// 结果 depth = 节点总数，而不是深度
while (queue.length) {
    const node = queue.shift();
    depth++; // 错误！
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
}
```

必须用 `levelSize` 确保每层只加一次深度。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 111. 二叉树的最小深度 | 简单 | BFS 找到第一个叶节点即返回 |
| 110. 平衡二叉树 | 简单 | 深度差判断 |
| 559. N 叉树的最大深度 | 简单 | 推广到 N 叉树 |
| 543. 二叉树的直径 | 简单 | 深度计算的变体（要求同时记录最大直径） |
