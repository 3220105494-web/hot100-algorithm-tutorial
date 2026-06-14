---
id: "three-sum"
title: "三数之和"
difficulty: "medium"
category: "two-pointers"
leetcode: 15
tags: ["数组", "双指针", "排序", "去重"]
template: |
  function threeSum(nums) {
    // nums 是整数数组
    // 返回所有和为 0 且不重复的三元组 [nums[i], nums[j], nums[k]]
    // 要求 i, j, k 互不相同
  }
testCases:
  - input: [[-1, 0, 1, 2, -1, -4]]
    expected: [[-1, -1, 2], [-1, 0, 1]]
  - input: [[0, 1, 1]]
    expected: []
  - input: [[0, 0, 0]]
    expected: [[0, 0, 0]]
  - input: [[-2, 0, 0, 2, 2]]
    expected: [[-2, 0, 2]]
---

## 问题理解

给定一个整数数组 `nums`，找出所有满足 `nums[i] + nums[j] + nums[k] === 0` 的三元组，其中 `i`、`j`、`k` 互不相同，且**结果中不能包含重复的三元组**。

```
输入: nums = [-1, 0, 1, 2, -1, -4]
输出: [[-1, -1, 2], [-1, 0, 1]]
解释：
  - nums[0] + nums[1] + nums[3] = -1 + 0 + 1 = 0 ✅
  - nums[0] + nums[3] + nums[4] = -1 + 2 + (-1) = 0 ✅
  - nums[1] + nums[2] + nums[4] = 0 + 1 + (-1) = 0，但 [-1, 0, 1] 已经出现过了，跳过
```

这道题是"两数之和"的升级版，核心难点有两个：
1. 如何将 O(n³) 降到 O(n²)
2. 如何正确地去重

## 思路拆解

### 思路主线：排序 + 固定一数 + 双指针

**整体策略**：

1. **排序**：将数组从小到大排序。排序有两个目的：(a) 让双指针移动有方向性；(b) 让重复元素相邻，方便跳过。

2. **固定第一个数**：遍历排序后的数组，对于每个 `nums[i]`，问题退化为：在 `i+1` 到末尾的区间内，找两个数之和等于 `-nums[i]`。这就变成了"两数之和 II"（有序数组版本）。

3. **双指针找两数**：用左右指针在子区间内对撞。

```
演示过程（nums = [-1, 0, 1, 2, -1, -4]，先排序）：

排序后: [-4, -1, -1, 0, 1, 2]

第 1 轮：i=0, nums[i] = -4, target = 4
          left=1, right=5
          L=-1, R=2, sum=1 < 4 → L++
          L=-1, R=2, sum=1 < 4 → L++
          L=0,  R=2, sum=2 < 4 → L++
          L=1,  R=2, sum=3 < 4 → L++
          L=2,  R=2, L===R 停止
          本轮无结果

第 2 轮：i=1, nums[i] = -1, target = 1
          left=2, right=5
          L=-1, R=2, sum=1 === target ✅ → 记录 [-1, -1, 2]
          L++, R--
          L=0, R=1, sum=1 === target ✅ → 记录 [-1, 0, 1]
          L++, R--
          L=1, R=0, L > R 停止
          本轮结果：[[-1, -1, 2], [-1, 0, 1]]

第 3 轮：i=2, nums[i] = -1，和 i=1 的值相同，跳过（去重）
第 4 轮：i=3, nums[i] = 0, target = 0
          left=4, right=5
          L=1, R=2, sum=3 > 0 → R--
          L=1, R=1, L===R 停止
          本轮无结果
i=4, i=5 时 left >= right，不再有足够元素

最终结果：[[-1, -1, 2], [-1, 0, 1]]
```

