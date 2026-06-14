---
id: "minimum-window-substring"
title: "最小覆盖子串"
difficulty: "hard"
category: "sliding-window"
leetcode: 76
tags: ["哈希表", "字符串", "滑动窗口"]
template: |
  function solution(s, t) {
    // 返回 s 中涵盖 t 所有字符的最小子串
    // 如果 s 中不存在覆盖 t 所有字符的子串，返回空字符串 ""
  }
testCases:
  - input: ["ADOBECODEBANC", "ABC"]
    expected: "BANC"
  - input: ["a", "a"]
    expected: "a"
  - input: ["a", "aa"]
    expected: ""
  - input: ["ab", "a"]
    expected: "a"
---

## 问题理解

**输入**：
- `s`: 源字符串
- `t`: 目标字符串

**输出**：
- `s` 中包含 `t` 中所有字符的**最短连续子串**
- 如果不存在，返回空字符串 `""`

**"覆盖"的含义**：子串中每种字符的频次 **>=** t 中对应字符的频次。子串可以包含 t 中没有的字符。

**示例**：
```
输入: s = "ADOBECODEBANC", t = "ABC"
输出: "BANC"

解释:
  "ADOBEC" 包含 A,B,C → 长度 6
  "BECODEBA" 包含 A,B,C → 长度 8
  "CODEBA" 不包含所有（缺 C）→ ✗
  "BANC" 包含 A,B,C → 长度 4 ← 最短！
```

**特殊情况**：
- `t` 比 `s` 长 → 不可能覆盖，返回 `""`
- `t` 有重复字符 → 子串中该字符的频次必须 >= t 中的频次

## 思路拆解

### 解法一：暴力枚举（理解问题）

枚举所有子串 O(n²)，对每个子串检查是否覆盖 t O(n)，总 O(n³)。不实用，但帮助理解问题。

### 解法二：滑动窗口 + 双 Map 频次匹配 ⭐ 最优解

**关键洞察**：这是典型的变长滑动窗口。用两个 Map（或用数组）分别记录 t 中各字符的**需求量**（need）和当前窗口中各字符的**持有量**（have）。维护一个 `matched` 计数器，表示"有多少种字符的频次已经满足需求"。

**为什么用 `matched` 计数器而不用每次比较两个完整 Map？**

每次都遍历比较两个 Map 需要 O(字符集大小)，而 `matched` 计数器可以在 O(1) 时间内判断"当前窗口是否合法"。只有当某种字符的频次**恰好达到**需求量时，`matched` 才增加。

**算法步骤**：
1. 统计 t 中每种字符的需求量 → `need` Map
2. 滑动窗口 `[left, right)`：
   - 扩展 `right`：新字符进入窗口，更新 `have` 和 `matched`
   - 当 `matched === need.size` 时（所有字符都满足了），尝试收缩 `left`：
     - 记录当前窗口（如果比之前最小的还小）
     - 移出 `s[left]`，更新 `have` 和 `matched`
     - 如果移出导致不满足，退出收缩循环，继续扩展 `right`

**示例执行**：`s = "ADOBECODEBANC", t = "ABC"`

```
need = {A:1, B:1, C:1}, need.size = 3
matched = 0, minLen = Infinity, minStart = 0

right=0: 'A' → have.A=1, need.A=1 → have.A===need.A → matched=1
  matched(1) < need.size(3)
right=1: 'D' → have.D=1, t中无D, 忽略
right=2: 'O' → 无
right=3: 'B' → have.B=1, need.B=1 → have.B===need.B → matched=2
right=4: 'E' → 无
right=5: 'C' → have.C=1, need.C=1 → have.C===need.C → matched=3 ✓

  matched === need.size! 窗口 "ADOBEC"[0..5] 合法, 长度=6, 记录

  收缩 left:
  left=0: 移出 'A' → have.A=0, need.A=1 → have.A<need.A → matched=2
  left=1: 窗口 "DOBEC"[1..5], matched(2) < need.size(3) → 停止收缩

  现在 matched=2, 继续扩展 right

right=6: 'O' → 无
right=7: 'D' → 无
right=8: 'E' → 无
right=9: 'B' → have.B=2
right=10: 'A' → have.A=1, need.A=1 → have.A===need.A → matched=3 ✓

  matched === need.size! 窗口 "DOBECODEBA"[1..10] 合法, 长度=10 > 6, 不更新

  收缩 left:
  left=1: 移出 'D' → 无影响
  left=2: 移出 'O' → 无影响
  left=3: 移出 'B' → have.B=1(>=need.B=1) → matched 不变
  left=4: 移出 'E' → 无影响
  left=5: 移出 'C' → have.C=0 < need.C=1 → matched=2 → 停止
  left=6: ...不，停止在 left=5（C被移出后就不再合法了）

  经过更细致的收缩过程：
  实际上在 left=5 移出 C 之前，窗口 "CODEBA"[5..10] 仍然合法（C在索引5）。
  但当你继续尝试收缩，left 最终停在 "ODEBANC" 中的 C 后面...

  简化演示，最终结果：当 right=12 ('C')进来，收缩到 left=9 时得到 "BANC"(长度4)
```

