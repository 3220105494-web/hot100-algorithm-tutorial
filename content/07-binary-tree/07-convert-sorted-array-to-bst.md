---
id: "convert-sorted-array-to-bst"
title: "将有序数组转换为二叉搜索树"
difficulty: "easy"
category: "binary-tree"
leetcode: 108
tags: ["二叉树", "二叉搜索树", "递归", "分治"]
template: |
  function sortedArrayToBST(nums) {
    // nums 是严格递增的整数数组
    // 返回一棵高度平衡的二叉搜索树的根节点
  }
testCases:
  - input: [[-10,-3,0,5,9]]
    expected: {val:0,left:{val:-3,left:{val:-10,left:null,right:null},right:null},right:{val:9,left:{val:5,left:null,right:null},right:null}}
  - input: [[1,3]]
    expected: {val:3,left:{val:1,left:null,right:null},right:null}
  - input: [[1]]
    expected: {val:1,left:null,right:null}
---

## 问题理解

**目标**：给定一个**严格递增**的整数数组，构造一棵**高度平衡**的二叉搜索树。

**高度平衡**：任意节点的左右子树高度差不超过 1。

**二叉搜索树**：对于任意节点，左子树的所有值 < 节点值 < 右子树的所有值。

```
输入: [-10, -3, 0, 5, 9]

一棵可能的平衡BST:
        0
       / \
     -3   9
     /   /
   -10  5

另一种:
        0
       / \
     -10  5
       \   \
       -3   9

两种都合法。通常选择"取中间元素作为根"的策略。
```

## 思路拆解

### 解法一：二分 + 递归构建 ⭐

**核心思路**：因为数组是有序的，取数组的中间元素作为根节点，左边部分构造左子树，右边部分构造右子树。递归进行，自动保证平衡。

**为什么取中间元素能保证平衡？**
- 左边元素数 ≈ 右边元素数
- 左右子树的节点数差不超过 1
- 递归下去，所有子树都接近平衡

```
演示（nums = [-10, -3, 0, 5, 9]）:

第1层: mid = 2 → 选 0 为根
       左: [-10, -3]  右: [5, 9]

第2层左: mid = 0 → 选 -3 为左子根
         左: [-10]  右: []
第2层右: mid = 1 → 选 9 为右子根
         左: [5]  右: []

第3层: -10 为 -3 的左子, 5 为 9 的左子

结果:
        0
       / \
     -3   9
     /   /
   -10  5
```

```javascript
function sortedArrayToBST(nums) {
    function build(left, right) {
        // 终止条件：区间为空
        if (left > right) return null;

        // 取中间元素为根
        const mid = Math.floor((left + right) / 2);
        const root = new TreeNode(nums[mid]);

        // 递归构建左右子树
        root.left = build(left, mid - 1);
        root.right = build(mid + 1, right);

        return root;
    }

    return build(0, nums.length - 1);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个元素创建一个节点 |
| 空间 | O(log n) — 递归栈深度（平衡树） |

### 解法二：直接使用原始数组的引用（空间优化）

上面的解法已经足够简洁高效。有些语言（如 C++）可以使用指针避免数组拷贝，但在 JavaScript 中，解法一就是最优的。

```javascript
// 另一种写法：直接用 slice 会产生额外的数组拷贝（不推荐）
function sortedArrayToBST(nums) {
    if (nums.length === 0) return null;

    const mid = Math.floor(nums.length / 2);
    const root = new TreeNode(nums[mid]);

    root.left = sortedArrayToBST(nums.slice(0, mid));   // 拷贝了左半
    root.right = sortedArrayToBST(nums.slice(mid + 1));  // 拷贝了右半

    return root;
}
// 空间和时间都更差，不推荐
```

### 关于"取左中位数还是右中位数"

偶数长度时，`Math.floor((left + right) / 2)` 取的是**左中位数**。
- 如 `[1, 2, 3, 4]`，mid = 1，选 2 为根，左 `[1]`，右 `[3, 4]`
- 也可以选右中位数 `Math.ceil((left + right) / 2)`
- 两种选择都能生成合法的平衡 BST

## 易错点

### 错误 1：终止条件写成 left === right

```javascript
// 错误！终止条件不完整
if (left === right) { ... } // 遗漏了 left > right 的情况
```

当区间只有一个元素时，`left === right`，应该创建一个叶节点。当区间为空时，`left > right`，应该返回 `null`。如果只判断 `left === right`，空区间会导致无限递归。

### 错误 2：mid 计算用了浮点

```javascript
const mid = (left + right) / 2; // 可能产生小数！
```

必须用 `Math.floor` 确保整数索引。

### 错误 3：忘记连接左右子树

```javascript
const root = new TreeNode(nums[mid]);
build(left, mid - 1);  // 创建了但没赋值给 root.left
build(mid + 1, right); // 创建了但没赋值给 root.right
return root;           // 丢失了左右子树
```

正确的写法：`root.left = build(left, mid - 1);`

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 109. 有序链表转换二叉搜索树 | 中等 | 同样思路但数据源是链表（需要找中点） |
| 1382. 将二叉搜索树变平衡 | 中等 | 中序遍历得到有序数组 + 用本题方法重建 |
| 95. 不同的二叉搜索树 II | 中等 | 生成所有可能的 BST（不只平衡的） |
| 96. 不同的二叉搜索树 | 中等 | 只计数不构造（卡特兰数） |
