---
id: "binary-tree-inorder-traversal"
title: "二叉树的中序遍历"
difficulty: "easy"
category: "binary-tree"
leetcode: 94
tags: ["二叉树", "DFS", "栈", "递归"]
template: |
  function inorderTraversal(root) {
    // root 是二叉树的根节点
    // 返回中序遍历的结果数组
  }
testCases:
  - input: [{val:1,right:{val:2,left:{val:3,left:null,right:null},right:null},left:null}]
    expected: [1, 3, 2]
  - input: [null]
    expected: []
  - input: [{val:1,left:null,right:null}]
    expected: [1]
---

## 问题理解

**中序遍历顺序**：左子树 → 根节点 → 右子树

```
输入:
    1
     \
      2
     /
    3

中序遍历输出: [1, 3, 2]
解释: 左子树(空) → 根(1) → 右子树(3→2 的中序: 3→2)
```

**进阶要求**：用迭代法（不用递归）实现。

## 思路拆解

### 解法一：递归 ⭐ 最直观

**思路**：中序遍历天然适合递归——先遍历左子树，再访问根，最后遍历右子树。

```javascript
function inorderTraversal(root) {
    const result = [];

    function inorder(node) {
        if (node === null) return;
        inorder(node.left);   // 左
        result.push(node.val); // 根
        inorder(node.right);  // 右
    }

    inorder(root);
    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — h 为树高，递归栈深度 |

### 解法二：迭代 + 栈 ⭐ 进阶要求

**思路**：用栈模拟递归过程——先沿左子树一路入栈到底，出栈访问，然后转向右子树。

```
核心循环:
1. 从当前节点出发，沿左子树一路入栈（模拟递归进入左子树）
2. 弹出一个节点，访问它（模拟处理根节点）
3. 转向右子树（模拟递归进入右子树）
```

```javascript
function inorderTraversal(root) {
    const result = [];
    const stack = [];

    let curr = root;

    while (curr !== null || stack.length > 0) {
        // 一路向左，全部入栈
        while (curr !== null) {
            stack.push(curr);
            curr = curr.left;
        }

        // 弹出栈顶，访问
        curr = stack.pop();
        result.push(curr.val);

        // 转向右子树
        curr = curr.right;
    }

    return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(h) — 栈模拟递归 |

**栈中存储了什么？**
栈中存储的是"尚未访问的节点"。沿着左子树一路入栈，意味着我们在"等"左子树处理完再回头处理这些节点。

## 易错点

### 错误 1：空节点判断位置错误

```javascript
function inorder(node) {
    // 错误！没有检查 node 是否为 null
    inorder(node.left);
    result.push(node.val);
    inorder(node.right);
}
```

### 错误 2：迭代版 while 循环条件遗漏

```javascript
// 错误！只检查了 curr
while (curr !== null) { ... }
// 当左子树走完，curr 为 null，但栈里还有节点等待处理
```

正确的条件：`while (curr || stack.length)`——"还有节点没走完"或"还有节点没处理"。

### 错误 3：访问后转向右子树但忘记清空左路径

```javascript
curr = stack.pop();
result.push(curr.val);
// 这里 curr = curr.right 后，下一轮 while 会重新沿左子树入栈
// 这没问题，但要注意 curr.right 也可能为 null
curr = curr.right;
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 144. 二叉树的前序遍历 | 简单 | 遍历顺序改为根→左→右 |
| 145. 二叉树的后序遍历 | 简单 | 遍历顺序改为左→右→根 |
| 98. 验证二叉搜索树 | 中等 | 利用中序遍历的有序性 |
| 230. 二叉搜索树中第 K 小的元素 | 中等 | 中序遍历到第 K 个停止 |
