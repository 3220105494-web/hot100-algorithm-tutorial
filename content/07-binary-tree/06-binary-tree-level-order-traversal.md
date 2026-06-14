---
id: "binary-tree-level-order-traversal"
title: "二叉树的层序遍历"
difficulty: "medium"
category: "binary-tree"
leetcode: 102
tags: ["二叉树", "BFS", "队列"]
template: |
  function levelOrder(root) {
    // root 是二叉树的根节点
    // 返回二维数组，每个子数组是当前层的节点值（从左到右）
  }
testCases:
  - input: [{val:3,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}]
    expected: [[3],[9,20],[15,7]]
  - input: [null]
    expected: []
  - input: [{val:1,left:null,right:null}]
    expected: [[1]]
---

## 问题理解

**层序遍历**：从上到下，每层从左到右依次访问所有节点。

```
输入:
    3
   / \
  9  20
     / \
    15  7

输出: [[3], [9, 20], [15, 7]]
```

**与最大深度的区别**：最大深度只需知道有多少层，本题需要按层**分组**返回节点值。

## 思路拆解

### 解法一：BFS + 按层分组 ⭐ 标准解

**思路**：用队列进行 BFS，关键在于通过 `levelSize = queue.length` 控制每层的处理边界。

```
演示（3层树）：

初始: queue = [3], levelSize = 1

第一层: 处理 1 个元素
  node=3, 子节点: [9], [20]
  queue = [9, 20]
  result [[3]]

第二层: queue.length = 2，处理 2 个元素
  node=9, 无子节点
  node=20, 子节点: [15], [7]
  queue = [15, 7]
  result [[3], [9, 20]]

第三层: queue.length = 2，处理 2 个元素
  node=15, 无子节点
  node=7, 无子节点
  queue = []
  result [[3], [9, 20], [15, 7]]

结束
```

```javascript
function levelOrder(root) {
    if (root === null) return [];

    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length; // 关键：当前层的节点数
        const currentLevel = [];

        // 依次处理当前层所有节点
        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();
            currentLevel.push(node.val);

            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }

        result.push(currentLevel);
    }

    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(w) — w 是最大层宽 |

### 解法二：递归 DFS + 深度标记

**思路**：用 DFS 前序遍历，同时跟踪当前深度。将每个节点值添加到对应深度的数组中。

```javascript
function levelOrder(root) {
    const result = [];

    function dfs(node, depth) {
        if (node === null) return;

        // 确保当前深度有对应的数组
        if (result.length === depth) {
            result.push([]);
        }

        // 将当前节点加到对应深度
        result[depth].push(node.val);

        // 先左后右保证同层从左到右
        dfs(node.left, depth + 1);
        dfs(node.right, depth + 1);
    }

    dfs(root, 0);
    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(h) |

**为什么 DFS 也能做层序遍历？**
因为深度参数 `depth` 精确地告诉了每个节点属于哪一层。只要按前序遍历（先左后右），同层节点自然按从左到右的顺序被添加到数组。

## 易错点

### 错误 1：没有用 levelSize 控制层边界

```javascript
// 错误！没有 levelSize，所有节点混在一起
while (queue.length > 0) {
    const node = queue.shift();
    // 无法知道当前属于哪一层
    result.push([node.val]);
}
```

`levelSize = queue.length` 是关键——当前队列中的节点数正好是当前层的节点数（因为上一层处理完后，队列里只有下一层的节点）。

### 错误 2：忘记检查 null

```javascript
if (root === null) return []; // 不能漏掉
```

### 错误 3：children 入队条件写错

```javascript
// 只有非空节点才能入队
if (node.left) queue.push(node.left);
// 不能写 if (node.left !== undefined)，因为 null 也是合法的表示
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 107. 二叉树的层序遍历 II | 中等 | 自底向上的层序（result.reverse()） |
| 103. 二叉树的锯齿形层序遍历 | 中等 | 交替方向（加个 reverse flag） |
| 199. 二叉树的右视图 | 中等 | 只取每层最后一个节点 |
| 637. 二叉树的层平均值 | 简单 | BFS 时计算每层平均值 |
