---
id: "add-two-numbers"
title: "两数相加"
difficulty: "medium"
category: "linked-list"
leetcode: 2
tags: ["链表", "数学", "进位"]
template: |
  function addTwoNumbers(l1, l2) {
    // l1, l2 是两个非空链表，每个节点存一个数字的一位，逆序存储
    // 返回两数之和的链表表示（同样逆序）
  }
testCases:
  - input: [{val:2,next:{val:4,next:{val:3,next:null}}}, {val:5,next:{val:6,next:{val:4,next:null}}}]
    expected: {val:7,next:{val:0,next:{val:8,next:null}}}  // 342 + 465 = 807
  - input: [{val:0,next:null}, {val:0,next:null}]
    expected: {val:0,next:null}
  - input: [{val:9,next:{val:9,next:{val:9,next:{val:9,next:{val:9,next:{val:9,next:{val:9,next:null}}}}}}}, {val:9,next:{val:9,next:{val:9,next:{val:9,next:null}}}}]
    expected: {val:8,next:{val:9,next:{val:9,next:{val:9,next:{val:0,next:{val:0,next:{val:0,next:{val:1,next:null}}}}}}}}
---

## 问题理解

**数据结构**：每个链表表示一个非负整数，数字按**逆序**存储（个位在头节点）。

```
链表: 2 → 4 → 3 表示数字: 342
链表: 5 → 6 → 4 表示数字: 465

342 + 465 = 807 → 链表: 7 → 0 → 8
```

**关键**：逆序存储意味着我们自然地从低位（头）开始加，这正是手算加法的顺序。

## 思路拆解

### 解法一：Dummy 头 + 逐位相加 + 进位传播 ⭐

**思路**：模拟竖式加法——同时遍历两条链表，逐位相加，加上上一位的进位 `carry`，记录当前位的值和新的进位。

```
演示（342 + 465 = 807）:

第1位（个位）: 2 + 5 + carry(0) = 7, carry = 0 → 节点 7
第2位（十位）: 4 + 6 + carry(0) = 10, carry = 1, 当前位 = 0 → 节点 0
第3位（百位）: 3 + 4 + carry(1) = 8, carry = 0 → 节点 8

结果: 7 → 0 → 8
```

**处理不同长度**：当一条链表的节点用完后，将其值当作 0。

**处理最终进位**：如果所有位加完后 `carry === 1`，需要在结果末尾再加一个值为 1 的节点。

```javascript
function addTwoNumbers(l1, l2) {
    const dummy = new ListNode(0);
    let tail = dummy;
    let carry = 0;

    // 只要还有节点或进位，就继续
    while (l1 !== null || l2 !== null || carry !== 0) {
        // 取当前位的值（如果链表已空则为 0）
        const val1 = l1 !== null ? l1.val : 0;
        const val2 = l2 !== null ? l2.val : 0;

        // 计算和
        const sum = val1 + val2 + carry;
        const digit = sum % 10;   // 当前位的值
        carry = Math.floor(sum / 10); // 进位

        // 创建新节点
        tail.next = new ListNode(digit);
        tail = tail.next;

        // 移动链表指针
        if (l1 !== null) l1 = l1.next;
        if (l2 !== null) l2 = l2.next;
    }

    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(max(m, n)) |
| 空间 | O(max(m, n)) — 结果链表的长度 |

### 解法二：先转数字再转回（不推荐）

```javascript
function addTwoNumbers(l1, l2) {
    // 链表 → 数字（可能有精度问题！）
    function listToNumber(head) {
        let num = 0;
        let multiplier = 1;
        while (head) {
            num += head.val * multiplier;
            multiplier *= 10;
            head = head.next;
        }
        return num;
    }

    const sum = listToNumber(l1) + listToNumber(l2);

    // 数字 → 链表
    const dummy = new ListNode(0);
    let tail = dummy;
    if (sum === 0) return new ListNode(0);

    let remaining = sum;
    while (remaining > 0) {
        tail.next = new ListNode(remaining % 10);
        tail = tail.next;
        remaining = Math.floor(remaining / 10);
    }

    return dummy.next;
}
```

**不推荐原因**：JavaScript 中整数只有 53 位精度（Number.MAX_SAFE_INTEGER），而题目中链表可能表示非常大的数，用数字会溢出。

## 易错点

### 错误 1：忘记最终进位

```javascript
// 错误！while 条件只检查了 l1 和 l2
while (l1 || l2) { ... }
// 如果 99 + 1 = 100，百位的 1 会被遗漏
```

**修正**：while 条件必须包含 `carry !== 0`。

### 错误 2：carry 没有重置

```javascript
// 错误！计算当前位时没有加 carry
const sum = val1 + val2; // 缺少 + carry
```

每次求和都要加上上一位的进位。

### 错误 3：用 Number 直接相加

JavaScript 的 `Number` 类型在超大整数时精度丢失。这也是为什么链表是必须的——它可以表示任意长度的数字。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 445. 两数相加 II | 中等 | 正序存储，需要先反转或用栈 |
| 67. 二进制求和 | 简单 | 二进制进位，类似逻辑 |
| 415. 字符串相加 | 简单 | 字符串版本的大数加法 |
| 43. 字符串相乘 | 中等 | 大数乘法（也可以转成加法） |
