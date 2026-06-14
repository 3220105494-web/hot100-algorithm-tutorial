---
id: "group-anagrams"
title: "字母异位词分组"
difficulty: "medium"
category: "hash"
leetcode: 49
tags: ["字符串", "哈希表", "排序"]
template: |
  function solution(strs) {
    // 将字母异位词（由相同字母组成但顺序不同的字符串）分组
    // 返回 List<List<String>>
  }
testCases:
  - input: [["eat", "tea", "tan", "ate", "nat", "bat"]]
    expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]
  - input: [[""]]
    expected: [[""]]
  - input: [["a"]]
    expected: [["a"]]
---

## 问题理解

**输入**：
- `strs`: 字符串数组，每个字符串仅包含小写字母

**输出**：
- 二维数组，每个子数组包含一组字母异位词（组成字母完全相同但排列顺序不同的字符串）

**什么是字母异位词？**
两个字符串包含的字母种类和数量完全相同，只是排列顺序不同。例如 `"eat"` 和 `"tea"` 都由 1 个 `e`、1 个 `a`、1 个 `t` 组成。

**约束**：
- 输出结果的顺序不重要（每个组内的顺序也不重要）
- 字符串长度可能不相等
- 可能包含空字符串 `""`

**边界条件**：
- 空字符串 `""` 应该单独成组（长度为 0，与其他任何字符串都不构成异位词）
- 只有一个字符串的数组直接返回 `[["a"]]`

## 思路拆解

### 解法一：排序后做 key ⭐ 最推荐

**关键洞察**：如果两个字符串是字母异位词，那么将它们按字母排序后得到的结果一定相同。

例如：
- `"eat"` 排序后 → `"aet"`
- `"tea"` 排序后 → `"aet"`
- `"ate"` 排序后 → `"aet"`

三条字符串排序后都是 `"aet"`，所以它们在同一组。

**思路**：
1. 创建一个 Map，key 是排序后的字符串，value 是原字符串的数组
2. 遍历 `strs`：
   - 将当前字符串转为字符数组 → 排序 → 重新拼接为字符串，得到 key
   - 将原字符串推入 Map 中对应 key 的数组
3. Map.values() 即为最终结果

```javascript
function solution(strs) {
  const map = new Map();

  for (const str of strs) {
    // 排序当前字符串作为 key
    const key = str.split('').sort().join('');
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(str);
  }

  return Array.from(map.values());
}
```

**简化写法**：

```javascript
function solution(strs) {
  const map = new Map();
  for (const str of strs) {
    const key = [...str].sort().join('');
    map.has(key) ? map.get(key).push(str) : map.set(key, [str]);
  }
  return [...map.values()];
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n · k · log k)，n 是字符串数量，k 是最长字符串长度，k·log k 是排序开销 |
| 空间 | O(n · k) — Map 中存储所有字符串 |

**何时有效**：字符串普遍较短时（k 小），排序开销可忽略。这是面试中最常用、最清晰的解法。

### 解法二：字符计数做 key

**关键洞察**：字母异位词的字母计数分布完全一致。我们可以用一个固定长度的计数数组作为 key。

**思路**：
1. 创建一个长度为 26 的数组 `count`，每个位置对应一个字母的出现次数
2. 遍历字符串，累加每个字母的计数
3. 将计数数组转为字符串（如 `"1,0,0,1,0,...,1,0"`）作为 key
4. 分组方式与解法一相同

```javascript
function solution(strs) {
  const map = new Map();

  for (const str of strs) {
    // 统计 26 个字母的出现次数
    const count = new Array(26).fill(0);
    for (const ch of str) {
      count[ch.charCodeAt(0) - 97]++;  // 'a'.charCodeAt(0) = 97
    }
    const key = count.join('#');  // 用分隔符防止混淆，如 "1#0#0#1#..."
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(str);
  }

  return Array.from(map.values());
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n · k)，n 是字符串数量，k 是最长字符串长度。避免了排序 |
| 空间 | O(n · k) — Map 中存储所有字符串和计数 key |

**何时选这个解法？**
- 字符串很长时（k 较大），O(n·k) 优于 O(n·k·log k)
- 作为排序解法的补充，展示你对时间复杂度的优化意识

## 易错点

### ❌ 错误 1：忘记 Map 初始化为数组

```javascript
// 错误！Map 的值默认是 undefined，不能直接 .push()
const map = new Map();
for (const str of strs) {
  const key = str.split('').sort().join('');
  map.get(key).push(str);  // TypeError: Cannot read property 'push' of undefined
}
```

**修正**：在 push 之前检查 key 是否存在，不存在则先初始化为空数组 `[]`：

```javascript
if (!map.has(key)) {
  map.set(key, []);
}
map.get(key).push(str);
```

### ❌ 错误 2：将排序后的字符串存入结果

```javascript
// 错误！要求返回原字符串，而非排序后的字符串
map.get(key).push(key);  // 存的是排序后的 "aet"，不是原字符串
```

**修正**：push 原字符串 `str`，排序后的字符串只用作 key。

### ❌ 错误 3：计数 key 不加分隔符

```javascript
// 错误！"1" + "12" 和 "11" + "2" 都会变成 "1112"，导致哈希冲突
const key = count.join('');
```

例如：`"abbbbbbbbbbb"` 和 `"aaaaaaaaaaab"` 在不加分隔符时可能产生相同的计数 key，因为 `1` 和 `12` 拼接后无法区分是 `[1, 12]` 还是 `[11, 2]`。

**修正**：使用分隔符如 `'#'` 或 `','`：

```javascript
const key = count.join('#');
```

## 同类题拓展

- **有效的字母异位词**（LeetCode 242）：判断两个字符串是否互为字母异位词
- **找到字符串中所有字母异位词**（LeetCode 438）：在字符串 s 中找出所有 p 的字母异位词的起始索引
- **字母异位词的最小步数**（LeetCode 1347）：通过替换字母使两字符串变为字母异位词
