---
id: "merge-intervals"
title: "合并区间"
difficulty: "medium"
category: "array"
tags: ["排序", "区间", "一次遍历"]
template: "deep-mode"
testCases:
  - input: "intervals = [[1,3],[2,6],[8,10],[15,18]]"
    output: "[[1,6],[8,10],[15,18]]"
    explanation: "区间 [1,3] 和 [2,6] 重叠，合并为 [1,6]"
  - input: "intervals = [[1,4],[4,5]]"
    output: "[[1,5]]"
    explanation: "边界接触也算重叠，[1,4] 和 [4,5] 合并为 [1,5]"
  - input: "intervals = [[1,4],[0,4]]"
    output: "[[0,4]]"
    explanation: "排序后可以正确处理乱序输入"
---

# 合并区间

## 问题理解

给定一个区间的集合 `intervals`，其中 `intervals[i] = [start_i, end_i]`，合并所有重叠的区间，返回一个不重叠的区间数组，该数组需恰好覆盖输入中的所有区间。

```
输入: intervals = [[1,3],[2,6],[8,10],[15,18]]
输出: [[1,6],[8,10],[15,18]]
解释: 区间 [1,3] 和 [2,6] 重叠，将它们合并为 [1,6]
```

### 什么是"重叠"？

两个区间 `[a_start, a_end]` 和 `[b_start, b_end]` 重叠，当且仅当：

```
a_start <= b_end AND b_start <= a_end
```

换句话说：**一个区间的起点不大于另一个区间的终点**。

特殊情况：`[1,4]` 和 `[4,5]`——终点和起点重合，也算重叠（题目规定）。

### 为什么排序是关键？

如果不排序，我们需要两两比较所有区间，复杂度 O(n²)。但如果**按起点排序**，重叠的区间必然相邻——我们只需要一次遍历，合并相邻的重叠区间即可。

```
原始: [[1,3],[2,6],[8,10],[15,18]]
排序后: 已经是按起点排好的
遍历:
  [1,3] 和 [2,6] 重叠 → 合并为 [1,6]
  [1,6] 和 [8,10] 不重叠 → 输出 [1,6]，当前变为 [8,10]
  [8,10] 和 [15,18] 不重叠 → 输出 [8,10]，当前变为 [15,18]
  最后输出 [15,18]
```

## 思路拆解

### 解法一：排序 + 一次遍历

**核心逻辑**：

1. 按区间起点 `start` 排序
2. 初始化 `merged` 列表
3. 遍历每个区间：
   - 如果 `merged` 为空，或者当前区间和 `merged` 最后一个区间不重叠 → 直接加入 `merged`
   - 如果重叠 → 更新 `merged` 最后一个区间的终点（取较大值）

```python
def merge(intervals: list[list[int]]) -> list[list[int]]:
    if not intervals:
        return []

    # 1. 按起点排序
    intervals.sort(key=lambda x: x[0])

    merged = [intervals[0]]

    # 2. 一次遍历
    for i in range(1, len(intervals)):
        current = intervals[i]
        last = merged[-1]

        # 判断是否重叠：当前区间的起点 <= 上一个区间的终点
        if current[0] <= last[1]:
            # 重叠：合并（终点取较大值）
            last[1] = max(last[1], current[1])
        else:
            # 不重叠：直接加入
            merged.append(current)

    return merged


# 示例运行
if __name__ == "__main__":
    intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]
    print(merge(intervals))
    # 输出: [[1, 6], [8, 10], [15, 18]]

    # 测试边界接触
    intervals2 = [[1, 4], [4, 5]]
    print(merge(intervals2))
    # 输出: [[1, 5]]
```

**复杂度分析**：
- 时间复杂度：O(n log n)，主要是排序的开销。遍历本身是 O(n)。
- 空间复杂度：O(n)，存储结果数组（不计排序的栈空间）。

### 解法二：差分数组思路（拓展）

