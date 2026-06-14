---
id: "validate-binary-search-tree"
title: "验证二叉搜索树"
difficulty: "medium"
category: "binary-tree"
leetcode: 98
tags: ["二叉树", "二叉搜索树", "DFS", "中序遍历", "递归"]
template: |
  function isValidBST(root) {
    // root 是二叉树的根节点
    // 判断该树是否为有效的二叉搜索树，返回布尔值
  }
testCases:
  - input: [{val:2,left:{val:1,left:null,right:null},right:{val:3,left:null,right:null}}]
    expected: true
  - input: [{val:5,left:{val:1,left:null,right:null},right:{val:4,left:{val:3,left:null,right:null},right:{val:6,left:null,right:null}}}]
    expected: false
  - input: [{val:0,left:{val:-1,left:null,right:null},right:null}]
    expected: true
---

## 问题理解

**二叉搜索树（BST）定义**：
1. 左子树的所有节点值 **严格小于** 根节点值
2. 右子树的所有节点值 **严格大于** 根节点值
3. 左右子树本身也必须是二叉搜索树

**关键陷阱**：仅仅检查"左子节点 < 当前节点 < 右子节点"是不够的，因为需要保证整个左子树的 **所有** 节点都小于当前节点（包括深层嵌套的右子节点）。

```
反例：
        5
       / \
      1   4
         / \
        3   6

节点 4 的左子节点 3 < 4，满足父子关系
但 3 在根节点 5 的右子树中，需要 > 5，实际 3 < 5
所以这棵树不是合法 BST
```

## 思路拆解

### 解法一：递归 + 传递上界/下界 ⭐

**核心思路**：对于每个节点，它必须在 `(min, max)` 的范围内。递归时，向左子树传递时更新上界为当前节点值，向右子树传递时更新下界为当前节点值。

```
演示（[5,1,4,null,null,3,6]）：

检查根节点 5: min=-∞, max=+∞ → 通过
  左子节点 1: min=-∞, max=5 → 1 ∈ (-∞,5) → 通过
    左右都是 null → 通过
  右子节点 4: min=5, max=+∞ → 4 ∉ (5,+∞) → 失败！
  → 返回 false
```

```javascript
function isValidBST(root) {
    function validate(node, min, max) {
        // 空节点是合法的 BST
        if (node === null) return true;

        // 当前节点必须在 (min, max) 范围内
        if (node.val <= min || node.val >= max) return false;

        // 左子树：继承下界，上界收紧为当前节点值
        // 右子树：继承上界，下界收紧为当前节点值
        return validate(node.left, min, node.val)
            && validate(node.right, node.val, max);
    }

    return validate(root, -Infinity, Infinity);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈深度 |

**关于整数溢出的处理**：

JavaScript 的 `Number` 可以安全表示 `[-(2^53 - 1), 2^53 - 1]`，对于 Hot100 范围的测试数据足够。如果面试中遇到 `Number.MIN_SAFE_INTEGER` / `Number.MAX_SAFE_INTEGER` 边界值作为节点值，可以用 `null` 表示无上下界，而不是 `Infinity`：

```javascript
function isValidBST(root) {
    function validate(node, min, max) {
        if (node === null) return true;

        if (min !== null && node.val <= min) return false;
        if (max !== null && node.val >= max) return false;

        return validate(node.left, min, node.val)
            && validate(node.right, node.val, max);
    }

    return validate(root, null, null);
}
```

### 解法二：中序遍历 + 检查严格递增

**核心思路**：二叉搜索树的中序遍历结果必须是严格递增的序列。遍历过程中，只需比较当前节点值是否 **大于** 前一个节点的值。

```
中序遍历合法 BST: 1, 2, 3, 4, 5, 6 → 严格递增 ✓

中序遍历反例 [5,1,4,null,null,3,6]: 1, 5, 3, 4, 6 → 5 之后出现了 3，不是递增 ✗
```

```javascript
function isValidBST(root) {
    let prev = -Infinity; // 记录中序遍历的前一个节点值

    function inorder(node) {
        if (node === null) return true;

        // 左
        if (!inorder(node.left)) return false;

        // 根：检查是否严格大于前一个值
        if (node.val <= prev) return false;
        prev = node.val;

        // 右
        return inorder(node.right);
    }

    return inorder(root);
}
```

```javascript
// 迭代版（栈）
function isValidBST(root) {
    const stack = [];
    let curr = root;
    let prev = -Infinity;

    while (curr !== null || stack.length > 0) {
        while (curr !== null) {
            stack.push(curr);
            curr = curr.left;
        }

        curr = stack.pop();

        // 检查严格递增
        if (curr.val <= prev) return false;
        prev = curr.val;

        curr = curr.right;
    }

    return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(h) |

## 易错点

### 错误 1：只比较直接父子节点，不约束祖先

```javascript
// 错误！只检查了 parent-child 关系
function isValidBST(root) {
    if (root === null) return true;
    if (root.left && root.left.val >= root.val) return false;
    if (root.right && root.right.val <= root.val) return false;
    return isValidBST(root.left) && isValidBST(root.right);
}
```

这种写法对于开头反例 `[5,1,4,null,null,3,6]` 会错误地返回 `true`，因为 3 < 4 满足父子关系，但 3 在根节点 5 的右子树中，需要 > 5。

### 错误 2：条件用 `<=` 而不仅是 `<`

BST 要求严格小于/大于。如果条件写成 `node.val < min`（而不是 `<=`），当出现相等值时不会检测到：

```javascript
// 错误！
if (node.val < min || node.val > max) return false;
```

正确的条件是 `node.val <= min || node.val >= max`。

### 错误 3：中序遍历解法中 prev 初始化为 0

```javascript
// 错误！prev 初始化为 0，但节点值可能为负数
let prev = 0;
```

应该用 `-Infinity` 或 `null`，确保第一个节点的比较一定能通过。

### 错误 4：忘记短路求值

```javascript
// 如果发现非法已经返回 false，左子树就不用走了
// 但右子树还可以继续？不对，应该立即短路
if (!inorder(node.left)) return false; // 写得好
// 而不是
inorder(node.left); // 忽略了返回值
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 530. 二叉搜索树的最小绝对差 | 简单 | 中序遍历相邻元素的最小差值 |
| 501. 二叉搜索树中的众数 | 简单 | 中序遍历找出现次数最多的元素 |
| 700. 二叉搜索树中的搜索 | 简单 | 利用 BST 性质进行二分查找 |
| 701. 二叉搜索树中的插入操作 | 中等 | 利用 BST 性质定位插入位置 |
| 99. 恢复二叉搜索树 | 中等 | 中序遍历找出两个被交换的节点 |
