---
id: "valid-parentheses"
title: "有效的括号"
difficulty: "easy"
category: "stack"
leetcode: 20
tags: ["栈", "字符串"]
template: |
  function solution(s) {
    // 判断字符串 s（只包含 '()[]{}'）是否为有效的括号组合
    // 返回 true 或 false
  }
testCases:
  - input: ["()"]
    expected: true
  - input: ["()[]{}"]
    expected: true
  - input: ["(]"]
    expected: false
  - input: ["([)]"]
    expected: false
  - input: ["{[]}"]
    expected: true
---

## 问题理解

**输入**：
- `s`: 只包含 `'('`, `')'`, `'{'`, `'}'`, `'['`, `']'` 的字符串

**输出**：
- `true` 或 `false`，表示括号组合是否有效

**有效括号的定义**：
1. 左括号必须用相同类型的右括号闭合
2. 左括号必须以正确的顺序闭合
3. 每个右括号必须匹配一个对应的左括号

**约束**：
- `1 ≤ s.length ≤ 10⁴`

**边界条件**：
- 空字符串视为有效（但题目约束长度 ≥ 1）
- 单个字符必然无效
- 奇数长度必然无效

## 思路拆解

### 解法一：栈匹配 ⭐ 最优解

**思路**：
1. 创建右括号到左括号的映射 Map：`')' → '('`, `']' → '['`, `'}' → '{'`
2. 遍历字符串的每个字符：
   - 如果是左括号（不在映射中）→ 直接入栈
   - 如果是右括号（在映射中）→ 检查栈顶是否匹配：
     - 栈为空 → 无效（没有对应的左括号）
     - 栈顶元素不等于映射值 → 无效（类型不匹配）
     - 匹配成功 → 弹出栈顶
3. 遍历结束后，栈为空才表示所有括号正确闭合

```javascript
function solution(s) {
  const map = {
    ')': '(',
    ']': '[',
    '}': '{'
  };
  const stack = [];

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (!map[c]) {
      // c 是左括号，入栈
      stack.push(c);
    } else {
      // c 是右括号，检查栈顶
      if (stack.length === 0 || stack.pop() !== map[c]) {
        return false;
      }
    }
  }

  return stack.length === 0;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 遍历一次字符串 |
| 空间 | O(n) — 最坏情况全是左括号，栈存 n 个元素 |

### 解法二：字符串替换（概念性解法）

**思路**：反复将 `"()"`, `"[]"`, `"{}"` 替换为空字符串，如果最终字符串为空则有效。

这是一种直观但低效的方法，仅帮助理解，不推荐实际使用。

```javascript
function solution(s) {
  while (s.includes('()') || s.includes('[]') || s.includes('{}')) {
    s = s.replace('()', '');
    s = s.replace('[]', '');
    s = s.replace('{}', '');
  }
  return s.length === 0;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 每次 replace 需要扫描整个字符串 |
| 空间 | O(n) — 每次 replace 产生新字符串 |

该解法在极端嵌套情况（如 `"((...))"`）下性能很差。

## 易错点

### ❌ 错误 1：使用左括号到右括号的映射

```javascript
// 错误！用左括号查右括号
const map = { '(': ')', '[': ']', '{': '}' };

for (const c of s) {
  if (map[c]) {
    stack.push(c);  // 只存左括号本身，不知道找哪个右括号
  } else {
    // 右括号来了，无法判断栈顶和谁匹配
  }
}
```

应该使用**右括号到左括号**的映射，这样遇到右括号时可以立即知道它期望匹配的左括号是什么。

### ❌ 错误 2：pop 之前没检查栈是否为空

```javascript
// 错误！栈为空时直接 pop 返回 undefined
} else {
  if (stack.pop() !== map[c]) {
    return false;
  }
}
```

当输入为 `"]"` 时，栈为空，`stack.pop()` 返回 `undefined`，`undefined !== map[']']` 为 `true`，虽然返回 `false`，但逻辑上依赖了 `undefined` 的行为。更严重的是，这会吞掉错误原因——我们应该先明确判断栈为空再处理。

**修正**：
```javascript
} else {
  if (stack.length === 0 || stack.pop() !== map[c]) {
    return false;
  }
}
```

### ❌ 错误 3：遍历结束后忘记检查栈是否为空

```javascript
// 错误！直接返回 true，忽略了未闭合的左括号
function solution(s) {
  // ... 处理逻辑 ...
  return true; // 当 s = "((" 时错误返回 true
}
```

当输入为 `"(("` 时，左括号全部入栈，永远不会触发 `return false`，但最终栈不为空，说明有未闭合的括号。必须返回 `stack.length === 0`。

## 同类题拓展

- **最长有效括号**（第4章）：求最长有效括号子串的长度，结合 DP 或栈
- **删除字符串中的所有相邻重复项**（本章测验）：栈的相邻消除模式
- **简化路径**：用栈解析 Unix 路径中的 `..` 和 `.`
