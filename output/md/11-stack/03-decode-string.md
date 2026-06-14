---
id: "decode-string"
title: "字符串解码"
difficulty: "medium"
category: "stack"
leetcode: 394
tags: ["栈", "字符串", "递归"]
template: |
  function solution(s) {
    // 解码字符串 s，格式为 k[encoded_string]
    // k 是正整数，encoded_string 可能包含嵌套
    // 返回解码后的字符串
  }
testCases:
  - input: ["3[a]2[bc]"]
    expected: "aaabcbc"
  - input: ["3[a2[c]]"]
    expected: "accaccacc"
  - input: ["2[abc]3[cd]ef"]
    expected: "abcabccdcdcdef"
---

## 问题理解

**输入**：
- `s`: 编码后的字符串，格式为 `k[encoded_string]`
- `k` 是正整数（可能多位数，如 `12[a]`）
- `encoded_string` 是字母或嵌套的编码结构

**输出**：
- 解码后的字符串

**约束**：
- `1 ≤ s.length ≤ 30`
- 保证输入格式始终有效
- 方括号总是成对出现

**边界条件**：
- 存在不嵌套在方括号内的字符（直接拼接）
- 数字可能是多位数（如 `12[a]`）
- 可能出现多层嵌套（如 `3[a2[c]]`）

**示例拆解**：
- `"3[a]2[bc]"`：`a` 重复 3 次 + `bc` 重复 2 次 = `"aaabcbc"`
- `"3[a2[c]]"`：先算内层 `2[c]` = `"cc"`，然后 `a` + `"cc"` = `"acc"`，重复 3 次 = `"accaccacc"`
- `"2[abc]3[cd]ef"`：`abc` 重复 2 次 + `cd` 重复 3 次 + `ef` = `"abcabccdcdcdef"`

## 思路拆解

### 解法一：双栈（countStack + stringStack）⭐ 最优解

**核心思想**：遇到 `[` 时保存当前状态，遇到 `]` 时恢复状态并拼接。

1. 遍历字符串的每个字符，用两个辅助栈：
   - `countStack`：存储每层 `[` 前面的数字 k
   - `stringStack`：存储每层 `[` 之前的已构建字符串
2. 维护两个变量：`currentNum`（当前数字）和 `currentStr`（当前字符串）
3. 四种字符的处理逻辑：
   - **数字**：累积到 `currentNum`（处理多位数）
   - **`[`**：将 `currentNum` 压入 `countStack`，将 `currentStr` 压入 `stringStack`，然后**重置** `currentNum` 和 `currentStr`
   - **`]`**：弹出 `countStack` 栈顶得到重复次数，用 `repeat()` 重复当前 `currentStr`，再弹出 `stringStack` 栈顶作为前缀拼接
   - **字母**：直接拼接到 `currentStr`

```javascript
function solution(s) {
  const countStack = [];
  const stringStack = [];
  let currentNum = 0;
  let currentStr = '';

  for (let i = 0; i < s.length; i++) {
    const c = s[i];

    if (c >= '0' && c <= '9') {
      // 累积数字（处理多位数）
      currentNum = currentNum * 10 + Number(c);
    } else if (c === '[') {
      // 保存当前状态，进入下一层
      countStack.push(currentNum);
      stringStack.push(currentStr);
      currentNum = 0;
      currentStr = '';
    } else if (c === ']') {
      // 回到上一层，拼接结果
      const repeatTimes = countStack.pop();
      const prevStr = stringStack.pop();
      currentStr = prevStr + currentStr.repeat(repeatTimes);
    } else {
      // 普通字母
      currentStr += c;
    }
  }

  return currentStr;
}
```

**执行过程演示**（输入 `"3[a2[c]]"`）：

