---
id: "find-all-anagrams"
title: "找到字符串中所有字母异位词"
difficulty: "medium"
category: "sliding-window"
leetcode: 438
tags: ["哈希表", "字符串", "滑动窗口"]
template: |
  function solution(s, p) {
    // 在 s 中找到所有 p 的字母异位词的起始索引
    // 返回索引数组
  }
testCases:
  - input: ["cbaebabacd", "abc"]
    expected: [0, 6]
  - input: ["abab", "ab"]
    expected: [0, 1, 2]
  - input: ["baa", "aa"]
    expected: [1]
  - input: ["aaaaaa", "a"]
    expected: [0, 1, 2, 3, 4, 5]
---

## 问题理解

**输入**：
- `s`: 源字符串
- `p`: 目标字符串

**输出**：
- 所有起始索引的数组，`s` 中从该索引起始、长度等于 `p.length` 的子串，恰好是 `p` 的字母异位词（即字符种类和每种字符的频次完全相同，但顺序可以不同）

**示例**：
```
输入: s = "cbaebabacd", p = "abc"
输出: [0, 6]
解释:
  s[0..2] = "cba" → 'a','b','c' 各1个 → 是 "abc" 的异位词 ✓
  s[1..3] = "bae" → 'b','a','e' → 不是 ✗
  s[6..8] = "bac" → 'b','a','c' 各1个 → 是 "abc" 的异位词 ✓
```

**核心理解**：字母异位词不关心字符顺序，只关心**每种字符的频次**是否完全一致。

## 思路拆解

### 解法一：暴力排序比较（理解意图）

**思路**：对于 `s` 中的每个长度为 `p.length` 的子串，排序后与排序后的 `p` 比较。

时间复杂度 O(n * k log k)，其中 n = s.length，k = p.length。

```javascript
function solution(s, p) {
  const result = [];
  const sortedP = p.split('').sort().join('');
  const k = p.length;

  for (let i = 0; i <= s.length - k; i++) {
    const sub = s.substring(i, i + k);
    const sortedSub = sub.split('').sort().join('');
    if (sortedSub === sortedP) {
      result.push(i);
    }
  }

  return result;
}
```

这个解法会在长字符串上超时，因为每次都对子串进行 O(k log k) 的排序。

### 解法二：定长滑动窗口 + 频率数组 ⭐ 最优解

**关键洞察**：由于只包含小写字母（a-z），我们可以用一个长度为 26 的数组来统计字符频次。滑动窗口固定长度为 `k = p.length`，每次向右滑动时只需要更新两个字符的计数（新入窗口和脱离窗口），然后比较两个频率数组是否相同。

