---
id: "binary-tree-right-side-view"
title: "二叉树的右视图"
difficulty: "medium"
category: "binary-tree"
leetcode: 199
tags: ["二叉树", "BFS", "DFS", "层序遍历"]
template: |
  function rightSideView(root) {
    // root 是二叉树的根节点
    // 返回从右侧所能看到的节点值（自上而下）
  }
testCases:
  - input: [{val:1,left:{val:2,left:null,right:{val:5,left:null,right:null}},right:{val:3,left:null,right:{val:4,left:null,right:null}}}]
    expected: [1, 3, 4]
  - input: [{val:1,left:null,right:{val:3,left:null,right:null}}]
    expected: [1, 3]
  - input: [null]
    expected: []
---

## 问题理解

**右视图**：站在二叉树的右侧，从上到下能看到的节点。也就是每一层最右侧的那个节点。

```
输入:
        1       ← 第0层: 看到 1
       / \
      2   3     ← 第1层: 看到 3（最右）
       \   \
        5   4   ← 第2层: 看到 4（最右）

输出: [1, 3, 4]
```

**直觉**：不管什么方法，核心任务就是**找出每一层的最后一个节点**。

## 思路拆解

### 解法一：BFS 层序遍历 + 取每层最后一个 ⭐

**核心思路**：用队列做层序遍历，每层遍历结束后，把该层最后一个节点的值加入结果。

```
演示队列过程（root = [1,2,3,null,5,null,4]）：

初始: queue = [1]
第0层: 出队 [1] → 入队 [2,3] → 层尾是 3? 不对，层尾是 1
       结果: [1]

第1层: queue = [2,3]
       出队 2 → 入队 [5] → queue = [3,5]
       出队 3 → 入队 [4] → queue = [5,4]
       层尾是 3
       结果: [1, 3]

第2层: queue = [5,4]
       出队 5 → queue = [4]
       出队 4 → queue = []
       层尾是 4
       结果: [1, 3, 4]
```

```javascript
function rightSideView(root) {
    if (root === null) return [];

    const result = [];
    const queue = [root];

    while (queue.length > 0) {
        const levelSize = queue.length;

        for (let i = 0; i < levelSize; i++) {
            const node = queue.shift();

            // 当前层的最后一个节点 → 从右侧看到的节点
            if (i === levelSize - 1) {
                result.push(node.val);
            }

            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
    }

    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点入队出队一次 |
| 空间 | O(w) — w 为树的最大宽度，最坏 O(n/2) |

### 解法二：DFS 右子树优先 + 记录最大深度

**核心思路**：从根节点开始，优先遍历右子树。对于每一层，第一个访问到的节点就是从右侧看到的节点。用 `depth` 追踪当前深度，当深度等于结果数组长度时，说明这是该层第一个（也就是最右侧的）节点。

```
遍历顺序: 根 → 右子树 → 左子树（右优先）

演示：
        1
       / \
      2   3
       \   \
        5   4

DFS 顺序: 1 → 3 → 4 → 2 → 5

depth=0, result.length=0: 访问 1 → 加入 [1]
depth=1, result.length=1: 访问 3 → 加入 [1,3]
depth=2, result.length=2: 访问 4 → 加入 [1,3,4]
depth=1, result.length=3: 访问 2 → 跳过（不是该层第一个）
depth=2, result.length=3: 访问 5 → 跳过（不是该层第一个）

输出: [1, 3, 4]
```

```javascript
function rightSideView(root) {
    const result = [];

    function dfs(node, depth) {
        if (node === null) return;

        // 当前深度还没有节点被记录 → 这是该层最右的节点
        if (depth === result.length) {
            result.push(node.val);
        }

        // 先右后左，保证每层先访问到的是最右节点
        dfs(node.right, depth + 1);
        dfs(node.left, depth + 1);
    }

    dfs(root, 0);
    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈深度 |

**BFS vs DFS 选择**：
- BFS 更直观，一看就懂，但需要维护队列
- DFS 代码更简洁，且 `result.length === depth` 的判断技巧很优雅——只要保证「先右后左」，该层第一个遇到的就是答案

## 易错点

### 错误 1：BFS 中用错层尾判断

```javascript
// 错误！queue 在循环中长度会变
for (let i = 0; i < queue.length; i++) { ... }
```

应该先用 `const levelSize = queue.length` 固定住当前层的节点数。

### 错误 2：DFS 中左右遍历顺序写反

```javascript
// 错误！先左后右，左视图
dfs(node.left, depth + 1);
dfs(node.right, depth + 1);
```

右视图必须「先右后左」。如果要左视图，改为「先左后右」。

### 错误 3：空树处理遗漏

```javascript
function rightSideView(root) {
    const queue = [root]; // root 可能是 null
    // ...
}
```

BFS 解法开头需要 `if (root === null) return [];`，否则会入队一个 null，导致后续访问 `node.left` 时崩溃。

### 错误 4：DFS 的 depth 从 1 开始

```javascript
// 如果 depth 从 1 开始
if (depth === result.length + 1) { ... } // 容易写错
```

建议 `depth` 从 0 开始，判断条件 `depth === result.length` 最简洁。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 102. 二叉树的层序遍历 | 中等 | BFS 层序遍历的基础 |
| 107. 二叉树的层序遍历 II | 中等 | 类似 BFS，但结果自底向上 |
| 103. 二叉树的锯齿形层序遍历 | 中等 | BFS + 交替方向 |
| 116. 填充每个节点的下一个右侧节点指针 | 中等 | BFS 层序 + 连接同层节点 |
| 545. 二叉树的边界 | 中等 | 左/右视图 + 底边 + 叶子的综合问题 |
