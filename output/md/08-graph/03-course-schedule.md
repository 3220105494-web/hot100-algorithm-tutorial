---
id: "course-schedule"
title: "课程表"
difficulty: "medium"
category: "graph"
leetcode: 207
tags: ["图", "拓扑排序", "BFS", "DFS", "环检测"]
template: |
  function canFinish(numCourses, prerequisites) {
    // numCourses: 课程总数 (0 到 n-1)
    // prerequisites: [a, b] 表示要学 a 必须先学 b（b → a）
    // 返回是否能完成所有课程
  }
testCases:
  - input: [2, [[1,0]]]
    expected: true  // 先学 0 再学 1，可以
  - input: [2, [[1,0],[0,1]]]
    expected: false  // 0 和 1 互相依赖，形成环
  - input: [5, [[1,4],[2,4],[3,1],[3,2]]]
    expected: true
---

## 问题理解

**问题转化**：这是一个**拓扑排序**问题。每门课程是图中的一个节点，`[a, b]` 表示一条从 `b` 指向 `a` 的边。如果能完成所有课程，说明图中**没有环**（是有向无环图 DAG）。

```
输入: numCourses = 2, prerequisites = [[1,0],[0,1]]
图: 0 → 1 → 0  （有环！）
输出: false

输入: numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]
图:
  0 → 1 → 3
  0 → 2 → 3
输出: true（无环，DAG）
```

**关键**：检测有向图中是否存在环。

## 思路拆解

### 解法一：Kahn 算法（BFS 拓扑排序） ⭐

**思路**：每次移除一个入度为 0 的节点（即没有前置依赖的课程），将其从图中移除，更新相关节点的入度。如果最终能移除所有节点，则无环。

```
演示（numCourses=4, [[1,0],[2,0],[3,1],[3,2]]）:

建图: 0→1, 0→2, 1→3, 2→3
入度: [0, 1, 1, 2]

第1轮: 入度为 0 的节点: [0], 入队
       移除 0 → 更新 1 和 2 的入度: [0, 0, 0, 2]
       入度为 0 的新节点: [1, 2]

第2轮: 队列: [1, 2]
       移除 1 → 更新 3 的入度: [0, 0, 0, 1]
       移除 2 → 更新 3 的入度: [0, 0, 0, 0]
       入度为 0 的新节点: [3]

第3轮: 队列: [3]
       移除 3

所有 4 个节点都被移除 → 无环，返回 true
```

```javascript
function canFinish(numCourses, prerequisites) {
    // 1. 建图 + 计算入度
    const graph = Array.from({ length: numCourses }, () => []);
    const indegree = Array(numCourses).fill(0);

    for (const [course, prereq] of prerequisites) {
        graph[prereq].push(course); // prereq → course
        indegree[course]++;
    }

    // 2. 所有入度为 0 的节点入队
    const queue = [];
    for (let i = 0; i < numCourses; i++) {
        if (indegree[i] === 0) {
            queue.push(i);
        }
    }

    // 3. BFS 拓扑排序
    let completed = 0; // 已完成的课程数

    while (queue.length > 0) {
        const course = queue.shift();
        completed++;

        // 移除当前课程，更新邻居的入度
        for (const nextCourse of graph[course]) {
            indegree[nextCourse]--;
            if (indegree[nextCourse] === 0) {
                queue.push(nextCourse);
            }
        }
    }

    // 4. 如果所有课程都完成了，说明无环
    return completed === numCourses;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(V + E) — V 个节点 + E 条边 |
| 空间 | O(V + E) |

### 解法二：DFS 三色标记法

**思路**：用三种颜色标记节点：
- 0（白色）：未访问
- 1（灰色）：当前递归路径中（访问中）
- 2（黑色）：已完成处理

如果在 DFS 过程中遇到灰色节点（即当前路径上的节点），说明存在环。

```javascript
function canFinish(numCourses, prerequisites) {
    // 建图
    const graph = Array.from({ length: numCourses }, () => []);
    for (const [course, prereq] of prerequisites) {
        graph[prereq].push(course);
    }

    // 0 = 未访问, 1 = 访问中, 2 = 已完成
    const state = Array(numCourses).fill(0);

    function hasCycle(course) {
        if (state[course] === 1) return true;  // 遇到访问中的节点 → 有环
        if (state[course] === 2) return false; // 已处理过 → 无环

        state[course] = 1; // 标记为访问中

        // 遍历所有后续课程
        for (const nextCourse of graph[course]) {
            if (hasCycle(nextCourse)) {
                return true;
            }
        }

        state[course] = 2; // 标记为已完成
        return false;
    }

    // 对每个节点进行 DFS（图可能不连通）
    for (let i = 0; i < numCourses; i++) {
        if (hasCycle(i)) {
            return false;
        }
    }

    return true;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(V + E) |
| 空间 | O(V + E) |

### 两种解法对比

| 维度 | Kahn (BFS) | DFS 三色 |
|------|-----------|----------|
| 直观性 | 高（一步步移除） | 中（需要理解三种状态） |
| 输出拓扑序 | 自然输出 | 需要额外收集 |
| 检测环 | completed !== n | 遇到灰色节点 |
| 面试推荐 | **首选** | 展示 DFS 思路 |

## 易错点

### 错误 1：边的方向搞反

```javascript
// 错误！[a, b] 表示 "要学 a 必须先学 b"
// 所以 b → a（先学 b 再学 a）
for (const [course, prereq] of prerequisites) {
    graph[course].push(prereq); // 错误！方向反了
    indegree[prereq]++;         // 入度也算反了
}
```

**正确**：`graph[prereq].push(course)`，`indegree[course]++`。

### 错误 2：遗漏不连通图的情况

```javascript
// 问题：图可能不连通，需要检查所有节点
for (let i = 0; i < numCourses; i++) {
    if (hasCycle(i)) return false; // 遍历所有节点
}
```

### 错误 3：Kahn 算法中 completed 计数位置错误

```javascript
// 应该在出队时计数，不是入队时
// 同一个节点可能先入队，再在后面的循环中才被处理
```

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 210. 课程表 II | 中等 | 不仅判断能否完成，还要给出上课顺序 |
| 269. 火星词典 | 困难 | 从字符串推导字母顺序（拓扑排序） |
| 444. 序列重建 | 中等 | 验证给定的序列是否是唯一的拓扑排序 |
| 310. 最小高度树 | 中等 | 从叶节点开始 BFS（类似拓扑排序） |
