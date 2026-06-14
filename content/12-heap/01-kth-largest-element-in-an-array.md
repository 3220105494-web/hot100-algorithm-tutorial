---
id: "kth-largest-element-in-an-array"
title: "数组中的第K个最大元素"
difficulty: "medium"
category: "heap"
leetcode: 215
tags: ["数组", "堆", "快速选择", "分治"]
template: |
  function solution(nums, k) {
    // 找到数组中第 K 个最大的元素（K 从 1 开始计数）
    // 注意：是"第 K 大"，不是"第 K 小"
  }
testCases:
  - input: [[3, 2, 1, 5, 6, 4], 2]
    expected: 5
  - input: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4]
    expected: 4
---

## 问题理解

**输入**：
- `nums`: 无序整数数组，长度 ≥ 1，K 始终有效（1 ≤ K ≤ 数组长度）
- `k`: 要找的是第 K 个**最大**元素（1-indexed）

**输出**：
- 数组中第 K 大的元素值

**约束**：
- 不要求去重——重复元素也计数
- 例如 `[3, 2, 3, 1, 2, 4, 5, 5, 6]`, K=4，第 1 大是 6，第 2 大是 5，第 3 大是 5，第 4 大是 4

**边界条件**：
- 数组只有一个元素，K=1 时直接返回该元素
- 数组中所有元素都相同
- 数组可能包含负数

## 思路拆解

### 解法一：大小为 K 的最小堆 ⭐ 堆的经典应用

**关键洞察**：要找第 K 大，我们只需要维护"当前看到的最大的 K 个元素"。用大小为 K 的**最小堆**，堆顶就是这 K 个元素中最小的，也就是第 K 大。

**思路**：
1. 遍历数组中的每个元素 `num`
2. 如果堆的大小 < K，直接推入 `num`
3. 如果堆的大小 = K 且 `num > 堆顶`，弹出堆顶，推入 `num`（淘汰小的，保留大的）
4. 如果 `num ≤ 堆顶`，直接跳过（这个数不可能是前 K 大）
5. 遍历结束后，堆顶就是第 K 大的元素

时间复杂度 O(n log K)，空间复杂度 O(K)。当 K 远小于 n 时非常高效。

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
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[parent] <= this.heap[idx]) break;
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
      if (left < n && this.heap[left] < this.heap[smallest]) smallest = left;
      if (right < n && this.heap[right] < this.heap[smallest]) smallest = right;
      if (smallest === idx) break;
      [this.heap[idx], this.heap[smallest]] = [this.heap[smallest], this.heap[idx]];
      idx = smallest;
    }
  }
}

function solution(nums, k) {
  const heap = new MinHeap();

  for (const num of nums) {
    if (heap.size() < k) {
      heap.push(num);
    } else if (num > heap.peek()) {
      heap.pop();
      heap.push(num);
    }
    // num <= heap.peek()：直接忽略，不可能进前K大
  }

  return heap.peek();
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n log K) — 每个元素最多一次 push/pop |
| 空间 | O(K) — 堆中最多存 K 个元素 |

### 解法二：快速选择（Quickselect）

**关键洞察**：不需要完全排序，只需要知道第 K 大的元素在排序后的位置。快速选择算法像快速排序的分区过程，但每次只递归一侧。

**思路**：
1. 随机选择一个 pivot 元素
2. 分区：将大于 pivot 的放左边，小于 pivot 的放右边（降序分区）
3. pivot 的最终位置 `pivotIndex` 就是它在降序排列中的排名（从 0 开始）
4. 如果 `pivotIndex === k - 1`，找到答案
5. 如果 `pivotIndex < k - 1`，答案在右半部分
6. 如果 `pivotIndex > k - 1`，答案在左半部分

平均时间复杂度 O(n)，最坏 O(n²)（可通过随机化 pivot 避免）。

