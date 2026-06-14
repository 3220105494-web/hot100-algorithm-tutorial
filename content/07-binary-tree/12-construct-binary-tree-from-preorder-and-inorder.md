---
id: "construct-binary-tree-from-preorder-and-inorder"
title: "从前序与中序遍历序列构造二叉树"
difficulty: "medium"
category: "binary-tree"
leetcode: 105
tags: ["二叉树", "递归", "分治", "哈希表"]
template: |
  function buildTree(preorder, inorder) {
    // preorder: 前序遍历数组
    // inorder: 中序遍历数组
    // 返回构建的二叉树根节点
  }
testCases:
  - input: [[3,9,20,15,7], [9,3,15,20,7]]
    expected: {val:3,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}
  - input: [[-1], [-1]]
    expected: {val:-1,left:null,right:null}
  - input: [[1,2,3], [3,2,1]]
    expected: {val:1,left:{val:2,left:{val:3,left:null,right:null},right:null},right:null}
---

## 问题理解

**给定**：同一棵二叉树的前序遍历和中序遍历结果（数组，无重复元素）。
**目标**：构造出原来的二叉树。

**核心关系**：
- 前序遍历的第一个元素是**根节点**
- 在中序遍历中找到根节点，其**左边是左子树**的所有节点，**右边是右子树**的所有节点
- 递归地对左右子树做同样的操作

```
preorder = [3, 9, 20, 15, 7]
inorder  = [9, 3, 15, 20, 7]

Step 1: preorder[0] = 3 是根节点
        在 inorder 中，3 左边的 [9] 是左子树
        3 右边的 [15,20,7] 是右子树

Step 2: 左子树: preorder=[9], inorder=[9] → 根=9，左右为空
        右子树: preorder=[20,15,7], inorder=[15,20,7] → 根=20
          在 inorder 中，20 左边 [15] 是左子树
          20 右边 [7] 是右子树

Step 3: 15 和 7 分别成为 20 的左右子节点

结果:
        3
       / \
      9   20
         /  \
        15   7
```

## 思路拆解

### 解法一：递归 + 哈希表快速定位 ⭐

**核心思路**：递归地确定根节点，用哈希表在 O(1) 时间内找到根在中序遍历中的位置，从而确定左右子树的大小。

**关键索引公式**：

```
设：
  preLeft  = 当前子树在前序中的起始索引
  preRight = 当前子树在前序中的结束索引
  inLeft   = 当前子树在中序中的起始索引
  inRight  = 当前子树在中序中的结束索引
  rootIdx  = 根在中序中的位置（通过哈希表 O(1) 获取）

左子树：
  节点数 = rootIdx - inLeft
  前序范围: [preLeft + 1, preLeft + (rootIdx - inLeft)]
  中序范围: [inLeft, rootIdx - 1]

右子树：
  节点数 = inRight - rootIdx
  前序范围: [preLeft + (rootIdx - inLeft) + 1, preRight]
  中序范围: [rootIdx + 1, inRight]
```

```javascript
function buildTree(preorder, inorder) {
    // 构建哈希表：值 → 在中序数组中的索引
    const inorderMap = new Map();
    for (let i = 0; i < inorder.length; i++) {
        inorderMap.set(inorder[i], i);
    }

    function build(preLeft, preRight, inLeft, inRight) {
        // 终止条件：区间为空
        if (preLeft > preRight || inLeft > inRight) {
            return null;
        }

        // 前序的第一个元素就是根节点
        const rootVal = preorder[preLeft];
        const root = new TreeNode(rootVal);

        // 根在中序中的位置
        const rootIdx = inorderMap.get(rootVal);

        // 左子树的节点数
        const leftSize = rootIdx - inLeft;

        // 递归构建左右子树
        root.left = build(
            preLeft + 1,              // 左子树前序起始
            preLeft + leftSize,        // 左子树前序结束
            inLeft,                    // 左子树中序起始
            rootIdx - 1                // 左子树中序结束
        );

        root.right = build(
            preLeft + leftSize + 1,    // 右子树前序起始
            preRight,                  // 右子树前序结束
            rootIdx + 1,               // 右子树中序起始
            inRight                    // 右子树中序结束
        );

        return root;
    }

    return build(0, preorder.length - 1, 0, inorder.length - 1);
}
```

**详细索引推导（以示例数据演示）**：

