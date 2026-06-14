---
id: "intersection-of-two-linked-lists"
title: "相交链表"
difficulty: "easy"
category: "linked-list"
leetcode: 160
tags: ["链表", "双指针", "哈希表"]
template: |
  function getIntersectionNode(headA, headB) {
    // headA, headB 分别是链表 A 和 B 的头节点
    // 返回相交的起始节点，如果不相交返回 null
  }
testCases:
  - input: [{val:4,next:{val:1,next:{val:8,next:{val:4,next:{val:5,next:null}}}}}, {val:5,next:{val:6,next:{val:1,next:null}}}]
    expected: "same node"  // 相交于值为 8 的节点
  - input: [{val:2,next:{val:6,next:{val:4,next:null}}}, {val:1,next:{val:5,next:null}}]
    expected: null
---

## 问题理解

**相交的定义**：两个单链表从某个节点开始，后面的所有节点都重合（使用同一个节点对象，而不仅仅是值相等）。

```
链表 A: a1 → a2
              ↘
                c1 → c2 → c3 → null
              ↗
链表 B: b1 → b2 → b3

相交节点是 c1（即值为 c1 的那个节点对象）。
```

**关键**：不是比较 `val`，而是比较节点引用本身。`headA` 和 `headB` 可能长度不同，且可能不相交。

## 思路拆解

### 解法一：哈希表存引用

**思路**：遍历链表 A，把每个节点的引用存入 Set。然后遍历链表 B，第一个在 Set 中出现的节点就是交点。

```javascript
function getIntersectionNode(headA, headB) {
    const visited = new Set();

    // 遍历 A，存储所有节点引用
    let curr = headA;
    while (curr) {
        visited.add(curr);
        curr = curr.next;
    }

    // 遍历 B，找第一个在 Set 中的节点
    curr = headB;
    while (curr) {
        if (visited.has(curr)) {
            return curr;
        }
        curr = curr.next;
    }

    return null;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) |
| 空间 | O(m) 或 O(n) |

### 解法二：双指针浪漫相遇 ⭐ 最优解

**关键洞察**：让两个指针分别从 A 和 B 出发，走完自己的链表后切换到对方的链表。如果存在交点，它们必然在交点相遇；如果不存在交点，它们会同时到达 null。

**为什么必然相遇？**

设：
- A 的独立部分长度为 `a`
- B 的独立部分长度为 `b`
- 公共部分长度为 `c`

指针 pA 的路径：`a + c + b`（走完 A 后走 B 的独立部分）
指针 pB 的路径：`b + c + a`（走完 B 后走 A 的独立部分）

两者走的总步数相同（`a + b + c`）！因此它们会同时到达交点。

```
演示:
A:    a1 → a2 → c1 → c2 → c3 → b1 → b2 → b3 → c1（相遇！）
                       ↑                     ↑
B:    b1 → b2 → b3 → c1 → c2 → c3 → a1 → a2 → c1（相遇！）
```

```javascript
function getIntersectionNode(headA, headB) {
    if (!headA || !headB) return null;

    let pA = headA;
    let pB = headB;

    // 两个指针分别走 A+B 和 B+A 的路径
    // 如果相交，会在交点相遇
    // 如果不相交，会在走完 a+b 步后同时到达 null
    while (pA !== pB) {
        pA = pA === null ? headB : pA.next;
        pB = pB === null ? headA : pB.next;
    }

    return pA; // 交点 或 null
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) |
| 空间 | O(1) |

**为什么即使不相交也能正确终止？**

如果两条链表不相交（`c = 0`），pA 走 `a + b` 步，pB 走 `b + a` 步，两者都在走了 `a + b` 步后到达 null，`pA === pB === null`，循环终止。

## 易错点

### 错误 1：比较值而不是引用

```javascript
// 错误！比较的是 val，不是节点本身
if (pA && pB && pA.val === pB.val) return pA;
```

**问题**：题目要求返回"相交节点对象"，不同节点可能有相同的值，但它们不是同一个节点。必须用 `===` 比较节点引用。

### 错误 2：切换链表条件写错

```javascript
// 错误！用 pA.next === null 作为切换条件
pA = pA.next === null ? headB : pA.next;
```

**问题**：如果两条链表不相交，这种写法会导致无限循环。当 pA 到达最后一个节点时 `pA.next === null`，切换到 headB。但使用 `pA === null` 作为切换条件会多走一步，让两个指针必然在 null 相遇。

### 错误 3：修改了链表结构

不需要修改链表，只需要遍历和比较即可。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 141. 环形链表 | 简单 | 同样是"两个指针在结构上相遇" |
| 142. 环形链表 II | 中等 | 快慢指针相遇 + 数学推导 |
| 21. 合并两个有序链表 | 简单 | 两个链表同时遍历的另一种模式 |
| 面试题 02.07. 链表相交 | 简单 | 同一题目 |
