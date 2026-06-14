---
id: "min-stack"
title: "最小栈"
difficulty: "medium"
category: "stack"
leetcode: 155
tags: ["栈", "设计"]
template: |
  class MinStack {
    constructor() {
      // 初始化栈
    }
    push(val) {
      // 将元素 val 推入栈中
    }
    pop() {
      // 移除栈顶元素
    }
    top() {
      // 获取栈顶元素
      return 0;
    }
    getMin() {
      // 获取栈中的最小元素
      return 0;
    }
  }
testCases:
  - input: [["MinStack","push","push","push","getMin","pop","top","getMin"], [[],[-2],[0],[-3],[],[],[],[]]]
    expected: [null,null,null,null,-3,null,0,-2]
---

## 问题理解

**设计一个栈**，支持以下操作，且 `getMin()` 必须在 O(1) 时间内完成：

- `push(val)`：将元素 `val` 推入栈中
- `pop()`：移除栈顶元素
- `top()`：获取栈顶元素的值
- `getMin()`：获取栈中的最小元素

**约束**：
- `-2³¹ ≤ val ≤ 2³¹ - 1`
- `pop`、`top`、`getMin` 操作总是在非空栈上调用
- 最多调用 `3 * 10⁴` 次操作

**关键挑战**：普通栈的 `getMin()` 需要 O(n) 遍历。如何降到 O(1)？

## 思路拆解

### 解法一：双栈（主栈 + 最小栈）⭐ 最优解

**核心思想**：用一个额外的 `minStack` 记录每个状态下的最小值。

- `stack` 存储所有元素
- `minStack` 存储对应状态下栈中的最小值
- 每次 `push` 时，`minStack` 也 push 当前 val 与 minStack 栈顶的较小值
- 每次 `pop` 时，两个栈同步弹出

```javascript
class MinStack {
  constructor() {
    this.stack = [];
    this.minStack = [];
  }

  push(val) {
    this.stack.push(val);
    if (this.minStack.length === 0) {
      this.minStack.push(val);
    } else {
      this.minStack.push(Math.min(val, this.minStack.at(-1)));
    }
  }

  pop() {
    this.stack.pop();
    this.minStack.pop();
  }

  top() {
    return this.stack.at(-1);
  }

  getMin() {
    return this.minStack.at(-1);
  }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | 所有操作 O(1) |
| 空间 | O(n) — 两个栈各存 n 个元素 |

**工作原理演示**：

```
操作        stack          minStack
push(-2)    [-2]           [-2]
push(0)     [-2, 0]        [-2, -2]    ← min(-2, 0) = -2
push(-3)    [-2, 0, -3]    [-2, -2, -3]
getMin()    → -3
pop()       [-2, 0]        [-2, -2]    ← 同步弹出，最小值恢复
top()       → 0
getMin()    → -2
```

### 解法二：单栈存 {val, min} 对象

**思路**：每个栈元素是一个对象 `{val, currentMin}`，`currentMin` 记录截至该元素入栈时的最小值。

```javascript
class MinStack {
  constructor() {
    this.stack = [];
  }

  push(val) {
    const min = this.stack.length === 0
      ? val
      : Math.min(val, this.stack.at(-1).currentMin);
    this.stack.push({ val, currentMin: min });
  }

  pop() {
    this.stack.pop();
  }

  top() {
    return this.stack.at(-1).val;
  }

  getMin() {
    return this.stack.at(-1).currentMin;
  }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | 所有操作 O(1) |
| 空间 | O(n) — 单栈存对象，实际上和双栈空间相同（每个元素都附带一个最小值字段） |

解法二更简洁，但解法一的双栈思想在同类题中更通用（如最大栈、最大频率栈）。

## 易错点

### ❌ 错误 1：只在 getMin 时遍历

```javascript
// 错误！getMin 需要 O(n)，不满足题目要求
getMin() {
  let min = Infinity;
  for (let i = 0; i < this.stack.length; i++) {
    if (this.stack[i] < min) min = this.stack[i];
  }
  return min;
}
```

题目明确要求 `getMin` 必须在 O(1) 时间完成。必须用辅助栈或类似机制。

### ❌ 错误 2：pop 时忘记同步 minStack

```javascript
// 错误！只 pop 了主栈，minStack 没同步
pop() {
  this.stack.pop();
  // 忘记 this.minStack.pop();
}
```

当栈状态为 `stack: [-2, 0, -3]`，`minStack: [-2, -2, -3]`，pop 后如果不同步 minStack，minStack 仍保留 `-3`，但 `-3` 已经不在栈中了。此时再 `getMin()` 会错误地返回 `-3` 而不是 `-2`。

### ❌ 错误 3：push 时 minStack 判空逻辑错误

```javascript
// 错误！用 Infinity 初始化但没处理空栈情况
push(val) {
  this.stack.push(val);
  const currentMin = Math.min(val, this.minStack.at(-1));
  // 当 minStack 为空时，at(-1) 返回 undefined
  // Math.min(val, undefined) → NaN
  this.minStack.push(currentMin);
}
```

**修正**：明确处理 minStack 为空的情况：

```javascript
push(val) {
  this.stack.push(val);
  const currentMin = this.minStack.length === 0
    ? val
    : Math.min(val, this.minStack.at(-1));
  this.minStack.push(currentMin);
}
```

## 同类题拓展

- **最大栈**：支持 `getMax()`，思路完全相同，把 `Math.min` 换成 `Math.max`
- **最大频率栈**（LeetCode 895）：每次 pop 弹出出现频率最高的元素，需要栈 + 哈希表的组合
- **带删除操作的最小栈**：支持删除任意元素（非栈顶），需要惰性删除技巧
