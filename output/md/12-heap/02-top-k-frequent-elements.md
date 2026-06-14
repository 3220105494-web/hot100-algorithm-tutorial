---
id: "top-k-frequent-elements"
title: "前K个高频元素"
difficulty: "medium"
category: "heap"
leetcode: 347
tags: ["数组", "堆", "哈希表", "桶排序", "计数"]
template: |
  function solution(nums, k) {
    // 返回数组中出现频率最高的前 K 个元素
    // 结果可以按任意顺序返回
  }
testCases:
  - input: [[1, 1, 1, 2, 2, 3], 2]
    expected: [1, 2]
  - input: [[1], 1]
    expected: [1]
---

## 问题理解

**输入**：
- `nums`: 整数数组
- `k`: 返回前 K 个出现频率最高的元素

**输出**：
- 包含 K 个元素的数组，这 K 个元素是 `nums` 中出现次数最多的

**约束**：
- 题目保证答案唯一（不会出现"第 K 和第 K+1 频率相同且 K 不够用"的歧义）
- 结果可以按任意顺序返回
- 时间复杂度要求优于 O(n log n)

**边界条件**：
- K = 1 时，返回频率最高的那一个元素
- 所有元素频率都相同时，任意返回 K 个即可
- nums 长度 = 1 时，直接返回该元素

## 思路拆解

### 解法一：Map 计数 + 大小为 K 的最小堆 ⭐ 标准解法

**关键洞察**：问题分为两步：第一步统计频率，第二步从频率表中找出前 K 大。第二步和"第 K 大元素"的思路完全一样——用一个大小为 K 的最小堆，按频率比较。

**思路**：
1. 用 `Map` 遍历 `nums`，统计每个元素的出现次数
2. 创建一个大小为 K 的最小堆，堆中存储 `[num, freq]` 元组，按 `freq` 比较
3. 遍历 Map 中的每个条目 `[num, freq]`：
   - 如果堆大小 < K，直接推入
   - 如果 `freq > 堆顶的 freq`，弹出堆顶，推入当前元素
   - 否则跳过
4. 遍历结束后，堆中剩余的就是答案，提取 `num` 返回

时间复杂度 O(n log K)，空间复杂度 O(n)。

