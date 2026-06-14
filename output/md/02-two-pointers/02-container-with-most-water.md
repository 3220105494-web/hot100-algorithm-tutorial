---
id: "container-with-most-water"
title: "盛最多水的容器"
difficulty: "medium"
category: "two-pointers"
leetcode: 11
tags: ["数组", "双指针", "贪心"]
template: |
  function maxArea(height) {
    // height 是一个整数数组，每个元素代表垂直线的高度
    // 返回可以容纳的最大水量（两条线之间的最大面积）
  }
testCases:
  - input: [[1, 8, 6, 2, 5, 4, 8, 3, 7]]
    expected: 49
  - input: [[1, 1]]
    expected: 1
  - input: [[4, 3, 2, 1, 4]]
    expected: 16
  - input: [[1, 2, 1]]
    expected: 2
---

## 问题理解

给定一个长度为 `n` 的整数数组 `height`，每个元素代表一条垂直线的高度。找出其中两条线，使得它们与 x 轴共同构成的容器可以容纳最多的水。

**关键公式**：

```
水量 = 宽度 × 高度
     = (right - left) × min(height[left], height[right])
```

容器的高度由**较短的那条线**决定——这就是"短板效应"。

```
输入: height = [1, 8, 6, 2, 5, 4, 8, 3, 7]

可视化：
    8 ┃   █                   █
    7 ┃   █                   █   █
    6 ┃   █   █               █   █
    5 ┃   █   █       █       █   █
    4 ┃   █   █       █   █   █   █
    3 ┃   █   █       █   █   █   █   █
    2 ┃   █   █   █   █   █   █   █   █
    1 ┃ █ █   █   █   █   █   █   █   █
      └───────────────────────────────────
        0   1   2   3   4   5   6   7   8

选择索引 1 (高=8) 和索引 8 (高=7)，宽度=7，高度=min(8,7)=7，面积=49
```

## 思路拆解

### 解法一：暴力枚举（O(n²)）

枚举所有的 `(i, j)` 组合，计算面积取最大值。

```javascript
function maxArea(height) {
    let max = 0;
    for (let i = 0; i < height.length; i++) {
        for (let j = i + 1; j < height.length; j++) {
            const area = (j - i) * Math.min(height[i], height[j]);
            max = Math.max(max, area);
        }
    }
    return max;
}
```

**复杂度**：时间 O(n²)，空间 O(1)

在 n 很大时会超时，LeetCode 上会 Time Limit Exceeded，需要优化。

### 解法二：双指针 + 贪心（O(n)）

**核心思路**：两个指针从数组两端出发，每次移动**较短的那条线**的指针，直到两指针相遇。

**为什么移动短的那条线是正确的？**

设当前左右指针分别为 `left` 和 `right`，且 `height[left] < height[right]`。

关键观察：以 `left` 为左边界的所有容器中，**当前这个（以 `right` 为右边界）已经是面积最大的那个了**。因为：
- 如果右边界往左移，宽度变小，而高度受 `height[left]`（短板）限制，新高度 = min(height[left], 某值) <= height[left]，所以面积必然变小
- 因此，`left` 这条线已经"失去利用价值"，可以直接排除

同理，如果 `height[right] < height[left]`，则移动 `right`。每一步我们都安全地排除了"以当前短边为一条边"的所有其他可能性。

**演示过程**：

```
        1   8   6   2   5   4   8   3   7
       L                               R
       left=0(h=1), right=8(h=7), min=1, w=8, area=8
       height[left] < height[right] → L++

        1   8   6   2   5   4   8   3   7
           L                           R
           left=1(h=8), right=8(h=7), min=7, w=7, area=49 ← 当前最大
           height[right] < height[left] → R--

        1   8   6   2   5   4   8   3   7
           L                       R
           left=1(h=8), right=7(h=3), min=3, w=6, area=18
           height[right] < height[left] → R--

        1   8   6   2   5   4   8   3   7
           L                   R
           left=1(h=8), right=6(h=8), min=8, w=5, area=40
           height[left] === height[right]，移动哪个都行 → L++

        1   8   6   2   5   4   8   3   7
               L               R
               left=2(h=6), right=6(h=8), min=6, w=4, area=24
               height[left] < height[right] → L++

        1   8   6   2   5   4   8   3   7
                   L           R
                   left=3(h=2), right=6(h=8), min=2, w=3, area=6
                   → L++

        1   8   6   2   5   4   8   3   7
                       L       R
                       left=4(h=5), right=6(h=8), min=5, w=2, area=10
                       → L++

        1   8   6   2   5   4   8   3   7
                           L   R
                           left=5(h=4), right=6(h=8), min=4, w=1, area=4
                           → L++

        1   8   6   2   5   4   8   3   7
                               R
                               L
                           L===R，停止
最大面积 = 49
```

```javascript
function maxArea(height) {
    let left = 0;
    let right = height.length - 1;
    let max = 0;

    while (left < right) {
        const w = right - left;
        const h = Math.min(height[left], height[right]);
        max = Math.max(max, w * h);

        // 移动较短的线：因为它是限制当前容量的瓶颈
        if (height[left] < height[right]) {
            left++;
        } else {
            right--;
        }
    }

    return max;
}
```

**复杂度分析**：
- 时间：O(n)，每个元素最多被访问一次
- 空间：O(1)

## 易错点

1. **移动错误的指针**：关键规则——移动**较短**的那条线。如果移动较长的线，宽度减小但高度可能不变（因为短板还是原来的短板），面积单调递减，会错过最优解。

2. **面积公式**：`面积 = 宽度 × min(左高, 右高)`。不要忘记取 min！很多初学者直接用 `右高` 或 `左高` 乘以宽度。

3. **循环条件**：是 `left < right` 而不是 `left <= right`。当 `left === right` 时宽度为 0，面积必然为 0，没有必要计算。

4. **高度相等时的处理**：`height[left] === height[right]` 时，移动哪一个都可以，结果一样。为了代码简洁，通常和 `height[left] < height[right]` 一起在 else 分支处理（即移动 right）。

5. **误解贪心正确性**：有些人担心"跳过了一些组合会不会漏掉最优解"。记住证明核心：**以较短边为一条边的最大容器就是当前这个**（因为更远的边界只会让容器变窄，而高度被短板限制）。这是一个确定性的排除，不是猜测。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 42. 接雨水 | 困难 | 同样是"短板效应"，但变成了多列积水的累加问题 |
| 167. 两数之和 II - 输入有序数组 | 中等 | 对撞指针 + 根据和的大小决定移动方向 |
| 125. 验证回文串 | 简单 | 对撞指针比较字符 |
| 15. 三数之和 | 中等 | 在外层循环固定一个数，内层做对撞指针 |
