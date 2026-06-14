---
id: "flatten-binary-tree-to-linked-list"
title: "二叉树展开为链表"
difficulty: "medium"
category: "binary-tree"
leetcode: 114
tags: ["二叉树", "DFS", "后序遍历", "原地操作"]
template: |
  function flatten(root) {
    // root 是二叉树的根节点
    // 原地将二叉树展开为右侧链表，不需要返回值
  }
testCases:
  - input: [{val:1,left:{val:2,left:{val:3,left:null,right:null},right:{val:4,left:null,right:null}},right:{val:5,left:null,right:{val:6,left:null,right:null}}}]
    expected: {val:1,left:null,right:{val:2,left:null,right:{val:3,left:null,right:{val:4,left:null,right:{val:5,left:null,right:{val:6,left:null,right:null}}}}}}
  - input: [null]
    expected: null
  - input: [{val:0,left:null,right:null}]
    expected: {val:0,left:null,right:null}
---

## 问题理解

**目标**：将二叉树**原地**展开为一个只有右子树的链表（类似单向链表），顺序为前序遍历的顺序，每个节点的 `left` 置为 `null`。

```
输入:
        1
       / \
      2   5
     / \   \
    3   4   6

展开后（前序遍历顺序: 1→2→3→4→5→6）:
    1
     \
      2
       \
        3
         \
          4
           \
            5
             \
              6

每个节点的 left = null, right 指向下一个节点
```

**原地**：不创建新节点，直接修改原树的 `left`/`right` 指针。

## 思路拆解

### 解法一：前序遍历 + 重建链表

**核心思路**：先做一次前序遍历，收集所有节点到数组中，然后按顺序将它们串成右侧链表。

```javascript
function flatten(root) {
    if (root === null) return;

    const nodes = [];

    // 前序遍历，收集所有节点
    function preorder(node) {
        if (node === null) return;
        nodes.push(node);
        preorder(node.left);
        preorder(node.right);
    }

    preorder(root);

    // 按顺序串成右侧链表
    for (let i = 0; i < nodes.length - 1; i++) {
        nodes[i].left = null;
        nodes[i].right = nodes[i + 1];
    }

    // 最后一个节点
    nodes[nodes.length - 1].left = null;
    nodes[nodes.length - 1].right = null;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) — nodes 数组 |

**缺点**：需要 O(n) 额外空间，不是严格意义上的原地操作。

### 解法二：后序遍历递归 ⭐ O(1) 额外空间

**核心思路**：自底向上（后序遍历），对于每个节点：
1. 递归地将左子树和右子树分别展开成链表
2. 将「展开后的左子树链表」插入到当前节点和「展开后的右子树链表」之间
3. 将当前节点的 `left` 置为 `null`

```
演示（处理节点 2）:

原始:
        2
       / \
      3   4
（3 和 4 都已经分别展开为单节点链表）

步骤:
1. 左子树链表: 3 → (null)
2. 右子树链表: 4 → (null)
3. 找到左子树链表的最后一个节点（3），将其 right 指向 4
4. 将节点 2 的 right 指向左子树链表头（3）
5. 将节点 2 的 left 置为 null

结果: 2 → 3 → 4 → (null)
```

**关键操作：找到左子树展开后的最后一个节点**

```javascript
function flatten(root) {
    if (root === null) return;

    // 后序遍历：先处理左右子树
    flatten(root.left);
    flatten(root.right);

    // 保存右子树（之后会丢失引用）
    const rightChild = root.right;

    // 将左子树链表移到右指针
    root.right = root.left;
    root.left = null;

    // 找到当前右子树（原左子树链表）的最后一个节点
    let curr = root;
    while (curr.right !== null) {
        curr = curr.right;
    }

    // 将保存的右子树接到最后
    curr.right = rightChild;
}
```

**完整遍历过程演示**：

```
输入:
        1
       / \
      2   5
     / \   \
    3   4   6

递归到底:
  节点 3: left=null, right=null, 无事发生
  节点 4: left=null, right=null, 无事发生

