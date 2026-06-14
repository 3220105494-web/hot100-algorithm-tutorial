---
id: "reverse-linked-list"
title: "反转链表"
difficulty: "easy"
category: "linked-list"
leetcode: 206
tags: ["链表", "迭代", "递归"]
template: |
  function reverseList(head) {
    // head 是单链表的头节点
    // 返回反转后的链表头节点
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:3,next:{val:4,next:{val:5,next:null}}}}}]
    expected: {val:5,next:{val:4,next:{val:3,next:{val:2,next:{val:1,next:null}}}}}
  - input: [{val:1,next:{val:2,next:null}}]
    expected: {val:2,next:{val:1,next:null}}
  - input: [null]
    expected: null
---

## 问题理解

**输入**：单链表的头节点 `head`。

**输出**：反转后的链表的头节点（即原链表的尾节点）。

```
输入: 1 → 2 → 3 → 4 → 5 → null
输出: 5 → 4 → 3 → 2 → 1 → null
```

这是链表操作的**最基础题**，反转的代码模式会在回文链表、K 个一组翻转等题目中反复使用。

## 思路拆解

### 解法一：迭代法（双指针） ⭐ 最常用

**核心思路**：用两个指针 `prev` 和 `curr`，每次将 `curr.next` 指向 `prev`，然后两个指针同步前进一步。

```
演示:
初始:  null ← prev   curr → 1 → 2 → 3 → null

第1步: 保存 next = curr.next (= 2)
       反转 curr.next = prev (= null)
       状态: null ← 1  (prev=1, curr=2)

第2步: 保存 next = curr.next (= 3)
       反转 curr.next = prev (= 1)
       状态: null ← 1 ← 2  (prev=2, curr=3)

第3步: 保存 next = curr.next (= null)
       反转 curr.next = prev (= 2)
       状态: null ← 1 ← 2 ← 3  (prev=3, curr=null)

循环结束: prev 指向 3，即新链表的头
```

```javascript
function reverseList(head) {
    let prev = null;
    let curr = head;

    while (curr !== null) {
        const next = curr.next;  // 1. 暂存下一个节点
        curr.next = prev;        // 2. 反转：当前节点指向前一个
        prev = curr;             // 3. prev 前进
        curr = next;             // 4. curr 前进
    }

    return prev; // prev 指向反转后的头
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 遍历每个节点一次 |
| 空间 | O(1) — 只用了三个指针 |

### 解法二：递归法

**思路**：递归到链表的最后一个节点（它将成为新头），然后在"归"的过程中反转指针。

```
递归过程（以 1→2→3→null 为例）:

reverseList(1)
  → reverseList(2)
      → reverseList(3)
          → 递归终止：head.next === null, 返回 3
      ← 回到调用 reverseList(2):
        head = 2, head.next = 3
        2.next.next = 2  →  3.next = 2
        2.next = null
        返回 3
  ← 回到调用 reverseList(1):
    head = 1, head.next = 2
    1.next.next = 1  →  2.next = 1
    1.next = null
    返回 3

最终: 3 → 2 → 1 → null, 返回 3
```

```javascript
function reverseList(head) {
    // 终止条件：空链表 或 只有一个节点
    if (head === null || head.next === null) {
        return head;
    }

    // 递归到最后一个节点（它将成为新头）
    const newHead = reverseList(head.next);

    // 在"归"的过程中反转：
    // 假设 head.next 及其后面的链表已经反转好了
    // 现在让 head.next 指向 head
    head.next.next = head;
    head.next = null;

    return newHead; // 新头始终不变，一直向上传递
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) — 递归调用栈深度为 n |

## 易错点

### 错误 1：操作顺序错误

```javascript
// 错误！先移动 prev 和 curr，再取 next
curr.next = prev;
prev = curr;
curr = curr.next; // curr.next 已经被改掉了！这里是 prev！
```

**修正**：在修改 `curr.next` 之前，必须先用 `next = curr.next` 保存下一个节点。

### 错误 2：递归终止条件遗漏

```javascript
// 错误！
if (head === null) return null; // 缺了 head.next === null 的判断
```

如果链表只有一个节点，`head.next === null`，递归应该终止。缺少这个条件会导致空指针错误。

### 错误 3：返回错误的值

```javascript
// 迭代法：应该返回 prev（新头），不是 curr（curr 最后是 null）
return curr; // 错误！返回了 null
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 92. 反转链表 II | 中等 | 反转链表的一部分（指定起止位置） |
| 25. K 个一组翻转链表 | 困难 | 多次反转 + 重连 |
| 234. 回文链表 | 简单 | 反转后半段 + 比较 |
| 2074. 反转偶数长度组的节点 | 中等 | 变体反转 |