```javascript
function solution(s, t) {
  // need: t 中每种字符的需求量
  const need = new Map();
  for (const c of t) {
    need.set(c, (need.get(c) || 0) + 1);
  }

  // have: 当前窗口中每种字符的持有量
  const have = new Map();

  let left = 0;
  let right = 0;
  let matched = 0; // 已满足的字符种类数

  let minLen = Infinity;
  let minStart = 0;

  while (right < s.length) {
    // 1. 扩展窗口：将 s[right] 加入
    const c = s[right];
    right++;

    // 2. 更新 have 和 matched
    if (need.has(c)) {
      have.set(c, (have.get(c) || 0) + 1);
      // 只在恰好满足需求时增加 matched
      if (have.get(c) === need.get(c)) {
        matched++;
      }
    }

    // 3. 当窗口覆盖了 t 的所有字符，尝试收缩
    while (matched === need.size) {
      // 记录当前窗口（可能比之前更小）
      if (right - left < minLen) {
        minLen = right - left;
        minStart = left;
      }

      // 收缩：移出 s[left]
      const d = s[left];
      left++;

      // 更新 have 和 matched
      if (need.has(d)) {
        // 如果移出前该字符刚好满足需求，移出后就不再满足
        if (have.get(d) === need.get(d)) {
          matched--;
        }
        have.set(d, have.get(d) - 1);
      }
    }
  }

  return minLen === Infinity ? '' : s.substring(minStart, minStart + minLen);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) — m 是 s 的长度，n 是 t 的长度。每个字符被 left 和 right 各处理一次 |
| 空间 | O(字符集大小) — need 和 have 各最多存 52（大小写字母）或 128（ASCII）个 key |

### 解法三：数组代替 Map（仅小写字母时）

当明确只有小写字母（a-z）时，可以用 `new Array(128)` 或 `new Array(58)` 代替 Map，理论上常数更快：

```javascript
function solution(s, t) {
  const need = new Array(128).fill(0);
  for (const c of t) {
    need[c.charCodeAt(0)]++;
  }

  const have = new Array(128).fill(0);
  let left = 0, right = 0;
  let matched = 0;
  let needSize = 0; // t 中不同字符的种类数

  for (let i = 0; i < 128; i++) {
    if (need[i] > 0) needSize++;
  }

  let minLen = Infinity, minStart = 0;

  while (right < s.length) {
    const idx = s.charCodeAt(right);
    right++;

    if (need[idx] > 0) {
      have[idx]++;
      if (have[idx] === need[idx]) matched++;
    }

    while (matched === needSize) {
      if (right - left < minLen) {
        minLen = right - left;
        minStart = left;
      }

      const leftIdx = s.charCodeAt(left);
      left++;

      if (need[leftIdx] > 0) {
        if (have[leftIdx] === need[leftIdx]) matched--;
        have[leftIdx]--;
      }
    }
  }

  return minLen === Infinity ? '' : s.substring(minStart, minStart + minLen);
}
```

## 易错点

### 错误 1：matched 的更新时机错误

```javascript
// 错误！每次增加 have 都增加 matched
have.set(c, have.get(c) + 1);
matched++; // 即使超过了 need，matched 也增加，导致 matched > need.size
```

**修正**：只在 `have.get(c) === need.get(c)`（恰好满足需求）时 `matched++`。当 `have > need` 时 matched 不变。

### 错误 2：收缩时 matched 的减少条件

```javascript
// 错误！只要 need.has(d) 就 matched--
if (need.has(d)) {
  matched--; // 即使 have[d] > need[d]（超额满足），移出一个也不影响合法性！
  have.set(d, have.get(d) - 1);
}
```

**修正**：只有移出前 `have.get(d) === need.get(d)`（刚好满足）时，移出后才不再满足，此时 matched 才减 1。

### 错误 3：need.size 的计算

```javascript
// 如果 t 有重复字符，need.size 是不同字符的数量，不是 t 的长度
// 例如 t = "AAAB"，need.size = 2（A 和 B），need.A = 3
// matched 追踪的是"有多少种字符满足了需求"，不是"满足了多少个字符"
```

### 错误 4：忘记处理无解的情况

```javascript
// 返回 s 的子串，如果没找到，minLen 还是 Infinity
return minLen === Infinity ? '' : s.substring(minStart, minStart + minLen);
```

## 同类题拓展

- **字符串的排列**（LeetCode 567）：判断 s2 中是否包含 s1 的一个排列。与本题思路相似但更简单——定长窗口 + 频次匹配。
- **替换后的最长重复字符**（LeetCode 424）：维护窗口内最多出现字符的频次，当 `窗口长度 - 最多字符频次 > k` 时收缩。
- **最短超串**（LeetCode 面试题 17.18）：等价于本题——最短子数组包含目标数组的所有元素。
- **最小窗口子序列**（LeetCode 727）：子序列（非子串）版本，需要用 DP 或双指针从后往前匹配。