另一种思路是用**扫描线（Sweep Line）**：把每个区间的起点记为 `+1`，终点记为 `-1`。但需要注意处理区间边界的细节。对于标准的合并区间问题，排序法更直观，这里只做了解。

```python
def mergeSweepLine(intervals: list[list[int]]) -> list[list[int]]:
    """扫描线方法（可处理更复杂的问题变体）"""
    events = []
    for start, end in intervals:
        events.append((start, 1))   # 起点：+1
        events.append((end, -1))    # 终点：-1

    # 按坐标排序，坐标相同时 +1 在前（起点优先）
    events.sort(key=lambda x: (x[0], -x[1]))

    result = []
    count = 0
    start = None

    for pos, delta in events:
        if count == 0:
            start = pos  # 新区间的开始
        count += delta
        if count == 0:
            result.append([start, pos])  # 区间结束

    return result
```

## 易错点

### 错误 1：忘记排序

```python
# 错误写法
def merge(intervals):
    merged = [intervals[0]]
    for i in range(1, len(intervals)):
        # ...
```

输入 `[[1,4],[0,4]]` 会出错。必须先排序。

### 错误 2：用 `last[1]` 而不是 `max(last[1], current[1])`

```python
# 错误写法
if current[0] <= last[1]:
    last[1] = current[1]  # 错误！
```

考虑 `[[1,5],[2,3]]`：合并后应该是 `[1,5]`，但错误写法会把终点更新为 3。

正确做法是 `last[1] = max(last[1], current[1])`，因为被合并的区间可能完全被包含。

### 错误 3：结果数组为空时访问 `merged[-1]`

```python
# 错误写法
merged = []
for interval in intervals:
    if interval[0] <= merged[-1][1]:  # merged 为空时 IndexError
        ...
```

正确做法：先放入第一个元素，或每次判断 `merged` 是否为空。

### 错误 4：混淆"重叠"和"相交"的判断条件

重叠的正确判断（两个区间 `[a_start, a_end]` 和 `[b_start, b_end]`）：

```python
# 正确：重叠
a_start <= b_end and b_start <= a_end

# 等价写法（更直观）
not (a_end < b_start or b_end < a_start)
```

## 同类题拓展

| 题目 | 关键区别 | 难度 |
|------|----------|------|
| 57. 插入区间 | 给定一个已排序的不重叠区间列表，插入新区间并合并 | Medium |
| 252. 会议室 | 判断一个人能否参加所有会议（区间是否都不重叠） | Easy |
| 253. 会议室 II | 最少需要多少个会议室（最大同时进行的区间数） | Medium |
| 435. 无重叠区间 | 移除最少的区间使剩余区间不重叠（贪心） | Medium |
| 452. 用最少数量的箭引爆气球 | 区间合并的贪心变体 | Medium |
| 986. 区间列表的交集 | 求两个已排序区间列表的交集 | Medium |
| 1288. 删除被覆盖区间 | 移除被其他区间完全覆盖的区间 | Medium |

### 变体速通：插入区间（LeetCode 57）

```python
def insert(intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
    """在已排序的不重叠区间列表中插入新区间"""
    result = []
    i = 0
    n = len(intervals)

    # 1. 加入所有在新区间之前且不重叠的区间
    while i < n and intervals[i][1] < newInterval[0]:
        result.append(intervals[i])
        i += 1

    # 2. 合并所有与新区间重叠的区间
    while i < n and intervals[i][0] <= newInterval[1]:
        newInterval[0] = min(newInterval[0], intervals[i][0])
        newInterval[1] = max(newInterval[1], intervals[i][1])
        i += 1
    result.append(newInterval)

    # 3. 加入剩余区间
    while i < n:
        result.append(intervals[i])
        i += 1

    return result
```

## 总结

合并区间的核心思路只有两步：

1. **排序**：按起点排序后，重叠的区间必然相邻
2. **一次遍历**：比较当前区间和结果列表最后一个区间，决定合并还是新增

这道题的排序思维是很多区间问题的通用套路——**当输入顺序无关紧要时，排序往往能让问题化简**。
