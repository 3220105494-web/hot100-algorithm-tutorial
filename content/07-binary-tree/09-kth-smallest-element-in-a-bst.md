---
id: "kth-smallest-element-in-a-bst"
title: "二叉搜索树中第K小的元素"
difficulty: "medium"
category: "binary-tree"
leetcode: 230
tags: ["二叉树", "二叉搜索树", "中序遍历", "栈"]
template: |
  function kthSmallest(root, k) {
    // root 是二叉搜索树的根节点，k 是正整数
    // 返回 BST 中第 K 小的元素值
  }
testCases:
  - input: [{val:3,left:{val:1,left:null,right:{val:2,left:null,right:null}},right:{val:4,left:null,right:null}}, 1]
    expected: 1
  - input: [{val:5,left:{val:3,left:{val:2,left:{val:1,left:null,right:null},right:null},right:{val:4,left:null,right:null}},right:{val:6,left:null,right:null}}, 3]
    expected: 3
  - input: [{val:1,left:null,right:null}, 1]
    expected: 1
---

## 问题理解

**BST 的中序遍历**会产生一个严格递增的序列。因此，第 K 小的元素就是中序遍历序列的第 K 个元素。

```
输入: root = [3,1,4,null,2], k = 1

        3
       / \
      1   4
       \
        2

中序遍历: [1, 2, 3, 4]
第 1 小的元素 = 1
```

**进阶问题**：如果 BST 被频繁修改（插入/删除），并且需要频繁查询第 K 小的值，如何优化？

## 思路拆解

### 解法一：中序遍历 + 提前终止 ⭐

**核心思路**：利用 BST 中序遍历的有序性，遍历到第 K 个节点时立即停止，不需要遍历完整棵树。

```
演示（k = 3）:

          5
         / \
        3   6
       / \
      2   4
     /
    1

中序: 1 → 2 → 3 → (第3个，停止！返回 3)
```

**递归版**：

```javascript
function kthSmallest(root, k) {
    let count = 0;  // 已访问的节点数
    let result = null;

    function inorder(node) {
        // 已经找到，提前终止后续递归
        if (node === null || result !== null) return;

        inorder(node.left);

        count++;
        if (count === k) {
            result = node.val;
            return; // 找到后立即终止本轮
        }

        inorder(node.right);
    }

    inorder(root);
    return result;
}
```

**迭代版**（更推荐，因为递归的提前终止不够干净）：

```javascript
function kthSmallest(root, k) {
    const stack = [];
    let curr = root;
    let count = 0;

    while (curr !== null || stack.length > 0) {
        // 一路向左
        while (curr !== null) {
            stack.push(curr);
            curr = curr.left;
        }

        curr = stack.pop();
        count++;

        if (count === k) {
            return curr.val; // 直接返回，完美退出
        }

        curr = curr.right;
    }

    return -1; // 不应到达此处（k 合法时）
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(h + k) — 最坏 O(n)，当 k = n 时 |
| 空间 | O(h) — 栈深度 |

### 解法二（进阶）：维护子树节点计数

**场景**：如果 BST 频繁插入/删除，且频繁查询第 K 小，解法一的 O(k) 查询不够快。

**优化思路**：在每个节点中额外存储 `cnt`（左子树节点数）。查询第 K 小时，用二分思想：

```
对于当前节点：
- 如果 k <= leftCnt → 第 K 小在左子树，递归左子树查找
- 如果 k === leftCnt + 1 → 当前节点就是第 K 小
- 如果 k > leftCnt + 1 → 在右子树查找第 (k - leftCnt - 1) 小的元素
```

```javascript
// 带计数的 TreeNode
class TreeNodeWithCount {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
        this.leftCnt = 0; // 左子树的节点总数
    }
}

function kthSmallest(root, k) {
    let curr = root;

    while (curr !== null) {
        const leftCnt = curr.leftCnt;

        if (k <= leftCnt) {
            // 目标在左子树
            curr = curr.left;
        } else if (k === leftCnt + 1) {
            // 当前节点就是第 K 小
            return curr.val;
        } else {
            // 目标在右子树，减去左子树和当前节点
            k = k - leftCnt - 1;
            curr = curr.right;
        }
    }

    return -1; // 不应到达此处
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(h) — 平衡时为 O(log n) |
| 空间 | O(1) — 迭代，无额外空间 |

**代价**：插入/删除时需要维护路径上所有节点的 `leftCnt`，增加 O(h) 的维护开销。这在「写少读多」的场景下很有价值。

## 易错点

### 错误 1：递归版没有提前终止

```javascript
// 错误！找到后仍然继续遍历
function inorder(node) {
    if (node === null) return;
    inorder(node.left);
    count++;
    if (count === k) result = node.val;
    inorder(node.right); // 即使找到了也会执行！
}
```

必须在函数开头和递归调用之间加上提前终止的条件判断。

### 错误 2：k 的定义混淆

`k = 1` 表示第 1 小（即最小值），不是索引 0。条件写 `count === k`，而不是 `count === k - 1`。

### 错误 3：迭代版忘记更新 curr

```javascript
curr = stack.pop();
count++;
// 忘记 curr = curr.right; → 会无限循环出栈同一个节点
if (count === k) return curr.val;
```

### 错误 4：进阶解法中 leftCnt 未及时更新

如果插入新节点到左子树，需要沿路更新所有祖先的 `leftCnt++`。反之删除时 `leftCnt--`。忘记维护会导致后续查询结果错误。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 94. 二叉树的中序遍历 | 简单 | 本题的本质——中序遍历的变体 |
| 98. 验证二叉搜索树 | 中等 | 同样利用了中序遍历的有序性 |
| 173. 二叉搜索树迭代器 | 中等 | 受控的中序遍历，本质相近 |
| 1382. 将二叉搜索树变平衡 | 中等 | 平衡后查询第 K 小更快 |
