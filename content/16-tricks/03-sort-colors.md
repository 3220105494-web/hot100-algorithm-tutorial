---
id: "sort-colors"
title: "颜色分类"
difficulty: "medium"
category: "tricks"
leetcode: 75
tags: ["数组", "双指针", "排序"]
template: |
  function solution(nums) {
    // nums: 只包含 0、1、2 的数组
    // 原地排序，使相同颜色的元素相邻
    // 按照 0（红）、1（白）、2（蓝）的顺序排列
    // 不能使用库排序函数，要求一次遍历
  }
testCases:
  - input: [[2,0,2,1,1,0]]
    expected: [0,0,1,1,2,2]
  - input: [[2,0,1]]
    expected: [0,1,2]
  - input: [[1]]
    expected: [1]
---

## 问题理解

**输入**：
- `nums`: 只含 0、1、2 的整数数组

**输出**：
- 原地排序为 [0...0, 1...1, 2...2]

**约束**：
- 必须原地修改（O(1) 额外空间）
- 最好一次遍历完成
- 不能使用 `Array.sort()`

**边界条件**：
- 空数组、单元素 → 无需操作
- 全是一种颜色 → 无需操作

## 思路拆解

### 解法一：荷兰国旗问题（三指针）⭐ 最优解

**关键洞察**：维护三个指针将数组划分为四个区域：
- `[0, low-1]`：全是 0（红色区域）
- `[low, mid-1]`：全是 1（白色区域）
- `[mid, high]`：未处理区域
- `[high+1, n-1]`：全是 2（蓝色区域）

遍历时 `mid` 是扫描指针：
- `nums[mid] = 0`：交换 `nums[low]` 和 `nums[mid]`，`low++`，`mid++`
- `nums[mid] = 1`：`mid++`（已在白色区域）
- `nums[mid] = 2`：交换 `nums[mid]` 和 `nums[high]`，`high--`（`mid` 不动，因为交换来的元素还未检查）

```javascript
function solution(nums) {
  let low = 0;       // 下一个 0 要放的位置
  let mid = 0;       // 当前扫描位置
  let high = nums.length - 1; // 下一个 2 要放的位置

  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++;
      mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else { // nums[mid] === 2
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
}
```

**逐步示例**：`nums = [2, 0, 2, 1, 1, 0]`

| step | low | mid | high | nums | 操作 |
|------|-----|-----|------|------|------|
| 初始 | 0 | 0 | 5 | [2,0,2,1,1,0] | nums[0]=2→swap(0,5) |
| 1 | 0 | 0 | 4 | [0,0,2,1,1,2] | nums[0]=0→swap(0,0),low++,mid++ |
| 2 | 1 | 1 | 4 | [0,0,2,1,1,2] | nums[1]=0→swap(1,1),low++,mid++ |
| 3 | 2 | 2 | 4 | [0,0,2,1,1,2] | nums[2]=2→swap(2,4),high-- |
| 4 | 2 | 2 | 3 | [0,0,1,1,2,2] | nums[2]=1→mid++ |
| 5 | 2 | 3 | 3 | [0,0,1,1,2,2] | nums[3]=1→mid++ |
| 6 | 2 | 4 | 3 | mid>high 结束 | |

结果：`[0, 0, 1, 1, 2, 2]`

| 复杂度 | 值 |
|--------|-----|
| 时间 | O(n) — 每个元素最多被访问一次 |
| 空间 | O(1) |

### 解法二：计数排序（两次遍历）

```javascript
function solution(nums) {
  const count = [0, 0, 0];

  // 第一次遍历：计数
  for (const num of nums) {
    count[num]++;
  }

  // 第二次遍历：覆写
  let idx = 0;
  for (let color = 0; color <= 2; color++) {
    for (let i = 0; i < count[color]; i++) {
      nums[idx++] = color;
    }
  }
}
```

时间复杂度 O(n)，空间复杂度 O(1)。但需要两次遍历。

## 易错点

### ❌ 错误 1：遇到 2 时 mid++

```javascript
// 错误：交换后 mid++
if (nums[mid] === 2) {
  [nums[mid], nums[high]] = [nums[high], nums[mid]];
  high--;
  mid++; // 不应该加！交换过来的元素还未检查
}
```

交换后 `nums[mid]` 是从后面换过来的未知元素，需要在下一次循环中检查。

### ❌ 错误 2：while 条件用 mid < high

```javascript
// 错误：mid 等于 high 时可能还需要处理
while (mid < high) { ... } // 应该用 <=
```

### ❌ 错误 3：遇到 0 时 low++ 不 mid++

```javascript
// 如果只 low++ 不 mid++，mid 会落后于 low，造成死循环或逻辑错误
if (nums[mid] === 0) {
  [nums[low], nums[mid]] = [nums[mid], nums[low]];
  low++;
  // mid++ 也必须执行！
}
```

## 同类题拓展

- **移动零**：将 0 移动到数组末尾，保持其他元素相对顺序
- **奇偶排序**：将偶数放在前面，奇数放在后面
- **快速排序的 partition**：三指针分区的核心
- **第 K 个最大元素**：快速选择算法
