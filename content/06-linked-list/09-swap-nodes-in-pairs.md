---
id: "swap-nodes-in-pairs"
title: "两两交换链表中的节点"
difficulty: "medium"
category: "linked-list"
leetcode: 24
tags: ["链表", "递归", "指针操作"]
template: |
  function swapPairs(head) {
    // head 是单链表的头节点
    // 两两交换相邻节点，返回交换后的链表头
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:3,next:{val:4,next:null}}}}]
    expected: {val:2,next:{val:1,next:{val:4,next:{val:3,next:null}}}}
  - input: [null]
    expected: null
  - input: [{val:1,next:null}]
    expected: {val:1,next:null}
---

## 问题理解

**目标**：将链表中每两个相邻节点互换位置（不只是换值，要换节点本身）。

```
输入: 1 → 2 → 3 → 4 → null
输出: 2 → 1 → 4 → 3 → null

注意: 不是交换 val（太简单了），而是交换节点引用（改变 next 指针）
```

**约束**：不能只修改节点值，必须实际交换节点。

## 思路拆解

### 解法一：迭代 + Dummy 头 ⭐ 推荐

**核心思路**：维护三个指针 `prev`（前一对的尾）、`first`（当前对的第一个）、`second`（当前对的第二个）。每次操作改变三步指针。

```
演示（dummy → 1 → 2 → 3 → 4）：

初始: prev = dummy
      first = 1, second = 2

第1轮: prev → 1 → 2 → 3 → 4
       操作:
       1) first.next = second.next  →  1 → 3 → 4
       2) second.next = first       →  2 → 1 → 3 → 4
       3) prev.next = second        →  dummy → 2 → 1 → 3 → 4
       
       更新: prev = first (=1), first = 3, second = 4

第2轮: prev(1) → first(3) → second(4)
       操作:
       1) first.next = second.next  →  3 → null
       2) second.next = first       →  4 → 3
       3) prev.next = second        →  2 → 1 → 4 → 3
       
       更新: prev = first, first = null → 循环结束

结果: 2 → 1 → 4 → 3
```

```javascript
function swapPairs(head) {
    const dummy = new ListNode(0);
    dummy.next = head;
    let prev = dummy;

    while (prev.next !== null && prev.next.next !== null) {
        const first = prev.next;       // 当前对的第一个
        const second = first.next;     // 当前对的第二个

        // 三步重连
        first.next = second.next;      // 1
        second.next = first;           // 2
        prev.next = second;            // 3

        // 移动到下一对
        prev = first;
    }

    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(1) |

### 解法二：递归

**思路**：交换前两个节点，剩余部分递归处理。

```javascript
function swapPairs(head) {
    // 终止条件：没有节点或只有一个节点
    if (head === null || head.next === null) {
        return head;
    }

    const first = head;
    const second = head.next;

    // 交换：first 指向后面的递归结果
    first.next = swapPairs(second.next);
    // second 指向 first
    second.next = first;

    return second; // second 成为新的头
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) — 递归栈 |

## 易错点

### 错误 1：指针操作顺序错误

```javascript
// 错误！先把 prev.next 改了，后面就找不到 first 了
prev.next = second;      // first 丢失了！
first.next = second.next;
second.next = first;
```

正确的顺序：先保存引用，从"后面"往"前面"改。
1. `first.next = second.next`（保存对后面链表的连接）
2. `second.next = first`（反转当前对）
3. `prev.next = second`（把这对接回链表）

### 错误 2：循环条件不完整

```javascript
// 只检查 prev.next，如果只剩一个节点，也进循环
while (prev.next !== null) { ... }
```

如果链表还剩 1 个节点（`prev.next !== null` 但 `prev.next.next === null`），没有东西可交换，应该退出。

正确条件：`prev.next !== null && prev.next.next !== null`

### 错误 3：更新 prev 时写错

```javascript
// 交换后 first 和 second 的位置是：prev → second → first → ...
// 下一对的前驱应该是 first（因为 first 现在是这对的第二个）
prev = first; // 正确
// prev = second; // 错误！second 是这对的第一个，不是下一对的前驱
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 25. K 个一组翻转链表 | 困难 | 两两交换的升级版（K=2 时就是本题） |
| 1721. 交换链表中的节点 | 中等 | 交换特定位置的节点 |
| 92. 反转链表 II | 中等 | 同样是特定区间的指针操作 |
| 328. 奇偶链表 | 中等 | 另一种"两两"分离操作 |
