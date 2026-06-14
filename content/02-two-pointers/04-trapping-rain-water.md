---
id: "trapping-rain-water"
title: "接雨水"
difficulty: "hard"
category: "two-pointers"
leetcode: 42
tags: ["数组", "双指针", "动态规划", "单调栈"]
template: |
  function trap(height) {
    // height 是一个非负整数数组，表示每个位置的柱子高度
    // 返回这些柱子之间可以接住的雨水总量
  }
testCases:
  - input: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]]
    expected: 6
  - input: [[4, 2, 0, 3, 2, 5]]
    expected: 9
  - input: [[1]]
    expected: 0
  - input: [[2, 0, 2]]
    expected: 2
---

## 问题理解

给定一个非负整数数组 `height`，每个元素表示柱子的高度。计算这些柱子之间可以接住多少雨水。

```
输入: height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]

可视化：
    3 ┃                     ██
    2 ┃         ██  •  •  •  ██  ██  •  ██
    1 ┃   ██  •  ██  ██  •  ██  ██  ██  ██  ██
    0 ┃ ██  ██  ██  ██  ██  ██  ██  ██  ██  ██
      └──────────────────────────────────────────
        0   1   2   3   4   5   6   7   8   9  10  11

• = 积水，总计 6 个单位
```

**关键公式**：对于位置 `i`，它能接的雨水量为：
```
water[i] = min(leftMax, rightMax) - height[i]
```

如果这个值为负（柱子比两边最高都高），则为 0。直觉上，一个位置能"兜住"多高的水，取决于它左边最高的墙和右边最高的墙中**较低的那个**——又是一个"短板效应"。

```
以索引 6 (h=1) 为例：
  左侧最高 = 2（索引 3 或 4）
  右侧最高 = 3（索引 7）
  min(2, 3) = 2
  积水 = 2 - 1 = 1

以索引 2 (h=0) 为例：
  左侧最高 = 1（索引 1）
  右侧最高 = 3（索引 7）
  min(1, 3) = 1
  积水 = 1 - 0 = 1
```

## 思路拆解

### 解法一：预计算左右最大值（O(n) 时间，O(n) 空间）

最直观的方法：先扫描两遍，记录每个位置左边和右边的最高柱高，然后第三遍计算每个位置的积水量。

```javascript
function trap(height) {
    const n = height.length;
    if (n === 0) return 0;

    // leftMax[i] = 位置 i 左侧（含 i）的最高柱高
    const leftMax = new Array(n);
    leftMax[0] = height[0];
    for (let i = 1; i < n; i++) {
        leftMax[i] = Math.max(leftMax[i - 1], height[i]);
    }

    // rightMax[i] = 位置 i 右侧（含 i）的最高柱高
    const rightMax = new Array(n);
    rightMax[n - 1] = height[n - 1];
    for (let i = n - 2; i >= 0; i--) {
        rightMax[i] = Math.max(rightMax[i + 1], height[i]);
    }

    // 计算总积水
    let total = 0;
    for (let i = 0; i < n; i++) {
        total += Math.min(leftMax[i], rightMax[i]) - height[i];
    }

    return total;
}
```

**复杂度**：时间 O(n)，空间 O(n)

**优点**：直观易懂，面试时先写这个解法展示思维过程。
**缺点**：需要额外 O(n) 空间。可以进一步优化。

### 解法二：双指针（O(n) 时间，O(1) 空间）

**核心思路**：不需要完整知道每个位置的 `leftMax` 和 `rightMax`，只需要知道**当前位置对应的那个短板**。

用两个指针 `left` 和 `right` 从两端向中间移动。维护两个变量：
- `leftMax`：当前指针左侧（含）的最高柱高
- `rightMax`：当前指针右侧（含）的最高柱高

**核心逻辑**：比较 `leftMax` 和 `rightMax`，处理较小的那一侧。

- 如果 `leftMax < rightMax`：位置 `left` 的右侧最高至少是 `rightMax`，而左侧最高是 `leftMax`。由于 `leftMax` 更小，所以位置 `left` 的积水由 `leftMax` 决定：`water = leftMax - height[left]`。然后 `left++`。

- 如果 `rightMax <= leftMax`：同理，位置 `right` 的积水由 `rightMax` 决定：`water = rightMax - height[right]`。然后 `right--`。

