---
id: "number-of-islands"
title: "岛屿数量"
difficulty: "medium"
category: "graph"
leetcode: 200
tags: ["图", "DFS", "BFS", "并查集", "Flood Fill"]
template: |
  function numIslands(grid) {
    // grid 是 m x n 的字符网格，'1' = 陆地，'0' = 水
    // 返回岛屿的数量
  }
testCases:
  - input: [[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]]
    expected: 1
  - input: [[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]]
    expected: 3
  - input: [[["1"]]]
    expected: 1
---

## 问题理解

**岛屿**：由陆地（'1'）组成的连通区域，被水（'0'）包围。连通指水平或垂直相邻（4 方向，不含对角线）。

```
输入:
["1","1","0","0","0"]
["1","1","0","0","0"]
["0","0","1","0","0"]
["0","0","0","1","1"]

输出: 3
解释: 三个岛屿——左上角一个 2x2，中间一个单独的，右下两个连在一起的
```

**核心问题**：如何识别和标记一个"连通分量"？

## 思路拆解

### 解法一：DFS Flood Fill ⭐ 最常用

**思路**：遍历网格，每遇到一个陆地（'1'），岛屿数 +1，然后用 DFS 将这个岛屿的所有陆地标记为已访问（沉没为水或标记 visited）。

```
演示:

遇到 grid[0][0]='1', count++ → 1
  DFS 从 (0,0) 开始，将 (0,0),(0,1),(1,0),(1,1) 沉没为 '0'

继续遍历...
遇到 grid[2][2]='1', count++ → 2
  DFS 从 (2,2) 开始，沉没 (2,2)

继续遍历...
遇到 grid[3][3]='1', count++ → 3
  DFS 从 (3,3) 开始，沉没 (3,3),(3,4)

结果: 3
```

```javascript
function numIslands(grid) {
    const m = grid.length;
    const n = grid[0].length;
    let count = 0;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    function dfs(row, col) {
        // 越界或遇到水 → 返回
        if (row < 0 || row >= m || col < 0 || col >= n) return;
        if (grid[row][col] === '0') return;

        // 沉没当前陆地
        grid[row][col] = '0';

        // 向四个方向扩展
        for (const [dr, dc] of dirs) {
            dfs(row + dr, col + dc);
        }
    }

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === '1') {
                count++;
                dfs(i, j); // 沉没整个岛屿
            }
        }
    }

    return count;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(mn) — 每个格子访问一次 |
| 空间 | O(mn) — 最坏情况下递归栈（全为陆地） |

### 解法二：BFS

**思路**：用队列替代递归栈，其余逻辑相同。

```javascript
function numIslands(grid) {
    const m = grid.length;
    const n = grid[0].length;
    let count = 0;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    function bfs(startRow, startCol) {
        const queue = [[startRow, startCol]];
        grid[startRow][startCol] = '0';

        while (queue.length > 0) {
            const [row, col] = queue.shift();

            for (const [dr, dc] of dirs) {
                const nr = row + dr;
                const nc = col + dc;

                if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === '1') {
                    grid[nr][nc] = '0';  // 入队时就标记（防止重复入队）
                    queue.push([nr, nc]);
                }
            }
        }
    }

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === '1') {
                count++;
                bfs(i, j);
            }
        }
    }

    return count;
}
```

### 解法三：并查集（Union-Find）

**思路**：每个陆地格子初始为自己的集合。遍历每个陆地，将其与相邻陆地合并。最后统计有多少个不同的集合。

```javascript
class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.count = 0;  // 集合数量
    }

    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]);
        }
        return this.parent[x];
    }

    union(x, y) {
        const px = this.find(x);
        const py = this.find(y);
        if (px !== py) {
            this.parent[px] = py;
            this.count--; // 合并后集合数 -1
        }
    }
}

function numIslands(grid) {
    const m = grid.length;
    const n = grid[0].length;
    const uf = new UnionFind(m * n);

    // 统计陆地块数
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === '1') {
                uf.count++;
            }
        }
    }

    // 合并相邻陆地
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (grid[i][j] === '1') {
                // 只需要向右和向下合并（避免重复）
                if (i + 1 < m && grid[i + 1][j] === '1') {
                    uf.union(i * n + j, (i + 1) * n + j);
                }
                if (j + 1 < n && grid[i][j + 1] === '1') {
                    uf.union(i * n + j, i * n + j + 1);
                }
            }
        }
    }

    return uf.count;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(mn * alpha(mn)) — alpha 是反阿克曼函数，近似 O(1) |
| 空间 | O(mn) |

## 易错点

### 错误 1：忘记在入队时标记 visited（BFS 版）

```javascript
// 错误！在出队时才标记
const [row, col] = queue.shift();
grid[row][col] = '0'; // 此时这个节点可能已经被重复入队了
```

**后果**：同一个节点可能被多个父节点同时加入队列，导致重复处理和性能退化。必须在入队时立即标记。

### 错误 2：DFS 栈溢出

如果网格非常大且全为陆地（最坏情况 m=n=300），递归 DFS 的调用栈深度可达 90000，会栈溢出。可以考虑 BFS 或迭代 DFS。

### 错误 3：方向数组只检查了两个方向

```javascript
const dirs = [[0, 1], [1, 0]]; // 缺少上左两个方向！
```

必须检查四个方向。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 695. 岛屿的最大面积 | 中等 | DFS 时统计连通分量的大小 |
| 463. 岛屿的周长 | 简单 | 用数学方法或遍历统计边界 |
| 130. 被围绕的区域 | 中等 | 从边界开始 DFS（逆向思维） |
| 79. 单词搜索 | 中等 | DFS + 回溯（需要恢复现场） |