```javascript
function threeSum(nums) {
    nums.sort((a, b) => a - b);   // 关键第一步：排序
    const result = [];
    const n = nums.length;

    for (let i = 0; i < n - 2; i++) {
        // 去重1：跳过重复的起始值
        if (i > 0 && nums[i] === nums[i - 1]) continue;

        // 剪枝优化：最小的三个数之和已经大于 0，后面不可能有解
        if (nums[i] + nums[i + 1] + nums[i + 2] > 0) break;

        // 剪枝优化：当前数 + 最大的两个数 < 0，当前 i 无解
        if (nums[i] + nums[n - 2] + nums[n - 1] < 0) continue;

        let left = i + 1;
        let right = n - 1;
        const target = -nums[i];   // 要找 pair 的和

        while (left < right) {
            const sum = nums[left] + nums[right];

            if (sum < target) {
                left++;
            } else if (sum > target) {
                right--;
            } else {
                // 找到一个三元组
                result.push([nums[i], nums[left], nums[right]]);

                // 去重2：跳过重复的 left 值
                while (left < right && nums[left] === nums[left + 1]) left++;
                // 去重3：跳过重复的 right 值
                while (left < right && nums[right] === nums[right - 1]) right--;

                // 两个指针都移动
                left++;
                right--;
            }
        }
    }

    return result;
}
```

### 为什么三重循环可以降到 O(n²)？

- 暴力做法：三层 for 循环，O(n³)
- 优化做法：外层 for 固定第一个数 O(n)，内层用双指针找两个数 O(n)，总体 O(n²)

### 去重的完整逻辑

本题最棘手的是去重，需要在三个层面处理：

| 去重对象 | 位置 | 方法 |
|----------|------|------|
| 第一个数 `nums[i]` | 外层 for 开头 | `if (i > 0 && nums[i] === nums[i - 1]) continue` |
| 第二个数 `nums[left]` | 找到解后 | while 循环跳过 `nums[left] === nums[left + 1]` |
| 第三个数 `nums[right]` | 找到解后 | while 循环跳过 `nums[right] === nums[right - 1]` |

关键理解：**排序后重复元素相邻**，所以只需比较相邻值即可判断重复。

## 复杂度分析

- 时间：O(n²)——排序 O(n log n) + 外层循环 O(n) × 内层双指针 O(n)
- 空间：O(log n) 到 O(n)——排序的栈空间（不计结果数组）

## 易错点

1. **忘记排序**：不排序就无法使用双指针（没有方向性），也无法方便地去重。这是最容易犯的错误。

2. **去重时机错误**：对 `nums[left]` 和 `nums[right]` 的去重**必须在找到一个有效三元组之后**进行。如果放在找到之前，会漏掉解。

3. **去重条件写反**：`nums[i] === nums[i - 1]` 跳过，不是 `nums[i] === nums[i + 1]`。如果和后面的比，会漏掉形如 `[-1, -1, 2]` 的结果（第二个 -1 会被当作重复跳过）。

4. **移动指针的顺序**：找到解后，先跳过重复的 left 和 right，然后再 `left++; right--;`。顺序反了也会漏解。

5. **边界**：只有当 `i < n - 2` 时才有意义（至少需要 3 个元素）。同时 `left < right` 的约束在去重 while 中也要保留，防止越界。

6. **结果顺序无关**：题目不要求三元组内部或三元组之间的顺序。不同判题系统可能接受不同顺序，但通常只要集合一致即可。

## 同类题拓展

| 题目 | 难度 | 关联点 |
|------|------|--------|
| 1. 两数之和 | 简单 | 三数之和退化为两数之和（固定一个数后） |
| 167. 两数之和 II - 输入有序数组 | 中等 | 有序数组上的对撞双指针 |
| 18. 四数之和 | 中等 | 三数之和再加一层循环，O(n³) |
| 16. 最接近的三数之和 | 中等 | 同样的固定+双指针，只是找最接近 target 的和 |
| 259. 较小的三数之和 | 中等 | 计数而非枚举三元组，双指针变种 |
