---
id: "lowest-common-ancestor-of-binary-tree"
title: "二叉树的最近公共祖先"
difficulty: "medium"
category: "binary-tree"
leetcode: 236
tags: ["二叉树", "DFS", "后序遍历", "递归"]
template: |
  function lowestCommonAncestor(root, p, q) {
    // root 是二叉树的根节点，p 和 q 是指定的两个节点（引用相同）
    // 返回 p 和 q 的最近公共祖先节点
  }
testCases:
  - input: [{val:3,left:{val:5,left:{val:6,left:null,right:null},right:{val:2,left:{val:7,left:null,right:null},right:{val:4,left:null,right:null}}},right:{val:1,left:{val:0,left:null,right:null},right:{val:8,left:null,right:null}}}, {val:5}, {val:1}]
    expected: {val:3}
  - input: [{val:3,left:{val:5,left:{val:6,left:null,right:null},right:{val:2,left:{val:7,left:null,right:null},right:{val:4,left:null,right:null}}},right:{val:1,left:{val:0,left:null,right:null},right:{val:8,left:null,right:null}}}, {val:5}, {val:4}]
    expected: {val:5}
  - input: [{val:1,left:{val:2,left:null,right:null},right:null}, {val:1}, {val:2}]
    expected: {val:1}
---

## 问题理解

**最近公共祖先**（Lowest Common Ancestor, LCA）：对于树中的两个节点 p 和 q，LCA 是**最深**的同时包含 p 和 q 作为后代的节点（节点本身也可以是自己的后代）。

```
输入: root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1

              3
            /   \
           5     1
          / \   / \
         6   2 0   8
            / \
           7   4

LCA(5, 1) = 3  （5 在左子树，1 在右子树）
LCA(5, 4) = 5  （4 在 5 的右子树中，5 本身也是 5 的后代）
```

**关键区别**：这是**普通二叉树**，不是二叉搜索树（BST），不能利用 BST 的大小性质。

如果是 BST 版本（LeetCode 235），LCA 就简单得多：第一个值介于 p 和 q 之间的节点就是 LCA。

## 思路拆解

### 解法一：后序遍历递归 ⭐

**核心思路**：自底向上（后序遍历），在每个节点处判断：
- 如果当前节点是 p 或 q，返回当前节点
- 否则，看左子树和右子树分别是否包含 p 或 q
- 如果左右都有非 null 返回值，说明 p 和 q 分布在左右子树，当前节点就是 LCA
- 如果只有一边有，返回那边（LCA 在那边或已经被找到）

```
演示（找 p=5, q=4）:

              3            ← 左返回5，右返回null → 返回5
            /   \
           5     1         ← 左返回null，右返回null → 返回null
          / \   / \
         6   2 0   8
            / \
           7   4           ← 左返回null，右返回4 → 返回4

节点 2:
  left = dfs(7) = null（不是 5 也不是 4，左右均为 null，返回 null）
  right = dfs(4) = 4（是 q！）
  左右不同时为非 null，返回非 null 的一边 → 返回 4

节点 5:
  left = dfs(6) = null
  right = dfs(2) = 4（q 在右子树中）
  left 为 null，right 不为 null → 返回 right(4)? 
  不对——5 自己是 p！所以当前节点 5 就应该返回 5。

  注意：如果当前节点是 p 或 q，不需要再看子树，直接返回当前节点。
  因为如果另一个节点在子树中，p 本身就是 LCA。

节点 3:
  left = dfs(5) = 5（包含 p）
  right = dfs(1) = null（不包含 p 或 q）
  只有一边 → 返回 5

最终: LCA = 5 ✓
```

