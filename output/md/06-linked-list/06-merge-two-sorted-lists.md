---
id: "merge-two-sorted-lists"
title: "合并两个有序链表"
difficulty: "easy"
category: "linked-list"
leetcode: 21
tags: ["链表", "双指针", "归并"]
template: |
  function mergeTwoLists(list1, list2) {
    // list1, list2 是分别递增排序的链表头节点
    // 返回合并后的递增排序链表头节点
  }
testCases:
  - input: [{val:1,next:{val:2,next:{val:4,next:null}}}, {val:1,next:{val:3,next:{val:4,next:null}}}]
    expected: {val:1,next:{val:1,next:{val:2,next:{val:3,next:{val:4,next:{val:4,next:null}}}}}}
  - input: [null, null]
    expected: null
  - input: [null, {val:0,next:null}]
    expected: {val:0,next:null}
---

## 问题理解

**输入**：两个递增排序的链表的头节点 `list1` 和 `list2`。

**输出**：合并后的递增排序链表的头节点。

```
输入: list1 = 1 → 2 → 4
      list2 = 1 → 3 → 4

输出: 1 → 1 → 2 → 3 → 4 → 4
```

## 思路拆解

### 解法一：迭代 + Dummy 头 ⭐ 标准解

**思路**：用 dummy 节点简化操作。维护一个尾指针 `tail` 指向已合并部分的最后一个节点。每次比较 `list1` 和 `list2` 的头节点，将较小的那个接到 `tail` 后面，然后移动对应的头指针。

```
演示过程：

初始: dummy → (空), tail = dummy
      list1 = 1→2→4, list2 = 1→3→4

第1步: 1 ≤ 1 → 选 list1 的 1
       tail.next = 1, list1 = 2→4, tail = 1
       合并: dummy → 1

第2步: 2 > 1 → 选 list2 的 1
       tail.next = 1, list2 = 3→4, tail = 1
       合并: dummy → 1 → 1

第3步: 2 < 3 → 选 list1 的 2
       tail.next = 2, list1 = 4, tail = 2
       合并: dummy → 1 → 1 → 2

第4步: 4 > 3 → 选 list2 的 3
       tail.next = 3, list2 = 4, tail = 3
       合并: dummy → 1 → 1 → 2 → 3

第5步: 4 ≤ 4 → 选 list1 的 4
       tail.next = 4, list1 = null, tail = 4
       合并: dummy → 1 → 1 → 2 → 3 → 4

list1 为 null, 接上 list2 剩余: tail.next = 4
       最终: dummy → 1 → 1 → 2 → 3 → 4 → 4
```

```javascript
function mergeTwoLists(list1, list2) {
    const dummy = new ListNode(0);
    let tail = dummy;

    while (list1 !== null && list2 !== null) {
        if (list1.val <= list2.val) {
            tail.next = list1;
            list1 = list1.next;
        } else {
            tail.next = list2;
            list2 = list2.next;
        }
        tail = tail.next;
    }

    // 接上剩余部分（最多有一个非空）
    tail.next = list1 !== null ? list1 : list2;

    return dummy.next;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) |
| 空间 | O(1) |

### 解法二：递归

**思路**：合并过程具有递归性质——合并两个链表的头，等价于取较小的那个作为新头，然后递归合并剩余部分。

```javascript
function mergeTwoLists(list1, list2) {
    // 终止条件：任意一条链表为空
    if (list1 === null) return list2;
    if (list2 === null) return list1;

    // 取较小的节点做头，递归合并剩余
    if (list1.val <= list2.val) {
        list1.next = mergeTwoLists(list1.next, list2);
        return list1;
    } else {
        list2.next = mergeTwoLists(list1, list2.next);
        return list2;
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) |
| 空间 | O(m + n) — 递归栈 |

**面试推荐**：迭代法更实用（O(1) 空间，不会栈溢出）。

## 易错点

### 错误 1：忘记移动 tail

```javascript
// 错误！tail 没有前进
tail.next = list1;
list1 = list1.next;
// 缺少 tail = tail.next;
```

不移动 tail 的话，每次新节点都会覆盖前一个，最终只保留最后比较的那个节点。

### 错误 2：剩余部分忘记接上

```javascript
// 循环结束后忘记处理剩余链表
return dummy.next;
// 如果 list1 还有剩余，这些节点就丢了
```

循环退出后必定有一条链表还有剩余，必须 `tail.next = list1 || list2`。

### 错误 3：修改了原链表（通常不是问题）

合并过程中确实会修改原链表的 `next` 指针。如果题目要求不能修改原链表，需要用深拷贝。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 23. 合并 K 个升序链表 | 困难 | 两两合并的推广，用堆或分治 |
| 88. 合并两个有序数组 | 简单 | 同样的归并思想，但数组从后往前 |
| 2. 两数相加 | 中等 | 类似的"同时遍历两条链表"模式 |
| 148. 排序链表 | 中等 | 归并排序 = 找中点 + 递归排序 + 合并 |
