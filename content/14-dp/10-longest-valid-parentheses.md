---
id: "longest-valid-parentheses"
title: "最长有效括号"
difficulty: "hard"
category: "dp"
leetcode: 32
tags: ["动态规划", "栈", "字符串"]
template: |
  function solution(s) {
    // s: 只包含 '(' 和 ')' 的字符串
    // 返回最长有效括号子串的长度
  }
testCases:
  - input: ["(()"]
    expected: 2
  - input: [")()())"]
    expected: 4
  - input: [""]
    expected: 0
---

## 问题理解

**输入**：
- `s`: 只包含 `(` 和 `)` 的字符串

**输出**：
- 最长有效括号子串的长度

**有效括号定义**：
- `()` 是有效的
- `(A)` 是有效的（A 是有效括号串）
- `AB` 是有效的（A 和 B 都是有效括号串）

**约束**：
- 子串必须连续

**边界条件**：
- 空字符串 → 0
- 全 `(` 或全 `)` → 0
- 只有一对括号 → 2

## 思路拆解

### 解法一：动态规划 ⭐ 最系统

**状态定义**：`dp[i]` 表示以 `s[i]` 结尾的最长有效括号子串的长度。

**转移方程**：

情况 1：`s[i] = '('` → `dp[i] = 0`（以左括号结尾不可能是有效的）

情况 2：`s[i] = ')'`，看 `s[i-1]`：
- **子情况 2a**：`s[i-1] = '('`（形如 `...()`）
  `dp[i] = dp[i-2] + 2`（当前这对括号 + 前面的有效子串）

- **子情况 2b**：`s[i-1] = ')'`（形如 `...))`）
  需要找到与当前 `)` 匹配的 `(`。如果 `s[i - dp[i-1] - 1] = '('`：
  `dp[i] = dp[i-1] + 2 + dp[i - dp[i-1] - 2]`
  （内部有效子串 + 当前这对 + 更前面的有效子串）

```javascript
function solution(s) {
  const n = s.length;
  if (n < 2) return 0;

  const dp = new Array(n).fill(0);
  let maxLen = 0;

  for (let i = 1; i < n; i++) {
    if (s[i] === ')') {
      if (s[i - 1] === '(') {
        // 情况：...()
        dp[i] = (i >= 2 ? dp[i - 2] : 0) + 2;
      } else if (i - dp[i - 1] - 1 >= 0 && s[i - dp[i - 1] - 1] === '(') {
        // 情况：...))
        dp[i] = dp[i - 1] + 2 + (i - dp[i - 1] - 2 >= 0 ? dp[i - dp[i - 1] - 2] : 0);
      }

      maxLen = Math.max(maxLen, dp[i]);
    }
  }

  return maxLen;
}
```

**逐步示例**：`s = ")()())"`

| i | s[i] | 条件 | dp[i] | 解释 |
|---|------|------|-------|------|
| 0 | ) | — | 0 | |
| 1 | ( | — | 0 | 以 '(' 结尾 |
| 2 | ) | s[1]='(' | dp[0]+2=2 | "()" |
| 3 | ( | — | 0 | |
| 4 | ) | s[3]='(' | dp[2]+2=4 | "()()" |
| 5 | ) | s[4]=')' → 找到 s[1]='(' | dp[4]+2+dp[0]=4 | "()(())"? 不对 |

等等，对于 s = ")()())"：
- i=2: dp[2] = 2 ("()" at index 1-2)
- i=4: s[3]='(' → dp[4] = dp[2]+2 = 4 ("()()" at index 1-4)
- i=5: s[4]=')' → i-dp[4]-1 = 5-4-1 = 0, s[0]=')'≠'(' → dp[5]=0

结果 maxLen=4 ✓

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(n) — dp 数组 |

### 解法二：栈

**思路**：栈底始终保留"最后一个没有被匹配的右括号的下标"（哨兵）。

```javascript
function solution(s) {
  const stack = [-1]; // 哨兵：最后一个未匹配的右括号下标
  let maxLen = 0;

  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop(); // 匹配一个 '('
      if (stack.length === 0) {
        stack.push(i); // 新的哨兵
      } else {
        maxLen = Math.max(maxLen, i - stack[stack.length - 1]);
      }
    }
  }

  return maxLen;
}
```

| 复杂度（栈） | 值 |
|--------|-----|
| 时间 | O(n) |
| 空间 | O(n) |

### 解法三：两遍扫描（O(1) 空间）

```javascript
function solution(s) {
  let left = 0, right = 0, maxLen = 0;

  // 从左到右
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') left++;
    else right++;

    if (left === right) {
      maxLen = Math.max(maxLen, 2 * right);
    } else if (right > left) {
      left = right = 0; // 重置
    }
  }

  // 从右到左
  left = right = 0;
  for (let i = s.length - 1; i >= 0; i--) {
    if (s[i] === '(') left++;
    else right++;

    if (left === right) {
      maxLen = Math.max(maxLen, 2 * left);
    } else if (left > right) {
      left = right = 0;
    }
  }

  return maxLen;
}
```

时间复杂度 O(n)，空间复杂度 O(1)。

## 易错点

### ❌ 错误 1：DP 越界检查遗漏

```javascript
// 在所有访问 s[i-dp[i-1]-1] 和 dp[i-dp[i-1]-2] 的地方都需要检查边界
if (i - dp[i - 1] - 1 >= 0 && s[i - dp[i - 1] - 1] === '(') {
  dp[i] = dp[i - 1] + 2;
  if (i - dp[i - 1] - 2 >= 0) {
    dp[i] += dp[i - dp[i - 1] - 2]; // 加上更前面的有效子串
  }
}
```

### ❌ 错误 2：栈解法忘记哨兵

```javascript
// 错误：栈为空时直接 push(i)
if (stack.length === 0) {
  stack.push(i);
}
```

哨兵 `-1` 是关键——它代表"最后一个没有被匹配的位置"，使得 `i - stack.top()` 能计算出有效子串长度。

### ❌ 错误 3：两遍扫描中 left/right 重置条件

```javascript
// 从左到右：right > left 时重置（右括号太多）
// 从右到左：left > right 时重置（左括号太多）
// 方向不同，重置条件也不同
```

## 同类题拓展

- **有效的括号**（基础题）：判断整个字符串是否有效
- **最长有效括号子串**：本题
- **括号生成**：回溯生成所有有效括号组合
- **删除无效的括号**：BFS + 去重
