---
id: "search-a-2d-matrix-ii"
title: "搜索二维矩阵 II"
difficulty: "medium"
category: "matrix"
leetcode: 240
tags: ["矩阵", "二分查找", "分治"]
template: |
  function searchMatrix(matrix, target) {
    // matrix: m x n 矩阵，每行从左到右递增，每列从上到下递增
    // 返回 target 是否在矩阵中
  }
testCases:
  - input: [[[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]], 5]
    expected: true
  - input: [[[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]], 20]
    expected: false
  - input: [[[-5]], -5]
    expected: true
  - input: [[[1,1]], 2]
    expected: false
---

## 问题理解

**输入**：
- `matrix`: m x n 整数矩阵，满足每行从左到右严格/非严格递增，每列从上到下严格/非严格递增
- `target`: 目标值

**输出**：
- `true` 如果 target 在矩阵中，否则 `false`

**矩阵的有序性质**：

```
输入：
[ 1,  4,  7, 11, 15]
[ 2,  5,  8, 12, 19]
[ 3,  6,  9, 16, 22]
[10, 13, 14, 17, 24]
[18, 21, 23, 26, 30]

性质：
- 每行：左 < 右  ✓
- 每列：上 < 下  ✓
- 但是 matrix[i][j] 不保证大于 matrix[i-1][j+1]
  （例如 3（第3行第1列）和 4（第1行第2列）：3 < 4，这没问题
    但 18（第5行第1列）和 11（第1行第4列）：18 > 11，不符合全局有序）
```

**关键约束**：这个矩阵不是全局有序的，不能用简单的二分查找。

## 思路拆解

### 解法一：从右上角开始搜索 ⭐ Z 字形搜索

**关键洞察**：从**右上角**开始，这个位置具有特殊性质——它是当前行的最大值，同时也是当前列的最小值。

因此：
- 如果 `matrix[row][col] > target` → target 不可能在当前列（因为这一列下面的值更大），`col--`
- 如果 `matrix[row][col] < target` → target 不可能在当前行（因为这一行左边的值更小），`row++`

每次比较，**排除一整行或一整列**，复杂度 O(m + n)。

```
演示搜索 target = 12：

[ 1,  4,  7, 11, 15]   ← 起点 (0,4)=15
[ 2,  5,  8, 12, 19]
[ 3,  6,  9, 16, 22]
[10, 13, 14, 17, 24]
[18, 21, 23, 26, 30]

步骤:
(0,4)=15 > 12 → 排除第4列, col=3
(0,3)=11 < 12 → 排除第0行, row=1
(1,3)=12 == 12 → 找到！
```

```javascript
function searchMatrix(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;

    // 从右上角开始
    let row = 0;
    let col = n - 1;

    while (row < m && col >= 0) {
        const current = matrix[row][col];

        if (current === target) {
            return true;
        } else if (current > target) {
            // 当前值大于目标 → 排除当前列（下方都更大）
            col--;
        } else {
            // 当前值小于目标 → 排除当前行（左边都更小）
            row++;
        }
    }

    return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m + n) — 最多走 m + n 步 |
| 空间 | O(1) |

**为什么从右上角开始？**
- 同理也可以从左下角开始（性质对称）
- **不能**从左上角或右下角开始，因为左上角同时是最小值，无法判断该往哪走

### 解法二：逐行二分查找

**思路**：对每一行单独使用二分查找（因为行内是有序的）。

```javascript
function searchMatrix(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;

    // 优化：只搜索可能有 target 的行
    for (let i = 0; i < m; i++) {
        // 如果该行最小值 > target 或最大值 < target，跳过
        if (matrix[i][0] > target || matrix[i][n - 1] < target) {
            continue;
        }

        // 行内二分查找
        let left = 0, right = n - 1;
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            if (matrix[i][mid] === target) {
                return true;
            } else if (matrix[i][mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
    }

    return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m log n) |
| 空间 | O(1) |

### 两种解法对比

| 维度 | Z 字形（右上角） | 逐行二分 |
|------|-----------------|----------|
| 时间 | O(m + n) | O(m log n) |
| 空间 | O(1) | O(1) |
| 适合 | m 和 n 相近时 | n 特别大时 |
| 面试推荐 | **强烈推荐**（优雅） | 备选 |

**时间复杂度比较**：
- 当 m=n=1000 时：Z 字形 2000 步，二分 10000 步 → Z 字形更快
- 当 m=10, n=10^6 时：Z 字形约 10^6 步，二分约 10×20=200 步 → 二分更快

## 易错点

### 错误 1：从左上角开始

```javascript
// 错误！从左上角开始
let row = 0, col = 0;
while (row < m && col < n) {
    if (matrix[row][col] > target) {
        // 该往哪走？左上角的值是局部最小值，无法确定方向
        row--; // ?
        col--; // ? 不可行！
    }
}
```

**原因**：左上角同时是当前行和当前列的最小值。如果左上角的值小于 target，target 可能在右边也可能在下边，无法判定优先级。必须从右上角或左下角开始。

### 错误 2：边界条件写错

```javascript
// 错误！
while (row < m && col < n) { ... } // col 应该是 >= 0
```

右上角出发时，col 是从右往左走的，所以条件应该是 `col >= 0`，不是 `col < n`。

### 错误 3：对"排除"的理解错误

```javascript
// 错误理解！
if (matrix[row][col] > target) {
    row--; // 以为可以往上走
}
```

从右上角出发，当前值大于 target 时，不能往上走（上面的值更小，但 target 可能已经不在这一列了）。正确的做法是先排除整列（`col--`），因为这一列从当前行往下全都大于 target。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 74. 搜索二维矩阵 | 中等 | 更严格的排序（全局有序），可直接二分 |
| 378. 有序矩阵中第 K 小的元素 | 中等 | 有序矩阵 + 值域二分 |
| 1351. 统计有序矩阵中的负数 | 简单 | 利用有序性，从右上角开始统计 |
| 1428. 至少有一个 1 的最左端列 | 中等 | 二分 + 有序矩阵性质 |
