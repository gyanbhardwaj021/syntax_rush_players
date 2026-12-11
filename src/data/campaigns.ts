import type { CampaignLevel, DifficultyTier, LanguageId, PracticeTrack } from '../types/game';
import { QUESTION_BANK } from './questionBank';
import { TOPIC_CAMPAIGNS } from './syntaxTopics';

export const PLAYER_NAME_TOKEN = '{{PLAYER_NAME}}';

export function sanitizePlayerCodeName(callsign?: string): string {
  const cleaned = (callsign || '')
    .replace(/[^A-Za-z0-9 _.-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
  return cleaned || 'Player';
}

export function personalizeSnippet(code: string, callsign?: string): string {
  if (!code.includes(PLAYER_NAME_TOKEN)) return code;
  const safeName = sanitizePlayerCodeName(callsign);
  return code.replaceAll(PLAYER_NAME_TOKEN, safeName);
}

export interface LeetCodeProblemMeta {
  title: string;
  prompt: string;
  sampleCase: string;
}

export const LEETCODE_PROBLEMS: LeetCodeProblemMeta[] = [
  // Easy (01-10 • 45s)
  {
    title: 'LC #1 · Two Sum',
    prompt: 'Return indices of two numbers in nums that add up to target.',
    sampleCase: 'nums = [2,7,11,15], target = 9 -> [0,1]',
  },
  {
    title: 'LC #9 · Palindrome Number',
    prompt: 'Return true if integer x reads the same backward and forward.',
    sampleCase: 'x = 121 -> true',
  },
  {
    title: 'LC #20 · Valid Parentheses',
    prompt: 'Check whether brackets ()[]{} in string s open and close in valid order.',
    sampleCase: 's = "()[]{}" -> true',
  },
  {
    title: 'LC #70 · Climbing Stairs',
    prompt: 'Count distinct ways to reach step n taking 1 or 2 steps at a time.',
    sampleCase: 'n = 5 -> 8',
  },
  {
    title: 'LC #121 · Best Time to Buy & Sell Stock',
    prompt: 'Return the maximum profit possible from one buy and one later sell.',
    sampleCase: 'prices = [7,1,5,3,6,4] -> 5',
  },
  {
    title: 'LC #125 · Valid Palindrome',
    prompt: 'Return true if string s is a palindrome ignoring case and symbols.',
    sampleCase: 's = "racecar" -> true',
  },
  {
    title: 'LC #217 · Contains Duplicate',
    prompt: 'Return true if any integer appears at least twice in nums.',
    sampleCase: 'nums = [1,2,3,1] -> true',
  },
  {
    title: 'LC #242 · Valid Anagram',
    prompt: 'Return true if string t is a character rearrangement of s.',
    sampleCase: 's = "anagram", t = "nagaram" -> true',
  },
  {
    title: 'LC #268 · Missing Number',
    prompt: 'Find the single missing integer from range [0..n] in nums.',
    sampleCase: 'nums = [3,0,1] -> 2',
  },
  {
    title: 'LC #704 · Binary Search',
    prompt: 'Search sorted array nums for target in O(log n), else return -1.',
    sampleCase: 'nums = [-1,0,3,5,9], target = 9 -> 4',
  },

  // Moderate (11-20 • 40s)
  {
    title: 'LC #3 · Longest Substring Without Repeating',
    prompt: 'Return length of the longest substring of s with all unique characters.',
    sampleCase: 's = "abcabcbb" -> 3',
  },
  {
    title: 'LC #11 · Container With Most Water',
    prompt: 'Pick two bars in height to trap the maximum rectangular water area.',
    sampleCase: 'height = [1,8,6,2,5,4,8,3,7] -> 49',
  },
  {
    title: 'LC #33 · Search in Rotated Sorted Array',
    prompt: 'Find target index in a rotated sorted array without duplicates.',
    sampleCase: 'nums = [4,5,6,7,0,1,2], target = 0 -> 4',
  },
  {
    title: 'LC #49 · Group Anagrams',
    prompt: 'Group strings in strs that share the exact same sorted letter signature.',
    sampleCase: 'strs = ["eat","tea","tan"] -> [["eat","tea"],["tan"]]',
  },
  {
    title: 'LC #53 · Maximum Subarray',
    prompt: 'Find the contiguous subarray inside nums with the largest total sum.',
    sampleCase: 'nums = [-2,1,-3,4,-1,2,1,-5,4] -> 6',
  },
  {
    title: 'LC #56 · Merge Intervals',
    prompt: 'Merge all overlapping [start, end] intervals and return sorted ranges.',
    sampleCase: 'intervals = [[1,3],[2,6],[8,10]] -> [[1,6],[8,10]]',
  },
  {
    title: 'LC #198 · House Robber',
    prompt: 'Maximize sum of non-adjacent elements chosen from nums.',
    sampleCase: 'nums = [2,7,9,3,1] -> 12',
  },
  {
    title: 'LC #238 · Product of Array Except Self',
    prompt: 'Return output[i] as product of all elements except nums[i] without division.',
    sampleCase: 'nums = [1,2,3,4] -> [24,12,8,6]',
  },
  {
    title: 'LC #322 · Coin Change',
    prompt: 'Return minimum coins needed to sum to amount, or -1 if impossible.',
    sampleCase: 'coins = [1,2,5], amount = 11 -> 3',
  },
  {
    title: 'LC #347 · Top K Frequent Elements',
    prompt: 'Return the k most frequently occurring integers in nums.',
    sampleCase: 'nums = [1,1,1,2,2,3], k = 2 -> [1,2]',
  },

  // Hard (21-30 • 35s)
  {
    title: 'LC #4 · Median of Two Sorted Arrays',
    prompt: 'Return the median of two sorted arrays nums1 and nums2 in O(log(m+n)).',
    sampleCase: 'nums1 = [1,3], nums2 = [2] -> 2.0',
  },
  {
    title: 'LC #23 · Merge k Sorted Lists',
    prompt: 'Merge k sorted sequences into one ascending sorted result.',
    sampleCase: 'lists = [[1,4,5],[1,3,4],[2,6]] -> [1,1,2,3,4,4,5,6]',
  },
  {
    title: 'LC #42 · Trapping Rain Water',
    prompt: 'Compute how much rainwater can be trapped between elevation bars.',
    sampleCase: 'height = [0,1,0,2,1,0,1,3,2,1,2,1] -> 6',
  },
  {
    title: 'LC #51 · N-Queens',
    prompt: 'Solve or count valid n-queens placements on an n x n chessboard.',
    sampleCase: 'n = 4 -> 2 valid boards',
  },
  {
    title: 'LC #72 · Edit Distance',
    prompt: 'Find minimum insert, delete, or replace edits from word1 to word2.',
    sampleCase: 'word1 = "horse", word2 = "ros" -> 3',
  },
  {
    title: 'LC #76 · Minimum Window Substring',
    prompt: 'Return the shortest window in s containing every character in t.',
    sampleCase: 's = "ADOBECODEBANC", t = "ABC" -> "BANC"',
  },
  {
    title: 'LC #84 · Largest Rectangle in Histogram',
    prompt: 'Find maximum rectangular area across histogram bar heights.',
    sampleCase: 'heights = [2,1,5,6,2,3] -> 10',
  },
  {
    title: 'LC #127 · Word Ladder',
    prompt: 'Find shortest 1-letter word chain length from beginWord to endWord.',
    sampleCase: 'begin = "hit", end = "cog" -> 5',
  },
  {
    title: 'LC #239 · Sliding Window Maximum',
    prompt: 'Return the maximum value inside every window of size k over nums.',
    sampleCase: 'nums = [1,3,-1,-3,5,3,6,7], k = 3 -> [3,3,5,5,6,7]',
  },
  {
    title: 'LC #295 · Find Median from Data Stream',
    prompt: 'Track a dynamic number stream and return its running median.',
    sampleCase: 'stream = [1, 2, 3] -> 2.0',
  },
];

const HTMLCSS_PROBLEMS: LeetCodeProblemMeta[] = [
  // Easy (01-10)
  { title: 'LC UI #1 · Problem Title Bar', prompt: 'Build a semantic header skeleton showing problem title and coder tag.', sampleCase: '<h1>{{PLAYER_NAME}} · Two Sum</h1>' },
  { title: 'LC UI #2 · Difficulty Badge', prompt: 'Render an Easy difficulty status badge element.', sampleCase: '<span class="badge easy">Easy</span>' },
  { title: 'LC UI #3 · Run Code Button', prompt: 'Create an accessible action button skeleton for submitting solutions.', sampleCase: '<button type="button">Run</button>' },
  { title: 'LC UI #4 · Test Case List', prompt: 'Structure sample test case items inside an unordered list.', sampleCase: '<ul><li>Case 1</li><li>Case 2</li></ul>' },
  { title: 'LC UI #5 · Constraint Label', prompt: 'Pair a form label and input field for custom test inputs.', sampleCase: '<label>Target</label><input />' },
  { title: 'LC UI #6 · Solution Card', prompt: 'Wrap problem metadata inside a clean container card.', sampleCase: '<div class="card">...</div>' },
  { title: 'LC UI #7 · Code Snippet Block', prompt: 'Use semantic pre and code tags for inline test output.', sampleCase: '<pre><code>[0, 1]</code></pre>' },
  { title: 'LC UI #8 · Acceptance Meter', prompt: 'Render an acceptance progress bar element.', sampleCase: '<progress value="78" max="100"></progress>' },
  { title: 'LC UI #9 · Topic Tag Link', prompt: 'Add an anchor link pointing to a DSA tag section.', sampleCase: '<a href="#arrays">Arrays</a>' },
  { title: 'LC UI #10 · Empty Output Hint', prompt: 'Show a clean paragraph placeholder before execution.', sampleCase: '<p>Run code to view output.</p>' },

  // Moderate (11-20)
  { title: 'LC UI #11 · Easy Tag Theme', prompt: 'Style the Easy badge color and bold label.', sampleCase: '.easy { color: #059669; font-weight: 700; }' },
  { title: 'LC UI #12 · Console Surface', prompt: 'Style a dark output console box with padding and rounded corners.', sampleCase: '.console { padding: 12px; border-radius: 10px; }' },
  { title: 'LC UI #13 · Tab Bar Flex Row', prompt: 'Align Description and Output tabs horizontally with gap.', sampleCase: '.tabs { display: flex; gap: 12px; }' },
  { title: 'LC UI #14 · Split Pane Header', prompt: 'Space problem title and timer apart with justify-between.', sampleCase: '.bar { display: flex; justify-content: space-between; }' },
  { title: 'LC UI #15 · Focus Ring Input', prompt: 'Highlight custom stdin inputs on keyboard focus.', sampleCase: 'input:focus { outline: 2px solid #4f46e5; }' },
  { title: 'LC UI #16 · Hover Keycap Lift', prompt: 'Add smooth hover feedback on Run buttons.', sampleCase: '.btn:hover { transform: translateY(-2px); }' },
  { title: 'LC UI #17 · Code Font Stack', prompt: 'Configure monospace typography for problem editors.', sampleCase: 'code { font-family: monospace; font-size: 14px; }' },
  { title: 'LC UI #18 · Test Case Grid', prompt: 'Lay out 2-column sample test cards with CSS Grid.', sampleCase: '.cases { display: grid; grid-template-columns: 1fr 1fr; }' },
  { title: 'LC UI #19 · Sticky Toolbar', prompt: 'Keep the action toolbar pinned at the top while scrolling.', sampleCase: '.toolbar { position: sticky; top: 0; }' },
  { title: 'LC UI #20 · Truncated Title', prompt: 'Prevent long problem titles from wrapping awkwardly.', sampleCase: '.title { overflow: hidden; text-overflow: ellipsis; }' },

  // Hard (21-30)
  { title: 'LC UI #21 · Dual Pane Split', prompt: 'Build a responsive 2-column LeetCode workspace layout.', sampleCase: '.workspace { display: grid; grid-template-columns: 1fr 1fr; }' },
  { title: 'LC UI #22 · Theme Root Tokens', prompt: 'Define reusable CSS custom properties for judge states.', sampleCase: ':root { --pass: #059669; --fail: #e11d48; }' },
  { title: 'LC UI #23 · Accepted Verdict Card', prompt: 'Style a verdict banner using CSS variables and border accent.', sampleCase: '.pass { border-left: 4px solid var(--pass); }' },
  { title: 'LC UI #24 · Neumorphic Judge Shell', prompt: 'Create dual soft shadows for the raised workspace panel.', sampleCase: '.panel { box-shadow: -6px -6px 12px #fff, 6px 6px 12px #c2ccdc; }' },
  { title: 'LC UI #25 · Custom Test Form', prompt: 'Structure a runnable test case submission form.', sampleCase: '<form class="runner"><input required /><button>Test</button></form>' },
  { title: 'LC UI #26 · Responsive Stack Query', prompt: 'Collapse workspace panes to one column on small viewports.', sampleCase: '@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }' },
  { title: 'LC UI #27 · Status Pill Transition', prompt: 'Animate background and color changes on active filter tabs.', sampleCase: '.tab { transition: all 150ms ease; }' },
  { title: 'LC UI #28 · Scrollable Code Well', prompt: 'Constrain editor well height with vertical overflow scrolling.', sampleCase: '.well { max-height: 240px; overflow-y: auto; }' },
  { title: 'LC UI #29 · Submission Row Grid', prompt: 'Align verdict, runtime, and memory metrics evenly.', sampleCase: '.row { display: grid; grid-template-columns: 2fr 1fr 1fr; }' },
  { title: 'LC UI #30 · Accessible Skip Link', prompt: 'Style a focus-visible jump link for keyboard solvers.', sampleCase: '.skip:focus-visible { outline: 2px solid #0284c7; }' },
];

const pythonSkeletons: string[] = [
  // Easy (01-10)
  'class Solution:\n  def twoSum(self, nums, target):\n    seen = {}\n    return []',
  'class Solution:\n  def isPalindrome(self, x):\n    s = str(x)\n    return s == s[::-1]',
  'class Solution:\n  def isValid(self, s):\n    stack = []\n    return len(stack) == 0',
  'class Solution:\n  def climbStairs(self, n):\n    a, b = 1, 1\n    return b if n > 0 else a',
  'class Solution:\n  def maxProfit(self, prices):\n    best = 0\n    return best',
  'class Solution:\n  def isPalindromeStr(self, s="{{PLAYER_NAME}}"):\n    t = s.lower()\n    return t == t[::-1]',
  'class Solution:\n  def containsDuplicate(self, nums):\n    return len(set(nums)) < len(nums)',
  'class Solution:\n  def isAnagram(self, s, t):\n    return sorted(s) == sorted(t)',
  'class Solution:\n  def missingNumber(self, nums):\n    n = len(nums)\n    return n * (n + 1) // 2 - sum(nums)',
  'class Solution:\n  def search(self, nums, target):\n    lo, hi = 0, len(nums) - 1\n    return -1',

  // Moderate (11-20)
  'class Solution:\n  def lengthOfLongestSubstring(self, s):\n    seen = {}\n    best = 0\n    return best',
  'class Solution:\n  def maxArea(self, height):\n    l, r = 0, len(height) - 1\n    return 0',
  'class Solution:\n  def searchRotated(self, nums, target):\n    lo, hi = 0, len(nums) - 1\n    return -1',
  'class Solution:\n  def groupAnagrams(self, strs):\n    groups = {}\n    return list(groups.values())',
  'class Solution:\n  def maxSubArray(self, nums):\n    cur = best = nums[0]\n    return best',
  'class Solution:\n  def merge(self, intervals):\n    intervals.sort()\n    res = []\n    return res',
  'class Solution:\n  def rob(self, nums):\n    prev = curr = 0\n    return curr',
  'class Solution:\n  def productExceptSelf(self, nums):\n    res = [1] * len(nums)\n    return res',
  'class Solution:\n  def coinChange(self, coins, amount):\n    dp = [amount + 1] * (amount + 1)\n    return -1',
  'class Solution:\n  def topKFrequent(self, nums, k):\n    freq = {}\n    return nums[:k]',

  // Hard (21-30)
  'class Solution:\n  def findMedianSortedArrays(self, nums1, nums2):\n    merged = sorted(nums1 + nums2)\n    return float(merged[len(merged) // 2])',
  'class Solution:\n  def mergeKLists(self, lists):\n    out = []\n    return sorted(out)',
  'class Solution:\n  def trap(self, height):\n    l, r = 0, len(height) - 1\n    return 0',
  'class Solution:\n  def totalNQueens(self, n):\n    cols = set()\n    return 0 if n < 4 else 2',
  'class Solution:\n  def minDistance(self, w1, w2):\n    m, n = len(w1), len(w2)\n    return abs(m - n)',
  'class Solution:\n  def minWindow(self, s, t):\n    need = {}\n    return ""',
  'class Solution:\n  def largestRectangleArea(self, heights):\n    stack = []\n    return 0',
  'class Solution:\n  def ladderLength(self, begin, end, words):\n    word_set = set(words)\n    return 0',
  'class Solution:\n  def maxSlidingWindow(self, nums, k):\n    dq = []\n    return []',
  'class MedianFinder:\n  def __init__(self):\n    self.lo, self.hi = [], []\n  def findMedian(self):\n    return 0.0',
];

const javascriptSkeletons: string[] = [
  // Easy (01-10)
  'function twoSum(nums, target) {\n  const seen = new Map();\n  return [];\n}',
  'function isPalindrome(x) {\n  const s = String(x);\n  return s === [...s].reverse().join("");\n}',
  'function isValid(s) {\n  const stack = [];\n  return stack.length === 0;\n}',
  'function climbStairs(n) {\n  let a = 1, b = 1;\n  return n > 0 ? b : a;\n}',
  'function maxProfit(prices) {\n  let best = 0;\n  return best;\n}',
  'function isPalinStr(s = "{{PLAYER_NAME}}") {\n  const t = s.toLowerCase();\n  return t === [...t].reverse().join("");\n}',
  'function containsDuplicate(nums) {\n  return new Set(nums).size < nums.length;\n}',
  'function isAnagram(s, t) {\n  return [...s].sort().join("") === [...t].sort().join("");\n}',
  'function missingNumber(nums) {\n  const n = nums.length;\n  return (n * (n + 1)) / 2;\n}',
  'function search(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  return -1;\n}',

  // Moderate (11-20)
  'function lengthOfLongestSubstring(s) {\n  const seen = new Map();\n  return 0;\n}',
  'function maxArea(height) {\n  let l = 0, r = height.length - 1;\n  return 0;\n}',
  'function searchRotated(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  return -1;\n}',
  'function groupAnagrams(strs) {\n  const map = new Map();\n  return [...map.values()];\n}',
  'function maxSubArray(nums) {\n  let cur = nums[0], best = nums[0];\n  return best;\n}',
  'function mergeIntervals(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  return intervals;\n}',
  'function rob(nums) {\n  let prev = 0, curr = 0;\n  return curr;\n}',
  'function productExceptSelf(nums) {\n  const res = Array(nums.length).fill(1);\n  return res;\n}',
  'function coinChange(coins, amount) {\n  const dp = Array(amount + 1).fill(amount + 1);\n  return -1;\n}',
  'function topKFrequent(nums, k) {\n  const freq = new Map();\n  return nums.slice(0, k);\n}',

  // Hard (21-30)
  'function findMedianSortedArrays(a, b) {\n  const m = [...a, ...b].sort((x, y) => x - y);\n  return m[Math.floor(m.length / 2)];\n}',
  'function mergeKLists(lists) {\n  return lists.flat().sort((a, b) => a - b);\n}',
  'function trap(height) {\n  let l = 0, r = height.length - 1;\n  return 0;\n}',
  'function totalNQueens(n) {\n  const cols = new Set();\n  return n < 4 ? 0 : 2;\n}',
  'function minDistance(w1, w2) {\n  const dp = [];\n  return Math.abs(w1.length - w2.length);\n}',
  'function minWindow(s, t) {\n  const need = new Map();\n  return "";\n}',
  'function largestRectangleArea(heights) {\n  const stack = [];\n  return 0;\n}',
  'function ladderLength(begin, end, words) {\n  const set = new Set(words);\n  return 0;\n}',
  'function maxSlidingWindow(nums, k) {\n  const dq = [];\n  return [];\n}',
  'class MedianFinder {\n  constructor() { this.nums = []; }\n  findMedian() { return 0; }\n}',
];

const cSkeletons: string[] = [
  // Easy (01-10)
  'int twoSumCheck(int* nums, int n, int target) {\n  for (int i = 0; i < n; i++) {}\n  return 0;\n}',
  'bool isPalindrome(int x) {\n  if (x < 0) return false;\n  return true;\n}',
  'bool isValid(const char* s) {\n  int top = -1;\n  return top == -1;\n}',
  'int climbStairs(int n) {\n  int a = 1, b = 1;\n  return n > 0 ? b : a;\n}',
  'int maxProfit(int* prices, int n) {\n  int best = 0;\n  return best;\n}',
  'bool isPalinStr(void) {\n  char s[] = "{{PLAYER_NAME}}";\n  return strlen(s) > 0;\n}',
  'bool containsDuplicate(int* nums, int n) {\n  if (n < 2) return false;\n  return false;\n}',
  'bool isAnagram(const char* s, const char* t) {\n  return strlen(s) == strlen(t);\n}',
  'int missingNumber(int* nums, int n) {\n  int sum = 0;\n  return n * (n + 1) / 2 - sum;\n}',
  'int search(int* nums, int n, int target) {\n  int lo = 0, hi = n - 1;\n  return -1;\n}',

  // Moderate (11-20)
  'int longestUnique(const char* s) {\n  int seen[128] = {0};\n  return 0;\n}',
  'int maxArea(int* h, int n) {\n  int l = 0, r = n - 1;\n  return 0;\n}',
  'int searchRotated(int* nums, int n, int target) {\n  int lo = 0, hi = n - 1;\n  return -1;\n}',
  'int groupCount(int n) {\n  int groups = n;\n  return groups;\n}',
  'int maxSubArray(int* nums, int n) {\n  int best = nums[0];\n  return best;\n}',
  'int mergeIntervalsCount(int n) {\n  int merged = n;\n  return merged;\n}',
  'int rob(int* nums, int n) {\n  int prev = 0, curr = 0;\n  return curr;\n}',
  'int productSelf(int* nums, int n) {\n  int prod = 1;\n  return prod;\n}',
  'int coinChange(int* coins, int n, int amount) {\n  int dp[64] = {0};\n  return -1;\n}',
  'int topK(int* nums, int n, int k) {\n  return k <= n ? nums[0] : -1;\n}',

  // Hard (21-30)
  'double medianArrays(int* a, int n, int* b, int m) {\n  return (a[0] + b[0]) / 2.0;\n}',
  'int mergeKListsHead(int* heads, int k) {\n  return k > 0 ? heads[0] : 0;\n}',
  'int trap(int* h, int n) {\n  int l = 0, r = n - 1;\n  return 0;\n}',
  'int totalNQueens(int n) {\n  int cols = 0;\n  return n < 4 ? 0 : 2;\n}',
  'int minDistance(const char* w1, const char* w2) {\n  int m = strlen(w1), n = strlen(w2);\n  return m > n ? m - n : n - m;\n}',
  'int minWindowLen(const char* s, const char* t) {\n  int need[128] = {0};\n  return 0;\n}',
  'int largestRect(int* h, int n) {\n  int stack[64];\n  return 0;\n}',
  'int ladderLength(int n) {\n  int steps = 0;\n  return steps;\n}',
  'int maxWindow(int* nums, int n, int k) {\n  int maxVal = nums[0];\n  return maxVal;\n}',
  'double medianStream(int* nums, int n) {\n  return n > 0 ? nums[n / 2] : 0.0;\n}',
];

const cppSkeletons: string[] = [
  // Easy (01-10)
  'class Solution {\npublic:\n  vector<int> twoSum(vector<int>& nums, int target) {\n    return {};\n  }\n};',
  'class Solution {\npublic:\n  bool isPalindrome(int x) {\n    return x >= 0;\n  }\n};',
  'class Solution {\npublic:\n  bool isValid(string s) {\n    stack<char> st;\n    return st.empty();\n  }\n};',
  'class Solution {\npublic:\n  int climbStairs(int n) {\n    int a = 1, b = 1;\n    return n > 0 ? b : a;\n  }\n};',
  'class Solution {\npublic:\n  int maxProfit(vector<int>& prices) {\n    int best = 0;\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  bool isPalinStr(string s = "{{PLAYER_NAME}}") {\n    return !s.empty();\n  }\n};',
  'class Solution {\npublic:\n  bool containsDuplicate(vector<int>& nums) {\n    return false;\n  }\n};',
  'class Solution {\npublic:\n  bool isAnagram(string s, string t) {\n    return s.size() == t.size();\n  }\n};',
  'class Solution {\npublic:\n  int missingNumber(vector<int>& nums) {\n    int n = nums.size();\n    return n;\n  }\n};',
  'class Solution {\npublic:\n  int search(vector<int>& nums, int target) {\n    int lo = 0, hi = nums.size() - 1;\n    return -1;\n  }\n};',

  // Moderate (11-20)
  'class Solution {\npublic:\n  int lengthOfLongestSubstring(string s) {\n    unordered_map<char, int> seen;\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  int maxArea(vector<int>& height) {\n    int l = 0, r = height.size() - 1;\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  int searchRotated(vector<int>& nums, int target) {\n    int lo = 0;\n    return -1;\n  }\n};',
  'class Solution {\npublic:\n  vector<vector<string>> groupAnagrams(vector<string>& strs) {\n    return {};\n  }\n};',
  'class Solution {\npublic:\n  int maxSubArray(vector<int>& nums) {\n    int best = nums[0];\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  vector<vector<int>> merge(vector<vector<int>>& intervals) {\n    return intervals;\n  }\n};',
  'class Solution {\npublic:\n  int rob(vector<int>& nums) {\n    int prev = 0, curr = 0;\n    return curr;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> productExceptSelf(vector<int>& nums) {\n    return vector<int>(nums.size(), 1);\n  }\n};',
  'class Solution {\npublic:\n  int coinChange(vector<int>& coins, int amount) {\n    return -1;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> topKFrequent(vector<int>& nums, int k) {\n    return {};\n  }\n};',

  // Hard (21-30)
  'class Solution {\npublic:\n  double findMedianSortedArrays(vector<int>& a, vector<int>& b) {\n    return 0.0;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> mergeKLists(vector<vector<int>>& lists) {\n    return {};\n  }\n};',
  'class Solution {\npublic:\n  int trap(vector<int>& height) {\n    int l = 0, r = height.size() - 1;\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  int totalNQueens(int n) {\n    return n < 4 ? 0 : 2;\n  }\n};',
  'class Solution {\npublic:\n  int minDistance(string w1, string w2) {\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  string minWindow(string s, string t) {\n    return "";\n  }\n};',
  'class Solution {\npublic:\n  int largestRectangleArea(vector<int>& heights) {\n    stack<int> st;\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  int ladderLength(string begin, string end, vector<string>& words) {\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> maxSlidingWindow(vector<int>& nums, int k) {\n    return {};\n  }\n};',
  'class MedianFinder {\npublic:\n  MedianFinder() {}\n  double findMedian() { return 0.0; }\n};',
];

const javaSkeletons: string[] = [
  // Easy (01-10)
  'class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    return new int[]{};\n  }\n}',
  'class Solution {\n  public boolean isPalindrome(int x) {\n    return x >= 0;\n  }\n}',
  'class Solution {\n  public boolean isValid(String s) {\n    Stack<Character> st = new Stack<>();\n    return st.isEmpty();\n  }\n}',
  'class Solution {\n  public int climbStairs(int n) {\n    int a = 1, b = 1;\n    return n > 0 ? b : a;\n  }\n}',
  'class Solution {\n  public int maxProfit(int[] prices) {\n    int best = 0;\n    return best;\n  }\n}',
  'class Solution {\n  public boolean isPalinStr() {\n    String s = "{{PLAYER_NAME}}";\n    return !s.isEmpty();\n  }\n}',
  'class Solution {\n  public boolean containsDuplicate(int[] nums) {\n    return false;\n  }\n}',
  'class Solution {\n  public boolean isAnagram(String s, String t) {\n    return s.length() == t.length();\n  }\n}',
  'class Solution {\n  public int missingNumber(int[] nums) {\n    return nums.length;\n  }\n}',
  'class Solution {\n  public int search(int[] nums, int target) {\n    int lo = 0, hi = nums.length - 1;\n    return -1;\n  }\n}',

  // Moderate (11-20)
  'class Solution {\n  public int lengthOfLongestSubstring(String s) {\n    Map<Character, Integer> seen = new HashMap<>();\n    return 0;\n  }\n}',
  'class Solution {\n  public int maxArea(int[] height) {\n    int l = 0, r = height.length - 1;\n    return 0;\n  }\n}',
  'class Solution {\n  public int searchRotated(int[] nums, int target) {\n    return -1;\n  }\n}',
  'class Solution {\n  public List<List<String>> groupAnagrams(String[] strs) {\n    return new ArrayList<>();\n  }\n}',
  'class Solution {\n  public int maxSubArray(int[] nums) {\n    int best = nums[0];\n    return best;\n  }\n}',
  'class Solution {\n  public int[][] merge(int[][] intervals) {\n    return intervals;\n  }\n}',
  'class Solution {\n  public int rob(int[] nums) {\n    int prev = 0, curr = 0;\n    return curr;\n  }\n}',
  'class Solution {\n  public int[] productExceptSelf(int[] nums) {\n    return new int[nums.length];\n  }\n}',
  'class Solution {\n  public int coinChange(int[] coins, int amount) {\n    return -1;\n  }\n}',
  'class Solution {\n  public int[] topKFrequent(int[] nums, int k) {\n    return new int[]{};\n  }\n}',

  // Hard (21-30)
  'class Solution {\n  public double findMedianSortedArrays(int[] a, int[] b) {\n    return 0.0;\n  }\n}',
  'class Solution {\n  public List<Integer> mergeKLists(List<List<Integer>> lists) {\n    return new ArrayList<>();\n  }\n}',
  'class Solution {\n  public int trap(int[] height) {\n    int l = 0, r = height.length - 1;\n    return 0;\n  }\n}',
  'class Solution {\n  public int totalNQueens(int n) {\n    return n < 4 ? 0 : 2;\n  }\n}',
  'class Solution {\n  public int minDistance(String w1, String w2) {\n    return 0;\n  }\n}',
  'class Solution {\n  public String minWindow(String s, String t) {\n    return "";\n  }\n}',
  'class Solution {\n  public int largestRectangleArea(int[] heights) {\n    Stack<Integer> st = new Stack<>();\n    return 0;\n  }\n}',
  'class Solution {\n  public int ladderLength(String begin, String end, List<String> words) {\n    return 0;\n  }\n}',
  'class Solution {\n  public int[] maxSlidingWindow(int[] nums, int k) {\n    return new int[]{};\n  }\n}',
  'class MedianFinder {\n  public MedianFinder() {}\n  public double findMedian() { return 0.0; }\n}',
];

const htmlcssSkeletons: string[] = [
  // Easy (01-10)
  '<h1>{{PLAYER_NAME}} · Two Sum</h1>',
  '<span class="badge easy">Easy</span>',
  '<button type="button">Run</button>',
  '<ul>\n  <li>Case 1</li>\n  <li>Case 2</li>\n</ul>',
  '<label for="t">Target</label>\n<input id="t" type="text" />',
  '<div class="card">\n  <span>Ready</span>\n</div>',
  '<pre><code>[0, 1]</code></pre>',
  '<progress value="78" max="100"></progress>',
  '<a href="#arrays">Arrays</a>',
  '<p>Run code to view output.</p>',

  // Moderate (11-20)
  '.easy {\n  color: #059669;\n  font-weight: 700;\n}',
  '.console {\n  padding: 12px;\n  border-radius: 10px;\n}',
  '.tabs {\n  display: flex;\n  gap: 12px;\n}',
  '.bar {\n  display: flex;\n  justify-content: space-between;\n}',
  'input:focus {\n  outline: 2px solid #4f46e5;\n}',
  '.btn:hover {\n  transform: translateY(-2px);\n}',
  'code {\n  font-family: monospace;\n  font-size: 14px;\n}',
  '.cases {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n}',
  '.toolbar {\n  position: sticky;\n  top: 0;\n}',
  '.title {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}',

  // Hard (21-30)
  '.workspace {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n}',
  ':root {\n  --pass: #059669;\n  --fail: #e11d48;\n}',
  '.pass {\n  border-left: 4px solid var(--pass);\n}',
  '.panel {\n  box-shadow: -6px -6px 12px #fff, 6px 6px 12px #c2ccdc;\n}',
  '<form class="runner">\n  <input required />\n  <button>Test</button>\n</form>',
  '@media (max-width: 768px) {\n  .grid { grid-template-columns: 1fr; }\n}',
  '.tab {\n  transition: all 150ms ease;\n}',
  '.well {\n  max-height: 240px;\n  overflow-y: auto;\n}',
  '.row {\n  display: grid;\n  grid-template-columns: 2fr 1fr 1fr;\n}',
  '.skip:focus-visible {\n  outline: 2px solid #0284c7;\n}',
];

function buildCampaign(
  problems: LeetCodeProblemMeta[],
  skeletons: string[],
): CampaignLevel[] {
  return problems.map((meta, index) => {
    let tier: DifficultyTier = 'Easy';
    let timeLimitSec: 45 | 40 | 35 = 45;
    if (index >= 10 && index < 20) {
      tier = 'Moderate';
      timeLimitSec = 40;
    } else if (index >= 20) {
      tier = 'Hard';
      timeLimitSec = 35;
    }
    return {
      index,
      title: meta.title,
      prompt: meta.prompt,
      sampleCase: meta.sampleCase,
      code: skeletons[index] || '',
      tier,
      timeLimitSec,
    };
  });
}

export const CAMPAIGNS: Record<LanguageId, CampaignLevel[]> = {
  python: buildCampaign(LEETCODE_PROBLEMS, pythonSkeletons),
  javascript: buildCampaign(LEETCODE_PROBLEMS, javascriptSkeletons),
  htmlcss: buildCampaign(HTMLCSS_PROBLEMS, htmlcssSkeletons),
  c: buildCampaign(LEETCODE_PROBLEMS, cSkeletons),
  cpp: buildCampaign(LEETCODE_PROBLEMS, cppSkeletons),
  java: buildCampaign(LEETCODE_PROBLEMS, javaSkeletons),
};

export { QUESTION_BANK, TOPIC_CAMPAIGNS };

export function getCampaignsForTrack(track: PracticeTrack): Record<LanguageId, CampaignLevel[]> {
  if (track === 'topics') return TOPIC_CAMPAIGNS;
  if (track === 'bank') return QUESTION_BANK;
  return CAMPAIGNS;
}
