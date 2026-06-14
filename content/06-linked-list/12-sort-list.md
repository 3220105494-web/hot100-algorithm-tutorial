---
id: "sort-list"
title: "排序链表"
difficulty: "medium"
category: "linked-list"
leetcode: 148
tags: ["链表", "归并排序", "快慢指针"]
template: |
  function sortList(head) {
    // head 是单链表的头节点
    // 返回按升序排序后的链表头节点
    // 要求 O(n log n) 时间，O(1) 空间
  }
testCases:
  - input: [{val:4,next:{val:2,next:{val:1,next:{val:3,next:null}}}}]
    expected: {val:1,next:{val:2,next:{val:3,next:{val:4,next:null}}}}
  - input: [{val:-1,next:{val:5,next:{val:3,next:{val:4,next:{val:0,next:null}}}}}]
    expected: {val:-1,next:{val:0,next:{val:3,next:{val:4,next:{val:5,next:null}}}}}
  - input: [null]
    expected: null
---

## 问题理解

**输入**：未排序的单链表头节点。

**输出**：升序排序后的链表头节点。

**约束**：
- O(n log n) 时间复杂度
- O(1) 空间复杂度（进阶要求）

```
输入: 4 → 2 → 1 → 3
输出: 1 → 2 → 3 → 4
```

**为什么选择归并排序？**
- 链表的随机访问是 O(n)，所以快速排序效率低
- 归并排序天然适合链表：无需额外空间存储子数组，只需改变指针
- 归并排序时间复杂度 O(n log n)，空间（迭代版）可做到 O(1)

## 思路拆解

### 解法一：归并排序（递归版） ⭐ 最推荐

**整体策略**：自顶向下的归并排序。

1. **找中点**：快慢指针找到链表的中点
2. **切分**：从中点切断链表，分为左右两半
3. **递归排序**：分别排序左右两半
4. **合并**：合并两个有序链表

```
sortList(4→2→1→3)

  找中点: 4→2 和 1→3
  
  sortList(4→2)                sortList(1→3)
    找中点: 4 和 2              找中点: 1 和 3
    sortList(4) → 4            sortList(1) → 1
    sortList(2) → 2            sortList(3) → 3
    merge(4, 2) → 2→4          merge(1, 3) → 1→3
  
  merge(2→4, 1→3) → 1→2→3→4
```

```javascript
function sortList(head) {
    // 终止条件：空链表或只有一个节点
    if (!head || !head.next) return head;

    // 步骤 1: 快慢指针找中点
    let slow = head;
    let fast = head.next; // 让 slow 偏左，这样切断后左右长度差不超过 1
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }

    // 步骤 2: 切断
    const mid = slow.next;
    slow.next = null;

    // 步骤 3: 递归排序左右两半
    const left = sortList(head);
    const right = sortList(mid);

    // 步骤 4: 合并两个有序链表
    return merge(left, right);
}

// 合并两个有序链表（与第6题相同）
function merge(l1, l2) {
    const dummy = new ListNode(0);
    let tail = dummy;

    while (l1 && l2) {
        if (l1.val <= l2.val) {
            tail.next = l1;
            l1 = l1.next;
        } else {
            tail.next = l2;
            l2 = l2.next;
        }
        tail = tail.next;
    }

    tail.next = l1 || l2;
    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n log n) |
| 空间 | O(log n) — 递归栈深度 |

### 解法二：归并排序（迭代版） ⭐ 真正的 O(1) 空间

**思路**：自底向上。从步长 `step = 1` 开始，每次合并相邻的两个长度为 `step` 的有序子链表。每轮后步长翻倍，直到步长覆盖整个链表。

```
初始链表: 4 → 2 → 1 → 3

step = 1: 合并长度为1的子链表
  [4] 和 [2] → 2→4
  [1] 和 [3] → 1→3
  结果: 2→4→1→3

step = 2: 合并长度为2的子链表
  [2,4] 和 [1,3] → 1→2→3→4
  结果: 1→2→3→4

step = 4: step >= 链表长度，结束
```

```javascript
function sortList(head) {
    if (!head || !head.next) return head;

    // 先求链表长度
    let len = 0;
    let curr = head;
    while (curr) { len++; curr = curr.next; }

    const dummy = new ListNode(0);
    dummy.next = head;

    // 按步长迭代
    for (let step = 1; step < len; step *= 2) {
        let prev = dummy;
        let curr = dummy.next;

        while (curr) {
            // 切出第一段（长度为 step）
            const left = curr;
            const right = split(left, step);
            // 切出第二段（长度为 step）
            curr = split(right, step);

            // 合并两段
            const merged = merge(left, right);

            // 连接
            prev.next = merged;
            while (prev.next) prev = prev.next;
        }
    }

    return dummy.next;
}

// 从 head 开始切出前 size 个节点，返回剩余链表的头
function split(head, size) {
    if (!head) return null;
    let curr = head;
    for (let i = 1; i < size && curr.next; i++) {
        curr = curr.next;
    }
    const rest = curr.next;
    curr.next = null;
    return rest;
}

// merge 函数同上
function merge(l1, l2) {
    const dummy = new ListNode(0);
    let tail = dummy;
    while (l1 && l2) {
        if (l1.val <= l2.val) {
            tail.next = l1;
            l1 = l1.next;
        } else {
            tail.next = l2;
            l2 = l2.next;
        }
        tail = tail.next;
    }
    tail.next = l1 || l2;
    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n log n) |
| 空间 | O(1) — 没有递归栈 |

**面试建议**：先写递归版（代码更简洁），如果面试官追问空间优化再讨论迭代版。

## 易错点

### 错误 1：找中点时 fast 从 head 开始（偶数长度时中点偏右）

```javascript
// fast 从 head 开始，对于 4→2→1→3
// slow 会停在 1（中点偏右），切断后左 4→2→1，右 3
// 左右不平衡，可能导致无线递归
let fast = head; // 不够好
```

**修正**：`fast = head.next`，让 slow 偏左。对于长度 4 的链表，slow 停在 2，切断后左 `4→2`，右 `1→3`，长度平衡（2:2）。

### 错误 2：合并后没有正确返回 dummy.next

`merge` 函数中 tail 的连接操作后，`dummy.next` 才是真正的头节点。

### 错误 3：递归版的终止条件不完整

```javascript
// 如果 !head 没检查，会报空指针错误
if (!head.next) return head; // head 为 null 时 head.next 报错！
```

**修正**：`if (!head || !head.next) return head;`

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 21. 合并两个有序链表 | 简单 | 归并排序的 merge 步骤 |
| 876. 链表的中间节点 | 简单 | 归并排序的找中点步骤 |
| 23. 合并 K 个升序链表 | 困难 | 另一种"归并"：K 路归并 |
| 147. 对链表进行插入排序 | 中等 | 另一种排序算法在链表上的实现 |