```
preorder = [3, 9, 20, 15, 7]
inorder  = [9, 3, 15, 20, 7]

调用: build(0, 4, 0, 4)

rootVal = preorder[0] = 3
rootIdx = inorderMap.get(3) = 1
leftSize = 1 - 0 = 1

左子树: build(1, 1, 0, 0)
  preLeft=1, preRight=1, inLeft=0, inRight=0
  rootVal = preorder[1] = 9
  rootIdx = inorderMap.get(9) = 0
  leftSize = 0 - 0 = 0

  左子树: build(1+0+0...不对，重算:
  左: build(1+0+0, ...)
  等下让我用正确的公式:
  左: build(preLeft+1=2, preLeft+leftSize=1, inLeft=0, rootIdx-1=-1)
  这里 preLeft+1=2 > preLeft+leftSize=1, 区间非法 → null ✓

  右: build(preLeft+leftSize+1=2, preRight=1, ...)
  也是非法 → null ✓

  返回节点 9, 左右 null

右子树: build(2+0+0... 不对:
  右: build(2, 4, 2, 4)
  preLeft=2, preRight=4, inLeft=2, inRight=4
  rootVal = preorder[2] = 20
  rootIdx = inorderMap.get(20) = 3
  leftSize = 3 - 2 = 1

  左子树: build(3, 3, 2, 2)
    rootVal = 15, rootIdx = 2, leftSize = 0
    左右均为 null
    返回节点 15

  右子树: build(4, 4, 4, 4)
    rootVal = 7, rootIdx = 4, leftSize = 0
    左右均为 null
    返回节点 7

  返回 20 → left=15, right=7

返回 3 → left=9, right=20 ✓
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点创建一次，哈希表查找 O(1) |
| 空间 | O(n) — 哈希表存储 n 个映射 + O(h) 递归栈 |

### 解法二：无哈希表（线性查找中序根位置）

不使用哈希表，每次在 `inorder` 中线性查找根的位置，时间复杂度上升为 O(n^2)。

```javascript
function buildTree(preorder, inorder) {
    if (preorder.length === 0 || inorder.length === 0) return null;

    const rootVal = preorder[0];
    const root = new TreeNode(rootVal);

    // 线性查找根在中序中的位置
    const rootIdx = inorder.indexOf(rootVal);

    // 分割左右子树的数组
    root.left = buildTree(
        preorder.slice(1, rootIdx + 1),
        inorder.slice(0, rootIdx)
    );
    root.right = buildTree(
        preorder.slice(rootIdx + 1),
        inorder.slice(rootIdx + 1)
    );

    return root;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n^2) — indexOf O(n) + slice O(n) 每层 |
| 空间 | O(n^2) 如果计入 slice 拷贝 |

不推荐，仅当面试官不接受哈希表时的备选。

### 同类变体：从中序与后序遍历构造二叉树（LeetCode 106）

区别在于：后序遍历的**最后一个元素**是根节点。其余思路完全一致——在 inorder 中定位根，确定左右子树大小，递归构建。

## 易错点

### 错误 1：左右子树的索引边界算错

最常见的错误是前序中左右子树范围的起止索引写错。

```javascript
// 错误！左子树的前序范围应该是 preLeft+1 到 preLeft+leftSize
// 而不是 preLeft+1 到 rootIdx
root.left = build(preLeft + 1, rootIdx, inLeft, rootIdx - 1);
```

这里的核心是：**前序范围的宽度必须等于中序范围的宽度**。中序左子树范围是 `[inLeft, rootIdx-1]`，宽度为 `rootIdx - inLeft = leftSize`，所以前序左子树范围是 `[preLeft+1, preLeft+leftSize]`。

**记忆技巧**：用「左子树节点数」作为桥接——中序给大小，前序靠大小划范围。

### 错误 2：用 `indexOf` 而不用哈希表

```javascript
const rootIdx = inorder.indexOf(rootVal); // O(n) 每次递归
```

在递归中每次 O(n) 会导致总体 O(n^2)。应该预处理哈希表。

### 错误 3：终止条件遗漏 `inLeft > inRight`

```javascript
if (preLeft > preRight) return null; // 只检查了一个维度
```

因为两个数组理论上长度同步，只检查一个维度也可以。但为了安全和可读性，建议同时检查或至少检查一个。

### 错误 4：前提条件未满足——数组中有重复元素

本解法依赖于「无重复元素」的假设，否则 `inorderMap` 中同一个值会有多个位置，无法唯一确定根节点位置。如果面试官说有重复元素，需要额外的位置信息（如用深度、父节点等辅助信息）。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 106. 从中序与后序遍历序列构造二叉树 | 中等 | 后序最后一个是根，其余逻辑相同 |
| 889. 根据前序和后序遍历构造二叉树 | 中等 | 无中序，可能有多个答案 |
| 1008. 前序遍历构造二叉搜索树 | 中等 | BST 前序 + 二分找左右分界 |
| 1028. 从先序遍历还原二叉树 | 困难 | 带深度的前序字符串 |
| 654. 最大二叉树 | 中等 | 找最大值作为根，类似分割 |
