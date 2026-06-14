---
id: "set-matrix-zeroes"
title: "矩阵置零"
difficulty: "medium"
category: "matrix"
leetcode: 73
tags: ["矩阵", "原地算法", "哈希表"]
template: |
  function setZeroes(matrix) {
    // matrix 是 m x n 的整数矩阵
    // 原地修改：如果一个元素为 0，则将其所在行和列的所有元素都设为 0
    // 请使用 O(1) 的额外空间
  }
testCases:
  - input: [[[1,1,1],[1,0,1],[1,1,1]]]
    expected: [[1,0,1],[0,0,0],[1,0,1]]
  - input: [[[0,1,2,0],[3,4,5,2],[1,3,1,5]]]
    expected: [[0,0,0,0],[0,4,5,0],[0,3,1,0]]
  - input: [[[1]]]
    expected: [[1]]
  - input: [[[1,0]]]
    expected: [[0,0]]
---

## 问题理解

**输入**：
- `matrix`: m x n 的整数矩阵

**输出**：
- 原地修改矩阵：如果 `matrix[i][j] === 0`，则将第 i 行和第 j 列的所有元素都设为 0

**约束**：
- 必须**原地**修改，不能返回新矩阵
- **进阶**：使用 O(1) 额外空间

**关键矛盾**：如果在遍历过程中直接修改，新产生的 0 会被误认为是"原本的 0"，导致矩阵被错误地大面积清零。

```
示例 1:
输入: [[1,1,1],
       [1,0,1],
       [1,1,1]]
输出: [[1,0,1],
       [0,0,0],
       [1,0,1]]

示例 2:
输入: [[0,1,2,0],
       [3,4,5,2],
       [1,3,1,5]]
输出: [[0,0,0,0],
       [0,4,5,0],
       [0,3,1,0]]
```

## 思路拆解

### 解法一：额外数组标记（简单但非最优）

**思路**：用两个数组分别记录哪些行、哪些列需要清零。第一遍遍历找 0 并记录，第二遍遍历根据记录来清零。

```javascript
function setZeroes(matrix) {
    const m = matrix.length;
    const n = matrix[0].length;
    const zeroRows = new Set();
    const zeroCols = new Set();

    // 第一遍：记录所有 0 所在的行和列
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 0) {
                zeroRows.add(i);
                zeroCols.add(j);
            }
        }
    }

    // 第二遍：清零
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (zeroRows.has(i) || zeroCols.has(j)) {
                matrix[i][j] = 0;
            }
        }
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(mn) |
| 空间 | O(m + n) |

### 解法二：首行首列做标记 ⭐ O(1) 空间

**关键洞察**：既然不能用额外的数组标记，那就用矩阵的**第一行和第一列**来存储标记信息。

具体来说：
- `matrix[i][0] === 0` 表示第 i 行需要清零
- `matrix[0][j] === 0` 表示第 j 列需要清零

**但有一个问题**：第一行和第一列本身也可能有 0，它们的清零信息会被覆盖。所以需要两个额外变量 `firstRowHasZero` 和 `firstColHasZero` 来单独记录。

**步骤**：

1. 检查第一行和第一列是否原本包含 0（用两个布尔变量记录）
2. 遍历矩阵的其余部分（从 `[1][1]` 开始），遇到 0 时：
   - `matrix[i][0] = 0`（标记第 i 行）
   - `matrix[0][j] = 0`（标记第 j 列）
3. 根据首行/首列的标记，将对应行列清零（跳过首行首列）
4. 如果第一步发现首行/首列原本有 0，则将它们单独清零

```
演示过程：

初始矩阵:          检查首行/首列:      遍历标记:
[1, 1, 1]         firstRowHas = false  [1, 0, 1]   ← 由于 matrix[1][1]=0
[1, 0, 1]         firstColHas = false  [0, 0, 1]     把 [1][0] 和 [0][1] 标记
[1, 1, 1]                              [1, 1, 1]

按标记清零:         最终:
[1, 0, 1]          [1, 0, 1]
[0, 0, 0]          [0, 0, 0]
[1, 0, 1]          [1, 0, 1]
```

```javascript
function setZeroes(matrix) {
    const m = matrix.length;
    const n = matrix[0].length;

    // 第一步：检查第一行和第一列是否有 0
    let firstRowHasZero = false;
    let firstColHasZero = false;

    for (let j = 0; j < n; j++) {
        if (matrix[0][j] === 0) {
            firstRowHasZero = true;
            break;
        }
    }
    for (let i = 0; i < m; i++) {
        if (matrix[i][0] === 0) {
            firstColHasZero = true;
            break;
        }
    }

    // 第二步：用第一行和第一列做标记
    for (let i = 1; i < m; i++) {
        for (let j = 1; j < n; j++) {
            if (matrix[i][j] === 0) {
                matrix[i][0] = 0;  // 标记第 i 行
                matrix[0][j] = 0;  // 标记第 j 列
            }
        }
    }

    // 第三步：根据标记清零（跳过第一行和第一列）
    for (let i = 1; i < m; i++) {
        for (let j = 1; j < n; j++) {
            if (matrix[i][0] === 0 || matrix[0][j] === 0) {
                matrix[i][j] = 0;
            }
        }
    }

    // 第四步：处理第一行和第一列
    if (firstRowHasZero) {
        for (let j = 0; j < n; j++) {
            matrix[0][j] = 0;
        }
    }
    if (firstColHasZero) {
        for (let i = 0; i < m; i++) {
            matrix[i][0] = 0;
        }
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(mn) — 常数次遍历 |
| 空间 | O(1) — 只用了两个布尔变量 |

## 易错点

### 错误 1：遍历顺序导致标记被覆盖

```javascript
// 错误！标记和清零在同一个循环中做
for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
        if (matrix[i][j] === 0) {
            matrix[i][0] = 0;
            matrix[0][j] = 0;
        }
        // 这里马上检查 matrix[i][0] 或 matrix[0][j] 会出问题
    }
}
```

**问题**：标记和清零不能在同一次遍历中完成，因为新的标记会互相干扰。必须先完成所有标记，再进行清零。

### 错误 2：忘记单独处理首行首列

```javascript
// 错误！直接用 matrix[0][0] 既表示第一行又表示第一列
// matrix[0][0] 会同时被第一行和第一列使用，产生冲突
```

**修正**：使用两个独立的布尔变量 `firstRowHasZero` 和 `firstColHasZero`。

### 错误 3：标记后立即清零首行/首列

```javascript
// 错误！在"第三步根据标记清零"之前就处理了首行首列
if (firstRowHasZero) {
    for (let j = 0; j < n; j++) matrix[0][j] = 0;
}
// 此时如果首行的某列还是其他行的标记，该标记就被销毁了
```

**修正**：首行首列的清零必须放在最后。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 289. 生命游戏 | 中等 | 原地修改 + 用特殊值标记状态转换 |
| 48. 旋转图像 | 中等 | 原地修改矩阵的另一种思路（转置+翻转） |
| 59. 螺旋矩阵 II | 中等 | 同样是矩阵遍历，边界控制 |
| 36. 有效的数独 | 中等 | 行/列/块的标记与检查 |
