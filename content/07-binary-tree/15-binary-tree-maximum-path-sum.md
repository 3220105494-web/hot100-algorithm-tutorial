---
id: "binary-tree-maximum-path-sum"
title: "二叉树中的最大路径和"
difficulty: "hard"
category: "binary-tree"
leetcode: 124
tags: ["二叉树", "DFS", "后序遍历", "动态规划"]
template: |
  function maxPathSum(root) {
    // root 是二叉树的根节点
    // 返回任意非空路径的最大路径和
  }
testCases:
  - input: [{val:1,left:{val:2,left:null,right:null},right:{val:3,left:null,right:null}}]
    expected: 6
  - input: [{val:-10,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}]
    expected: 42
  - input: [{val:-3,left:null,right:null}]
    expected: -3
---

## 问题理解

**最大路径和**：在二叉树中找到一条路径，使其节点值的和最大。路径必须至少包含一个节点，不需要经过根节点。

**路径定义**：树中任意两个节点之间的唯一简单路径（无环），路径方向自上而下或自下而上均可——但不允许分叉。也就是每个节点在路径中最多连接两条边。

```
输入: root = [-10, 9, 20, null, null, 15, 7]

            -10
           /   \
          9    20
              /  \
             15   7

最优路径: 15 → 20 → 7，和为 15 + 20 + 7 = 42
（注意：不经过根节点 -10！）
```

**关键洞察**：对于任意节点，经过它的「最大贡献路径」只能是：
- 经过左子节点（从下往上到当前节点）+ 当前节点 + 经过右子节点（当前节点往下）
- 或者是当前节点本身

每个节点需要向父节点返回「从该节点出发向下能提供的最大增益」，即 `node.val + max(0, 左增益, 右增益)`。

## 思路拆解

### 解法：后序遍历 + 全局最大值 ⭐

**核心思路**：和「二叉树的直径」（第5题）一样的模式——后序遍历，在每个节点处计算「经过该节点的最大路径和」来更新全局最大，同时返回「从该节点出发的最大单边增益」给父节点。

**两个概念**：

| 概念 | 含义 | 作用 |
|------|------|------|
| **经过当前节点的最大路径和** | `max(0, leftGain) + node.val + max(0, rightGain)` | 更新全局答案 |
| **当前节点的最大增益** | `node.val + max(0, leftGain, rightGain)` | 返回给父节点 |

**为什么必须 max(0, gain)？**

因为如果子树提供的增益是负数，我们宁愿不选它（即剪枝该子树），这样路径和更大。但注意：节点值本身可以为负，此时节点的增益可能为负。

```
演示（root = [-10, 9, 20, null, null, 15, 7]）:

节点 9:
  leftGain = 0, rightGain = 0
  经过 9 的路径和 = 0 + 9 + 0 = 9
  向上增益 = 9 + 0 = 9

节点 15:
  leftGain = 0, rightGain = 0
  经过 15 的路径和 = 0 + 15 + 0 = 15
  向上增益 = 15

节点 7:
  leftGain = 0, rightGain = 0
  经过 7 的路径和 = 0 + 7 + 0 = 7
  向上增益 = 7

节点 20:
  leftGain = 15, rightGain = 7
  经过 20 的路径和 = 15 + 20 + 7 = 42  ← 更新全局最大
  向上增益 = 20 + max(15, 7) = 35

节点 -10:
  leftGain = 9, rightGain = 35
  经过 -10 的路径和 = 9 + (-10) + 35 = 34（小于 42）
  向上增益 = -10 + max(9, 35) = 25

全局最大 = max(9, 15, 7, 42, 34) = 42 ✓
```

```javascript
function maxPathSum(root) {
    let maxSum = -Infinity; // 初始化为最小负值，处理全为负的树

    function gain(node) {
        if (node === null) return 0;

        // 后序遍历：先获取左右子树的最大增益
        // max(0, ...) 剪掉负数贡献
        const leftGain = Math.max(0, gain(node.left));
        const rightGain = Math.max(0, gain(node.right));

        // 经过当前节点的最大路径和
        const pathSum = leftGain + node.val + rightGain;
        maxSum = Math.max(maxSum, pathSum);

        // 返回当前节点能向上提供的最大增益（只能选一边！）
        return node.val + Math.max(leftGain, rightGain);
    }

    gain(root);
    return maxSum;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点访问一次 |
| 空间 | O(h) — 递归栈深度 |

**为什么返回给父节点只能选一边？**

因为路径不能分叉。从当前节点往上走，进入父节点后就不能再进入当前节点的另一个子节点。所以返回增益时只能取 `max(leftGain, rightGain)`。

## 易错点

### 错误 1：不使用 max(0, gain) 而直接使用负增益

```javascript
// 错误！负数子树拉低了整个路径和
const leftGain = gain(node.left);   // 可能为负
const rightGain = gain(node.right); // 可能为负
const pathSum = leftGain + node.val + rightGain;
```

如果整个树都是负数（如 `[-3]`），`maxSum` 初始化为 0 会得到错误答案 0（空路径不可取）。正确做法：
1. `maxSum = -Infinity`
2. `leftGain = Math.max(0, gain(node.left))` 用于计算 pathSum
3. 返回 `node.val + Math.max(leftGain, rightGain)` 用于向上传递（此时 leftGain/rightGain 已经是 max(0, ...) 版本）

### 错误 2：maxSum 初始化为 0

```javascript
let maxSum = 0; // 如果所有节点值都为负，正确结果应该是最大的那个负数
```

当路径必须至少包含一个节点时，`maxSum` 初始化为 `-Infinity`（或 `Number.MIN_SAFE_INTEGER`），确保能正确处理全负树。

### 错误 3：混淆「经过节点的路径和」与「向上增益」

```javascript
// 错误！把经过节点的路径和（可以选两边）返回给父节点
return leftGain + node.val + rightGain;
```

这会导致父节点处路径分叉——因为从父节点的角度，子节点返回的路径应该是一条直链（单边），不能是已经分叉的路径。

**记忆口诀**：向上要单边（只取 max 的一侧），全局可双边（left + root + right）。

### 错误 4：空节点时返回 0 但未做负数过滤

```javascript
if (node === null) return 0; // 返回 0 是正确的
// 但计算 leftGain/rightGain 时忘记 max(0, gain)
```

`null` 返回 0 是合理的（空子树对上级无贡献），但如果不在调用侧做 `max(0, ...)`，负子树就会拉低总路径和。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 543. 二叉树的直径 | 简单 | 同模式——后序 + 全局最大，但算的是边数 |
| 687. 最长同值路径 | 中等 | 同模式，但要求路径上值相等 |
| 1522. N 叉树的直径 | 中等 | N 叉树推广 |
| 1372. 二叉树中的最长交错路径 | 中等 | 方向有要求的变体 |
| 250. 统计同值子树 | 中等 | 后序遍历 + 全局计数 |
