---
id: "word-search"
title: "单词搜索"
difficulty: "medium"
category: "backtracking"
leetcode: 79
tags: ["回溯", "DFS", "二维网格"]
template: |
  function solution(board, word) {
    // board: m×n 的二维字符网格
    // word: 要搜索的单词
    // 如果单词存在于网格中返回 true，否则返回 false
  }
testCases:
  - input: [[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCCED"]
    expected: true
  - input: [[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "SEE"]
    expected: true
  - input: [[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCB"]
    expected: false
---

## 问题理解

**输入**：
- `board`: m x n 的二维字符网格，1 ≤ m, n ≤ 6
- `word`: 长度 1 ≤ k ≤ 15 的字符串

**输出**：
- 如果 `word` 存在于网格中返回 `true`，否则返回 `false`

**规则**：
- 相邻单元格指水平或垂直方向的邻居（4 个方向：上、下、左、右）
- 同一个单元格内的字母不允许被重复使用

**约束**：
- 字母区分大小写
- board 和 word 都由英文字母组成

**边界条件**：
- `word.length > m × n` 时不可能找到，可以提前返回 false
- `word.length === 1` 时只需检查 board 中是否有该字母

## 思路拆解

### 解法一：DFS + 原地标记 ⭐ 最优解

**思路**：对于 board 中每个等于 `word[0]` 的单元格，启动一个 DFS 在四个方向搜索下一个字母。

**核心优化**：在当前层级将访问过的单元格临时修改为一个特殊字符（如 `'#'`），回溯时恢复。这样可以省去 visited 数组。

```javascript
function solution(board, word) {
  const m = board.length;
  const n = board[0].length;

  // 优化：提前判断字符数量是否足够
  if (word.length > m * n) return false;

  function dfs(i, j, index) {
    // 匹配完整个单词
    if (index === word.length) return true;

    // 越界检查
    if (i < 0 || i >= m || j < 0 || j >= n) return false;

    // 当前字符不匹配
    if (board[i][j] !== word[index]) return false;

    // 标记为已访问（原地修改）
    const temp = board[i][j];
    board[i][j] = '#';

    // 向四个方向搜索下一个字符
    const found =
      dfs(i + 1, j, index + 1) ||  // 下
      dfs(i - 1, j, index + 1) ||  // 上
      dfs(i, j + 1, index + 1) ||  // 右
      dfs(i, j - 1, index + 1);    // 左

    // 恢复字符（回溯）
    board[i][j] = temp;

    return found;
  }

  // 遍历所有起点
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (board[i][j] === word[0]) {
        if (dfs(i, j, 0)) {
          return true;
        }
      }
    }
  }

  return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m × n × 3^k) — 每个起点，每个方向有 3 个选择（不走回头路），k 为 word 长度 |
| 空间 | O(k) — 递归栈深度等于 word 长度 |

### 解法二：DFS + 独立 visited 数组

**思路**：和使用原地标记相同，但用一个独立的二维布尔数组记录访问状态。

```javascript
function solution(board, word) {
  const m = board.length;
  const n = board[0].length;

  if (word.length > m * n) return false;

  function dfs(i, j, index, visited) {
    if (index === word.length) return true;

    if (i < 0 || i >= m || j < 0 || j >= n) return false;
    if (visited[i][j]) return false;
    if (board[i][j] !== word[index]) return false;

    visited[i][j] = true;

    const found =
      dfs(i + 1, j, index + 1, visited) ||
      dfs(i - 1, j, index + 1, visited) ||
      dfs(i, j + 1, index + 1, visited) ||
      dfs(i, j - 1, index + 1, visited);

    visited[i][j] = false;  // 回溯

    return found;
  }

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (board[i][j] === word[0]) {
        const visited = Array.from({ length: m }, () => new Array(n).fill(false));
        if (dfs(i, j, 0, visited)) return true;
      }
    }
  }

  return false;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(m × n × 3^k) |
| 空间 | O(m × n + k) — visited 数组 + 递归栈 |

解法一（原地标记）空间效率更高，是面试中的首选写法。

## 易错点

### ❌ 错误 1：忘记恢复 board 字符

```javascript
// 错误！标记了但没恢复
const temp = board[i][j];
board[i][j] = '#';

const found = dfs(i + 1, j, index + 1) ||
              dfs(i - 1, j, index + 1) ||
              dfs(i, j + 1, index + 1) ||
              dfs(i, j - 1, index + 1);

// 缺少 board[i][j] = temp;  ← 该格子永久被标记，其他搜索路径无法使用
return found;
```

当一个 DFS 路径探索完毕后，必须恢复该格子的值，否则从其他起点或其他路径探索时，这个格子会一直是 `#`，导致漏解。

**修正**：在 return found 前加 `board[i][j] = temp;`。

### ❌ 错误 2：边界检查顺序错误

```javascript
// 错误！先访问 board[i][j] 再判断越界
function dfs(i, j, index) {
    if (board[i][j] !== word[index]) return false;  // 可能越界！
    if (i < 0 || i >= m || j < 0 || j >= n) return false;
}
```

当 `i` 或 `j` 越界时，`board[i][j]` 会抛出错误或返回 undefined。

**修正**：越界检查必须在最前面：
```javascript
if (i < 0 || i >= m || j < 0 || j >= n) return false;
if (board[i][j] !== word[index]) return false;
```

### ❌ 错误 3：找到 word[0] 就返回 true

```javascript
// 错误！只匹配第一个字母就返回
for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
        if (board[i][j] === word[0]) {
            return true;  // word 可能长度 > 1，这不对！
        }
    }
}
```

**修正**：找到匹配的起点后，需要用 DFS 完整检查整个单词。

### ❌ 错误 4：四个方向的搜索没有用 || 短路

```javascript
// 没有用短路求值
const d1 = dfs(i + 1, j, index + 1);
const d2 = dfs(i - 1, j, index + 1);
const d3 = dfs(i, j + 1, index + 1);
const d4 = dfs(i, j - 1, index + 1);
return d1 || d2 || d3 || d4;
```

这样即使 `d1` 已经找到 true，也会继续执行 d2, d3, d4，浪费时间。

**修正**：使用 `||` 短路求值，一旦找到就停止后续方向的搜索。

## 同类题拓展

- **单词搜索 II**：给定一组单词，找出 board 中存在的所有单词 -- 使用 Trie 树 + 回溯
- **岛屿数量**（第10章）：类似网格 DFS，但没有回溯恢复的步骤
- **机器人的运动范围**：类似网格 DFS，但有额外的约束条件
