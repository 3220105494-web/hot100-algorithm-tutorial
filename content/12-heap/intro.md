# 第12章：堆 (Heap)

## 什么是堆

堆是一种**完全二叉树**，且满足**堆性质**：

- **最小堆（Min-Heap）**：每个节点的值 ≤ 其子节点的值。堆顶是最小值。
- **最大堆（Max-Heap）**：每个节点的值 ≥ 其子节点的值。堆顶是最大值。

> **核心思维：堆让你在 O(log n) 时间内找到并维护一组数据中的最值，而不需要对全部数据排序。**

堆不是"全局有序"的——它只保证父子之间的大小关系，不保证兄弟之间或不同子树之间的顺序。这使得插入和删除最值都只需要 O(log n)，远优于每次 O(n log n) 的全排序。

## 堆的底层实现：数组

堆通常用**数组**实现，利用完全二叉树的下标关系：

对于索引为 `i` 的节点：
- **父节点**：`Math.floor((i - 1) / 2)`
- **左子节点**：`2 * i + 1`
- **右子节点**：`2 * i + 2`

```
数组索引:   0   1   2   3   4   5
数组元素:  [1,  3,  5,  7,  9,  8]

对应的完全二叉树:
        1(0)
       /     \
     3(1)    5(2)
    /   \    /
  7(3) 9(4) 8(5)
```

## 堆的核心操作

### push（插入）

1. 将新元素放到数组末尾（完全二叉树的最后一个位置）
2. 执行 **siftUp（上浮）**：新元素与父节点比较，如果不满足堆性质则交换，重复直到满足或到达根节点

时间复杂度：O(log n)

### pop（弹出堆顶）

1. 取出堆顶元素（数组第一个元素）作为返回值
2. 将数组最后一个元素移到堆顶
3. 执行 **siftDown（下沉）**：堆顶元素与左右子节点中较小（最小堆）/ 较大（最大堆）的那个比较，如果不满足堆性质则交换，重复直到满足或到达叶节点

时间复杂度：O(log n)

### heapify（建堆）

将无序数组转化为堆。从最后一个非叶节点（索引 `Math.floor(n/2) - 1`）开始，向前逐个执行 siftDown。

时间复杂度：O(n)（不是 O(n log n)，数学上可证明）

## JavaScript 中的堆实现

JavaScript 没有内置的堆数据结构。在实际编码中，有两种常见做法：

### 做法一：手动实现堆类（推荐用于高频操作场景）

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
```

### 做法二：利用数组排序模拟（适用于堆大小固定的 Top K 场景）

在 Top K 问题中，如果 K 很小或数据量不大，可以用 `sort` 维护一个大小为 K 的有序数组，但时间复杂度通常是 O(n · K log K) 或 O(n log n)，不如真正的堆 O(n log K) 高效。

## 什么时候想到堆？

看到以下关键词，马上想堆：

1. **"第 K 大 / 第 K 小"** — 维护一个大小为 K 的堆
2. **"Top K"** — 高频元素、最小的 K 个数、最大的 K 个数
3. **"中位数"** — 数据流中的中位数（双堆技巧：一个最大堆 + 一个最小堆）
4. **"合并 K 个有序链表/数组"** — 用小顶堆维护 K 个指针的当前最小值
5. **"最接近原点的 K 个点"** — 又是 Top K 的变体
6. **"数据流" + "最值/中位数"** — 需要动态维护最值的数据流场景
7. **"优先队列"** — 堆就是优先队列的最常见实现

### 判断口诀

> 找最大用最小堆，找最小用最大堆。
>
> 为什么？因为你要淘汰的是"不够格"的元素——堆顶就是那个"最容易被淘汰的"。

- 找**第 K 大** → 用大小为 K 的**最小堆**（堆顶是这 K 个里最小的，也就是第 K 大）
- 找**第 K 小** → 用大小为 K 的**最大堆**（堆顶是这 K 个里最大的，也就是第 K 小）

## 本章路线图

| 题号 | 题目 | 难度 | 核心技巧 |
|------|------|------|----------|
| 1 | 数组中的第K个最大元素 | 中等 | 大小为 K 的最小堆 / 快速选择 |
| 2 | 前K个高频元素 | 中等 | Map 计数 + 大小为 K 的最小堆 |
| 3 | 数据流的中位数 | 困难 | 双堆：最大堆（左半）+ 最小堆（右半） |

## 关键心法

1. **堆不是全局有序**：堆只保证堆顶是最值，不保证其他元素的顺序。不要尝试遍历堆来获取有序序列。
2. **比较函数的编写**：当堆中存储的是对象（如 `[num, freq]`）时，比较逻辑要写在 siftUp/siftDown 中，不要忘记。
3. **最大堆的实现**：在 JavaScript 中，最简单的方式是将值取负存入最小堆，或者修改 siftUp/siftDown 中的比较方向。
4. **建堆的复杂度是 O(n)**：如果已经有全部数据，用 heapify 比逐个 push 更快。
5. **双堆技巧**：中位数问题用一个最大堆存较小的一半、一个最小堆存较大的一半，两个堆顶就是中位数的候选。
