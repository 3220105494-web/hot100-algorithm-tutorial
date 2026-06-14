---
id: "palindrome-linked-list"
title: "回文链表"
difficulty: "easy"
category: "linked-list"
leetcode: 234
tags: ["链表", "快慢指针", "反转链表"]
template: |
  function isPalindrome(head) {
    // head 是单链表的头节点
    // 判断链表是否为回文结构，返回 true 或 false
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:2,next:{val:1,next:null}}}}]
    expected: true
  - input: [{val:1,next:{val:2,next:null}}]
    expected: false
  - input: [{val:1,next:null}]
    expected: true
---

## 问题理解

**回文链表**：链表节点序列正读和反读相同。

```
输入: 1 → 2 → 2 → 1 → null
输出: true（正读 1-2-2-1，反读 1-2-2-1）

输入: 1 → 2 → null
输出: false（正读 1-2，反读 2-1）
```

**进阶要求**：用 O(n) 时间和 O(1) 空间完成。

## 思路拆解

### 解法一：数组拷贝法

**思路**：遍历链表，将值存入数组，然后用双指针在数组上判断回文。

```javascript
function isPalindrome(head) {
    const vals = [];

    // 收集所有值
    let curr = head;
    while (curr) {
        vals.push(curr.val);
        curr = curr.next;
    }

    // 双指针判断回文
    let left = 0, right = vals.length - 1;
    while (left < right) {
        if (vals[left] !== vals[right]) {
            return false;
        }
        left++;
        right--;
    }

    return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) |

### 解法二：找中点 + 反转后半段 + 比较 ⭐ O(1) 空间

**核心三步**：

**步骤 1** — 快慢指针找中点：
- `slow` 走 1 步，`fast` 走 2 步
- `fast` 到末尾时，`slow` 指向后半段的起点

**步骤 2** — 反转后半段链表：
- 将 `slow` 到末尾的链表反转
- 得到"后半段反转后的头"

**步骤 3** — 前后半段逐一比较：
- 从 `head` 和"后半段反转后的头"同时出发，逐节点比较值

```
演示（1 → 2 → 2 → 1 → null）：

步骤1: 找中点
  slow 从 1 开始, fast 从 1 开始
  fast 走两步到第二个 2, slow 走一步到第一个 2
  fast 走两步到 null, slow 走一步到第二个 2
  → 后半段起点: 第二个 2

步骤2: 反转后半段
  后半段: 2 → 1 → null → 反转后: 1 → 2 → null

步骤3: 比较
  前半段: 1 → 2 → ...
  后半段（反转后）: 1 → 2 → ...
  逐位比较: 1==1 ✓, 2==2 ✓ → 是回文！
```

```javascript
function isPalindrome(head) {
    if (!head || !head.next) return true;

    // 步骤 1: 快慢指针找中点
    let slow = head;
    let fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
    }

    // 步骤 2: 反转后半段（从 slow 开始）
    let prev = null;
    while (slow) {
        const next = slow.next;
        slow.next = prev;
        prev = slow;
        slow = next;
    }
    // prev 现在指向反转后的后半段头

    // 步骤 3: 前后比较
    let left = head;
    let right = prev; // 反转后的后半段
    while (right) {   // 后半段可能短一个节点（奇数长度时），用 right 做条件
        if (left.val !== right.val) {
            return false;
        }
        left = left.next;
        right = right.next;
    }

    return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(1) — 没有额外数据结构 |

**关于链表中点的补充**：
- 对于偶数长度 `[1,2,2,1]`：slow 停在第二个 2（后半段的第一个）
- 对于奇数长度 `[1,2,3,2,1]`：slow 停在 3（正中间）
  - 反转后半段后比较时，后半段（2→1）比前半段（1→2→3）短一个节点
  - 但中间的 3 不需要比较，所以以 `right`（后半段）为循环条件正好

## 易错点

### 错误 1：反转后忘记比较

```javascript
// 才做了反转，没有进行比较就直接返回了
```

反转只是手段，比较才是目的。

### 错误 2：循环比较条件用 left

```javascript
// 错误！对于奇数长度，left 比 right 多一个元素
while (left !== null) { ... }
// left 走到中间节点时 right 已经为 null 了
```

对于奇数长度 `[1,2,3,2,1]`，slow 指向 3。反转后半段后，后半段是 `2→1→null`。比较时应该以 `right` 为条件，因为 `right` 更短。

### 错误 3：slow 起点错误

```javascript
// 找中点时 fast 应该从 head 开始
// 如果 fast 从 head.next 开始会导致中点偏右
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 206. 反转链表 | 简单 | 本题的核心子操作 |
| 143. 重排链表 | 中等 | 找中点 + 反转 + 交替合并 |
| 876. 链表的中间节点 | 简单 | 快慢指针找中点 |
| 2130. 链表最大孪生和 | 中等 | 找中点 + 反转 + 配对计算 |
