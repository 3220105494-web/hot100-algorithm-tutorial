---
id: "permutations"
title: "全排列"
difficulty: "medium"
category: "backtracking"
leetcode: 46
tags: ["回溯", "排列"]
template: |
  function solution(nums) {
    // 返回 nums 的所有可能排列（任意顺序）
  }
testCases:
  - input: [[1, 2, 3]]
    expected: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
  - input: [[0, 1]]
    expected: [[0,1],[1,0]]
  - input: [[1]]
    expected: [[1]]
---

## 问题理解

**输入**：
- `nums`: 不含重复元素的整数数组，长度 1 ≤ n ≤ 6

**输出**：
- 包含所有可能排列的二维数组，可以按任意顺序返回

**约束**：
- 所有整数不重复
- 返回的是全排列，共 n! 个
- 每个排列是一个长度为 n 的数组

**边界条件**：
- `nums.length === 1` 时，返回 `[[nums[0]]]`
- `nums` 中无重复元素（简化了处理，不需要去重）

## 思路拆解

### 解法一：used[] 布尔数组标记 ⭐ 最直观

**思路**：想象我们有 n 个位置需要填充。对于每个位置，我们尝试放置每一个尚未被使用过的数字。

1. 维护 `path[]` 记录当前构建的排列
2. 维护 `used[]` 布尔数组记录哪些数字已经被使用
3. 当 `path.length === nums.length` 时，收集一个完整排列
4. 遍历所有数字：跳过已使用的 → 选择 → 递归 → 撤销

**决策树示意（n=3）**：
```
                 []
        /        |        \
      [1]       [2]       [3]
     /  \      /  \      /  \
  [1,2] [1,3] [2,1] [2,3] [3,1] [3,2]
    |      |     |      |      |      |
 [1,2,3][1,3,2][2,1,3][2,3,1][3,1,2][3,2,1]
```

```javascript
function solution(nums) {
  const result = [];
  const n = nums.length;
  const used = new Array(n).fill(false);

  function backtrack(path) {
    // 结束条件：path 已经包含所有数字
    if (path.length === n) {
      result.push([...path]);  // 必须拷贝！
      return;
    }

    // 遍历所有未使用的数字
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;  // 已经用过，跳过

      // 做选择
      path.push(nums[i]);
      used[i] = true;

      // 递归
      backtrack(path);

      // 撤销选择（回溯）
      path.pop();
      used[i] = false;
    }
  }

  backtrack([]);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × n!) — 共有 n! 个排列，每个排列拷贝需要 O(n) |
| 空间 | O(n) — used 数组 + 递归栈深度 n |

### 解法二：原地交换法

**思路**：不借助 `used[]` 数组，而是通过**交换元素位置**来生成排列。

将数组分为"已固定前缀"和"待排列后缀"两部分。对于位置 `first`，依次将 `[first, n-1]` 中的每个元素交换到 `first` 位置，然后递归处理 `first+1`。

```javascript
function solution(nums) {
  const result = [];
  const n = nums.length;

  function backtrack(first) {
    // 所有位置都固定好了
    if (first === n) {
      result.push([...nums]);
      return;
    }

    for (let i = first; i < n; i++) {
      // 交换 nums[first] 和 nums[i]
      [nums[first], nums[i]] = [nums[i], nums[first]];

      // 递归处理 first+1
      backtrack(first + 1);

      // 交换回来（回溯）
      [nums[first], nums[i]] = [nums[i], nums[first]];
    }
  }

  backtrack(0);
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n × n!) |
| 空间 | O(n) — 递归栈深度，不额外使用 used 数组 |

## 易错点

### ❌ 错误 1：忘记拷贝 path

```javascript
// 错误！直接 push path 引用
if (path.length === n) {
    result.push(path);  // path 是引用，后续修改会影响已收集的结果！
    return;
}
```

当 `nums = [1, 2, 3]` 时，最终 `result` 中所有元素都指向同一个 `path`，而 `path` 在最后会被回溯成 `[]`，所以 result 里全是空数组。

**修正**：`result.push([...path])` 或 `result.push(path.slice())`。

### ❌ 错误 2：忘记重置 used[i]

```javascript
// 错误！选择了但没标记
path.push(nums[i]);
backtrack(path);
path.pop();
// 缺少 used[i] = false;  ← 数字 [i] 永远无法再被使用
```

这会导致后续递归永远不会再选择这个数字，最终只能生成一个排列 `[1, 2, 3]`，其他排列全部丢失。

**修正**：回溯部分的代码必须成对出现 -- `push` 对应 `pop`，`used[i]=true` 对应 `used[i]=false`。

### ❌ 错误 3：used 数组用错索引

```javascript
// 错误！用 nums[i] 作为 used 的索引
used[nums[i]] = true;  // 当 nums[i] = 100 时，used[100] 越界或无意义
```

`used` 数组的大小是 n，索引对应的是 `nums` 数组中元素的位置（0 到 n-1），而不是元素的值。

**修正**：始终用 `used[i]`，其中 `i` 是循环下标。

## 同类题拓展

- **全排列 II**（含重复元素）：需要额外去重 -- 先排序，同一层跳过相同值
- **字符串的排列**：将字符串转为数组，使用相同逻辑
- **下一个排列**：不枚举所有排列，而是找字典序的下一个排列
- **第 K 个排列**：利用阶乘数学直接定位，不需要回溯