```javascript
class MinHeap {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0];
  }

  push(val) {
    this.heap.push(val);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop();
    const top = this.heap[0];
    this.heap[0] = this.heap.pop();
    this._siftDown(0);
    return top;
  }

  _siftUp(idx) {
    // 堆中存的是 [num, freq]，按 freq 比较
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[parent][1] <= this.heap[idx][1]) break;
      [this.heap[parent], this.heap[idx]] = [this.heap[idx], this.heap[parent]];
      idx = parent;
    }
  }

  _siftDown(idx) {
    const n = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;
      if (left < n && this.heap[left][1] < this.heap[smallest][1]) smallest = left;
      if (right < n && this.heap[right][1] < this.heap[smallest][1]) smallest = right;
      if (smallest === idx) break;
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }
}

function solution(nums, k) {
  // 第一步：统计频率
  const freqMap = new Map();
  for (const num of nums) {
    freqMap.set(num, (freqMap.get(num) || 0) + 1);
  }

  // 第二步：用大小为 K 的最小堆维护前 K 大
  const heap = new MinHeap();

  for (const [num, freq] of freqMap) {
    if (heap.size() < k) {
      heap.push([num, freq]);
    } else if (freq > heap.peek()[1]) {
      heap.pop();
      heap.push([num, freq]);
    }
    // freq <= heap.peek()[1]：直接忽略
  }

  // 第三步：提取结果
  const result = [];
  while (heap.size() > 0) {
    result.push(heap.pop()[0]);
  }
  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n log K) — 统计 O(n)，堆操作 O(n log K) |
| 空间 | O(n) — Map 存 n 个不同元素的频率，堆 O(K) |

### 解法二：桶排序

**关键洞察**：频率的最大值不超过 n（数组长度）。可以创建一个长度为 n+1 的桶数组，桶的索引就是频率，桶中存储具有该频率的所有元素。

**思路**：
1. 用 Map 统计频率（同解法一）
2. 创建 `buckets` 数组，长度为 `nums.length + 1`，每个桶初始化为空数组
3. 遍历 Map，将元素按其频率放入对应的桶中：`buckets[freq].push(num)`
4. 从高频到低频（从桶数组末尾向前）遍历，收集元素直到凑够 K 个

时间复杂度 O(n)，空间复杂度 O(n)。

```javascript
function solution(nums, k) {
  // 第一步：统计频率
  const freqMap = new Map();
  for (const num of nums) {
    freqMap.set(num, (freqMap.get(num) || 0) + 1);
  }

  // 第二步：创建桶（索引 = 频率）
  const buckets = new Array(nums.length + 1);
  for (let i = 0; i < buckets.length; i++) {
    buckets[i] = [];
  }

  for (const [num, freq] of freqMap) {
    buckets[freq].push(num);
  }

  // 第三步：从高频往低频收集 K 个元素
  const result = [];
  for (let freq = buckets.length - 1; freq >= 0 && result.length < k; freq--) {
    for (const num of buckets[freq]) {
      result.push(num);
      if (result.length === k) break;
    }
  }

  return result;
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 统计 O(n)，入桶 O(m)，收集 O(n) |
| 空间 | O(n) — Map + buckets 数组 |

### 解法对比

| 维度 | 最小堆 | 桶排序 |
|------|--------|--------|
| 时间 | O(n log K) | O(n) |
| 空间 | O(n) | O(n) |
| 适用场景 | K 很小，n 很大，通用性强 | n 不大，频率范围可控 |
| 实现复杂度 | 需要手写堆 | 简单直观 |

## 易错点

### 错误 1：堆的比较对象搞错——比较了 num 而不是 freq

```javascript
// 错误！按 num 的值比较，而不是按频率比较
_siftUp(idx) {
  while (idx > 0) {
    const parent = Math.floor((idx - 1) / 2);
    if (this.heap[parent][0] <= this.heap[idx][0]) break; // [0] 是 num！
    [this.heap[parent], this.heap[idx]] = [this.heap[idx], this.heap[parent]];
    idx = parent;
  }
}
```

**修正**：堆里存的是 `[num, freq]`，比较应该用 `[1]`（频率）。`this.heap[parent][1]` 和 `this.heap[idx][1]`。

### 错误 2：忘记堆中元素的含义，返回了整个元组

```javascript
// 错误！返回了 [num, freq] 元组
const result = [];
while (heap.size() > 0) {
  result.push(heap.pop()); // 应该是 heap.pop()[0]
}
return result; // [ [1, 3], [2, 2] ] 而不是 [1, 2]
```

**修正**：提取时取 `heap.pop()[0]`，只要 num 不要 freq。

### 错误 3：桶排序时未初始化桶数组

```javascript
// 错误！buckets 中的元素是 undefined
const buckets = new Array(nums.length + 1);
// buckets[freq] 是 undefined，push 会报错
for (const [num, freq] of freqMap) {
  buckets[freq].push(num); // TypeError: Cannot read property 'push' of undefined
}
```

**修正**：初始化每个桶为空数组：`for (let i = 0; i < buckets.length; i++) buckets[i] = [];` 或者用 `Array.from({ length: n + 1 }, () => [])`。

### 错误 4：频率相同导致结果包含多余元素

```javascript
// 考虑 nums = [1,1,2,2,3,3], k = 2
// 频率：1→2次，2→2次，3→2次
// 桶排序从高频扫：频率 2 的桶里同时有 [1, 2, 3]
// 如果一次性全部取出，结果长度可能超过 K
```

**修正**：在内层循环中检查 `result.length === k`，随时 `break`。

## 同类题拓展

- **前 K 个高频单词**（章末检验 Q1）：频率相同时需要按字母序，要在堆的比较函数中加二级排序
- **数组中的第K个最大元素**（本章第 1 题）：堆的入门题，只按值比较
- **最接近原点的 K 个点**：计算距离后变为 Top K 问题
- **字符频率排序**：统计字符频率后按频率降序排列输出
