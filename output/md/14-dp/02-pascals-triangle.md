---
id: "pascals-triangle"
title: "杨辉三角"
difficulty: "easy"
category: "dp"
leetcode: 118
tags: ["数组", "动态规划"]
template: |
  function solution(numRows) {
    // numRows: 要生成的行数
    // 返回杨辉三角的前 numRows 行
    // 每行是一个数组，整体是二维数组
  }
testCases:
  - input: [5]
    expected: [[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]
  - input: [1]
    expected: [[1]]
  - input: [3]
    expected: [[1],[1,1],[1,2,1]]
---

## 问题理解

**输入**：
- `numRows`: 正整数，要生成的杨辉三角行数

**输出**：
- 二维数组，每行是一个数组

**约束**：
- 每行两端都是 1
- 中间每个数是上一行相邻两数之和：`row[i][j] = row[i-1][j-1] + row[i-1][j]`

**边界条件**：
- numRows = 1 时返回 `[[1]]`

## 思路拆解

### 解法一：动态规划逐行构建 ⭐ 最优解

**状态定义**：`triangle[i][j]` 表示第 i 行第 j 列的值。

**转移方程**：
- `triangle[i][0] = 1`（左边界）
- `triangle[i][i] = 1`（右边界）
- `triangle[i][j] = triangle[i-1][j-1] + triangle[i-1][j]`

```javascript
function solution(numRows) {
  const triangle = [];

  for (let i = 0; i < numRows; i++) {
    const row = new Array(i + 1);
    row[0] = 1;      // 左边界
    row[i] = 1;      // 右边界

    // 填充中间元素
    for (let j = 1; j < i; j++) {
      row[j] = triangle[i-1][j-1] + triangle[i-1][j];
    }

    triangle.push(row);
  }

  return triangle;
}
```

**逐步示例**：numRows = 5

| i | row 长度 | row[0] | 中间填充 | row[i] | 结果行 |
|---|---------|--------|---------|--------|--------|
| 0 | 1 | 1 | — | — | [1] |
| 1 | 2 | 1 | — | 1 | [1,1] |
| 2 | 3 | 1 | j=1: 1+1=2 | 1 | [1,2,1] |
| 3 | 4 | 1 | j=1: 1+2=3, j=2: 2+1=3 | 1 | [1,3,3,1] |
| 4 | 5 | 1 | j=1: 1+3=4, j=2: 3+3=6, j=3: 3+1=4 | 1 | [1,4,6,4,1] |

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 每行填充中间元素 |
| 空间 | O(n²) — 存储整个三角形 |

### 解法二：利用组合数公式

杨辉三角第 i 行第 j 列的值 = C(i, j) = i! / (j! * (i-j)!)。

```javascript
function solution(numRows) {
  const triangle = [];

  for (let i = 0; i < numRows; i++) {
    const row = [1];

    for (let j = 1; j <= i; j++) {
      // C(i, j) = C(i, j-1) * (i - j + 1) / j
      row.push(row[row.length - 1] * (i - j + 1) / j);
    }

    triangle.push(row);
  }

  return triangle;
}
```

这个解法不需要上一行的数据，每行独立计算。时间复杂度相同，空间更优（不需要引用上一行完整数据）。

## 易错点

### ❌ 错误 1：内循环边界

```javascript
// 错误：j <= i 时会覆盖 row[i]（已被设为 1）
for (let j = 1; j <= i; j++) {
  row[j] = triangle[i-1][j-1] + triangle[i-1][j]; // j=i 时访问 triangle[i-1][i] 越界
}
```

上一行长度是 i，索引范围是 [0, i-1]，所以 `triangle[i-1][i]` 是越界的。正确范围：`j < i`。

### ❌ 错误 2：row 长度

```javascript
// 错误：每行都是 numRows 长度
const row = new Array(numRows);
```

第 i 行（0-based）的长度是 `i + 1`，不是 `numRows`。

### ❌ 错误 3：忘记同时设置两端

```javascript
// 只设了 row[0] = 1，漏了 row[i] = 1
// 当 i=0 时 row[0] 和 row[i] 是同一个位置，没有问题
// 但 i >= 1 时右边界不会自动为 1
```

## 同类题拓展

- **杨辉三角 II**（LeetCode 119）：只返回第 k 行，用 O(k) 空间
- **不同的二叉搜索树**：Catalan 数
- **三角形最小路径和**：DP 自底向上
- **帕斯卡三角的变体**（LeetCode 120）：三角形路径最小和
