---
id: "rotting-oranges"
title: "腐烂的橘子"
difficulty: "medium"
category: "graph"
leetcode: 994
tags: ["图", "BFS", "多源BFS"]
template: |
  function orangesRotting(grid) {
    // grid: 0 = 空，1 = 新鲜橘子，2 = 腐烂橘子
    // 返回所有新鲜橘子腐烂所需的最少分钟数，如果不可能则返回 -1
  }
testCases:
  - input: [[[2,1,1],[1,1,0],[0,1,1]]]
    expected: 4
  - input: [[[2,1,1],[0,1,1],[1,0,1]]]
    expected: -1  // 左下角的新鲜橘子永远无法被腐烂
  - input: [[[0,2]]]
    expected: 0  // 没有新鲜橘子，不需要时间
---

## 问题理解

**腐烂规则**：每分钟，腐烂的橘子会使其上下左右四个方向相邻的新鲜橘子也腐烂。

```
输入:
[2, 1, 1]
[1, 1, 0]
[0, 1, 1]

第 0 分钟: 只有 (0,0) 是腐烂的
第 1 分钟: (0,1) 和 (1,0) 被腐烂
第 2 分钟: (0,2) 和 (1,1) 被腐烂
第 3 分钟: (2,1) 被腐烂
第 4 分钟: (2,2) 被腐烂
所有橘子腐烂，返回 4
```

**核心**：这是一个**多源 BFS**——多个腐烂橘子同时向外扩散。需要记录扩散的层数（分钟数）。

## 思路拆解

### 解法一：多源 BFS ⭐ 标准解

**思路**：
1. 遍历网格，将所有腐烂橘子（值为 2）的位置入队，同时统计新鲜橘子（值为 1）的数量
2. 进行 BFS，每一轮（分钟）处理当前队列中的所有腐烂橘子，将它们相邻的新鲜橘子变为腐烂并入队
3. 每轮结束后分钟数 +1
4. BFS 结束后，如果还有新鲜橘子剩余，返回 -1；否则返回分钟数

```
演示:

初始: 腐烂橘子入队: [(0,0)], freshCount = 5

第 1 轮（size=1）:
  (0,0) → 腐烂 (0,1) 和 (1,0)
  队列: [(0,1), (1,0)], freshCount = 3, minutes = 1

第 2 轮（size=2）:
  (0,1) → 腐烂 (0,2)
  (1,0) → 腐烂 (1,1)
  队列: [(0,2), (1,1)], freshCount = 1, minutes = 2

第 3 轮（size=2）:
  (0,2) → 无新腐烂
  (1,1) → 腐烂 (2,1)
  队列: [(2,1)], freshCount = 1, minutes = 3

第 4 轮（size=1）:
  (2,1) → 腐烂 (2,2)
  队列: [(2,2)], freshCount = 0, minutes = 4

第 5 轮（size=1）:
  (2,2) → 无新腐烂
  队列: [], freshCount = 0

返回 minutes = 4
```

```javascript
function orangesRotting(grid) {
    const m = grid.length;
    const n = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    const queue = [];
    let freshCount = 0;

    // 1. 找出所有腐烂橘子 + 统计新鲜橘子
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === 2) {
                queue.push([i, j]);
            } else if (grid[i][j] === 1) {
                freshCount++;
            }
        }
    }

    // 如果没有新鲜橘子，返回 0
    if (freshCount === 0) return 0;

    let minutes = 0;

    // 2. 多源 BFS
    while (queue.length > 0) {
        const size = queue.length; // 当前分钟要处理的腐烂橘子数

        for (let i = 0; i < size; i++) {
            const [row, col] = queue.shift();

            for (const [dr, dc] of dirs) {
                const nr = row + dr;
                const nc = col + dc;

                if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
                    grid[nr][nc] = 2;   // 腐烂它
                    freshCount--;         // 新鲜 -1
                    queue.push([nr, nc]); // 入队，下一分钟扩散
                }
            }
        }

        // 这一分钟结束后，只有队列非空才计数（因为最后一轮可能没有新腐烂）
        if (queue.length > 0) {
            minutes++;
        }
    }

    return freshCount === 0 ? minutes : -1;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(mn) |
| 空间 | O(mn) — 队列最多存所有格子 |

### 解法二：多源 BFS（简化版，minutes 无条件递增）

**变体写法**：不判断 `queue.length > 0`，而是用不同的方式处理 minutes。

```javascript
function orangesRotting(grid) {
    const m = grid.length;
    const n = grid[0].length;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    const queue = [];
    let freshCount = 0;

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === 2) queue.push([i, j]);
            else if (grid[i][j] === 1) freshCount++;
        }
    }

    let minutes = 0;

    while (queue.length > 0 && freshCount > 0) {
        const size = queue.length;
        for (let i = 0; i < size; i++) {
            const [row, col] = queue.shift();
            for (const [dr, dc] of dirs) {
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
                    grid[nr][nc] = 2;
                    freshCount--;
                    queue.push([nr, nc]);
                }
            }
        }
        minutes++;
    }

    return freshCount === 0 ? minutes : -1;
}
```

## 易错点

### 错误 1：minutes 的计数方式

```javascript
// 错误！每处理一个节点就 minutes++
while (queue.length > 0) {
    const [row, col] = queue.shift();
    minutes++; // 不对！
    // ...
}
```

应该按**层**（分钟）计数，处理完一层（一整轮）后才 `minutes++`。

### 错误 2：忘记检查 freshCount === 0 的边界

```javascript
// 如果初始就没有新鲜橘子，应该返回 0，不是 -1
if (freshCount === 0) return 0;
```

### 错误 3：没有在入队时标记

```javascript
// 出队时才标记为 2
grid[row][col] = 2; // 此时这个新鲜橘子可能已被另一个腐烂橘子加入队列
```

必须在发现腐烂新鲜橘子时（入队前）立即将格子值改为 2。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 542. 01 矩阵 | 中等 | 同样是多源 BFS，从所有 0 出发找最近的 1 |
| 286. 墙与门 | 中等 | 多源 BFS 填距离 |
| 417. 太平洋大西洋水流问题 | 中等 | 多源 DFS/BFS 从边界出发 |
| 909. 蛇梯棋 | 中等 | BFS 在特殊网格上的应用 |
