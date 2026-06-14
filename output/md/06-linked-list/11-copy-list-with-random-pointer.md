---
id: "copy-list-with-random-pointer"
title: "随机链表的复制"
difficulty: "medium"
category: "linked-list"
leetcode: 138
tags: ["链表", "哈希表", "原地算法"]
template: |
  function copyRandomList(head) {
    // head 是链表头节点，每个节点有 val, next, random 三个属性
    // 返回深拷贝后的链表头节点
  }
testCases:
  - input: [{val:7,next:...,random:null}]  // 复杂链表结构
    expected: "deep copy with same structure"
  - input: [null]
    expected: null
---

## 问题理解

**节点结构**：
```javascript
function Node(val, next, random) {
    this.val = val;
    this.next = next;
    this.random = random; // 指向链表中任意节点或 null
}
```

**挑战**：在拷贝节点时，`random` 指针可能指向**还没被创建的**节点。因为新链表是逐步构建的，当创建节点 A' 时，A'.random 可能指向 B'，但 B' 可能还没被创建。

```
原链表:
   A → B → C → null
   ↓    ↓    ↓
   C    A    B

A.random = C, B.random = A, C.random = B
```

## 思路拆解

### 解法一：HashMap 建立新旧节点映射 ⭐ 最直观

**思路**：用两次遍历。

**第一遍**：创建所有新节点，用 HashMap 记录 `原节点 → 新节点` 的映射。
**第二遍**：根据映射设置所有 `next` 和 `random` 指针。

```
第一步 — 创建映射:
  原 A → 新 A'
  原 B → 新 B'
  原 C → 新 C'

第二步 — 设置指针:
  新 A'.next = map.get(原 A.next)   = map.get(B) = B'
  新 A'.random = map.get(原 A.random) = map.get(C) = C'
  ...
```

```javascript
function copyRandomList(head) {
    if (!head) return null;

    const map = new Map(); // 原节点 → 新节点

    // 第一遍：创建所有新节点（只设 val，不设 next/random）
    let curr = head;
    while (curr) {
        map.set(curr, new Node(curr.val));
        curr = curr.next;
    }

    // 第二遍：设置 next 和 random 指针
    curr = head;
    while (curr) {
        const newNode = map.get(curr);
        newNode.next = map.get(curr.next) || null;     // curr.next 可能为 null
        newNode.random = map.get(curr.random) || null;  // curr.random 可能为 null
        curr = curr.next;
    }

    return map.get(head);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 两次遍历 |
| 空间 | O(n) — HashMap |

### 解法二：节点交错插入法 ⭐ O(1) 空间

**思路**：将新节点插入到原节点旁边，形成"交织链"。利用这种交织关系来设置 random 指针，最后再分离两条链。

**三步走**：

**步骤 1** — 交错插入：在每个原节点后面插入它的拷贝。
```
原: A → B → C → null
后: A → A' → B → B' → C → C' → null
```

**步骤 2** — 设置 random：`A'.random = A.random.next`（因为 A.random 的拷贝就在 A.random 的后面）
```
A.random = C，所以 A'.random = C.next = C'
```

**步骤 3** — 分离：将交织链拆成原链表和新链表。

```
演示:

输入: A(7) → B(13) → C(11) → D(10) → E(1)
      random: A→null, B→A, C→E, D→C, E→A

步骤1 — 插入拷贝:
  A → A' → B → B' → C → C' → D → D' → E → E'

步骤2 — 设置 random (以 B' 为例):
  B.random = A, 所以 B'.random = A.next = A' ✓

步骤3 — 分离:
  原链: A → B → C → D → E
  新链: A' → B' → C' → D' → E'
```

```javascript
function copyRandomList(head) {
    if (!head) return null;

    // 步骤 1: 在每个原节点后插入拷贝节点
    let curr = head;
    while (curr) {
        const copy = new Node(curr.val);
        copy.next = curr.next;
        curr.next = copy;
        curr = copy.next;
    }
    // 此时: A → A' → B → B' → C → C' → ...

    // 步骤 2: 设置 random 指针
    curr = head;
    while (curr) {
        const copy = curr.next;
        // curr.random.next 就是 curr.random 的拷贝
        copy.random = curr.random ? curr.random.next : null;
        curr = copy.next; // 跳到下一个原节点
    }

    // 步骤 3: 分离两条链
    const newHead = head.next; // 拷贝链的头
    curr = head;
    while (curr) {
        const copy = curr.next;
        curr.next = copy.next;           // 恢复原链
        copy.next = copy.next ? copy.next.next : null; // 连接拷贝链
        curr = curr.next;
    }

    return newHead;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 三次遍历 |
| 空间 | O(1) — 不需要额外数据结构 |

### 两种解法对比

| 维度 | HashMap | 交错插入 |
|------|---------|----------|
| 空间 | O(n) | O(1) |
| 代码复杂度 | 简单 | 一般 |
| 面试推荐 | 先写 HashMap 版 | 再优化到 O(1) |

## 易错点

### 错误 1：HashMap 的键冲突

```javascript
// 如果两个不同节点的 val 相同，Map 的 key 就不能用 val
// 必须用节点引用本身作为 key（因为不同节点是不同的对象）
map.set(curr.val, newNode); // 错误！
map.set(curr, newNode);     // 正确！
```

### 错误 2：random 为 null 时没有处理

```javascript
// curr.random 可能为 null，需要处理
newNode.random = map.get(curr.random); // null 作为 key 会返回 undefined
```

**修正**：`newNode.random = curr.random ? map.get(curr.random) : null;`

### 错误 3：交错插入法分离链表时顺序错误

分离时必须先从原链中把拷贝节点抽出来，再连接到拷贝链。如果在改 `curr.next` 之前就访问了 `copy.next.next`，可能拿到错误的值。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 133. 克隆图 | 中等 | 图的深拷贝，同样需要映射旧节点→新节点 |
| 1485. 克隆含随机指针的二叉树 | 中等 | 变体数据结构 |
| 328. 奇偶链表 | 中等 | 类似的"分离交织链"操作 |
| 1490. 克隆 N 叉树 | 中等 | N 叉树深拷贝 |