```javascript
function solution(s, p) {
  const result = [];
  const k = p.length;
  if (s.length < k) return result;

  // 频率数组：索引 0-25 对应 'a'-'z'
  const pCount = new Array(26).fill(0);
  const sCount = new Array(26).fill(0);

  // 初始化：统计 p 的频率 + s 的前 k 个字符的频率
  for (let i = 0; i < k; i++) {
    pCount[p.charCodeAt(i) - 97]++;
    sCount[s.charCodeAt(i) - 97]++;
  }

  // 检查第一个窗口
  if (arraysEqual(sCount, pCount)) {
    result.push(0);
  }

  // 滑动窗口：右边界从 k 开始
  for (let right = k; right < s.length; right++) {
    // 新字符 s[right] 进入窗口
    sCount[s.charCodeAt(right) - 97]++;

    // 旧字符 s[right - k] 离开窗口
    sCount[s.charCodeAt(right - k) - 97]--;

    // 检查当前窗口：起始索引为 right - k + 1
    if (arraysEqual(sCount, pCount)) {
      result.push(right - k + 1);
    }
  }

  return result;
}

function arraysEqual(a, b) {
  for (let i = 0; i < 26; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(26 * n) = O(n) — 每次比较两个长度为 26 的数组是 O(1) |
| 空间 | O(1) — 两个固定长度 26 的数组 |

### 解法三：优化方案 — diff 计数法 ⭐ 进阶

每次比较两个完整数组（26 次判断）有 26 的常数开销。我们可以维护一个 `diff` 变量，表示"当前窗口与 p 有多少个字符的频次不同"，当 `diff === 0` 时就找到了一个答案。

```javascript
function solution(s, p) {
  const result = [];
  const k = p.length;
  if (s.length < k) return result;

  const count = new Array(26).fill(0);
  // count[c] > 0 表示当前窗口比 p 多了 count[c] 个 c
  // count[c] < 0 表示当前窗口比 p 少了 -count[c] 个 c
  // count[c] === 0 表示频次匹配

  // 初始化：对 p 中的字符计数减 1，对 s 前 k 个字符计数加 1
  for (let i = 0; i < k; i++) {
    count[p.charCodeAt(i) - 97]--;
    count[s.charCodeAt(i) - 97]++;
  }

  // 统计初始 diff（有多少个字符的 count 不为 0）
  let diff = 0;
  for (let i = 0; i < 26; i++) {
    if (count[i] !== 0) diff++;
  }

  if (diff === 0) result.push(0);

  // 滑动窗口
  for (let right = k; right < s.length; right++) {
    // 新字符进入窗口
    const inIdx = s.charCodeAt(right) - 97;
    const outIdx = s.charCodeAt(right - k) - 97;

    // 处理进入的字符
    if (count[inIdx] === 0) diff++;        // 原来匹配，现在不匹配
    count[inIdx]++;
    if (count[inIdx] === 0) diff--;        // 现在匹配了

    // 处理离开的字符
    if (count[outIdx] === 0) diff++;       // 原来匹配，现在不匹配
    count[outIdx]--;
    if (count[outIdx] === 0) diff--;       // 现在匹配了

    if (diff === 0) {
      result.push(right - k + 1);
    }
  }

  return result;
}
```

**diff 的变化逻辑**：
- 当某个字符的 `count` 从 0 变为非 0：diff 增加 1（多了一个不匹配的字符种类）
- 当某个字符的 `count` 从非 0 变为 0：diff 减少 1（少了一个不匹配的字符种类）

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 无 26 的常数开销 |
| 空间 | O(1) |

## 易错点

### 错误 1：忘记处理 s 比 p 短的情况

```javascript
// 错误！如果 s.length < p.length，循环会出问题
const k = p.length;
for (let right = k; right < s.length; right++) { ... }
```

**修正**：在开头加判断 `if (s.length < k) return [];`

### 错误 2：窗口起始索引计算错误

```javascript
// 错误！起始索引应该是 right - k + 1，不是 right - k
result.push(right - k); // 会漏掉一个位置
```

**修正**：右边界为 `right` 时，窗口为 `[right - k + 1, right]`，起始索引是 `right - k + 1`。

### 错误 3：频率数组没有正确初始化

```javascript
// 错误！只初始化了 p 的频率，忘了 s 的前 k 个字符
for (let i = 0; i < k; i++) {
  pCount[p.charCodeAt(i) - 97]++; // 只做了这行
}
// 直接检查 → sCount 全是 0，永远不会匹配
```

**修正**：同时初始化 p 和 s 前 k 个字符的频率。

## 同类题拓展

- **字符串的排列**（LeetCode 567）：判断 s2 是否包含 s1 的某个排列，与本题几乎一样，只需改为返回 boolean
- **找到字符串中所有字母异位词（含大写字母）**：如果包含大小写字母，将频率数组扩展到 52 或使用 Map
- **重复的 DNA 序列**（LeetCode 187）：固定长度为 10 的滑动窗口，用 Set 记录已出现的子串，找出重复出现的
- **串联所有单词的子串**（LeetCode 30）：本题的升级版——单词级别的定长滑动窗口
