---
id: "reverse-nodes-in-k-group"
title: "K 个一组翻转链表"
difficulty: "hard"
category: "linked-list"
leetcode: 25
tags: ["链表", "反转链表", "分段操作"]
template: |
  function reverseKGroup(head, k) {
    // head 是单链表的头节点, k 是正整数
    // 每 k 个节点一组进行翻转，不足 k 个的保持原序
    // 返回翻转后的链表头
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:3,next:{val:4,next:{val:5,next:null}}}}}, 2]
    expected: {val:2,next:{val:1,next:{val:4,next:{val:3,next:{val:5,next:null}}}}}
  - input: [{val:1,next:{val:2,next:{val:3,next:{val:4,next:{val:5,next:null}}}}}, 3]
    expected: {val:3,next:{val:2,next:{val:1,next:{val:4,next:{val:5,next:null}}}}}
  - input: [{val:1,next:{val:2,next:null}}, 2]
    expected: {val:2,next:{val:1,next:null}}
---

## 问题理解

**目标**：将链表每 K 个节点一组进行翻转，如果最后不足 K 个节点，保持原序。

```
输入: 1 → 2 → 3 → 4 → 5, k = 3
分组: [1,2,3] [4,5] ← 最后两个不足3个，保持原序
输出: 3 → 2 → 1 → 4 → 5

输入: 1 → 2 → 3 → 4 → 5, k = 2
分组: [1,2] [3,4] [5] ← 最后1个不足2个，保持原序
输出: 2 → 1 → 4 → 3 → 5
```

这道题综合了链表操作中的三个核心技巧：**分段**、**反转**、**重连**。

## 思路拆解

### 解法一：分段找头尾 + 反转 + 重连 ⭐

**整体流程**：

1. 遍历链表，对每一组：
   - 找到该组的**头**（`groupHead`）和**尾**（`groupTail`）
   - 如果剩余不足 K 个，直接退出
2. 将这一组从原链表中**切出来**（`groupTail.next = null`）
3. **反转**这一组
4. 将反转后的组**接回**原链表（组头的 `prev` 指向新的组头，原来的组头现在变成组尾，指向下一组的头）

```
演示（k = 3）:

初始: dummy → 1 → 2 → 3 → 4 → 5 → null
      prev

第1组:
  找头尾: groupHead=1, groupTail=3
  切出:  1 → 2 → 3
  剩余:  dummy → (待接) → 4 → 5
  反转:  3 → 2 → 1
  重连:  dummy → 3 → 2 → 1 → 4 → 5
         prev=1（原来的组头，现在是组尾）

第2组:
  找头尾: groupHead=4, groupTail=?
  从 prev(=1) 往后数 k=3 个: 走到 5 时 next 为 null
  → 不足 k 个，直接退出

结果: 3 → 2 → 1 → 4 → 5
```

```javascript
function reverseKGroup(head, k) {
    if (!head || k === 1) return head;

    const dummy = new ListNode(0);
    dummy.next = head;
    let prev = dummy; // 当前组的前驱节点

    while (prev.next !== null) {
        // 步骤 1: 找到当前组的尾节点
        let groupTail = prev;
        for (let i = 0; i < k; i++) {
            groupTail = groupTail.next;
            if (groupTail === null) {
                // 剩余节点不足 k 个
                return dummy.next;
            }
        }

        // 步骤 2: 切出当前组
        const groupHead = prev.next;       // 组头
        const nextGroupHead = groupTail.next; // 下一组的头
        groupTail.next = null;             // 切断

        // 步骤 3: 反转当前组
        reverseList(groupHead);
        // 反转后：groupTail 是新头，groupHead 是新尾

        // 步骤 4: 重连
        prev.next = groupTail;             // 前驱 → 新组头
        groupHead.next = nextGroupHead;     // 新组尾 → 下一组头

        // 步骤 5: 移动到下一组的前驱
        prev = groupHead;
    }

    return dummy.next;
}

// 辅助函数：反转链表并返回新头
function reverseList(head) {
    let prev = null;
    let curr = head;
    while (curr) {
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个节点被处理常数次 |
| 空间 | O(1) — 只用了几个指针 |

### 解法二：逐节点反转 + 计数

**思路**：不切出子链表，而是在原链表上逐节点反转。维护 `prev`（前一组尾）、`start`（本组反转后的尾）、`curr`（当前待反转节点）。

```javascript
function reverseKGroup(head, k) {
    if (!head || k === 1) return head;

    const dummy = new ListNode(0);
    dummy.next = head;
    let prevGroupTail = dummy;

    // 先数总数
    let count = 0;
    let curr = head;
    while (curr) { count++; curr = curr.next; }

    // 遍历，每 k 个反转一组
    while (count >= k) {
        let curr = prevGroupTail.next;
        let start = curr;       // 本组反转后的尾
        let prev = null;

        // 反转 k 个节点
        for (let i = 0; i < k; i++) {
            const next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }

        // 重连
        prevGroupTail.next = prev;   // 前组尾 → 新组头
        start.next = curr;            // 新组尾 → 下一组头

        prevGroupTail = start;       // 更新前组尾
        count -= k;
    }

    return dummy.next;
}
```

## 易错点

### 错误 1：不足 K 个时也反转了

```javascript
// 没有提前检查剩余长度
// 剩余不足 k 个时不应该反转
```

**修正**：先数剩余节点数，或边走边找尾节点（如解法一），不足 K 个则跳过。

### 错误 2：重连时 newHead 和 newTail 混淆

```javascript
// 反转前: prev → groupHead → ... → groupTail → nextGroup
// 反转后: prev → groupTail → ... → groupHead → (待接)
// groupTail 是新头，groupHead 是新尾

// 错误！
prev.next = groupHead; // groupHead 反转后是尾，不是头
```

反转一个链表后，原来的头变成了尾，原来的尾变成了头。

### 错误 3：没有保存 nextGroupHead

在切断之前，必须保存 `groupTail.next`（即下一组的头），否则重连时找不到。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 206. 反转链表 | 简单 | 本题的核心子操作 |
| 24. 两两交换链表节点 | 中等 | k=2 时的特殊情况 |
| 92. 反转链表 II | 中等 | 反转指定区间的一"组" |
| 2074. 反转偶数长度组的节点 | 中等 | 变体：按组长度奇偶性决定是否反转 |