```javascript
function solution(nums, k) {
  // 我们要找的是降序排列中索引为 k-1 的元素
  const target = k - 1;

  function quickselect(left, right) {
    // 随机选择 pivot，避免最坏情况
    const pivotIdx = left + Math.floor(Math.random() * (right - left + 1));
    const pivot = nums[pivotIdx];

    // 将 pivot 移到最右边
    [nums[pivotIdx], nums[right]] = [nums[right], nums[pivotIdx]];

    // 降序分区：大于 pivot 的放左边
    let storeIdx = left;
    for (let i = left; i < right; i++) {
      if (nums[i] > pivot) {
        [nums[storeIdx], nums[i]] = [nums[i], nums[storeIdx]];
        storeIdx++;
      }
    }

    // 将 pivot 放到正确位置
    [nums[storeIdx], nums[right]] = [nums[right], nums[storeIdx]];

    if (storeIdx === target) {
      return nums[storeIdx];
    } else if (storeIdx < target) {
      return quickselect(storeIdx + 1, right);
    } else {
      return quickselect(left, storeIdx - 1);
    }
  }

  return quickselect(0, nums.length - 1);
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) 平均，O(n²) 最坏 |
| 空间 | O(log n) 递归栈（平均），O(n) 最坏 |

### 解法对比

| 维度 | 最小堆 | 快速选择 |
|------|--------|----------|
| 时间 | O(n log K)，稳定 | O(n) 平均，O(n²) 最坏 |
| 空间 | O(K) | O(log n) 递归栈 |
| 适合场景 | K 很小，或数据流场景 | 数据全部在内存，需要平均最优 |
| 稳定性 | 稳定，无最坏退化 | 依赖随机化 |

## 易错点

### 错误 1：用最大堆而不是最小堆

```javascript
// 错误！用最大堆找第K大
class MaxHeap { ... }
const heap = new MaxHeap();
// 用最大堆的话，堆顶一直是最大值，没法淘汰小的，也找不到第K大
```

**原因**：找第 K 大时，我们需要淘汰"不够大"的元素。最小堆的堆顶恰好是最小的，也就是"最容易被淘汰的"。如果用最大堆，堆顶是最大值，你没办法知道哪些元素应该被淘汰。

**修正**：找第 K 大 → 最小堆；找第 K 小 → 最大堆。

### 错误 2：堆大小超过 K 后仍无条件推入

```javascript
// 错误！不管大小直接 push，堆会不断膨胀
for (const num of nums) {
  heap.push(num);
}
return heap.peek(); // 这只是最小值，不是第K大
```

**修正**：只有当 `num > heap.peek()` 时才替换堆顶。如果 `num <= heap.peek()`，该元素不可能进入前 K 大，直接跳过。

### 错误 3：快速选择的分区方向搞反

```javascript
// 错误！升序分区（小于pivot放左边），但按照K-1索引去找
for (let i = left; i < right; i++) {
  if (nums[i] < pivot) {  // 升序！小于的放左边
    [nums[storeIdx], nums[i]] = [nums[i], nums[storeIdx]];
    storeIdx++;
  }
}
// storeIdx 现在表示"比pivot小的元素个数"
// 但 K 是"第 K 大"，无法直接用 storeIdx 判断
```

**修正**：清楚自己的分区方向。如果做降序分区（大的在左），第 K 大就是索引 K-1。如果做升序分区（小的在左），第 K 大就是索引 n-K。

### 错误 4：未处理重复元素的计数

```javascript
// 错误理解：以为要去重
// nums = [5, 5, 5, 5], k = 2
// 如果先去重，只剩 [5]，K=2 就无效了
```

**修正**：第 K 大不去重。`[5, 5, 5, 5]` 中第 2 大就是 5。

## 同类题拓展

- **数组中的第K个最小元素**：改用大小为 K 的最大堆
- **前K个高频元素**（本章第 2 题）：堆中存 `[num, freq]` 并按频率比较
- **最接近原点的 K 个点**：堆中存点坐标，比较到原点的距离
- **有序矩阵中第 K 小的元素**：多路归并 + 堆（章末检验 Q3）
