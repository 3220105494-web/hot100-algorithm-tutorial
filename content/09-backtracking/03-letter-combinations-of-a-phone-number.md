---
id: "letter-combinations-of-a-phone-number"
title: "电话号码的字母组合"
difficulty: "medium"
category: "backtracking"
leetcode: 17
tags: ["回溯", "字符串", "BFS"]
template: |
  function solution(digits) {
    // 返回 digits 表示的所有可能的字母组合
    // digits 是包含 2-9 的字符串
  }
testCases:
  - input: ["23"]
    expected: ["ad","ae","af","bd","be","bf","cd","ce","cf"]
  - input: [""]
    expected: []
  - input: ["2"]
    expected: ["a","b","c"]
---

## 问题理解

**输入**：
- `digits`: 包含数字 `2-9` 的字符串，长度 0 ≤ n ≤ 4

**输出**：
- 所有可能的字母组合，顺序任意

**电话键盘映射**：
```
2 → "abc"    3 → "def"     4 → "ghi"
5 → "jkl"    6 → "mno"     7 → "pqrs"
8 → "tuv"    9 → "wxyz"
```

**约束**：
- 每个数字对应 3-4 个字母
- 组合长度等于 digits 长度
- digits 可能为空字符串

**边界条件**：
- `digits === ""` 时，返回 `[]`（不是 `[""]`）
- `digits.length === 1` 时，返回该数字对应的所有单个字母

## 思路拆解

### 解法一：回溯（按索引逐位选择）⭐ 最优解

**思路**：对于 digits 的每一位，从该数字对应的字母集合中选择一个字母加入 path。

用一个 map 建立数字到字母的映射。从索引 0 开始，对每一位尝试它对应的所有字母。

```
决策树（digits = "23"）：
                 ""
          /      |      \
        a        b        c       ← 位 0 对应 "2"
       /|\      /|\      /|\
      d e f    d e f    d e f     ← 位 1 对应 "3"
      ↓ ↓ ↓    ↓ ↓ ↓    ↓ ↓ ↓
     ad ae af bd be bf cd ce cf
```

```javascript
function solution(digits) {
  if (digits.length === 0) return [];

  const map = {
    '2': 'abc', '3': 'def',  '4': 'ghi',
    '5': 'jkl', '6': 'mno',  '7': 'pqrs',
    '8': 'tuv', '9': 'wxyz'
  };

  const result = [];

  function backtrack(index, path) {
    // 结束条件：已经为每一位选了字母
    if (index === digits.length) {
      result.push(path.join(''));
      return;
    }

    // 当前数字对应的所有字母
    const letters = map[digits[index]];

    for (const ch of letters) {
      path.push(ch);                    // 选择
      backtrack(index + 1, path);       // 递归下一位
      path.pop();                       // 撤销
    }
  }

  backtrack(0, []);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(3^n × 4^m)，其中 n 为对应 3 个字母的数字数，m 为对应 4 个字母的数字数 |
| 空间 | O(k)，k 为 digits 长度（递归栈深度 + path 长度） |

### 解法二：迭代 BFS / 队列法

**思路**：从一个空字符串出发，每次处理一个数字，把队列中所有已有的组合弹出来，分别追加新数字对应的每个字母，再放回队列。

```javascript
function solution(digits) {
  if (digits.length === 0) return [];

  const map = {
    '2': 'abc', '3': 'def',  '4': 'ghi',
    '5': 'jkl', '6': 'mno',  '7': 'pqrs',
    '8': 'tuv', '9': 'wxyz'
  };

  // 初始队列，只包含一个空字符串
  let queue = [''];

  for (const digit of digits) {
    const letters = map[digit];
    const nextQueue = [];

    for (const combo of queue) {
      for (const ch of letters) {
        nextQueue.push(combo + ch);
      }
    }

    queue = nextQueue;
  }

  return queue;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(3^n × 4^m) |
| 空间 | O(3^n × 4^m) — 队列中同时存储所有中间组合 |

## 易错点

### ❌ 错误 1：空 digits 返回 [""]

```javascript
// 错误！digits 为空时
function solution(digits) {
    const result = [];
    if (digits.length === 0) {
        result.push('');  // 错误！应该返回 []
        return result;
    }
}
```

根据题意，`digits = ""` 时应该返回 `[]`。返回 `[""]` 在大多数判题平台上会判错。

**修正**：`if (digits.length === 0) return [];`

### ❌ 错误 2：用 path 是字符串，但忘记回溯

```javascript
// 错误！path 是字符串，但操作方式不一致
function backtrack(index, path) {
    if (index === digits.length) {
        result.push(path);
        return;
    }
    for (const ch of map[digits[index]]) {
        path += ch;           // 产生了新的字符串（JS 中字符串不可变）
        backtrack(index + 1, path);
        // 没有回溯！但因为是字符串不可变，实际上没问题...吗？
        // 然而 path 已经变了，下面的循环中 path 会携带上一次的 ch
    }
}
```

**修正**：要么用数组 `path.push/pop`（明确回溯），要么传 `path + ch` 直接传给递归调用（不修改原变量）。

```javascript
// 推荐写法：直接传新字符串
backtrack(index + 1, path + ch);
```

### ❌ 错误 3：索引控制错误

```javascript
// 错误！用 i 而不用 index
for (let i = 0; i < digits.length; i++) {
    // 每次都从 digits[0] 开始选，而不是逐位深入
}
```

回溯中应该用 `index` 参数来控制当前处理到第几位数字。如果在函数内部用 `for (let i = 0; i < digits.length; i++)`，会产生错误的组合。

**修正**：函数签名用 `(index, path)`，递归时传 `index + 1`。

## 同类题拓展

- **括号生成**（本章第5题）：每个位置有两个选择 '(' 或 ')'，本质也是回溯
- **单词拆分 II**：在字典中选择单词，类似多选一回溯
