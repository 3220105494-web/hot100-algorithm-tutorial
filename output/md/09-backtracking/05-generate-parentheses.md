---
id: "generate-parentheses"
title: "括号生成"
difficulty: "medium"
category: "backtracking"
leetcode: 22
tags: ["回溯", "字符串", "动态规划"]
template: |
  function solution(n) {
    // 生成所有由 n 对括号组成的合法组合
  }
testCases:
  - input: [3]
    expected: ["((()))","(()())","(())()","()(())","()()()"]
  - input: [1]
    expected: ["()"]
---

## 问题理解

**输入**：
- `n`: 括号对数，1 ≤ n ≤ 8

**输出**：
- 所有合法的括号组合字符串（长度为 2n），顺序任意

**什么是合法的括号组合？**
1. 左括号 `(` 和右括号 `)` 的数量各为 n
2. 在任何前缀中，右括号数量不能超过左括号数量（即不能出现 `)(` 开头的情况）

**约束**：
- 返回所有合法组合
- 字符串只包含 `(` 和 `)`

**边界条件**：
- `n = 1` 时，只有 `["()"]`
- `n = 0` 不在题目范围

## 思路拆解

### 解法一：回溯（open/close 计数法）⭐ 最优解

**思路**：把构建过程看作一个字符串的填充过程。每个位置有两个选择：放 `(` 或放 `)`。

**选择规则**：
- 放 `(`：只要 `open < n`（还可以放左括号）
- 放 `)`：只要 `close < open`（右括号数不能超过左括号数）

**结束条件**：`path.length === 2n`（即 `open === n && close === n`）

```
决策树（n=2）：
                   ""
                  /
               "("
              /    \
          "(("      "()"
          /           \
      "(()"           "()("
        /               \
    "(())"             "()()"
```

```javascript
function solution(n) {
  const result = [];

  function backtrack(open, close, path) {
    // 结束条件：已经放了 n 对括号
    if (path.length === 2 * n) {
      result.push(path.join(''));
      return;
    }

    // 选择 1：放左括号（前提是还没放够 n 个）
    if (open < n) {
      path.push('(');
      backtrack(open + 1, close, path);
      path.pop();  // 回溯
    }

    // 选择 2：放右括号（前提是右括号数小于左括号数）
    if (close < open) {
      path.push(')');
      backtrack(open, close + 1, path);
      path.pop();  // 回溯
    }
  }

  backtrack(0, 0, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(4^n / sqrt(n)) — 第 n 个卡特兰数，约 O(4^n) |
| 空间 | O(n) — 递归栈深度 + path 长度 |

**使用字符串的简洁版**：

```javascript
function solution(n) {
  const result = [];

  function backtrack(open, close, str) {
    if (str.length === 2 * n) {
      result.push(str);
      return;
    }

    if (open < n) {
      backtrack(open + 1, close, str + '(');
    }

    if (close < open) {
      backtrack(open, close + 1, str + ')');
    }
  }

  backtrack(0, 0, '');
  return result;
}
```

因为字符串在 JavaScript 中不可变，`str + '('` 创建新字符串，所以不需要显式回溯。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(4^n / sqrt(n)) |
| 空间 | O(n) — 递归栈深度 |

### 解法二：DP / 闭合数法

**思路**：利用括号组合的递推性质。对于 n 对括号，最左边的左括号一定有对应的右括号。这对括号把剩余部分分成两块：括号内部有 i 对，括号外部有 n-1-i 对。

```
递推公式：F(n) = "(" + F(i) + ")" + F(n-1-i)，其中 i ∈ [0, n-1]
```

```javascript
function solution(n) {
  // dp[k] 存储 k 对括号的所有合法组合
  const dp = Array.from({ length: n + 1 }, () => []);
  dp[0] = [''];

  for (let k = 1; k <= n; k++) {
    for (let i = 0; i < k; i++) {
      // i 对括号在内部，k-1-i 对括号在外部
      for (const inside of dp[i]) {
        for (const outside of dp[k - 1 - i]) {
          dp[k].push('(' + inside + ')' + outside);
        }
      }
    }
  }

  return dp[n];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(4^n / sqrt(n)) |
| 空间 | O(n × 4^n / sqrt(n)) — 存储所有组合 |

## 易错点

### ❌ 错误 1：用 close < n 而不是 close < open

```javascript
// 错误！条件是 close < n
if (close < n) {
    path.push(')');
    backtrack(open, close + 1, path);
    path.pop();
}
```

当 `n = 3`，如果 `open = 0`，`close = 0`，这时 `close < n` 成立，我们会放一个 `)` 作为第一个字符，产生 `)...` 这样的非法组合。

**修正**：条件必须是 `close < open`。只有左括号比右括号多时，才能放右括号。

### ❌ 错误 2：两个 if 的顺序写反

```javascript
// 潜在问题！先放右括号
if (close < open) {
    path.push(')');  // 如果 open=0, close=0，这个条件不成立，没问题
    ...
}

if (open < n) {
    path.push('(');
    ...
}
```

对于正确性来说，两个 if 的顺序不影响结果（因为条件是互不重叠且都受规则约束）。但习惯上先放左括号更符合直觉。

### ❌ 错误 3：忘记 base case 处理

```javascript
// 错误！path.length === 2n 时也继续递归
function backtrack(open, close, path) {
    // 没有 stop condition！会无限递归
    if (open < n) { ... }
    if (close < open) { ... }
}
```

**修正**：必须在函数开头检查 base case：`if (path.length === 2 * n) { result.push(...); return; }`。

### ❌ 错误 4：使用数组但没有正确回溯

```javascript
if (open < n) {
    path.push('(');
    backtrack(open + 1, close, path);
    // 忘记 path.pop()！
}
```

**修正**：每次 push 后必须对应一个 pop。或者使用字符串传参方式避开这个问题。

## 同类题拓展

- **生成所有可能的满二叉树**：类似递归结构，每个节点要么没有子节点要么有两个子节点
- **不同的二叉搜索树 II**：类似的卡特兰数生成问题
- **有效括号的最长长度**（第3章）：不需要生成组合，而是求长度
