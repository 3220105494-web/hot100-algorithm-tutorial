---
id: "spiral-matrix"
title: "螺旋矩阵"
difficulty: "medium"
category: "matrix"
leetcode: 54
tags: ["矩阵", "模拟", "边界控制"]
template: |
  function spiralOrder(matrix) {
    // matrix 是 m x n 的整数矩阵
    // 返回按螺旋顺序遍历得到的一维数组
  }
testCases:
  - input: [[[1,2,3],[4,5,6],[7,8,9]]]
    expected: [1,2,3,6,9,8,7,4,5]
  - input: [[[1,2,3,4],[5,6,7,8],[9,10,11,12]]]
    expected: [1,2,3,4,8,12,11,10,9,5,6,7]
  - input: [[[1]]]
    expected: [1]
  - input: [[[1,2],[3,4]]]
    expected: [1,2,4,3]
---

## 问题理解

**输入**：
- `matrix`: m x n 的整数矩阵

**输出**：
- 一个一维数组，按**顺时针螺旋顺序**遍历矩阵得到的所有元素

**核心挑战**：模拟螺旋的四个方向运动，并在合适的时机改变方向、收缩边界。

```
输入: [[1,2,3],
       [4,5,6],
       [7,8,9]]

输出: [1, 2, 3, 6, 9, 8, 7, 4, 5]

遍历顺序（顺时针螺旋）：
  1 → 2 → 3
          ↓
  4 → 5   6
  ↑       ↓
  7 ← 8 ← 9
```

## 思路拆解

### 解法一：四边界收缩法 ⭐ 标准解

**关键洞察**：螺旋遍历本质上是**逐层剥洋葱**。每一层包含四条边，走完一条边后，对应的边界收缩一位。

**核心变量**：
- `top`: 当前上边界（初始为 0）
- `bottom`: 当前下边界（初始为 m - 1）
- `left`: 当前左边界（初始为 0）
- `right`: 当前右边界（初始为 n - 1）

**每一圈的四个步骤**：

```
步骤 1: 从左到右遍历 top 边界 → top++
步骤 2: 从上到下遍历 right 边界 → right--
步骤 3: 从右到左遍历 bottom 边界（如果 top ≤ bottom）→ bottom--
步骤 4: 从下到上遍历 left 边界（如果 left ≤ right）→ left++
```

**为什么步骤 3 和 4 需要额外判断？**
- 对于单行或单列矩阵，走完步骤 1 或 2 之后可能就没东西可走了
- 例如 `[[1,2,3]]`（单行）：走完步骤 1 后 `top > bottom`，步骤 3 应该跳过

```
演示过程（3x3 矩阵）：

初始: top=0, bottom=2, left=0, right=2

第一圈:
  步骤1 — 左→右（row=0, col: 0→2）: [1, 2, 3],   top=1
  步骤2 — 上→下（col=2, row: 1→2）: 6, 9,         right=1
  步骤3 — 右→左（row=2, col: 1→0）: 8, 7,         bottom=1
  步骤4 — 下→上（col=0, row: 1→1）: 4,            left=1

第二圈:
  步骤1 — 左→右（row=1, col: 1→1）: 5,            top=2
  步骤2 — 上→下（top=2, bottom=1）: 跳过
  步骤3 — 右→左                : 跳过
  步骤4 — 下→上                : 跳过

结果: [1, 2, 3, 6, 9, 8, 7, 4, 5]
```

```javascript
function spiralOrder(matrix) {
    const m = matrix.length;
    const n = matrix[0].length;
    const result = [];

    let top = 0, bottom = m - 1;
    let left = 0, right = n - 1;

    while (top <= bottom && left <= right) {
        // 步骤 1: 左 → 右（上边界）
        for (let col = left; col <= right; col++) {
            result.push(matrix[top][col]);
        }
        top++;

        // 步骤 2: 上 → 下（右边界）
        for (let row = top; row <= bottom; row++) {
            result.push(matrix[row][right]);
        }
        right--;

        // 步骤 3: 右 → 左（下边界）—— 需要检查是否还有行
        if (top <= bottom) {
            for (let col = right; col >= left; col--) {
                result.push(matrix[bottom][col]);
            }
            bottom--;
        }

        // 步骤 4: 下 → 上（左边界）—— 需要检查是否还有列
        if (left <= right) {
            for (let row = bottom; row >= top; row--) {
                result.push(matrix[row][left]);
            }
            left++;
        }
    }

    return result;
}
```

### 解法二：方向数组法

**思路**：用 `directions` 数组定义四个方向 `[[0,1],[1,0],[0,-1],[-1,0]]`（右、下、左、上），用一个 `visited` 矩阵（或直接在原矩阵上做标记）记录已访问的位置。当前方向走到头（出界或已访问）时就切换方向。

这种方式更直观，但需要 O(mn) 额外空间。

```javascript
function spiralOrder(matrix) {
    const m = matrix.length;
    const n = matrix[0].length;
    const result = [];
    const visited = Array.from({ length: m }, () => Array(n).fill(false));

    // 四个方向：右、下、左、上
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    let dirIdx = 0; // 当前方向索引
    let row = 0, col = 0;

    for (let i = 0; i < m * n; i++) {
        result.push(matrix[row][col]);
        visited[row][col] = true;

        // 下一步的位置
        const nextRow = row + dirs[dirIdx][0];
        const nextCol = col + dirs[dirIdx][1];

        // 如果下一步出界或已访问，改变方向
        if (nextRow < 0 || nextRow >= m || nextCol < 0 || nextCol >= n || visited[nextRow][nextCol]) {
            dirIdx = (dirIdx + 1) % 4; // 顺时针切换方向
        }

        row += dirs[dirIdx][0];
        col += dirs[dirIdx][1];
    }

    return result;
}
```

| 复杂度 | 解法一（边界收缩） | 解法二（方向数组） |
|--------|---------------------|---------------------|
| 时间 | O(mn) | O(mn) |
| 空间 | O(1) | O(mn) |

## 易错点

### 错误 1：步骤 3 和 4 忘记检查边界

```javascript
// 错误！没有检查 top <= bottom 就直接走步骤 3
for (let col = right; col >= left; col--) {
    result.push(matrix[bottom][col]);
}
bottom--;
```

**后果**：对于单行矩阵 `[[1,2,3,4]]`，步骤 1 走完后 `top=1, bottom=0`。如果继续走步骤 3，会从下边界往回走，输出 `[1,2,3,4,3,2,1]`（重复元素）。

### 错误 2：边界收缩后使用错误的边界值

```javascript
// 错误！在步骤 2 中使用了更新后的 right
for (let row = top; row <= bottom; row++) {
    result.push(matrix[row][right]); // right 已经在后面被改了？
}
```

边界变量在写循环前就应该确定好，在循环体内修改边界变量会导致难以追踪的 bug。

### 错误 3：边界判断用 >= 而不是 >

```javascript
// 错误！用 top > bottom 而不是 top <= bottom
while (top > bottom && left > right) { ... }
```

正确的 while 条件应该是 `top <= bottom && left <= right`——当上边界越过下边界时停止。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 59. 螺旋矩阵 II | 中等 | 逆向操作：给定 n，生成 n x n 螺旋矩阵 |
| 885. 螺旋矩阵 III | 中等 | 从任意位置开始螺旋遍历 |
| 48. 旋转图像 | 中等 | 同类型的矩阵变换问题 |
| 498. 对角线遍历 | 中等 | 另一种特殊遍历方式 |
