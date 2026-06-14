---
id: "find-median-from-data-stream"
title: "数据流的中位数"
difficulty: "hard"
category: "heap"
leetcode: 295
tags: ["堆", "设计", "数据流", "双堆"]
template: |
  class MedianFinder {
    constructor() {
      // 初始化数据结构
    }

    addNum(num) {
      // 向数据流中添加一个整数
    }

    findMedian() {
      // 返回当前所有数字的中位数
    }
  }

  // 使用方式：
  // const mf = new MedianFinder();
  // mf.addNum(1);
  // mf.addNum(2);
  // mf.findMedian(); // → 1.5
testCases:
  - input:
      operations: ["addNum", "addNum", "findMedian", "addNum", "findMedian"]
      values: [[1], [2], [], [3], []]
    expected: [null, null, 1.5, null, 2.0]
---

## 问题理解

**数据结构要求**：
- `addNum(num)`: 向数据流中插入一个整数
- `findMedian()`: 返回当前所有已插入数字的中位数

**中位数定义**：
- 如果元素个数为**奇数**：中位数是中间那个数
- 如果元素个数为**偶数**：中位数是中间两个数的平均值

**示例**：
- 加入 1 → 中位数 = 1
- 加入 2 → 中位数 = (1 + 2) / 2 = 1.5
- 加入 3 → 中位数 = 2（排序后 [1, 2, 3]，中间是 2）

**边界条件**：
- 首个元素插入时，中位数就是该元素本身
- 可能插入负数
- 元素数量从 0 开始逐步增长
- `findMedian()` 可能在任何时候被调用（包括空数据流？题目保证调用时至少有一个元素）

## 思路拆解

### 解法一：双堆法 ⭐ 最优解

**关键洞察**：中位数关心的是"中间位置"的元素。我们不需要知道所有元素的确切顺序，只需要把数据分成两半——**较小的一半**和**较大的一半**。较小一半的最大值和较大一半的最小值就是中位数的候选。

**数据结构设计**：
- **maxHeap（最大堆）**：存储较小的一半。堆顶是这一半的最大值。
- **minHeap（最小堆）**：存储较大的一半。堆顶是这一半的最小值。
- 维护平衡：`maxHeap.size() === minHeap.size()` 或 `maxHeap.size() === minHeap.size() + 1`

**addNum 逻辑**：
1. 新元素先推入 maxHeap（较小一半）
2. 将 maxHeap 堆顶（较小一半的最大值）移到 minHeap（较大一半）——确保较小一半的所有元素都 ≤ 较大一半的所有元素
3. 如果 minHeap 比 maxHeap 大（即较大一半的元素更多），将 minHeap 堆顶移回 maxHeap —— 维护"maxHeap 可以比 minHeap 多一个"的不变量

**findMedian 逻辑**：
- 如果 `maxHeap.size() > minHeap.size()`：中位数 = maxHeap 堆顶（奇数个元素，中间那个在较小一半的堆顶）
- 如果 `maxHeap.size() === minHeap.size()`：中位数 = (maxHeap 堆顶 + minHeap 堆顶) / 2

时间复杂度：addNum O(log n)，findMedian O(1)。空间复杂度 O(n)。

```javascript
// 最大堆（通过取负值用最小堆模拟）
class MaxHeap {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  peek() {
    // 取负还原：存入时是负值，取出时再取负
    return -this.heap[0];
  }

  push(val) {
    // 存入负值，让"原值越大"变成"负值越小"，从而排在堆顶
    this.heap.push(-val);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return -this.heap.pop();
    const top = -this.heap[0];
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

// 最小堆（标准实现）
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

class MedianFinder {
  constructor() {
    // maxHeap：存较小的一半（堆顶是较小一半的最大值）
    this.maxHeap = new MaxHeap();
    // minHeap：存较大的一半（堆顶是较大一半的最小值）
    this.minHeap = new MinHeap();
  }

  addNum(num) {
    // 步骤1：新元素先推入 maxHeap（较小一半）
    this.maxHeap.push(num);

    // 步骤2：确保 maxHeap 中的所有元素 <= minHeap 中的所有元素
    // 将 maxHeap 的最大值移到 minHeap
    this.minHeap.push(this.maxHeap.pop());

    // 步骤3：维护大小平衡
    // maxHeap 可以比 minHeap 多一个（奇数时，中位数在 maxHeap 堆顶）
    // 但如果 minHeap 反而更大，需要搬回去
    if (this.minHeap.size() > this.maxHeap.size()) {
      this.maxHeap.push(this.minHeap.pop());
    }
  }

  findMedian() {
    if (this.maxHeap.size() > this.minHeap.size()) {
      // 奇数个元素：中位数是 maxHeap 的堆顶
      return this.maxHeap.peek();
    } else {
      // 偶数个元素：中位数是两堆堆顶的平均值
      return (this.maxHeap.peek() + this.minHeap.peek()) / 2;
    }
  }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间（addNum） | O(log n) — 最多 3 次堆操作 |
| 时间（findMedian） | O(1) — 直接读取堆顶 |
| 空间 | O(n) — 两个堆合起来存所有元素 |

### 解法二：插入排序 + 数组（对比用，不推荐）

**思路**：用一个有序数组存储所有元素。每次 `addNum`，用二分查找找到插入位置，然后 `splice` 插入。`findMedian` 直接根据索引取中位数。

时间复杂度：addNum O(n)（splice 需要移动元素），findMedian O(1)。

```javascript
class MedianFinder {
  constructor() {
    this.nums = [];
  }

