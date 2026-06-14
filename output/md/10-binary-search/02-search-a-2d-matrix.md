---
id: "search-a-2d-matrix"
title: "搜索二维矩阵"
difficulty: "medium"
category: "binary-search"
leetcode: 74
tags: ["数组", "二分查找", "矩阵"]
template: |
  function solution(matrix, target) {
    // matrix 每行升序，且下一行的第一个元素大于上一行的最后一个元素
    // 判断 target 是否在矩阵中
  }
testCases:
  - input: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3]
    expected: true
  - input: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13]
    expected: false
---

## 问题理解

**输入**：
- `matrix`: m x n 二维矩阵
- 每行中的元素从左到右升序排列
- 每行的第一个元素大于前一行的最后一个元素
- `target`: 要搜索的目标值

**输出**：
- 如果 `target` 在矩阵中，返回 `true`
- 否则返回 `false`

**约束**：
- `m == matrix.length`, `n == matrix[i].length`
- `1 <= m, n <= 100`
- `-10^4 <= matrix[i][j], target <= 10^4`

**边界条件**：
- 矩阵只有一行或一列
- `target` 小于矩阵最小值或大于矩阵最大值

## 思路拆解

### 解法一：二维映射到一维 + 二分查找 ⭐ 最优解

**关键洞察**：由于"每行有序，且下一行首元素大于上一行末元素"这个性质，如果把整个矩阵按行拼接成一个一维数组，它也是有序的。因此可以把二维坐标映射到一维，直接用标准二分查找。

**坐标映射**：
- 一维索引 `idx` 对应二维坐标：`row = Math.floor(idx / n)`, `col = idx % n`
- 二维坐标 `(row, col)` 对应一维索引：`idx = row * n + col`

```javascript
function solution(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;
    let left = 0, right = m * n - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        // 将一维索引 mid 映射为二维坐标
        const row = Math.floor(mid / n);
        const col = mid % n;
        const val = matrix[row][col];

        if (val === target) {
            return true;
        } else if (val < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log(mn)) — 等价于 O(log m + log n) |
| 空间 | O(1) |

### 解法二：先定位行，再定位列

**思路**：先用二分查找确定 `target` 可能在哪一行（比较 `target` 与每行首元素和末元素），再在定位到的行内进行二分查找。

```javascript
function solution(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;

    // 二分查找确定所在行
    let top = 0, bottom = m - 1;
    while (top <= bottom) {
        const midRow = Math.floor((top + bottom) / 2);
        if (target < matrix[midRow][0]) {
            bottom = midRow - 1;
        } else if (target > matrix[midRow][n - 1]) {
            top = midRow + 1;
        } else {
            // target 可能在这一行，二分查找该行
            let left = 0, right = n - 1;
            while (left <= right) {
                const midCol = Math.floor((left + right) / 2);
                const val = matrix[midRow][midCol];
                if (val === target) return true;
                else if (val < target) left = midCol + 1;
                else right = midCol - 1;
            }
            return false;
        }
    }

    return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(log m + log n) — 两次二分查找 |
| 空间 | O(1) |

**解法比较**：解法一更简洁，一次二分查找完成；解法二思路更直观，分两步走。两种方法的时间复杂度相同。

## 易错点

### ❌ 错误 1：二维到一维映射的除法和取模搞错

```javascript
// 错误！除法和取模的分母用错了
function solution(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;
    let left = 0, right = m * n - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        const row = Math.floor(mid / m);  // ← 错误！应该除以 n
        const col = mid % m;              // ← 错误！应该对 n 取模
        // ...
    }
}
```

当 `matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]]`, `m=3, n=4` 时：
- `mid = 5`（对应一维第 5 个元素 `matrix[1][1] = 11`）
- 错误计算：`row = floor(5/3) = 1`, `col = 5%3 = 2` → `matrix[1][2] = 16`（错误！）
- 正确计算：`row = floor(5/4) = 1`, `col = 5%4 = 1` → `matrix[1][1] = 11`（正确！）

**原因**：一维索引是按"n 个元素一行"排列的，所以每行的宽度是 `n`。

**修正**：`row = Math.floor(mid / n)`, `col = mid % n`。

### ❌ 错误 2：忽略空矩阵的情况

```javascript
// 错误！没有检查矩阵是否为空
function solution(matrix, target) {
    const m = matrix.length;
    const n = matrix[0].length;  // ← 如果 matrix 为空，这里报错
    // ...
}
```

虽然题目约束 `m, n >= 1`，但在工程实践中仍应处理空输入。

**修正**：`if (!matrix.length || !matrix[0].length) return false;`

### ❌ 错误 3：解法二中只比较行首，忽略行末

```javascript
// 错误！只判断 target 是否大于行首
while (top <= bottom) {
    const midRow = Math.floor((top + bottom) / 2);
    if (target < matrix[midRow][0]) {
        bottom = midRow - 1;
    } else if (target > matrix[midRow][0]) {
        top = midRow + 1;  // ← 错误！大于行首不一定在这一行
    }
}
```

`target` 大于行首不代表它在这一行。比如 `target = 20`，第一行 `[1,3,5,7]`，`20 > 1`，但 20 不在第一行。

**修正**：同时检查 `target` 是否在 `[matrix[midRow][0], matrix[midRow][n-1]]` 区间内。

## 同类题拓展

- **搜索二维矩阵 II**（LeetCode 240）：每行每列都升序，但下一行的首元素不一定大于上一行的末元素。解法不同（从右上角出发，类似 BST）。
- **有序矩阵中第 K 小的元素**（LeetCode 378）：结合二分查找和计数。
- **在排序数组中查找第一个和最后一个位置**（本章第 3 题）：一维数组中的边界搜索。
