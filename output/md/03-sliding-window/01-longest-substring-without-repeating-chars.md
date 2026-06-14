---
id: "longest-substring-without-repeating-chars"
title: "无重复字符的最长子串"
difficulty: "medium"
category: "sliding-window"
leetcode: 3
tags: ["哈希表", "字符串", "滑动窗口"]
template: |
  function solution(s) {
    // 返回 s 中不含有重复字符的最长子串的长度
  }
testCases:
  - input: ["abcabcbb"]
    expected: 3
  - input: ["bbbbb"]
    expected: 1
  - input: ["pwwkew"]
    expected: 3
  - input: [""]
    expected: 0
  - input: ["aab"]
    expected: 2
---

## 问题理解

**输入**：
- `s`: 字符串，可能包含字母、数字、符号和空格

**输出**：
- 最长不包含重复字符的**连续子串**的长度

**示例**：
```
输入: s = "abcabcbb"
输出: 3
解释: 最长无重复子串是 "abc"，长度为 3。

输入: s = "pwwkew"
输出: 3
解释: 最长无重复子串是 "wke"，长度为 3。
注意 "pwke" 不是子串（不连续）。
```

**边界条件**：
- 空字符串 → 0
- 全是相同字符 → 1
- 字符串长度为 1 → 1

## 思路拆解

### 解法一：暴力枚举所有子串（理解窗口概念）

**思路**：以每个位置 `i` 作为起点，向右扩展直到遇到重复字符，记录途中遇到的最大长度。

时间复杂度 O(n²)，因为对每个起点都要向右扫描。

```javascript
function solution(s) {
  let maxLen = 0;

  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length; j++) {
      if (seen.has(s[j])) break;
      seen.add(s[j]);
      maxLen = Math.max(maxLen, j - i + 1);
    }
  }

  return maxLen;
}
```

这个暴力解法其实就是滑动窗口的雏形——内层循环在扩展 `j`（即 `right`），遇到重复字符就 `break`（即收缩窗口）。

### 解法二：滑动窗口 + Set ⭐ 最优解

**关键洞察**：暴力解法中，当 `j` 遇到重复字符时，我们直接回到 `i+1` 重新开始。但实际上，我们可以**只移动 `left`**，而不需要让 `right` 回退。

**思路**：
1. 维护窗口 `[left, right)`，用一个 Set 存储窗口内的字符
2. 每次尝试将 `s[right]` 加入窗口
3. 如果 `s[right]` 已经在 Set 中（出现重复），就不断将 `left` 右移并删除 `s[left]`，直到重复字符被移除
4. 窗口无重复时，更新最大长度

**示例执行** `s = "abcabcbb"`：

```
初始: left=0, right=0, set={}, maxLen=0

right=0: c='a', set无'a' → 加入, set={a}, 窗口[0,1), maxLen=1
right=1: c='b', set无'b' → 加入, set={a,b}, 窗口[0,2), maxLen=2
right=2: c='c', set无'c' → 加入, set={a,b,c}, 窗口[0,3), maxLen=3
right=3: c='a', set有'a'! → 删除s[left]=s[0]='a', left=1 → set={b,c}
         现在 set 无 'a' → 加入, set={b,c,a}, 窗口[1,4), maxLen=3
right=4: c='b', set有'b'! → 删除s[1]='b', left=2 → 删除s[2]='c', left=3
         set={a}, 加入'b', set={a,b}, 窗口[3,5), maxLen=3
...以此类推
最终 maxLen = 3
```

```javascript
function solution(s) {
  const set = new Set();
  let left = 0;
  let maxLen = 0;

  for (let right = 0; right < s.length; right++) {
    // 当 s[right] 已存在时，收缩左边界直到重复字符被移除
    while (set.has(s[right])) {
      set.delete(s[left]);
      left++;
    }

    // 此时 s[right] 不在 set 中，安全加入
    set.add(s[right]);

    // 更新答案：当前窗口 [left, right] 无重复
    maxLen = Math.max(maxLen, right - left + 1);
  }

  return maxLen;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个字符被 left 移除一次、被 right 加入一次，共 2n 次操作 |
| 空间 | O(min(m, n)) — m 是字符集大小（ASCII 128，扩展 ASCII 256） |

### 解法三：滑动窗口 + Map（一次性跳到正确位置）⭐ 变体

解法二中，当遇到重复字符时 `left` 每次只右移一步。实际上我们可以用 Map 记录每个字符的**最后出现位置**，一次性将 `left` 跳到 `lastPos[s[right]] + 1`。

```javascript
function solution(s) {
  const map = new Map(); // char → 最后出现的索引
  let left = 0;
  let maxLen = 0;

  for (let right = 0; right < s.length; right++) {
    const c = s[right];

    // 如果 c 在当前窗口中出现过，直接跳到重复位置之后
    if (map.has(c)) {
      left = Math.max(left, map.get(c) + 1);
    }

    map.set(c, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }

  return maxLen;
}
```

**为什么需要 `Math.max(left, map.get(c) + 1)`？**

`map.get(c)` 保存的是字符 `c` 在整个字符串中最后一次出现的位置。如果这个位置已经在 `left` 的左边（即旧窗口外的历史记录），我们**不应该**回退 `left`。例如 `s = "abba"`：

```
right=0: c='a', map无'a' → left=0, map={'a':0}, max=1
right=1: c='b', map无'b' → left=0, map={'a':0,'b':1}, max=2
right=2: c='b', map有'b' at 1 → left=max(0, 2)=2, map={'a':0,'b':2}, max=2
right=3: c='a', map有'a' at 0 → left=max(2, 1)=2 ← 关键！
         如果不用 max，left 会被错误地设为 1（0+1），窗口回退到包含重复的 "bba"
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个字符处理一次 |
| 空间 | O(min(m, n)) — m 是字符集大小 |

## 易错点

### 错误 1：移动 left 只移一步

```javascript
// 错误！遇到重复后 left 只移一步
if (set.has(s[right])) {
  set.delete(s[left]);
  left++;  // 重复字符是 'c'，但 'a' 被移除了，'c' 还在窗口里！
}
```

**修正**：用 `while` 循环不断移除，直到重复字符消失。或者用 Map 方案一次性跳到正确位置。

### 错误 2：忘记在 right 移动前更新答案

```javascript
// 错误！在 while 收缩前就更新了 maxLen
for (let right = 0; right < s.length; right++) {
  set.add(s[right]);  // 此时窗口可能包含重复字符！
  maxLen = Math.max(maxLen, right - left + 1); // 可能记录了不合法的窗口
  while (set.has(s[right])) { ... }
}
```

**修正**：先确保窗口合法，再更新答案。或者 `while` 之后再更新。

### 错误 3：Map 方案忘记用 Math.max

```javascript
// 错误！可能让 left 回退
if (map.has(c)) {
  left = map.get(c) + 1; // 如果 map.get(c) < left，left 会倒退！
}
```

**修正**：`left = Math.max(left, map.get(c) + 1)`

## 同类题拓展

- **至多包含两个不同字符的最长子串**（LeetCode 159）：允许窗口内最多有 2 种不同字符，条件从"无重复"变为"不超过 k 种"
- **至多包含 K 个不同字符的最长子串**（LeetCode 340）：通用版本，窗口内不超过 k 种字符，用 Map 跟踪每种字符的频次
- **所有子串中不同字符的个数之和**（LeetCode 828）：需要计算每个字符的贡献
- **K 个不同整数的子数组**（LeetCode 992）：与滑动窗口 + 前缀结合使用
