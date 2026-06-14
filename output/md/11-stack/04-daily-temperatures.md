---
id: "daily-temperatures"
title: "每日温度"
difficulty: "medium"
category: "stack"
leetcode: 739
tags: ["栈", "数组", "单调栈"]
template: |
  function solution(temperatures) {
    // temperatures 是整数数组，表示每天的温度
    // 返回一个数组，answer[i] 是从第 i 天开始，需要等多少天才能遇到更高的温度
    // 如果之后没有更高的温度，answer[i] = 0
  }
testCases:
  - input: [[73, 74, 75, 71, 69, 72, 76, 73]]
    expected: [1, 1, 4, 2, 1, 1, 0, 0]
  - input: [[30, 40, 50, 60]]
    expected: [1, 1, 1, 0]
---

## 问题理解

**输入**：
- `temperatures`: 整数数组，`temperatures[i]` 表示第 `i` 天的温度

**输出**：
- 数组 `answer`，`answer[i]` 表示从第 `i` 天开始，需要等待多少天才会出现更高的温度
- 如果之后没有更高的温度，`answer[i] = 0`

**约束**：
- `1 ≤ temperatures.length ≤ 10⁵`
- `30 ≤ temperatures[i] ≤ 100`

**示例解读**（`[73, 74, 75, 71, 69, 72, 76, 73]`）：

| 天 | 温度 | 下一个更高温度在哪天 | 等待天数 |
|----|------|---------------------|----------|
| 0 | 73 | 第 1 天 (74) | 1 |
| 1 | 74 | 第 2 天 (75) | 1 |
| 2 | 75 | 第 6 天 (76) | 4 |
| 3 | 71 | 第 5 天 (72) | 2 |
| 4 | 69 | 第 5 天 (72) | 2 |
| 5 | 72 | 第 6 天 (76) | 1 |
| 6 | 76 | 无 | 0 |
| 7 | 73 | 无 | 0 |

## 思路拆解

### 解法一：单调递减栈 ⭐ 最优解

**核心思想**：维护一个从栈底到栈顶**单调递减**的索引栈。当你遇到一个比栈顶温度更高的温度时，栈顶索引的"下一个更高温度"就找到了。

**为什么是单调递减栈？**
- 如果当前温度高，它就是这个"低温等待者"的答案
- 如果当前温度低，说明它也在等待，加入等待队列

**步骤**：
1. 初始化结果数组 `res`，全部填充 `0`
2. 创建空栈 `stack`（存储索引）
3. 遍历每个温度：
   - `while` 栈不空 **且** 当前温度 > 栈顶索引对应的温度：
     - 弹出栈顶 `prevIndex`
     - `res[prevIndex] = i - prevIndex`（当前索引 - 等待起始索引 = 等待天数）
   - 将当前索引 `i` 入栈
4. 遍历结束后，栈中剩余的索引对应的 `res` 保持 `0`（没有更高温度）

```javascript
function solution(temperatures) {
  const n = temperatures.length;
  const res = new Array(n).fill(0);
  const stack = []; // 单调递减栈，存索引

  for (let i = 0; i < n; i++) {
    // 当前温度比栈顶温度高 → 栈顶索引找到了答案
    while (stack.length > 0 && temperatures[i] > temperatures[stack.at(-1)]) {
      const prevIndex = stack.pop();
      res[prevIndex] = i - prevIndex;
    }
    stack.push(i);
  }

  return res;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个元素最多入栈一次、出栈一次 |
| 空间 | O(n) — 栈在最坏情况下存 n 个元素（完全递减的数组） |

**执行过程演示**（输入 `[73, 74, 75, 71, 69, 72, 76, 73]`）：

| i | temp | 和栈顶比较 | 操作 | 出栈结果 | stack 状态 |
|---|------|-----------|------|----------|-----------|
| 0 | 73 | 栈空 | push 0 | — | [0] |
| 1 | 74 | 74 > temps[0]=73 | pop 0, res[0]=1-0=1, push 1 | res[0]=1 | [1] |
| 2 | 75 | 75 > temps[1]=74 | pop 1, res[1]=2-1=1, push 2 | res[1]=1 | [2] |
| 3 | 71 | 71 ≤ temps[2]=75 | push 3 | — | [2, 3] |
| 4 | 69 | 69 ≤ temps[3]=71 | push 4 | — | [2, 3, 4] |
| 5 | 72 | 72 > temps[4]=69 | pop 4, res[4]=5-4=1 | res[4]=1 | [2, 3] |
|   |    | 72 > temps[3]=71 | pop 3, res[3]=5-3=2 | res[3]=2 | [2] |
|   |    | 72 ≤ temps[2]=75 | push 5 | — | [2, 5] |
| 6 | 76 | 76 > temps[5]=72 | pop 5, res[5]=6-5=1 | res[5]=1 | [2] |
|   |    | 76 > temps[2]=75 | pop 2, res[2]=6-2=4 | res[2]=4 | [] |
|   |    | 栈空 | push 6 | — | [6] |
| 7 | 73 | 73 ≤ temps[6]=76 | push 7 | — | [6, 7] |

栈中剩余的 6 和 7 对应 `res[6]=0, res[7]=0`，正确。

### 解法二：暴力双循环（对比参考）

**思路**：对于每一天 `i`，向后扫描找第一个更高温度。

```javascript
function solution(temperatures) {
  const n = temperatures.length;
  const res = new Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (temperatures[j] > temperatures[i]) {
        res[i] = j - i;
        break;
      }
    }
  }

  return res;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 最坏情况数组递减，内循环每次都走到底 |
| 空间 | O(1) — 除结果数组外无额外空间 |

该解法在 `n = 10⁵` 时会超时。单调栈是唯一的实用解法。

## 易错点

### ❌ 错误 1：栈中存值而不是索引

```javascript
// 错误！存的是温度值，无法计算距离
while (stack.length > 0 && temperatures[i] > stack.at(-1)) {
  stack.pop();
  res[???] = ??? // 不知道这个温度对应哪个位置
}
```

如果栈中只存温度值，你只能知道"之前有一个 71 度的天"，但不知道它是第几天，也就无法计算等待天数 `i - prevIndex`。

**修正**：栈中始终存储索引，通过索引访问温度。

### ❌ 错误 2：while 用 if 代替

```javascript
// 错误！只处理了一个元素就停止
if (stack.length > 0 && temperatures[i] > temperatures[stack.at(-1)]) {
  const prevIndex = stack.pop();
  res[prevIndex] = i - prevIndex;
}
stack.push(i);
```

假设栈中有 `[2, 3, 4]`（对应温度 `[75, 71, 69]`），当前 `i=5`（温度 72）。当前温度 72 比栈顶 69 高，也比 71 高。用 `if` 只能弹出 69，漏掉了 71。

**修正**：必须用 `while`，持续弹出直到栈顶温度大于等于当前温度。

### ❌ 错误 3：结果数组忘记初始化为 0

```javascript
// 错误！res 未初始化，未赋值的元素为 undefined
const res = new Array(n);
```

对于没有更高温度的索引，`res` 对应位置应为 `0`。如果不初始化为 `0`，这些位置会保持 `undefined`，导致结果错误。

**修正**：`const res = new Array(n).fill(0);`

## 同类题拓展

- **下一个更大元素 I/II**（本章测验）：在另一个数组中找下一个更大元素，以及循环数组的处理
- **股票价格跨度**（LeetCode 901）：找连续小于等于今天价格的天数，单调栈的变体
- **接雨水**（第2章）：需要同时找左侧最高和右侧最高，双指针或单调栈均可
