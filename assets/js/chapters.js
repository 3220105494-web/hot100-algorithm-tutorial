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
  { id: '03-sliding-window', title: '滑动窗口 (Sliding Window)', count: 5, problems: [] },
  { id: '04-array', title: '普通数组 (Array)', count: 5, problems: [] },
  { id: '05-matrix', title: '矩阵 (Matrix)', count: 4, problems: [] },
  { id: '06-linked-list', title: '链表 (Linked List)', count: 12, problems: [] },
  { id: '07-binary-tree', title: '二叉树 (Binary Tree)', count: 14, problems: [] },
  { id: '08-graph', title: '图论 (Graph)', count: 4, problems: [] },
  { id: '09-backtracking', title: '回溯 (Backtracking)', count: 7, problems: [] },
  { id: '10-binary-search', title: '二分查找 (Binary Search)', count: 5, problems: [] },
  { id: '11-stack', title: '栈 (Stack)', count: 5, problems: [] },
  { id: '12-heap', title: '堆 (Heap)', count: 3, problems: [] },
  { id: '13-greedy', title: '贪心算法 (Greedy)', count: 4, problems: [] },
  { id: '14-dp', title: '动态规划 (DP)', count: 10, problems: [] },
  { id: '15-multi-dp', title: '多维动态规划', count: 4, problems: [] },
  { id: '16-tricks', title: '技巧 (Tricks)', count: 5, problems: [] }
];

function getProblemById(id) {
  for (const ch of CHAPTERS) {
    for (const p of ch.problems) {
      if (p.id === id) return p;
    }
  }
  return null;
}