  addNum(num) {
    // 二分查找插入位置
    let left = 0;
    let right = this.nums.length;
    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      if (this.nums[mid] < num) {
        left = mid + 1;
      } else {
        right = mid;
      }
    }
    // 在正确位置插入
    this.nums.splice(left, 0, num);
  }

  findMedian() {
    const n = this.nums.length;
    if (n % 2 === 1) {
      return this.nums[Math.floor(n / 2)];
    } else {
      const mid = n / 2;
      return (this.nums[mid - 1] + this.nums[mid]) / 2;
    }
  }
}
```

| 复杂度 | 值 |
|--------|-----|
| 时间（addNum） | O(n) — 二分查找 O(log n)，splice 插入 O(n) |
| 时间（findMedian） | O(1) |
| 空间 | O(n) |

### 解法对比

| 维度 | 双堆 | 插入排序 |
|------|------|----------|
| addNum 时间 | O(log n) | O(n) |
| findMedian 时间 | O(1) | O(1) |
| 实现难度 | 需要手写两个堆 | 简单 |
| 大数据量 | 高效 | 会很慢 |

## 易错点

### 错误 1：平衡逻辑写反

```javascript
// 错误！平衡逻辑反了
addNum(num) {
  this.maxHeap.push(num);
  this.minHeap.push(this.maxHeap.pop());

  if (this.maxHeap.size() > this.minHeap.size()) {  // 错误！
    this.minHeap.push(this.maxHeap.pop());
  }
}
```

**问题**：这样 minHeap 会越来越大，maxHeap 越来越小。当 maxHeap 比 minHeap 大时（这是允许的，多 1 个），错误地继续搬运，反而让 minHeap 更大了。

**修正**：平衡条件是 `if (this.minHeap.size() > this.maxHeap.size())`。minHeap 不应该比 maxHeap 大。如果 minHeap 更大，说明较大一半的元素多了，需要搬一个回较小一半。

### 错误 2：最大堆实现时 peek/pop 忘记取负

```javascript
// MaxHeap 通过取负值实现，但 peek 忘记取负
class MaxHeap {
  peek() {
    return this.heap[0]; // 错误！返回的是负值
  }

  pop() {
    return this.heap.shift(); // 错误！返回负值且不是堆弹出
  }
}
```

**修正**：存入时取负（`-val`），取出时也要取负还原（`-this.heap[0]`）。`shift()` 不是堆弹出，应该用正确的 pop 逻辑（取堆顶 + 下沉）。

### 错误 3：findMedian 时用错了堆顶

```javascript
// 错误！偶数时取了两个 minHeap 值
findMedian() {
  return (this.minHeap.peek() + this.minHeap.peek()) / 2; // 错误！
}
```

**修正**：偶数时，两个堆大小相等，中位数 = `(maxHeap.peek() + minHeap.peek()) / 2`。一个是较小一半的最大值，一个是较大一半的最小值。

### 错误 4：addNum 中先入 maxHeap 还是先入 minHeap 搞混

```javascript
// 错误！先入 minHeap，然后从 minHeap 搬向 maxHeap
addNum(num) {
  this.minHeap.push(num);
  this.maxHeap.push(this.minHeap.pop());
  if (this.maxHeap.size() > this.minHeap.size() + 1) {
    this.minHeap.push(this.maxHeap.pop());
  }
}
```

**问题**：两种方向都可以，但要始终保持一致。推荐的方式（先入 maxHeap）的不变量是：`maxHeap.size() === minHeap.size()` 或 `maxHeap.size() === minHeap.size() + 1`。如果先入 minHeap，则不变量刚好反过来。关键是添加和平衡的逻辑要自洽。

**标准做法**：
1. 新元素 → maxHeap（较小一半）
2. maxHeap 堆顶 → minHeap（保证 maxHeap 所有元素 ≤ minHeap 所有元素）
3. 如果 minHeap 更大 → 搬一个回 maxHeap（维护大小不变量）

### 错误 5：空堆时调用 pop()

```javascript
// 处理完后 maxHeap 可能为空？
// 不，只要添加逻辑正确，maxHeap 始终至少有一个元素
// 但第一次 addNum 时，num → maxHeap → pop → minHeap → pop 回 maxHeap
// 最终 maxHeap 有 1 个，minHeap 有 0 个，满足不变量
```

如果实现不正确，可能在某个堆为空时调用 `peek()` 或 `pop()`，需要加防御性检查。

## 同类题拓展

- **滑动窗口中位数**：在滑动窗口中维护中位数，需要支持删除操作（延迟删除技巧）
- **数据流中的第 K 大元素**：类似但只维护大小为 K 的堆
- **IPO**：需要最大堆 + 最小堆的贪心策略
- **寻找两个正序数组的中位数**：不用堆，用二分查找在两个有序数组中定位中位数位置
