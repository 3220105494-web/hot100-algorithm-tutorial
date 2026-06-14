---
id: "symmetric-tree"
title: "对称二叉树"
difficulty: "easy"
category: "binary-tree"
leetcode: 101
tags: ["二叉树", "递归", "DFS", "BFS"]
template: |
  function isSymmetric(root) {
    // root 是二叉树的根节点
    // 判断树是否轴对称，返回 true 或 false
  }
testCases:
  - input: [{val:1,left:{val:2,left:{val:3,left:null,right:null},right:{val:4,left:null,right:null}},right:{val:2,left:{val:4,left:null,right:null},right:{val:3,left:null,right:null}}}]
    expected: true
  - input: [{val:1,left:{val:2,right:{val:3,left:null,right:null},left:null},right:{val:2,right:{val:3,left:null,right:null},left:null}}]
    expected: false
  - input: [null]
    expected: true
---

## 问题理解

**轴对称**：树沿中轴线对折后，左右子树完全重合。

```
对称的树:              不对称的树:
    1                      1
   / \                    / \
  2   2                  2   2
 / \ / \                  \   \
3  4 4  3                 3    3
```

**关键理解**：轴对称不是判断左右子树各自是否对称，而是判断左右子树**互为镜像**。

## 思路拆解

### 解法一：递归双指针 ⭐

**核心思路**：定义辅助函数 `isMirror(p, q)`，判断两棵树是否互为镜像。

**两棵树互为镜像的条件**：
1. 两棵树的根节点值相等
2. `p` 的左子树 和 `q` 的右子树 互为镜像
3. `p` 的右子树 和 `q` 的左子树 互为镜像

```
p=节点2（左） 和 q=节点2（右）互为镜像的条件:
  ✓ p.val === q.val          (2 === 2)
  ✓ isMirror(p.left, q.right) → 3 和 3 互为镜像
  ✓ isMirror(p.right, q.left) → 4 和 4 互为镜像
```

```javascript
function isSymmetric(root) {
    if (root === null) return true;

    return isMirror(root.left, root.right);
}

function isMirror(p, q) {
    // 两个都为空 → 镜像
    if (p === null && q === null) return true;

    // 一个为空一个不为空 → 不镜像
    if (p === null || q === null) return false;

    // 值不等 → 不镜像
    if (p.val !== q.val) return false;

    // 递归判断：p的左 vs q的右，p的右 vs q的左
    return isMirror(p.left, q.right) && isMirror(p.right, q.left);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(h) |

### 解法二：迭代（队列）

**思路**：将需要比较的节点对依次入队，每次出队两个节点检查是否相等，然后将它们的子节点按镜像配对入队。

```javascript
function isSymmetric(root) {
    if (root === null) return true;

    const queue = [root.left, root.right];

    while (queue.length > 0) {
        const p = queue.shift();
        const q = queue.shift();

        // 两个都为空 → 继续
        if (p === null && q === null) continue;

        // 一个为空 → 不对称
        if (p === null || q === null) return false;

        // 值不等 → 不对称
        if (p.val !== q.val) return false;

        // 按镜像配对入队
        queue.push(p.left, q.right);   // 外侧 pair
        queue.push(p.right, q.left);   // 内侧 pair
    }

    return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(w) |

## 易错点

### 错误 1：用 `isSymmetric` 递归左右子树

```javascript
// 错误！
function isSymmetric(root) {
    if (root === null) return true;
    return root.left.val === root.right.val &&
           isSymmetric(root.left) &&   // 判断左子树自身是否对称（不对！）
           isSymmetric(root.right);     // 判断右子树自身是否对称（不对！）
}
```

**问题**：轴对称需要比较的是 `left` 和 `right` 互相之间的关系，而不是各自内部是否对称。

递归的语义应该是"这两棵树是否互为镜像"，而不是"这棵树是否对称"。

### 错误 2：p 和 q 值比较位置不对

```javascript
// 先判断 null，再比较值。如果先比较值，遇到 null 会报错
// 正确顺序：先处理 null 情况，再比较 val
```

### 错误 3：空树返回 false

空树被认为是对称的，应该返回 `true`。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 100. 相同的树 | 简单 | 判断两棵树完全相同（而非镜像） |
| 226. 翻转二叉树 | 简单 | 翻转后判断与原树是否相同 |
| 951. 翻转等价二叉树 | 中等 | 允许若干次翻转后等价 |
| 572. 另一棵树的子树 | 简单 | 判断一棵树是否包含另一棵树 |
