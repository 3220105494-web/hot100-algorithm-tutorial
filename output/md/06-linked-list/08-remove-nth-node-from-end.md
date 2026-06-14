---
id: "remove-nth-node-from-end"
title: "删除链表的倒数第 N 个节点"
difficulty: "medium"
category: "linked-list"
leetcode: 19
tags: ["链表", "快慢指针", "双指针"]
template: |
  function removeNthFromEnd(head, n) {
    // head 是单链表的头节点, n 是倒数位置（1-indexed）
    // 返回删除节点后的链表头节点
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:3,next:{val:4,next:{val:5,next:null}}}}}, 2]
    expected: {val:1,next:{val:2,next:{val:3,next:{val:5,next:null}}}}  // 删除倒数第2个(4)
  - input: [{val:1,next:null}, 1]
    expected: null  // 删除唯一的节点
  - input: [{val:1,next:{val:2,next:null}}, 1]
    expected: {val:1,next:null}  // 删除倒数第1个(2)
---

## 问题理解

**输入**：
- `head`: 单链表的头节点
- `n`: 正整数，表示要删除**倒数**第 n 个节点（1-indexed：n=1 表示倒数第一个即最后一个）

**输出**：删除后的链表头节点。

```
输入: 1 → 2 → 3 → 4 → 5, n = 2
输出: 1 → 2 → 3 → 5  （删除了倒数第2个节点 4）
```

## 思路拆解

### 解法一：两次遍历（先数长度）

**思路**：
1. 第一次遍历：计算链表长度 `len`
2. 第二次遍历：找到第 `len - n` 个节点（从 0 开始），它就是"倒数第 n 个"的前驱

```javascript
function removeNthFromEnd(head, n) {
    const dummy = new ListNode(0);
    dummy.next = head;

    // 第一遍：数长度
    let len = 0;
    let curr = head;
    while (curr) {
        len++;
        curr = curr.next;
    }

    // 第二遍：找到要删除节点的前驱（第 len - n 个，从 0 开始数）
    curr = dummy;
    for (let i = 0; i < len - n; i++) {
        curr = curr.next;
    }

    // 删除
    curr.next = curr.next.next;

    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(L) — L 是链表长度，两次遍历 |
| 空间 | O(1) |

### 解法二：快慢指针一次遍历 ⭐

**关键洞察**：如果 `fast` 比 `slow` 提前走 n 步，那么当 `fast` 到达末尾时，`slow` 正好在倒数第 n 个节点的前驱。

**为什么是前驱？**
- 做删除操作需要一个指向前驱的指针
- 所以让 `fast` 多走 `n + 1` 步（或使用 dummy 并调整步数）

```
演示（1→2→3→4→5, n=2）：

步骤1: fast 先走 n+1=3 步（从 dummy 开始）
        dummy → 1 → 2 → 3 → 4 → 5
        slow             fast

步骤2: slow 和 fast 同步前进，直到 fast 到 null
        dummy → 1 → 2 → 3 → 4 → 5 → null
                        slow        fast

步骤3: slow 现在指向倒数第 2 个节点的前驱（3）
        slow.next = slow.next.next → 1→2→3→5
```

```javascript
function removeNthFromEnd(head, n) {
    const dummy = new ListNode(0);
    dummy.next = head;

    let slow = dummy;
    let fast = dummy;

    // fast 先走 n + 1 步
    // 这样当 fast 到 null 时，slow 正好在待删除节点的前驱
    for (let i = 0; i <= n; i++) {
        fast = fast.next;
    }

    // 同步前进
    while (fast !== null) {
        slow = slow.next;
        fast = fast.next;
    }

    // 删除 slow 后面的节点
    slow.next = slow.next.next;

    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(L) — 一次遍历 |
| 空间 | O(1) |

**为什么 fast 走 n+1 步而不是 n 步？**

如果 fast 只走 n 步，当 fast 到达最后一个节点时（fast.next === null），slow 正好在倒数第 n 个节点上。但删除操作需要找到"倒数第 n 个"的**前驱**，所以 fast 多走一步，让 slow 落后一个位置。

## 易错点

### 错误 1：没有使用 dummy，特殊情况处理困难

```javascript
// 不用 dummy 的写法容易出错
// 如果要删除的是头节点，需要特殊处理
if (要删除的是头节点) {
    return head.next;
}
```

使用 dummy 后，无论删除哪个节点（包括头节点），操作都统一。

### 错误 2：fast 走了 n 步而不是 n+1 步

```javascript
// fast 走 n 步后，slow 停在待删除节点上，没有前驱
for (let i = 0; i < n; i++) { fast = fast.next; }
```

### 错误 3：删除操作写错

```javascript
// 错误！
slow.next = slow.next; // 没改变任何东西
slow.next = slow.next.next.next; // 删了两个
```

正确的删除：`slow.next = slow.next.next`（跳过中间那个节点）。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 876. 链表的中间节点 | 简单 | 同样用快慢指针（fast 走 2 步） |
| 2095. 删除链表的中间节点 | 中等 | 找中点的前驱 + 删除 |
| 1721. 交换链表中的节点 | 中等 | 同时找正数第 K 和倒数第 K |
| 143. 重排链表 | 中等 | 找中点是第一步 |