```javascript
function lowestCommonAncestor(root, p, q) {
    // 终止条件：找到 p 或 q，或者走到 null
    if (root === null || root === p || root === q) {
        return root;
    }

    // 后序遍历：先查左右子树
    const left = lowestCommonAncestor(root.left, p, q);
    const right = lowestCommonAncestor(root.right, p, q);

    // 左右子树分别包含 p 和 q → 当前节点就是 LCA
    if (left !== null && right !== null) {
        return root;
    }

    // 只有一边包含 → 继续向上传递
    return left !== null ? left : right;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈深度 |

**为什么这个看似简单的逻辑是对的？**

因为后序遍历保证了从底向上。当发现左右子树都返回非 null 时，当前节点是第一个使得 p 和 q 不在同一侧的节点（从底向上看），因此是最深的公共祖先。

### 解法二：存储父节点 + 哈希表（非递归思路）

**核心思路**：
1. 用 BFS 遍历整棵树，记录每个节点的父节点
2. 从 p 出发，沿父指针走到根，标记所有祖先
3. 从 q 出发，沿父指针走，第一个被标记过的祖先就是 LCA

```javascript
function lowestCommonAncestor(root, p, q) {
    // 存储每个节点的父节点
    const parent = new Map();
    parent.set(root, null);

    // BFS 建立父节点映射
    const queue = [root];
    while (queue.length > 0) {
        const node = queue.shift();

        if (node.left) {
            parent.set(node.left, node);
            queue.push(node.left);
        }
        if (node.right) {
            parent.set(node.right, node);
            queue.push(node.right);
        }
    }

    // 标记 p 的所有祖先
    const ancestors = new Set();
    let curr = p;
    while (curr !== null) {
        ancestors.add(curr);
        curr = parent.get(curr);
    }

    // 从 q 出发，找第一个在祖先集合中的节点
    curr = q;
    while (curr !== null) {
        if (ancestors.has(curr)) {
            return curr;
        }
        curr = parent.get(curr);
    }

    return null; // 不应到达此处
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — BFS + 两次向上查找 |
| 空间 | O(n) — parent Map + ancestors Set |

这个解法不依赖递归，更直观。但在面试中，递归解法更简洁，也是标准答案。

### BST 版本对比（LeetCode 235）

```javascript
// BST 版本：利用 BST 的性质，一次查找即可
function lowestCommonAncestorBST(root, p, q) {
    // 如果 p 和 q 都小于当前节点，LCA 在左子树
    if (p.val < root.val && q.val < root.val) {
        return lowestCommonAncestorBST(root.left, p, q);
    }
    // 如果 p 和 q 都大于当前节点，LCA 在右子树
    if (p.val > root.val && q.val > root.val) {
        return lowestCommonAncestorBST(root.right, p, q);
    }
    // 一个在左一个在右（或其中一个等于当前节点），当前节点就是 LCA
    return root;
}
```

## 易错点

### 错误 1：混淆普通二叉树和 BST 版本

```javascript
// 错误！在普通二叉树上用了 BST 版本的逻辑
if (p.val < root.val && q.val < root.val) { ... }
```

普通二叉树的值没有排序关系，不能按值大小决定 LCA 在左还是右。必须使用递归后序解法。

### 错误 2：终止条件遗漏 `root === p || root === q`

```javascript
if (root === null) return null; // 只检查 null
```

如果忘记 `root === p || root === q`，当某个节点恰好是 p 且 q 在其子树中时，算法会继续深入子树，可能返回错误结果或 null。

### 错误 3：返回值处理逻辑颠倒

```javascript
if (left !== null && right !== null) {
    // 这里是 LCA
}
// 下面这行错误地把 null 返回给了上层
return null; // 应该是 return left !== null ? left : right;
```

当只有一边有非 null 时，需要继续向上传递该非 null 值。

### 错误 4：以为节点值唯一即可判定相等

p 和 q 是按**引用**判断相等（`root === p`），而不是按值（`root.val === p.val`）。虽然 Hot100 中一般二叉树节点值也唯一，但正确的做法是按引用比较。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 235. 二叉搜索树的最近公共祖先 | 简单 | BST 简化版 |
| 1644. 二叉树的最近公共祖先 II | 中等 | 节点可能不存在于树中（需要两次遍历） |
| 1650. 二叉树的最近公共祖先 III | 中等 | 按 parent 指针回溯 |
| 1676. 二叉树的最近公共祖先 IV | 中等 | LCA 推广到多个节点 |
| 1123. 最深叶节点的最近公共祖先 | 中等 | LCA 应用于最深叶子节点集合 |
