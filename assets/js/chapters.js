// assets/js/chapters.js
const CHAPTERS = [
  {
    id: '01-hash', title: '哈希 (Hash)', count: 3, problems: [
      { id: 'two-sum', title: '两数之和', difficulty: 'easy', file: 'content/01-hash/01-two-sum.md' },
      { id: 'group-anagrams', title: '字母异位词分组', difficulty: 'medium', file: 'content/01-hash/02-group-anagrams.md' },
      { id: 'longest-consecutive', title: '最长连续序列', difficulty: 'medium', file: 'content/01-hash/03-longest-consecutive.md' },
    ]
  },
  {
    id: '02-two-pointers', title: '双指针 (Two Pointers)', count: 4, problems: [
      { id: 'move-zeroes', title: '移动零', difficulty: 'easy', file: 'content/02-two-pointers/01-move-zeroes.md' },
      { id: 'container-with-most-water', title: '盛最多水的容器', difficulty: 'medium', file: 'content/02-two-pointers/02-container-with-most-water.md' },
      { id: 'three-sum', title: '三数之和', difficulty: 'medium', file: 'content/02-two-pointers/03-three-sum.md' },
      { id: 'trapping-rain-water', title: '接雨水', difficulty: 'hard', file: 'content/02-two-pointers/04-trapping-rain-water.md' },
    ]
  },
  {
    id: '03-sliding-window', title: '滑动窗口 (Sliding Window)', count: 5, problems: [
      { id: 'longest-substring-without-repeating-chars', title: '无重复字符的最长子串', difficulty: 'medium', file: 'content/03-sliding-window/01-longest-substring-without-repeating-chars.md' },
      { id: 'find-all-anagrams', title: '找到字符串中所有字母异位词', difficulty: 'medium', file: 'content/03-sliding-window/02-find-all-anagrams.md' },
      { id: 'subarray-sum-equals-k', title: '和为 K 的子数组', difficulty: 'medium', file: 'content/03-sliding-window/03-subarray-sum-equals-k.md' },
      { id: 'sliding-window-maximum', title: '滑动窗口最大值', difficulty: 'hard', file: 'content/03-sliding-window/04-sliding-window-maximum.md' },
      { id: 'minimum-window-substring', title: '最小覆盖子串', difficulty: 'hard', file: 'content/03-sliding-window/05-minimum-window-substring.md' },
    ]
  },
  {
    id: '04-array', title: '普通数组 (Array)', count: 5, problems: [
      { id: 'maximum-subarray', title: '最大子数组和', difficulty: 'medium', file: 'content/04-array/01-maximum-subarray.md' },
      { id: 'merge-intervals', title: '合并区间', difficulty: 'medium', file: 'content/04-array/02-merge-intervals.md' },
      { id: 'rotate-array', title: '轮转数组', difficulty: 'medium', file: 'content/04-array/03-rotate-array.md' },
      { id: 'product-of-array-except-self', title: '除自身以外数组的乘积', difficulty: 'medium', file: 'content/04-array/04-product-of-array-except-self.md' },
      { id: 'first-missing-positive', title: '缺失的第一个正数', difficulty: 'hard', file: 'content/04-array/05-first-missing-positive.md' },
    ]
  },
  {
    id: '05-matrix', title: '矩阵 (Matrix)', count: 4, problems: [
      { id: 'set-matrix-zeroes', title: '矩阵置零', difficulty: 'medium', file: 'content/05-matrix/01-set-matrix-zeroes.md' },
      { id: 'spiral-matrix', title: '螺旋矩阵', difficulty: 'medium', file: 'content/05-matrix/02-spiral-matrix.md' },
      { id: 'rotate-image', title: '旋转图像', difficulty: 'medium', file: 'content/05-matrix/03-rotate-image.md' },
      { id: 'search-a-2d-matrix-ii', title: '搜索二维矩阵 II', difficulty: 'medium', file: 'content/05-matrix/04-search-a-2d-matrix-ii.md' },
    ]
  },
  {
    id: '06-linked-list', title: '链表 (Linked List)', count: 12, problems: [
      { id: 'intersection-of-two-linked-lists', title: '相交链表', difficulty: 'easy', file: 'content/06-linked-list/01-intersection-of-two-linked-lists.md' },
      { id: 'reverse-linked-list', title: '反转链表', difficulty: 'easy', file: 'content/06-linked-list/02-reverse-linked-list.md' },
      { id: 'palindrome-linked-list', title: '回文链表', difficulty: 'easy', file: 'content/06-linked-list/03-palindrome-linked-list.md' },
      { id: 'linked-list-cycle', title: '环形链表', difficulty: 'easy', file: 'content/06-linked-list/04-linked-list-cycle.md' },
      { id: 'linked-list-cycle-ii', title: '环形链表 II', difficulty: 'medium', file: 'content/06-linked-list/05-linked-list-cycle-ii.md' },
      { id: 'merge-two-sorted-lists', title: '合并两个有序链表', difficulty: 'easy', file: 'content/06-linked-list/06-merge-two-sorted-lists.md' },
      { id: 'add-two-numbers', title: '两数相加', difficulty: 'medium', file: 'content/06-linked-list/07-add-two-numbers.md' },
      { id: 'remove-nth-node-from-end', title: '删除链表的倒数第 N 个节点', difficulty: 'medium', file: 'content/06-linked-list/08-remove-nth-node-from-end.md' },
      { id: 'swap-nodes-in-pairs', title: '两两交换链表中的节点', difficulty: 'medium', file: 'content/06-linked-list/09-swap-nodes-in-pairs.md' },
      { id: 'reverse-nodes-in-k-group', title: 'K 个一组翻转链表', difficulty: 'hard', file: 'content/06-linked-list/10-reverse-nodes-in-k-group.md' },
      { id: 'copy-list-with-random-pointer', title: '随机链表的复制', difficulty: 'medium', file: 'content/06-linked-list/11-copy-list-with-random-pointer.md' },
      { id: 'sort-list', title: '排序链表', difficulty: 'medium', file: 'content/06-linked-list/12-sort-list.md' },
    ]
  },
  {
    id: '07-binary-tree', title: '二叉树 (Binary Tree)', count: 7, problems: [
      { id: 'binary-tree-inorder-traversal', title: '二叉树的中序遍历', difficulty: 'easy', file: 'content/07-binary-tree/01-binary-tree-inorder-traversal.md' },
      { id: 'maximum-depth-of-binary-tree', title: '二叉树的最大深度', difficulty: 'easy', file: 'content/07-binary-tree/02-maximum-depth-of-binary-tree.md' },
      { id: 'invert-binary-tree', title: '翻转二叉树', difficulty: 'easy', file: 'content/07-binary-tree/03-invert-binary-tree.md' },
      { id: 'symmetric-tree', title: '对称二叉树', difficulty: 'easy', file: 'content/07-binary-tree/04-symmetric-tree.md' },
      { id: 'diameter-of-binary-tree', title: '二叉树的直径', difficulty: 'easy', file: 'content/07-binary-tree/05-diameter-of-binary-tree.md' },
      { id: 'binary-tree-level-order-traversal', title: '二叉树的层序遍历', difficulty: 'medium', file: 'content/07-binary-tree/06-binary-tree-level-order-traversal.md' },
      { id: 'convert-sorted-array-to-bst', title: '将有序数组转换为二叉搜索树', difficulty: 'easy', file: 'content/07-binary-tree/07-convert-sorted-array-to-bst.md' },
    ]
  },
  {
    id: '08-graph', title: '图论 (Graph)', count: 4, problems: [
      { id: 'number-of-islands', title: '岛屿数量', difficulty: 'medium', file: 'content/08-graph/01-number-of-islands.md' },
      { id: 'rotting-oranges', title: '腐烂的橘子', difficulty: 'medium', file: 'content/08-graph/02-rotting-oranges.md' },
      { id: 'course-schedule', title: '课程表', difficulty: 'medium', file: 'content/08-graph/03-course-schedule.md' },
      { id: 'implement-trie', title: '实现 Trie (前缀树)', difficulty: 'medium', file: 'content/08-graph/04-implement-trie.md' },
    ]
  },
  {
    id: '09-backtracking', title: '回溯 (Backtracking)', count: 7, problems: [
      { id: 'permutations', title: '全排列', difficulty: 'medium', file: 'content/09-backtracking/01-permutations.md' },
      { id: 'subsets', title: '子集', difficulty: 'medium', file: 'content/09-backtracking/02-subsets.md' },
      { id: 'letter-combinations-of-a-phone-number', title: '电话号码的字母组合', difficulty: 'medium', file: 'content/09-backtracking/03-letter-combinations-of-a-phone-number.md' },
      { id: 'combination-sum', title: '组合总和', difficulty: 'medium', file: 'content/09-backtracking/04-combination-sum.md' },
      { id: 'generate-parentheses', title: '括号生成', difficulty: 'medium', file: 'content/09-backtracking/05-generate-parentheses.md' },
      { id: 'word-search', title: '单词搜索', difficulty: 'medium', file: 'content/09-backtracking/06-word-search.md' },
      { id: 'palindrome-partitioning', title: '分割回文串', difficulty: 'medium', file: 'content/09-backtracking/07-palindrome-partitioning.md' },
    ]
  },
  {
    id: '10-binary-search', title: '二分查找 (Binary Search)', count: 6, problems: [
      { id: 'search-insert-position', title: '搜索插入位置', difficulty: 'easy', file: 'content/10-binary-search/01-search-insert-position.md' },
      { id: 'search-a-2d-matrix', title: '搜索二维矩阵', difficulty: 'medium', file: 'content/10-binary-search/02-search-a-2d-matrix.md' },
      { id: 'find-first-and-last-position', title: '在排序数组中查找第一个和最后一个位置', difficulty: 'medium', file: 'content/10-binary-search/03-find-first-and-last-position.md' },
      { id: 'search-in-rotated-sorted-array', title: '搜索旋转排序数组', difficulty: 'medium', file: 'content/10-binary-search/04-search-in-rotated-sorted-array.md' },
      { id: 'find-minimum-in-rotated-sorted-array', title: '寻找旋转排序数组中的最小值', difficulty: 'medium', file: 'content/10-binary-search/05-find-minimum-in-rotated-sorted-array.md' },
      { id: 'median-of-two-sorted-arrays', title: '寻找两个正序数组的中位数', difficulty: 'hard', file: 'content/10-binary-search/06-median-of-two-sorted-arrays.md' },
    ]
  },
  {
    id: '11-stack', title: '栈 (Stack)', count: 5, problems: [
      { id: 'valid-parentheses', title: '有效的括号', difficulty: 'easy', file: 'content/11-stack/01-valid-parentheses.md' },
      { id: 'min-stack', title: '最小栈', difficulty: 'medium', file: 'content/11-stack/02-min-stack.md' },
      { id: 'decode-string', title: '字符串解码', difficulty: 'medium', file: 'content/11-stack/03-decode-string.md' },
      { id: 'daily-temperatures', title: '每日温度', difficulty: 'medium', file: 'content/11-stack/04-daily-temperatures.md' },
      { id: 'largest-rectangle-in-histogram', title: '柱状图中最大的矩形', difficulty: 'hard', file: 'content/11-stack/05-largest-rectangle-in-histogram.md' },
    ]
  },
  {
    id: '12-heap', title: '堆 (Heap)', count: 3, problems: [
      { id: 'kth-largest-element-in-an-array', title: '数组中的第K个最大元素', difficulty: 'medium', file: 'content/12-heap/01-kth-largest-element-in-an-array.md' },
      { id: 'top-k-frequent-elements', title: '前K个高频元素', difficulty: 'medium', file: 'content/12-heap/02-top-k-frequent-elements.md' },
      { id: 'find-median-from-data-stream', title: '数据流的中位数', difficulty: 'hard', file: 'content/12-heap/03-find-median-from-data-stream.md' },
    ]
  },
  {
    id: '13-greedy', title: '贪心算法 (Greedy)', count: 4, problems: [
      { id: 'best-time-to-buy-and-sell-stock', title: '买卖股票的最佳时机', difficulty: 'easy', file: 'content/13-greedy/01-best-time-to-buy-and-sell-stock.md' },
      { id: 'jump-game', title: '跳跃游戏', difficulty: 'medium', file: 'content/13-greedy/02-jump-game.md' },
      { id: 'jump-game-ii', title: '跳跃游戏 II', difficulty: 'medium', file: 'content/13-greedy/03-jump-game-ii.md' },
      { id: 'partition-labels', title: '划分字母区间', difficulty: 'medium', file: 'content/13-greedy/04-partition-labels.md' },
    ]
  },
  {
    id: '14-dp', title: '动态规划 (DP)', count: 10, problems: [
      { id: 'climbing-stairs', title: '爬楼梯', difficulty: 'easy', file: 'content/14-dp/01-climbing-stairs.md' },
      { id: 'pascals-triangle', title: '杨辉三角', difficulty: 'easy', file: 'content/14-dp/02-pascals-triangle.md' },
      { id: 'house-robber', title: '打家劫舍', difficulty: 'medium', file: 'content/14-dp/03-house-robber.md' },
      { id: 'perfect-squares', title: '完全平方数', difficulty: 'medium', file: 'content/14-dp/04-perfect-squares.md' },
      { id: 'coin-change', title: '零钱兑换', difficulty: 'medium', file: 'content/14-dp/05-coin-change.md' },
      { id: 'word-break', title: '单词拆分', difficulty: 'medium', file: 'content/14-dp/06-word-break.md' },
      { id: 'longest-increasing-subsequence', title: '最长递增子序列', difficulty: 'medium', file: 'content/14-dp/07-longest-increasing-subsequence.md' },
      { id: 'maximum-product-subarray', title: '乘积最大子数组', difficulty: 'medium', file: 'content/14-dp/08-maximum-product-subarray.md' },
      { id: 'partition-equal-subset-sum', title: '分割等和子集', difficulty: 'medium', file: 'content/14-dp/09-partition-equal-subset-sum.md' },
      { id: 'longest-valid-parentheses', title: '最长有效括号', difficulty: 'hard', file: 'content/14-dp/10-longest-valid-parentheses.md' },
    ]
  },
  {
    id: '15-multi-dp', title: '多维动态规划', count: 5, problems: [
      { id: 'unique-paths', title: '不同路径', difficulty: 'medium', file: 'content/15-multi-dp/01-unique-paths.md' },
      { id: 'minimum-path-sum', title: '最小路径和', difficulty: 'medium', file: 'content/15-multi-dp/02-minimum-path-sum.md' },
      { id: 'longest-palindromic-substring', title: '最长回文子串', difficulty: 'medium', file: 'content/15-multi-dp/03-longest-palindromic-substring.md' },
      { id: 'edit-distance', title: '编辑距离', difficulty: 'medium', file: 'content/15-multi-dp/04-edit-distance.md' },
      { id: 'longest-common-subsequence', title: '最长公共子序列', difficulty: 'medium', file: 'content/15-multi-dp/05-longest-common-subsequence.md' },
    ]
  },
  {
    id: '16-tricks', title: '技巧 (Tricks)', count: 5, problems: [
      { id: 'single-number', title: '只出现一次的数字', difficulty: 'easy', file: 'content/16-tricks/01-single-number.md' },
      { id: 'majority-element', title: '多数元素', difficulty: 'easy', file: 'content/16-tricks/02-majority-element.md' },
      { id: 'sort-colors', title: '颜色分类', difficulty: 'medium', file: 'content/16-tricks/03-sort-colors.md' },
      { id: 'next-permutation', title: '下一个排列', difficulty: 'medium', file: 'content/16-tricks/04-next-permutation.md' },
      { id: 'find-the-duplicate-number', title: '寻找重复数', difficulty: 'medium', file: 'content/16-tricks/05-find-the-duplicate-number.md' },
    ]
  }
];

function getProblemById(id) {
  for (const ch of CHAPTERS) {
    for (const p of ch.problems) {
      if (p.id === id) return p;
    }
  }
  return null;
}
