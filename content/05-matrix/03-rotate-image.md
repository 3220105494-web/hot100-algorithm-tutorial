---
id: "rotate-image"
title: "旋转图像"
difficulty: "medium"
category: "matrix"
leetcode: 48
tags: ["矩阵", "数学", "原地算法"]
template: |
  function rotate(matrix) {
    // matrix 是 n x n 的二维矩阵，表示一幅图像
    // 原地将图像顺时针旋转 90 度
    // 请不要使用额外矩阵
  }
testCases:
  - input: [[[1,2,3],[4,5,6],[7,8,9]]]
    expected: [[7,4,1],[8,5,2],[9,6,3]]
  - input: [[[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]]
    expected: [[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]
  - input: [[[1]]]
    expected: [[1]]
  - input: [[[1,2],[3,4]]]
    expected: [[3,1],[4,2]]
---

## 问题理解

**输入**：
- `matrix`: n x n 的方阵（正方形矩阵）

**输出**：
- 原地将矩阵**顺时针旋转 90 度**

**核心约束**：必须原地修改，不能分配新的 n x n 矩阵。

```
输入: [[1,2,3],
       [4,5,6],
       [7,8,9]]

输出: [[7,4,1],
       [8,5,2],
       [9,6,3]]

可视化：
  1  2  3            7  4  1
  4  5  6   → 顺时针  8  5  2
  7  8  9   旋转90°   9  6  3
```

**关键观察**：矩阵旋转 90 度后，位置 `(i, j)` 的元素会移动到 `(j, n-1-i)`。

## 思路拆解

### 解法一：转置 + 水平翻转 ⭐ 最优解

**数学事实**：顺时针旋转 90 度 = **先转置 + 再水平翻转每一行**

```
证明（对于位置 (i, j) 的元素）：

原始位置:               (i, j)   → 值为 val
转置后:                 (j, i)   → 两坐标交换
水平翻转后（每行反转）:  (j, n-1-i) → 列索引变成从右数

结果：位置 (i, j) 的元素移动到了 (j, n-1-i)
—— 这正是顺时针旋转 90 度的公式！
```

**可视化演示**：

```
原始:        转置:       水平翻转:
1 2 3       1 4 7       7 4 1
4 5 6  →    2 5 8  →    8 5 2
7 8 9       3 6 9       9 6 3
```

**关键细节**：转置时只需要遍历对角线以上的部分（`j > i`），否则会交换两次又换回去。

```javascript
function rotate(matrix) {
    const n = matrix.length;

    // 步骤 1: 转置 — 沿主对角线翻转
    // 只遍历对角线以上：for j = i + 1
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            // 交换 matrix[i][j] 和 matrix[j][i]
            const temp = matrix[i][j];
            matrix[i][j] = matrix[j][i];
            matrix[j][i] = temp;
        }
    }

    // 步骤 2: 水平翻转 — 每一行反转
    for (let i = 0; i < n; i++) {
        let left = 0;
        let right = n - 1;
        while (left < right) {
            const temp = matrix[i][left];
            matrix[i][left] = matrix[i][right];
            matrix[i][right] = temp;
            left++;
            right--;
        }
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) — 遍历每个元素 |
| 空间 | O(1) — 原地操作 |

### 解法二：四位置轮换法

**思路**：矩阵的旋转可以看作一组"四元环"的轮换。从外到内，对于每一层的每一个元素，将四个对应位置的元素按顺时针方向轮换一次。

```
对于一个 4x4 矩阵，位置 (0, 1) 的四元环是：
(0, 1) → (1, 3) → (3, 2) → (2, 0) → 回到 (0, 1)

规律：
(r, c) → (c, n-1-r) → (n-1-r, n-1-c) → (n-1-c, r)
```

```javascript
function rotate(matrix) {
    const n = matrix.length;

    // 逐层处理
    for (let layer = 0; layer < Math.floor(n / 2); layer++) {
        const first = layer;
        const last = n - 1 - layer;

        for (let i = first; i < last; i++) {
            const offset = i - first;

            // 保存上方元素
            const top = matrix[first][i];

            // 左 → 上
            matrix[first][i] = matrix[last - offset][first];

            // 下 → 左
            matrix[last - offset][first] = matrix[last][last - offset];

            // 右 → 下
            matrix[last][last - offset] = matrix[i][last];

            // 上 → 右
            matrix[i][last] = top;
        }
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n²) |
| 空间 | O(1) |

### 两种解法对比

| 维度 | 转置+翻转 | 四位置轮换 |
|------|-----------|------------|
| 直观性 | 高 — 两步操作独立清晰 | 低 — 位置映射需要推导 |
| 记忆难度 | 低 — "转置再反转" | 高 — 四个位置的索引公式 |
| 面试推荐 | **强烈推荐** | 了解即可 |

## 易错点

### 错误 1：转置时遍历所有 j（包括 j < i）

```javascript
// 错误！遍历了所有 j，会把交换过的元素又换回去
for (let j = 0; j < n; j++) {
    [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]];
}
```

**后果**：换两次等于没换，转置失败。

**修正**：`for (let j = i + 1; j < n; j++)`，只交换对角线以上的部分。

### 错误 2：用解构赋值导致交换问题

```javascript
// 这种写法在转置时（非对称交换）其实没问题
// 但容易写成错误的索引
[matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]];
// 如果 j 也从 0 开始，会被交换两次
```

### 错误 3：旋转方向混淆

```javascript
// 转置 + 水平翻转 = 顺时针 90°
// 转置 + 垂直翻转 = 逆时针 90°
// 如果混淆了翻转方向，得到的矩阵方向就不对
```

**记忆技巧**：`顺时针 = 转置 + 每行反转`；`逆时针 = 转置 + 每列反转`

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 54. 螺旋矩阵 | 中等 | 矩阵遍历方向控制 |
| 832. 翻转图像 | 简单 | 水平翻转 + 0/1 反转 |
| 1886. 判断矩阵经轮转后是否一致 | 简单 | 旋转 0/90/180/270 度的结果比较 |
| 867. 转置矩阵 | 简单 | 单一的转置操作（不一定原地） |
