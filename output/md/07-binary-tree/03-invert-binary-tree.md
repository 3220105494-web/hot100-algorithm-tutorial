---
id: "invert-binary-tree"
title: "翻转二叉树"
difficulty: "easy"
category: "binary-tree"
leetcode: 226
tags: ["二叉树", "递归", "DFS"]
template: |
  function invertTree(root) {
    // root 是二叉树的根节点
    // 返回翻转后的二叉树的根节点
    // 翻转：每个节点的左右子树交换位置
  }
testCases:
  - input: [{val:4,left:{val:2,left:{val:1,left:null,right:null},right:{val:3,left:null,right:null}},right:{val:7,left:{val:6,left:null,right:null},right:{val:9,left:null,right:null}}}]
    expected: {val:4,left:{val:7,left:{val:9,...},right:{val:6,...}},right:{val:2,left:{val:3,...},right:{val:1,...}}}
  - input: [null]
    expected: null
  - input: [{val:2,left:{val:1,left:null,right:null},right:{val:3,left:null,right:null}}]
    expected: {val:2,left:{val:3,left:null,right:null},right:{val:1,left:null,right:null}}
---

## 问题理解

**翻转二叉树**：将每个节点的左右子树交换位置。结果是一棵"镜像"的树。

```
输入:              输出:
    4                 4
   / \               / \
  2   7     →       7   2
 / \ / \           / \ / \
1  3 6  9         9  6 3  1
```

这道题因为一个著名段子而闻名：Max Howell（Homebrew 作者）在面试 Google 时没做出来这道题，被拒后在 Twitter 上说："Google: 90% of our engineers use the software you wrote (Homebrew), but you can't invert a binary tree on a whiteboard so fuck off."

但其实这道题非常简单：**对每个节点，交换左右子树，然后递归翻转左右子树。**

## 思路拆解

### 解法一：递归 DFS ⭐

**核心思路**：对于每个节点，
1. 交换左右子树
2. 递归翻转左子树（新左子树，即原来的右子树）
3. 递归翻转右子树（新右子树，即原来的左子树）

```
以节点 4 为例:
  step 1: 交换左右 → 右=2, 左=7
  step 2: 递归翻转"新左"（原右，即节点 7）
  step 3: 递归翻转"新右"（原左，即节点 2）

对于节点 7:
  step 1: 交换左右 → 左=6, 右=9
  step 2: 递归翻转 6（叶子，不变）
  step 3: 递归翻转 9（叶子，不变）
```

```javascript
function invertTree(root) {
    if (root === null) return null;

    // 交换左右子树
    const temp = root.left;
    root.left = root.right;
    root.right = temp;

    // 递归翻转左右子树
    invertTree(root.left);
    invertTree(root.right);

    return root;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈 |

### 解法二：BFS 层序翻转

**思路**：用队列进行层序遍历，对每个出队节点交换其左右子树。

```javascript
function invertTree(root) {
    if (root === null) return null;

    const queue = [root];

    while (queue.length > 0) {
        const node = queue.shift();

        // 交换左右子树
        const temp = node.left;
        node.left = node.right;
        node.right = temp;

        // 将子节点入队（注意：这时 left 和 right 已经交换过了）
        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
    }

    return root;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(w) — 队列宽度 |

## 易错点

### 错误 1：交换后递归传错了左右子树

```javascript
// 错误！交换后再传 node.left 和 node.right，但 left 现在是原来的 right
const temp = root.left;
root.left = root.right;
root.right = temp;
invertTree(root.left);  // 正确，因为 left 现在是原来的 right
invertTree(root.right); // 正确
// 如果先递归再交换就错了
```

实际上，`invertTree` 的语义是"翻转这棵树"，不管传入的是左子树还是右子树，都会正确翻转。所以交换前后调用递归都没问题。

### 错误 2：忘记处理空节点

```javascript
if (root === null) return null; // 必须有这行
```

### 错误 3：返回错误的值

```javascript
return root; // 正确：返回翻转后树的根（根节点不变）
// 不能返回 null 或 root.left
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 101. 对称二叉树 | 简单 | 镜像概念的另一个应用 |
| 100. 相同的树 | 简单 | 两棵树的结构和值比较 |
| 617. 合并二叉树 | 简单 | 类似"在树上做变换"的递归模式 |
| 951. 翻转等价二叉树 | 中等 | 允许若干次翻转后判断等价 |