| 索引 | 字符 | currentNum | currentStr | countStack | stringStack | 说明 |
|------|------|------------|------------|------------|-------------|------|
| 0 | `3` | 3 | `""` | `[]` | `[]` | 累积数字 |
| 1 | `[` | 0 | `""` | `[3]` | `[""]` | 保存状态 |
| 2 | `a` | 0 | `"a"` | `[3]` | `[""]` | 拼接字母 |
| 3 | `2` | 2 | `"a"` | `[3]` | `[""]` | 累积数字 |
| 4 | `[` | 0 | `""` | `[3, 2]` | `["", "a"]` | 保存状态 |
| 5 | `c` | 0 | `"c"` | `[3, 2]` | `["", "a"]` | 拼接字母 |
| 6 | `]` | 0 | `"acc"` | `[3]` | `[""]` | 恢复：`"a" + "c"*2` |
| 7 | `]` | 0 | `"accaccacc"` | `[]` | `[]` | 恢复：`"" + "acc"*3` |

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n * maxK) — n 为输入长度，实际取决于最终输出长度 |
| 空间 | O(n) — 栈深度取决于嵌套层数 |

### 解法二：递归

**思路**：当遇到 `[` 时递归进入内层解码，遇到 `]` 时返回。

```javascript
function solution(s) {
  let i = 0;

  function decode() {
    let result = '';
    let num = 0;

    while (i < s.length) {
      const c = s[i];
      i++;

      if (c >= '0' && c <= '9') {
        num = num * 10 + Number(c);
      } else if (c === '[') {
        const inner = decode();
        result += inner.repeat(num);
        num = 0;
      } else if (c === ']') {
        break;
      } else {
        result += c;
      }
    }

    return result;
  }

  return decode();
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n * maxK) — 同解法一 |
| 空间 | O(n) — 递归调用栈深度 |

递归写法更简洁，但理解难度略高。双栈解法更直观，也更容易扩展。

## 易错点

### ❌ 错误 1：不能处理多位数

```javascript
// 错误！直接把数字字符转为数字，12 被当成 1 和 2 两次处理
if (c >= '0' && c <= '9') {
  countStack.push(Number(c));
}
```

当输入 `"12[a]"` 时，错误解法会先 push `1`，再 push `2`，导致 `a` 只重复 2 次而不是 12 次。

**修正**：使用 `currentNum = currentNum * 10 + Number(c)` 累积完整的数字。

### ❌ 错误 2：`]` 处理时忘记加前缀

```javascript
// 错误！repeat 后没有拼接上层字符串
} else if (c === ']') {
  const times = countStack.pop();
  currentStr = currentStr.repeat(times);
  // 忘记弹出 stringStack 并拼接前缀！
}
```

当输入 `"3[a2[c]]"` 处理内层 `]` 时，`currentStr` 是 `"c"`，重复 2 次后变成 `"cc"`，但如果忘记拼接 `stringStack` 中保存的 `"a"`，结果就变成了 `"cc"` 而不是 `"acc"`。

**修正**：`currentStr = stringStack.pop() + currentStr.repeat(times);`

### ❌ 错误 3：遇到 `[` 时忘记重置 currentStr

```javascript
// 错误！进入内层时 currentStr 还保留着外层的内容
} else if (c === '[') {
  countStack.push(currentNum);
  stringStack.push(currentStr);
  currentNum = 0;
  // 忘记 currentStr = '';
}
```

当处理 `"3[a2[c]]"` 的第二个 `[` 时，如果 `currentStr` 不重置，内层的 `"c"` 会错误地拼接在外层 `"a"` 后面。

**修正**：遇到 `[` 时同时重置 `currentNum = 0` 和 `currentStr = ''`。

## 同类题拓展

- **基本计算器**（LeetCode 224/227）：处理带括号的表达式求值，同样用栈处理嵌套
- **迷你语法分析器**（LeetCode 385）：解析嵌套列表结构
- **原子计数**（LeetCode 726）：`"Mg(OH)2"` → `"H2MgO2"`，嵌套括号加倍数
