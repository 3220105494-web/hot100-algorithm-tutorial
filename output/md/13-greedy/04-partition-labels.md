---
id: "partition-labels"
title: "划分字母区间"
difficulty: "medium"
category: "greedy"
leetcode: 763
tags: ["贪心", "哈希表", "双指针", "字符串"]
template: |
  function solution(s) {
    // s 由小写字母组成
    // 返回每个片段长度的列表
    // 要求：同一字母最多出现在一个片段中
  }
testCases:
  - input: ["ababcbacadefegdehijhklij"]
    expected: [9,7,8]
  - input: ["eccbbbbdec"]
    expected: [10]
  - input: ["abcde"]
    expected: [1,1,1,1,1]
---

## 问题理解

**输入**：
- `s`: 只包含小写字母的字符串

**输出**：
- 整数数组，表示每个划分片段的长度

**约束**：
- 同一个字母只能出现在一个片段中
- 划分的片段尽可能多（贪心：每个片段在满足条件的前提下尽可能短）

**边界条件**：
- 每个字符都不同 → 返回 n 个 1
- 所有字符相同 → 返回 [n]

## 思路拆解

### 解法一：最后出现位置 + 窗口扩展 ⭐ 最优解

**关键洞察**：
1. 先扫描一次，记录每个字符**最后出现的位置**
2. 再扫描一次，维护当前窗口的结束位置 `end`
3. 对于窗口内的每个字符，如果它的最后出现位置更远，就扩展 `end`
4. 当 `i` 走到 `end` 时，说明当前窗口内的所有字符都不会在更远处出现了，可以切割

```javascript
function solution(s) {
  const n = s.length;

  // 1. 记录每个字符最后出现的位置
  const last = new Map();
  for (let i = 0; i < n; i++) {
    last.set(s[i], i);
  }

  // 2. 贪心划分
  const result = [];
  let start = 0;
  let end = 0;

  for (let i = 0; i < n; i++) {
    // 当前字符的最后出现位置决定了窗口至少要延伸到哪
    end = Math.max(end, last.get(s[i]));

    // 当前位置就是窗口结束位置，可以切割
    if (i === end) {
      result.push(i - start + 1);
      start = i + 1;
    }
  }

  return result;
}
```

**逐步示例**：`s = "ababcbacadefegdehijhklij"`

第 1 步，构建 last 表（列出关键字符）：

| 字符 | a | b | c | d | e | f | g | h | i | j | k | l |
|------|---|---|---|---|---|---|---|---|---|---|---|---|
| last | 8 | 5 | 7 | 14 | 15 | 11 | 13 | 19 | 22 | 23 | 20 | 21 |

第 2 步，贪心扩展窗口：

| i | s[i] | last | end | i===end? | 操作 |
|---|------|------|-----|----------|------|
| 0 | a | 8 | 8 | 否 | |
| ... | ... | ... | 8 | 否 | |
| 8 | a | 8 | 8 | **是** | push 9, start=9 |
| 9 | d | 14 | 14 | 否 | |
| ... | ... | ... | 15 | 否 | |
| 15 | e | 15 | 15 | **是** | push 7, start=16 |
| 16 | h | 19 | 19 | 否 | |
| ... | ... | ... | 23 | 否 | |
| 23 | j | 23 | 23 | **是** | push 8 |

结果：`[9, 7, 8]`

### 解法二：合并区间

**思路**：将每个字符的首次和末次出现视为一个区间，合并所有重叠区间。

```javascript
function solution(s) {
  // 记录每个字符的首次和末次出现
  const intervals = new Map();
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (!intervals.has(ch)) {
      intervals.set(ch, [i, i]);
    } else {
      intervals.get(ch)[1] = i;
    }
  }

  // 合并重叠区间
  const merged = [];
  const arr = [...intervals.values()].sort((a, b) => a[0] - b[0]);

  for (const [l, r] of arr) {
    if (merged.length === 0 || l > merged[merged.length - 1][1]) {
      merged.push([l, r]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], r);
    }
  }

  return merged.map(([l, r]) => r - l + 1);
}
```

这个解法更直观但需要排序，时间复杂度为 O(n log n)。

| 复杂度（贪心） | 值 |
|--------|-----|
| 时间 | O(n) — 两次遍历 |
| 空间 | O(1) — last 表最多 26 个字符 |

## 易错点

### ❌ 错误 1：start 不重置

```javascript
// 错误：切割后忘记更新 start
if (i === end) {
  result.push(i - start + 1);
  // 缺少 start = i + 1;
}
```

下一个窗口从 `i+1` 开始，必须更新 `start`。

### ❌ 错误 2：end 不是 Math.max

```javascript
// 错误：直接用 last[s[i]] 覆盖 end
end = last.get(s[i]); // 可能让 end 变小！
```

当前字符的最后出现位置可能比当前 `end` 更近。`end` 必须始终是窗口中所有字符的最后出现位置的最大值，所以用 `Math.max`。

### ❌ 错误 3：切割条件用 > 而非 ===

```javascript
if (i >= end) { ... } // 实际上 i 不可能大于 end
```

因为 `end` 始终由 `last.get(s[i])` 扩展而来，`i` 永远不会超过 `end`。正确的切割条件是 `i === end`。

## 同类题拓展

- **合并区间**：经典区间合并问题
- **无重叠区间**（本章测验）：贪心删除重叠区间
- **用最少数量的箭引爆气球**（本章测验）：区间覆盖
- **会议室 II**：区间调度