处理节点 2:
  rightChild = 5(null? 不对，2 的右子节点是 4，我们来对一下输入:
  重新确认输入结构——
        1
       / \
      2   5
     / \   \
    3   4   6

  节点 2: 左子=3, 右子=4
  处理完 3 和 4 后(它们没有子节点，无事发生)
  rightChild = 4 (保存节点2的右子)
  root.right = root.left = 3 (左子挂到右边)
  root.left = null
  从 root(2) 沿 right 走到最后一个节点: 2→3 的末尾是 3
  curr.right = rightChild = 4
  结果: 2 → 3 → 4

处理节点 5:
  rightChild = 6 (保存节点5的右子)
  root.right = root.left = null (5 没有左子)
  curr = root(5) 没有 right → 末尾是 5
  curr.right = 6
  结果: 5 → 6

处理节点 1:
  rightChild = 5→6 (保存节点1的右子树)
  root.right = root.left = 2→3→4 (左子树挂到右边)
  root.left = null
  从 root(1) 沿 right 走到最后一个节点: 1→2→3→4 的末尾是 4
  curr.right = rightChild = 5→6
  结果: 1 → 2 → 3 → 4 → 5 → 6 ✓
```

```javascript
// 更简洁的写法
function flatten(root) {
    if (root === null) return;

    flatten(root.left);
    flatten(root.right);

    const left = root.left;
    const right = root.right;

    // 左子树移到右指针
    root.left = null;
    root.right = left;

    // 走到当前右子树末尾，接上原来的右子树
    let p = root;
    while (p.right !== null) {
        p = p.right;
    }
    p.right = right;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 虽然每个节点都做了一次 while 找末尾，但总体每个节点只被 while 遍历一次 |
| 空间 | O(h) — 递归栈，h 为树高 |

**关于时间复杂度的说明**：可能有人担心 while 循环让复杂度变成 O(n^2)。实际上，每个节点的 right 链被 while 循环访问几次？在最坏情况（左倾树）下，每个节点恰被 while 访问一次，总体仍是 O(n)。但如果左右都是长链时，每个节点的 while 可能走很长的链…… 实际上摊还分析仍然是 O(n)，因为 while 遍历的链在被拼接后会合并到更大的链中，每条边最多被遍历常数次。

**另一种避免 while 的写法（返回尾节点）**：

```javascript
function flatten(root) {
    flattenAndReturnTail(root);
}

// 展开以 node 为根的子树，返回展开后链表的尾节点
function flattenAndReturnTail(node) {
    if (node === null) return null;

    const leftTail = flattenAndReturnTail(node.left);
    const rightTail = flattenAndReturnTail(node.right);

    if (node.left) {
        // 左子链表尾接右子链表头
        leftTail.right = node.right;
        // 左子链表移到右指针
        node.right = node.left;
        node.left = null;
    }

    // 返回尾节点：优先级 右尾 > 左尾 > 当前节点
    return rightTail || leftTail || node;
}
```

这个版本的 while 循环被消除了，纯递归 O(n)。

## 易错点

### 错误 1：先操作左子树导致右子树丢失

```javascript
// 错误！在保存 rightChild 之前就改了 root.right
root.right = root.left;
const rightChild = root.right; // 此时 root.right 已经是原左子树了！
```

正确做法：**先保存 `const rightChild = root.right;`**，再修改 `root.right = root.left;`。

### 错误 2：忘记将 left 置为 null

```javascript
// 错误！left 还指向原来的子树
root.right = root.left;
// 忘记 root.left = null;
```

展开后的链表中，每个节点的 `left` 都必须是 `null`。

### 错误 3：解法一中忘记处理最后一个节点的 left/right

```javascript
for (let i = 0; i < nodes.length - 1; i++) {
    nodes[i].left = null;
    nodes[i].right = nodes[i + 1];
}
// 忘记处理 nodes[nodes.length - 1]
// 最后一个节点的 left 和 right 仍指向原来的子树
```

### 错误 4：误以为展开顺序是「中序」或「后序」

展开顺序是**前序遍历**（根→左→右）。如果按中序展开，结果完全不同。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 430. 扁平化多级双向链表 | 中等 | 多级链表的扁平化（类似后序递归） |
| 897. 递增顺序搜索树 | 简单 | 类似前序展开，但改为中序 |
| 426. 将二叉搜索树转化为排序的双向链表 | 中等 | BST 转为环形双向链表 |
| 116. 填充每个节点的下一个右侧节点指针 | 中等 | 在同一层内建立 next 指针 |