**直观理解**：想象从两侧往中间倒水。左边"水位"是 `leftMax`，右边"水位"是 `rightMax`。哪边水位低，就先处理哪边的柱子——因为那边的积水高度已经被确定了（另一侧至少有那么高）。

```javascript
function trap(height) {
    if (height.length === 0) return 0;

    let left = 0;
    let right = height.length - 1;
    let leftMax = height[left];
    let rightMax = height[right];
    let total = 0;

    while (left < right) {
        if (leftMax < rightMax) {
            // 左侧是短板，处理 left 位置的积水
            left++;
            leftMax = Math.max(leftMax, height[left]);
            total += leftMax - height[left];
            // 注意：leftMax - height[left] >= 0 恒成立
            // 因为 leftMax 在更新后一定 >= height[left]
        } else {
            // 右侧是短板，处理 right 位置的积水
            right--;
            rightMax = Math.max(rightMax, height[right]);
            total += rightMax - height[right];
        }
    }

    return total;
}
```

**模拟演示**（简化版，只示范前几步）：

```
height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]

初始: left=0, right=11, leftMax=0, rightMax=1, total=0
      leftMax(0) < rightMax(1) → 处理左侧
      left=1, leftMax=max(0,1)=1, total+=1-1=0

      left=1, right=11, leftMax=1, rightMax=1
      rightMax(1) <= leftMax(1) → 处理右侧
      right=10, rightMax=max(1,2)=2, total+=2-2=0

      left=1, right=10, leftMax=1, rightMax=2
      leftMax(1) < rightMax(2) → 处理左侧
      left=2, leftMax=max(1,0)=1, total+=1-0=1

      left=2, right=10, leftMax=1, rightMax=2
      leftMax(1) < rightMax(2) → 处理左侧
      left=3, leftMax=max(1,2)=2, total+=2-2=1

      left=3, right=10, leftMax=2, rightMax=2
      rightMax(2) <= leftMax(2) → 处理右侧
      right=9, rightMax=max(2,1)=2, total+=2-1=2

      ...继续直到 left >= right

最终 total = 6
```

**复杂度**：时间 O(n)，空间 O(1)

## 复杂度对比

| 解法 | 时间 | 空间 | 适用场景 |
|------|------|------|----------|
| 预计算数组 | O(n) | O(n) | 面试时先写的保底解 |
| 双指针 | O(n) | O(1) | 最优解，面试高分点 |
| 单调栈 | O(n) | O(n) | 另一种思路，适合拓展视野 |

## 易错点

1. **指针移动顺序**：在计算积水前先移动指针（`left++; leftMax = ...; total += ...`），还是先计算再移动？必须保证每次 `leftMax - height[left]` 中的 `height[left]` 是"新的"left 位置。实现中有两种写法，关键是要一致。上面代码的写法是先移动 left，再更新 leftMax，再累加。

2. **leftMax 和 rightMax 更新时机**：先更新 `leftMax = Math.max(leftMax, height[left])`，再累加 `leftMax - height[left]`。如果顺序反了，`leftMax - height[left]` 可能是负数。

3. **循环条件**：`left < right` 而不是 `left <= right`。当两指针相遇时，不需要再处理。

4. **比较时使用 `<=`**：当 `leftMax === rightMax` 时，处理哪一侧都可以。为了代码一致性，用 `if (leftMax < rightMax)` 处理左侧，`else` 处理右侧（相等时归入右侧）。

5. **空数组检查**：输入可能为空数组，需要提前判断。

6. **理解为什么"处理短板一侧"是正确的**：这和"盛最多水的容器"的思路是一脉相承的。当 `leftMax < rightMax` 时，位置 `left` 的积水已经可以确定（因为另一侧至少是 `rightMax`，不会比 `leftMax` 更低）。这是"短板效应"在多个位置上的应用。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 11. 盛最多水的容器 | 中等 | 同样是短板效应，但是求最大单块面积 |
| 238. 除自身以外数组的乘积 | 中等 | 预计算前缀积 + 后缀积（同类预处理技巧） |
| 407. 接雨水 II | 困难 | 二维版本，从一维双指针扩展到优先队列 + BFS |
| 84. 柱状图中最大的矩形 | 困难 | 反问题：不是接水而是找最大矩形（单调栈经典） |
