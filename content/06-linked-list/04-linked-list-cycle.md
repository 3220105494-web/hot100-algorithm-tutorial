---
id: "linked-list-cycle"
title: "环形链表"
difficulty: "easy"
category: "linked-list"
leetcode: 141
tags: ["链表", "快慢指针", "哈希表"]
template: |
  function hasCycle(head) {
    // head 是单链表的头节点
    // 判断链表中是否有环，返回 true 或 false
  }
testCases:
  - input: [{val:3,next:{val:2,next:{val:0,next:{val:-4,next:null}}}}]  // 其中 -4 指向 2
    expected: true
  - input: [{val:1,next:{val:2,next:null}}]
    expected: false
  - input: [null]
    expected: false
---

## 问题理解

**环形链表**：链表中某个节点的 `next` 指针指向了链表中之前的某个节点，形成了一个环。

```
有环: 3 → 2 → 0 → -4
           ↑        ↓
           └────────┘

无环: 1 → 2 → null
```

**目标**：判断链表中是否存在环，返回 `true` 或 `false`。

## 思路拆解

### 解法一：哈希表标记

**思路**：遍历链表，用 Set 存储已访问过的节点引用。如果某个节点的 `next` 指向了 Set 中已存在的节点，则有环。

```javascript
function hasCycle(head) {
    const visited = new Set();

    let curr = head;
    while (curr) {
        if (visited.has(curr)) {
            return true; // 第二次遇到同一节点 → 有环
        }
        visited.add(curr);
        curr = curr.next;
    }

    return false; // 走到 null → 无环
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) |

### 解法二：快慢指针（Floyd 判圈算法） ⭐ 最优解

**思路**：想象两个人在跑道上跑步，一个人跑得快，一个人跑得慢。如果有环，快的人最终会从后面追上慢的人。

- `slow` 每次走 1 步
- `fast` 每次走 2 步
- 如果有环，`fast` 和 `slow` 必然在环内相遇
- 如果无环，`fast` 会先到达 `null`

```
演示（3 → 2 → 0 → -4，-4 指向 2，形成环）：

初始: slow=3, fast=3
第1步: slow=2, fast=0    (fast 走了两步: 3→2→0)
第2步: slow=0, fast=2    (fast 走了两步: 0→-4→2)
第3步: slow=-4, fast=-4  (fast 走了两步: 2→0→-4)
       → slow === fast，相遇！有环！
```

**为什么必然相遇？**

在环中，`fast` 相对于 `slow` 的速度是每次一步。当 `slow` 进入环时，`fast` 已经在环中的某个位置。设它们之间的距离为 `d`（`fast` 落后于 `slow` 的步数），每走一步 `fast` 就追上一步，经过 `d` 步必然相遇。

```javascript
function hasCycle(head) {
    if (!head || !head.next) return false;

    let slow = head;
    let fast = head;

    while (fast && fast.next) {
        slow = slow.next;       // slow 走 1 步
        fast = fast.next.next;  // fast 走 2 步

        if (slow === fast) {
            return true; // 相遇 → 有环
        }
    }

    return false; // fast 到达 null → 无环
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 最多走 n + k 步（k 是环长） |
| 空间 | O(1) |

## 易错点

### 错误 1：初始位置不同

```javascript
// 错误！slow 和 fast 从不同位置开始
let slow = head;
let fast = head.next; // fast 比 slow 快一步
```

虽然这也能判断有环，但判断条件会变复杂。统一从 `head` 出发更简洁。

### 错误 2：while 条件不检查 fast.next

```javascript
// 错误！只检查 fast，没检查 fast.next
while (fast !== null) {
    slow = slow.next;
    fast = fast.next.next; // fast.next 可能为 null，fast.next.next 报错！
}
```

`fast` 要走两步，所以必须确保 `fast` 和 `fast.next` 都不为 null。

### 错误 3：判断相遇后没有 return

```javascript
// 遇到 slow === fast 时没有立刻返回，继续循环
// 对于有环的链表会导致死循环
```

找到相遇就应该立刻返回 `true`。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 142. 环形链表 II | 中等 | 找到环的入口（在判环的基础上加一步数学推导） |
| 202. 快乐数 | 简单 | 用快慢指针判循环（数字变换的循环） |
| 287. 寻找重复数 | 中等 | 数组模拟链表 + 快慢指针找环入口 |
| 457. 环形数组是否存在循环 | 中等 | 数组上的环检测 |
