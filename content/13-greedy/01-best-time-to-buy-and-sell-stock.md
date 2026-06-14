---
id: "best-time-to-buy-and-sell-stock"
title: "买卖股票的最佳时机"
difficulty: "easy"
category: "greedy"
leetcode: 121
tags: ["数组", "贪心", "动态规划"]
template: |
  function solution(prices) {
    // prices 是每天的股票价格数组
    // 返回最大利润（只能买卖一次）
    // 如果无法盈利，返回 0
  }
testCases:
  - input: [[7,1,5,3,6,4]]
    expected: 5
  - input: [[7,6,4,3,1]]
    expected: 0
  - input: [[1,2]]
    expected: 1
---

## 问题理解

**输入**：
- `prices`: 整数数组，`prices[i]` 表示第 i 天的股票价格

**输出**：
- 最大利润，若无法盈利则返回 0

**约束**：
- 只能买卖一次（先买后卖）
- 不能在买入前卖出

**边界条件**：
- 价格单调递减时返回 0
- 数组长度可能为 1

## 思路拆解

### 解法一：暴力双循环

**思路**：枚举所有买入日和卖出日组合，计算利润。

时间复杂度 O(n²)，空间复杂度 O(1)。对于大数组会超时。

```javascript
function solution(prices) {
  let maxProfit = 0;
  for (let i = 0; i < prices.length; i++) {
    for (let j = i + 1; j < prices.length; j++) {
      const profit = prices[j] - prices[i];
      maxProfit = Math.max(maxProfit, profit);
    }
  }
  return maxProfit;
}
```

### 解法二：贪心一次遍历 ⭐ 最优解

**关键洞察**：我们希望在**历史最低价**那天买入，在之后**价格最高**的那天卖出。

遍历时同时维护两个变量：
- `minPrice`：到目前为止看到的最低价格（最佳买入日）
- `maxProfit`：到目前为止能获得的最大利润

对于每一天的价格，我们计算"如果在今天卖出，能赚多少钱"，然后更新 `maxProfit`。

```javascript
function solution(prices) {
  let minPrice = Infinity;
  let maxProfit = 0;

  for (let i = 0; i < prices.length; i++) {
    // 更新历史最低价（考虑今天买入）
    minPrice = Math.min(minPrice, prices[i]);

    // 计算今天卖出的利润，并更新最大利润
    const profit = prices[i] - minPrice;
    maxProfit = Math.max(maxProfit, profit);
  }

  return maxProfit;
}
```

**逐步示例**：`prices = [7, 1, 5, 3, 6, 4]`

| i | price | minPrice | profit | maxProfit |
|---|-------|----------|--------|-----------|
| 0 | 7 | 7 | 0 | 0 |
| 1 | 1 | 1 | 0 | 0 |
| 2 | 5 | 1 | 4 | 4 |
| 3 | 3 | 1 | 2 | 4 |
| 4 | 6 | 1 | 5 | 5 |
| 5 | 4 | 1 | 3 | 5 |

最大利润为 5（买入日=1，价格为 1；卖出日=4，价格为 6）。

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 一次遍历 |
| 空间 | O(1) — 仅两个变量 |

## 易错点

### ❌ 错误 1：先判断卖出，再更新最低价

```javascript
// 错误！如果价格一路下跌，minPrice 始终是当天价格
for (let i = 0; i < prices.length; i++) {
  maxProfit = Math.max(maxProfit, prices[i] - minPrice);
  minPrice = Math.min(minPrice, prices[i]);
}
```

这个顺序其实也是正确的，但当 `minPrice` 初始为 `Infinity` 时，`prices[i] - Infinity` 为 `-Infinity`，需要用 `max` 处理。更安全的方式是先更新 `minPrice`。

### ❌ 错误 2：minPrice 初始化为 0

```javascript
let minPrice = 0; // 错误！价格都是正数
```

当所有价格都大于 0 时，`minPrice = 0` 会让 profit 计算错误（`prices[i] - 0` 不是真实买入价）。正确初始化：`minPrice = Infinity` 或 `prices[0]`。

### ❌ 错误 3：忘记返回 0 而非负数

```javascript
// 如果 maxProfit 可能为负（单调递减情况），需要 return Math.max(0, maxProfit)
```

只要 `maxProfit` 初始化为 0 且用 `Math.max` 更新，就不会出现负数问题。

## 同类题拓展

- **买卖股票的最佳时机 II**（可多次买卖）：贪心累加所有正差价
- **买卖股票的最佳时机 III**（最多两笔交易）：动态规划，状态机
- **买卖股票的最佳时机 IV**（最多 k 笔交易）：DP 状态机
- **买卖股票含冷冻期**：DP 多状态
