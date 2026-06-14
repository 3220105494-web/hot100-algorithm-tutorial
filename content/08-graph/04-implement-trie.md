---
id: "implement-trie"
title: "实现 Trie (前缀树)"
difficulty: "medium"
category: "graph"
leetcode: 208
tags: ["设计", "Trie", "树", "字符串"]
template: |
  class Trie {
    constructor() {}
    insert(word) {}     // 插入单词
    search(word) {}     // 查找单词是否完整存在
    startsWith(prefix) {} // 查找是否有单词以 prefix 开头
  }
testCases:
  - input: ["Trie","insert","search","search","startsWith","insert","search"]
    args: [[],["apple"],["apple"],["app"],["app"],["app"],["app"]]
    expected: [null,null,true,false,true,null,true]
---

## 问题理解

**Trie**（前缀树/字典树）是一种专门用于处理字符串的多叉树。每个节点代表一个字符，从根到某节点的路径上的字符连起来构成一个前缀。

```
插入 "apple" 和 "app" 后的 Trie:

        root
         |
         a
         |
         p
         |
         p  ← (这里标记为单词 "app" 的结束)
         |
         l
         |
         e  ← (这里标记为单词 "apple" 的结束)
```

**核心操作**：
- `insert(word)`: O(len) 时间插入单词
- `search(word)`: O(len) 时间查找完整单词
- `startsWith(prefix)`: O(len) 时间查找前缀

## 思路拆解

### 解法一：TrieNode + 遍历 ⭐ 标准解

**节点设计**：
- `children`: Map 或对象，存储子节点（字符 → 子节点）
- `isEnd`: 布尔值，标记该节点是否为某个单词的结尾

```javascript
class TrieNode {
    constructor() {
        this.children = {};     // 字符 → TrieNode
        this.isEnd = false;     // 是否是完整单词的结尾
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    insert(word) {
        let node = this.root;
        for (const char of word) {
            // 如果子节点不存在，创建
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }
        // 标记单词结尾
        node.isEnd = true;
    }

    search(word) {
        let node = this.root;
        for (const char of word) {
            if (!node.children[char]) {
                return false; // 路径中断，单词不存在
            }
            node = node.children[char];
        }
        // 走到单词末尾，且该节点标记为完整单词
        return node.isEnd === true;
    }

    startsWith(prefix) {
        let node = this.root;
        for (const char of prefix) {
            if (!node.children[char]) {
                return false;
            }
            node = node.children[char];
        }
        // 走到前缀末尾即可，不要求是完整单词
        return true;
    }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(L) — L 是单词/前缀长度 |
| 空间 | O(T) — T 是所有插入单词的字符总数 |

**关键区别**：`search` 和 `startsWith` 的唯一区别是最后是否检查 `isEnd`。

- `search("app")`：走到节点 p（第 2 个），检查 `isEnd`
  - 如果只插入了 "apple"，则 `isEnd = false` → 返回 `false`
- `startsWith("app")`：走到节点 p，不检查 `isEnd`，直接返回 `true`

### 解法二：使用 Map 存储 children

```javascript
class TrieNode {
    constructor() {
        this.children = new Map(); // Map<char, TrieNode>
        this.isEnd = false;
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    insert(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) {
                node.children.set(ch, new TrieNode());
            }
            node = node.children.get(ch);
        }
        node.isEnd = true;
    }

    search(word) {
        let node = this.root;
        for (const ch of word) {
            if (!node.children.has(ch)) return false;
            node = node.children.get(ch);
        }
        return node.isEnd;
    }

    startsWith(prefix) {
        let node = this.root;
        for (const ch of prefix) {
            if (!node.children.has(ch)) return false;
            node = node.children.get(ch);
        }
        return true;
    }
}
```

**Map vs 对象**：
- 对于小写字母（a-z），对象或数组（长度 26）更高效
- Map 通用性更强，适合任意 Unicode 字符

## 易错点

### 错误 1：search 忘记检查 isEnd

```javascript
search(word) {
    let node = this.root;
    for (const char of word) {
        if (!node.children[char]) return false;
        node = node.children[char];
    }
    return true; // 错误！走到末尾不一定是一个完整的单词
}
```

**修正**：`return node.isEnd === true;`

例如：只插入了 "apple"，`search("app")` 应该返回 `false`（"app" 只是一个前缀，不是插入过的完整单词）。

### 错误 2：startsWith 也检查了 isEnd

```javascript
startsWith(prefix) {
    // ...
    return node.isEnd; // 错误！前缀不需要是完整单词
}
```

前缀只需要存在路径即可，不要求是完整的单词。

### 错误 3：insert 没有标记 isEnd

```javascript
insert(word) {
    // ...
    // 忘记写 node.isEnd = true;
}
```

如果忘记标记，所有 `search` 都会返回 `false`。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 211. 添加与搜索单词 - 数据结构设计 | 中等 | Trie + DFS 处理通配符 '.' |
| 212. 单词搜索 II | 困难 | Trie + 回溯在网格中搜索 |
| 648. 单词替换 | 中等 | 用 Trie 找最短词根 |
| 677. 键值映射 | 中等 | Trie 节点存储累加和 |
| 720. 词典中最长的单词 | 简单 | Trie + BFS/DFS 找最长 |
