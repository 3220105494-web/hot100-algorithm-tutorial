# 第8章：图论 (Graph)

## 什么是图

图由**节点**（vertices/nodes）和**边**（edges）组成，用于表示对象之间的连接关系。

> **核心思维：图是树的推广。树是无环连通图，图允许有环且不一定连通。遍历时需要记录 visited 防止重复访问。**

## 图在算法题中的常见形式

### 1. 网格图（隐式图）
用二维数组 `grid` 表示，每个格子是一个节点，相邻格子之间有边。

```javascript
// 网格图的四个方向
const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
```

### 2. 邻接表
每个节点对应一个邻居列表。

```javascript
// graph[i] = [j, k, ...] 表示节点 i 到 j、k 有边
const graph = [[1, 2], [0, 2], [0, 1, 3], [2]];
```

### 3. 显式节点（Trie 等特殊结构）
每个节点有指向子节点的引用。

## 三大核心算法

### 算法一：DFS/BFS 遍历（Flood Fill）

**DFS**：递归或栈，适合"连通区域"、"路径存在性"
**BFS**：队列，适合"最短路径"、"最短时间"、"层数"

```javascript
// 网格图 DFS 模板
function dfs(grid, row, col) {
    // 越界/已访问/不满足条件 → 返回
    if (row < 0 || row >= m || col < 0 || col >= n) return;
    if (visited[row][col] || grid[row][col] === '0') return;

    visited[row][col] = true;

    // 向四个方向扩展
    for (const [dr, dc] of dirs) {
        dfs(grid, row + dr, col + dc);
    }
}
```

### 算法二：多源 BFS

从多个起始点同时开始 BFS。所有源点入队，同时向外扩散。

**适用问题**：腐烂的橘子（多源同时扩散），01 矩阵（多源最近距离）

### 算法三：拓扑排序

对有向无环图（DAG）的节点进行线性排序，使得每条边 `u → v` 中 `u` 在 `v` 之前。

**两种实现**：
- **Kahn 算法（BFS）**：计算入度，入度为 0 的节点入队，逐个移除
- **DFS + 三色标记**：0=未访问，1=访问中（当前路径），2=已处理。遇到 1 表示有环

```javascript
// Kahn 算法模板（BFS 拓扑排序）
function topologicalSort(n, prerequisites) {
    // 建图 + 计算入度
    const graph = Array.from({ length: n }, () => []);
    const indegree = Array(n).fill(0);
    for (const [to, from] of prerequisites) { // 注意边的方向
        graph[from].push(to);
        indegree[to]++;
    }

    // 入度为 0 的节点入队
    const queue = [];
    for (let i = 0; i < n; i++) {
        if (indegree[i] === 0) queue.push(i);
    }

    // BFS
    const result = [];
    while (queue.length) {
        const node = queue.shift();
        result.push(node);
        for (const neighbor of graph[node]) {
            indegree[neighbor]--;
            if (indegree[neighbor] === 0) {
                queue.push(neighbor);
            }
        }
    }

    // 如果结果长度 == n，无环；否则有环
    return result.length === n ? result : [];
}
```

### 算法四：并查集（Union-Find）

用于维护集合的合并和查询操作，适合"连通分量"问题。

```javascript
class UnionFind {
    constructor(n) {
        this.parent = Array.from({ length: n }, (_, i) => i);
        this.rank = Array(n).fill(0);
    }

    find(x) {
        if (this.parent[x] !== x) {
            this.parent[x] = this.find(this.parent[x]); // 路径压缩
        }
        return this.parent[x];
    }

    union(x, y) {
        const px = this.find(x);
        const py = this.find(y);
        if (px === py) return;
        // 按秩合并
        if (this.rank[px] < this.rank[py]) {
            this.parent[px] = py;
        } else if (this.rank[px] > this.rank[py]) {
            this.parent[py] = px;
        } else {
            this.parent[py] = px;
            this.rank[px]++;
        }
    }
}
```

### 算法五：Trie（前缀树）

Trie 是一种特殊的树形数据结构，用于高效存储和检索字符串。虽然不是严格意义上的"图"，但节点结构类似图的邻接关系。

## 本章路线图

| 题号 | 题目 | 难度 | 核心技巧 |
|------|------|------|----------|
| 1 | 岛屿数量 | 中等 | DFS/BFS Flood Fill 或 并查集 |
| 2 | 腐烂的橘子 | 中等 | 多源 BFS + 时间跟踪 |
| 3 | 课程表 | 中等 | 拓扑排序（BFS 或 DFS） |
| 4 | 实现 Trie (前缀树) | 中等 | Trie 节点设计 + 遍历 |
