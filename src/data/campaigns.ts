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
  'class Solution:\n  def twoSum(self, nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n      if target - x in seen:\n        return [seen[target - x], i]\n      seen[x] = i\n    return []',
  'class Solution:\n  def isPalindrome(self, x):\n    if x < 0:\n      return False\n    s = str(x)\n    return s == s[::-1]',
  'class Solution:\n  def isValid(self, s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    st = []\n    for ch in s:\n      if ch in pairs:\n        if not st or st.pop() != pairs[ch]:\n          return False\n      else:\n        st.append(ch)\n    return not st',
  'class Solution:\n  def climbStairs(self, n):\n    if n <= 1:\n      return 1\n    a, b = 1, 1\n    for _ in range(2, n + 1):\n      a, b = b, a + b\n    return b',
  'class Solution:\n  def maxProfit(self, prices):\n    low, best = prices[0], 0\n    for p in prices:\n      low = min(low, p)\n      best = max(best, p - low)\n    return best',
  'class Solution:\n  def isPalindromeStr(self, s):\n    t = "".join(c.lower() for c in s if c.isalnum())\n    return t == t[::-1]',
  'class Solution:\n  def containsDuplicate(self, nums):\n    return len(set(nums)) < len(nums)',
  'class Solution:\n  def isAnagram(self, s, t):\n    return sorted(s) == sorted(t)',
  'class Solution:\n  def missingNumber(self, nums):\n    n = len(nums)\n    return n * (n + 1) // 2 - sum(nums)',
  'class Solution:\n  def search(self, nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n      mid = (lo + hi) // 2\n      if nums[mid] == target:\n        return mid\n      if nums[mid] < target:\n        lo = mid + 1\n      else:\n        hi = mid - 1\n    return -1',

  // Moderate (11-20)
  'class Solution:\n  def lengthOfLongestSubstring(self, s):\n    seen, l, best = {}, 0, 0\n    for r, ch in enumerate(s):\n      if ch in seen and seen[ch] >= l:\n        l = seen[ch] + 1\n      seen[ch] = r\n      best = max(best, r - l + 1)\n    return best',
  'class Solution:\n  def maxArea(self, height):\n    l, r, best = 0, len(height) - 1, 0\n    while l < r:\n      best = max(best, (r - l) * min(height[l], height[r]))\n      if height[l] < height[r]:\n        l += 1\n      else:\n        r -= 1\n    return best',
  'class Solution:\n  def searchRotated(self, nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n      mid = (lo + hi) // 2\n      if nums[mid] == target:\n        return mid\n      if nums[lo] <= nums[mid]:\n        if nums[lo] <= target < nums[mid]:\n          hi = mid - 1\n        else:\n          lo = mid + 1\n      elif nums[mid] < target <= nums[hi]:\n        lo = mid + 1\n      else:\n        hi = mid - 1\n    return -1',
  'class Solution:\n  def groupAnagrams(self, strs):\n    groups = {}\n    for w in strs:\n      k = "".join(sorted(w))\n      groups.setdefault(k, []).append(w)\n    return list(groups.values())',
  'class Solution:\n  def maxSubArray(self, nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n      cur = max(x, cur + x)\n      best = max(best, cur)\n    return best',
  'class Solution:\n  def merge(self, intervals):\n    intervals.sort()\n    res = []\n    for s, e in intervals:\n      if not res or s > res[-1][1]:\n        res.append([s, e])\n      else:\n        res[-1][1] = max(res[-1][1], e)\n    return res',
  'class Solution:\n  def rob(self, nums):\n    prev = curr = 0\n    for x in nums:\n      prev, curr = curr, max(curr, prev + x)\n    return curr',
  'class Solution:\n  def productExceptSelf(self, nums):\n    n = len(nums)\n    res, pre, suf = [1] * n, 1, 1\n    for i in range(n):\n      res[i] *= pre\n      pre *= nums[i]\n      res[n - 1 - i] *= suf\n      suf *= nums[n - 1 - i]\n    return res',
  'class Solution:\n  def coinChange(self, coins, amount):\n    dp = [amount + 1] * (amount + 1)\n    dp[0] = 0\n    for a in range(1, amount + 1):\n      for c in coins:\n        if c <= a:\n          dp[a] = min(dp[a], dp[a - c] + 1)\n    return dp[amount] if dp[amount] <= amount else -1',
  'class Solution:\n  def topKFrequent(self, nums, k):\n    freq = {}\n    for x in nums:\n      freq[x] = freq.get(x, 0) + 1\n    return sorted(freq, key=lambda x: -freq[x])[:k]',

  // Hard (21-30)
  'class Solution:\n  def findMedianSortedArrays(self, nums1, nums2):\n    m = sorted(nums1 + nums2)\n    n = len(m)\n    if n % 2 == 1:\n      return float(m[n // 2])\n    return (m[n // 2 - 1] + m[n // 2]) / 2.0',
  'class Solution:\n  def mergeKLists(self, lists):\n    import heapq\n    pq = [(a[0], i, 0) for i, a in enumerate(lists) if a]\n    heapq.heapify(pq)\n    out = []\n    while pq:\n      v, i, j = heapq.heappop(pq)\n      out.append(v)\n      if j + 1 < len(lists[i]):\n        heapq.heappush(pq, (lists[i][j + 1], i, j + 1))\n    return out',
  'class Solution:\n  def trap(self, height):\n    l, r, lm, rm, water = 0, len(height) - 1, 0, 0, 0\n    while l < r:\n      if height[l] < height[r]:\n        lm = max(lm, height[l])\n        water += lm - height[l]\n        l += 1\n      else:\n        rm = max(rm, height[r])\n        water += rm - height[r]\n        r -= 1\n    return water',
  'class Solution:\n  def totalNQueens(self, n):\n    cols, d1, d2 = set(), set(), set()\n    def dfs(r):\n      if r == n:\n        return 1\n      ans = 0\n      for c in range(n):\n        if c in cols or r - c in d1 or r + c in d2:\n          continue\n        cols.add(c); d1.add(r - c); d2.add(r + c)\n        ans += dfs(r + 1)\n        cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n      return ans\n    return dfs(0)',
  'class Solution:\n  def minDistance(self, w1, w2):\n    m, n = len(w1), len(w2)\n    dp = list(range(n + 1))\n    for i in range(1, m + 1):\n      prev, dp[0] = dp[0], i\n      for j in range(1, n + 1):\n        cur = dp[j]\n        dp[j] = prev if w1[i - 1] == w2[j - 1] else 1 + min(prev, dp[j], dp[j - 1])\n        prev = cur\n    return dp[n]',
  'class Solution:\n  def minWindow(self, s, t):\n    need = {}\n    for c in t:\n      need[c] = need.get(c, 0) + 1\n    miss, l, best = len(t), 0, (0, len(s) + 1)\n    for r, c in enumerate(s):\n      if need.get(c, 0) > 0:\n        miss -= 1\n      need[c] = need.get(c, 0) - 1\n      while miss == 0:\n        if r - l + 1 < best[1] - best[0]:\n          best = (l, r + 1)\n        need[s[l]] += 1\n        if need[s[l]] > 0:\n          miss += 1\n        l += 1\n    return "" if best[1] > len(s) else s[best[0]:best[1]]',
  'class Solution:\n  def largestRectangleArea(self, heights):\n    st, best = [], 0\n    for i, h in enumerate(heights + [0]):\n      while st and heights[st[-1]] > h:\n        ht = heights[st.pop()]\n        w = i if not st else i - st[-1] - 1\n        best = max(best, ht * w)\n      st.append(i)\n    return best',
  'class Solution:\n  def ladderLength(self, begin, end, words):\n    from collections import deque\n    wset = set(words)\n    q = deque([(begin, 1)])\n    while q:\n      w, d = q.popleft()\n      if w == end:\n        return d\n      for i in range(len(w)):\n        for c in "abcdefghijklmnopqrstuvwxyz":\n          nxt = w[:i] + c + w[i + 1:]\n          if nxt in wset:\n            wset.remove(nxt)\n            q.append((nxt, d + 1))\n    return 0',
  'class Solution:\n  def maxSlidingWindow(self, nums, k):\n    from collections import deque\n    dq, out = deque(), []\n    for i, x in enumerate(nums):\n      while dq and dq[0] <= i - k:\n        dq.popleft()\n      while dq and nums[dq[-1]] <= x:\n        dq.pop()\n      dq.append(i)\n      if i >= k - 1:\n        out.append(nums[dq[0]])\n    return out',
  'class MedianFinder:\n  def __init__(self):\n    import heapq\n    self.hq = heapq\n    self.lo, self.hi = [], []\n  def addNum(self, x):\n    self.hq.heappush(self.lo, -x)\n    self.hq.heappush(self.hi, -self.hq.heappop(self.lo))\n    if len(self.hi) > len(self.lo):\n      self.hq.heappush(self.lo, -self.hq.heappop(self.hi))\n  def findMedian(self):\n    return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2.0',
];

const javascriptSkeletons: string[] = [
  // Easy (01-10)
  'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}',
  'function isPalindrome(x) {\n  if (x < 0) return false;\n  const s = String(x);\n  return s === [...s].reverse().join("");\n}',
  'function isValid(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const st = [];\n  for (const ch of s) {\n    if (pairs[ch]) { if (st.pop() !== pairs[ch]) return false; }\n    else st.push(ch);\n  }\n  return st.length === 0;\n}',
  'function climbStairs(n) {\n  if (n <= 1) return 1;\n  let a = 1, b = 1;\n  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];\n  return b;\n}',
  'function maxProfit(prices) {\n  let low = prices[0], best = 0;\n  for (const p of prices) {\n    low = Math.min(low, p);\n    best = Math.max(best, p - low);\n  }\n  return best;\n}',
  'function isPalinStr(s) {\n  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  return t === [...t].reverse().join("");\n}',
  'function containsDuplicate(nums) {\n  return new Set(nums).size < nums.length;\n}',
  'function isAnagram(s, t) {\n  return [...s].sort().join("") === [...t].sort().join("");\n}',
  'function missingNumber(nums) {\n  const n = nums.length;\n  const sum = nums.reduce((a, b) => a + b, 0);\n  return (n * (n + 1)) / 2 - sum;\n}',
  'function search(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',

  // Moderate (11-20)
  'function lengthOfLongestSubstring(s) {\n  const seen = new Map();\n  let l = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    if (seen.has(s[r]) && seen.get(s[r]) >= l) l = seen.get(s[r]) + 1;\n    seen.set(s[r], r);\n    best = Math.max(best, r - l + 1);\n  }\n  return best;\n}',
  'function maxArea(height) {\n  let l = 0, r = height.length - 1, best = 0;\n  while (l < r) {\n    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));\n    if (height[l] < height[r]) l++; else r--;\n  }\n  return best;\n}',
  'function searchRotated(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[lo] <= nums[mid]) {\n      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;\n      else lo = mid + 1;\n    } else if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}',
  'function groupAnagrams(strs) {\n  const map = new Map();\n  for (const w of strs) {\n    const k = [...w].sort().join("");\n    if (!map.has(k)) map.set(k, []);\n    map.get(k).push(w);\n  }\n  return [...map.values()];\n}',
  'function maxSubArray(nums) {\n  let cur = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}',
  'function mergeIntervals(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  const res = [];\n  for (const [s, e] of intervals) {\n    if (!res.length || s > res[res.length - 1][1]) res.push([s, e]);\n    else res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);\n  }\n  return res;\n}',
  'function rob(nums) {\n  let prev = 0, curr = 0;\n  for (const x of nums) [prev, curr] = [curr, Math.max(curr, prev + x)];\n  return curr;\n}',
  'function productExceptSelf(nums) {\n  const n = nums.length, res = Array(n).fill(1);\n  let pre = 1, suf = 1;\n  for (let i = 0; i < n; i++) {\n    res[i] *= pre; pre *= nums[i];\n    res[n - 1 - i] *= suf; suf *= nums[n - 1 - i];\n  }\n  return res;\n}',
  'function coinChange(coins, amount) {\n  const dp = Array(amount + 1).fill(amount + 1);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n  }\n  return dp[amount] > amount ? -1 : dp[amount];\n}',
  'function topKFrequent(nums, k) {\n  const freq = new Map();\n  for (const x of nums) freq.set(x, (freq.get(x) || 0) + 1);\n  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map((e) => e[0]);\n}',

  // Hard (21-30)
  'function findMedianSortedArrays(a, b) {\n  const m = [...a, ...b].sort((x, y) => x - y), n = m.length;\n  return n % 2 ? m[n >> 1] : (m[(n >> 1) - 1] + m[n >> 1]) / 2;\n}',
  'function mergeKLists(lists) {\n  const out = [];\n  for (const arr of lists) for (const x of arr) out.push(x);\n  return out.sort((a, b) => a - b);\n}',
  'function trap(height) {\n  let l = 0, r = height.length - 1, lm = 0, rm = 0, water = 0;\n  while (l < r) {\n    if (height[l] < height[r]) { lm = Math.max(lm, height[l]); water += lm - height[l++]; }\n    else { rm = Math.max(rm, height[r]); water += rm - height[r--]; }\n  }\n  return water;\n}',
  'function totalNQueens(n) {\n  const cols = new Set(), d1 = new Set(), d2 = new Set();\n  const dfs = (r) => {\n    if (r === n) return 1;\n    let ans = 0;\n    for (let c = 0; c < n; c++) {\n      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;\n      cols.add(c); d1.add(r - c); d2.add(r + c);\n      ans += dfs(r + 1);\n      cols.delete(c); d1.delete(r - c); d2.delete(r + c);\n    }\n    return ans;\n  };\n  return dfs(0);\n}',
  'function minDistance(w1, w2) {\n  const m = w1.length, n = w2.length;\n  const dp = Array.from({ length: n + 1 }, (_, j) => j);\n  for (let i = 1; i <= m; i++) {\n    let prev = dp[0]; dp[0] = i;\n    for (let j = 1; j <= n; j++) {\n      const cur = dp[j];\n      dp[j] = w1[i - 1] === w2[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);\n      prev = cur;\n    }\n  }\n  return dp[n];\n}',
  'function minWindow(s, t) {\n  const need = new Map();\n  for (const c of t) need.set(c, (need.get(c) || 0) + 1);\n  let miss = t.length, l = 0, start = 0, best = Infinity;\n  for (let r = 0; r < s.length; r++) {\n    if ((need.get(s[r]) || 0) > 0) miss--;\n    need.set(s[r], (need.get(s[r]) || 0) - 1);\n    while (miss === 0) {\n      if (r - l + 1 < best) { best = r - l + 1; start = l; }\n      need.set(s[l], need.get(s[l]) + 1);\n      if (need.get(s[l]) > 0) miss++;\n      l++;\n    }\n  }\n  return best === Infinity ? "" : s.slice(start, start + best);\n}',
  'function largestRectangleArea(heights) {\n  const st = [], arr = [...heights, 0];\n  let best = 0;\n  for (let i = 0; i < arr.length; i++) {\n    while (st.length && arr[st[st.length - 1]] > arr[i]) {\n      const h = arr[st.pop()], w = st.length ? i - st[st.length - 1] - 1 : i;\n      best = Math.max(best, h * w);\n    }\n    st.push(i);\n  }\n  return best;\n}',
  'function ladderLength(begin, end, words) {\n  const set = new Set(words), q = [[begin, 1]];\n  for (let head = 0; head < q.length; head++) {\n    const [w, d] = q[head];\n    if (w === end) return d;\n    for (let i = 0; i < w.length; i++) {\n      for (let c = 97; c <= 122; c++) {\n        const nxt = w.slice(0, i) + String.fromCharCode(c) + w.slice(i + 1);\n        if (set.has(nxt)) { set.delete(nxt); q.push([nxt, d + 1]); }\n      }\n    }\n  }\n  return 0;\n}',
  'function maxSlidingWindow(nums, k) {\n  const dq = [], out = [];\n  for (let i = 0; i < nums.length; i++) {\n    if (dq.length && dq[0] <= i - k) dq.shift();\n    while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();\n    dq.push(i);\n    if (i >= k - 1) out.push(nums[dq[0]]);\n  }\n  return out;\n}',
  'class MedianFinder {\n  constructor() { this.nums = []; }\n  addNum(x) {\n    let l = 0, r = this.nums.length;\n    while (l < r) { const m = (l + r) >> 1; if (this.nums[m] < x) l = m + 1; else r = m; }\n    this.nums.splice(l, 0, x);\n  }\n  findMedian() {\n    const n = this.nums.length;\n    return n % 2 ? this.nums[n >> 1] : (this.nums[(n >> 1) - 1] + this.nums[n >> 1]) / 2;\n  }\n}',
];

const cSkeletons: string[] = [
  // Easy (01-10)
  'int twoSumCheck(int* nums, int n, int target) {\n  for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) {\n      if (nums[i] + nums[j] == target) return 1;\n    }\n  }\n  return 0;\n}',
  'bool isPalindrome(int x) {\n  if (x < 0) return false;\n  long rev = 0, t = x;\n  while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }\n  return rev == x;\n}',
  'bool isValid(const char* s) {\n  char st[128]; int top = 0;\n  for (int i = 0; s[i]; i++) {\n    char c = s[i];\n    if (c == \'(\' || c == \'[\' || c == \'{\') st[top++] = c;\n    else if (!top) return false;\n    else { char o = st[--top]; if ((c == \')\' && o != \'(\') || (c == \']\' && o != \'[\') || (c == \'}\' && o != \'{\')) return false; }\n  }\n  return top == 0;\n}',
  'int climbStairs(int n) {\n  if (n <= 1) return 1;\n  int a = 1, b = 1;\n  for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }\n  return b;\n}',
  'int maxProfit(int* prices, int n) {\n  int low = prices[0], best = 0;\n  for (int i = 1; i < n; i++) {\n    if (prices[i] < low) low = prices[i];\n    else if (prices[i] - low > best) best = prices[i] - low;\n  }\n  return best;\n}',
  'bool isPalinStr(const char* s) {\n  int l = 0, r = (int)strlen(s) - 1;\n  while (l < r) if (s[l++] != s[r--]) return false;\n  return true;\n}',
  'bool containsDuplicate(int* nums, int n) {\n  for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) if (nums[i] == nums[j]) return true;\n  }\n  return false;\n}',
  'bool isAnagram(const char* s, const char* t) {\n  int cnt[26] = {0};\n  for (int i = 0; s[i]; i++) cnt[s[i] - \'a\']++;\n  for (int i = 0; t[i]; i++) cnt[t[i] - \'a\']--;\n  for (int i = 0; i < 26; i++) if (cnt[i] != 0) return false;\n  return true;\n}',
  'int missingNumber(int* nums, int n) {\n  int sum = 0;\n  for (int i = 0; i < n; i++) sum += nums[i];\n  return n * (n + 1) / 2 - sum;\n}',
  'int search(int* nums, int n, int target) {\n  int lo = 0, hi = n - 1;\n  while (lo <= hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (nums[mid] == target) return mid;\n    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n  }\n  return -1;\n}',

  // Moderate (11-20)
  'int longestUnique(const char* s) {\n  int seen[128], l = 0, best = 0;\n  for (int i = 0; i < 128; i++) seen[i] = -1;\n  for (int r = 0; s[r]; r++) {\n    unsigned char c = (unsigned char)s[r];\n    if (seen[c] >= l) l = seen[c] + 1;\n    seen[c] = r;\n    if (r - l + 1 > best) best = r - l + 1;\n  }\n  return best;\n}',
  'int maxArea(int* h, int n) {\n  int l = 0, r = n - 1, best = 0;\n  while (l < r) {\n    int side = h[l] < h[r] ? h[l] : h[r];\n    if ((r - l) * side > best) best = (r - l) * side;\n    if (h[l] < h[r]) l++; else r--;\n  }\n  return best;\n}',
  'int searchRotated(int* nums, int n, int target) {\n  int lo = 0, hi = n - 1;\n  while (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (nums[mid] == target) return mid;\n    if (nums[lo] <= nums[mid]) {\n      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;\n    } else if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;\n  }\n  return -1;\n}',
  'int groupCount(const char** strs, int n) {\n  char keys[16][26] = {{0}}; int groups = 0;\n  for (int i = 0; i < n; i++) {\n    for (int j = 0; strs[i][j]; j++) keys[i][strs[i][j] - \'a\']++;\n    int dup = 0;\n    for (int k = 0; k < i; k++) if (memcmp(keys[i], keys[k], 26) == 0) dup = 1;\n    if (!dup) groups++;\n  }\n  return groups;\n}',
  'int maxSubArray(int* nums, int n) {\n  int cur = nums[0], best = nums[0];\n  for (int i = 1; i < n; i++) {\n    cur = cur + nums[i] > nums[i] ? cur + nums[i] : nums[i];\n    if (cur > best) best = cur;\n  }\n  return best;\n}',
  'int mergeIntervalsCount(int iv[][2], int n) {\n  for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++)\n    if (iv[j][0] < iv[i][0]) { int a = iv[i][0], b = iv[i][1]; iv[i][0] = iv[j][0]; iv[i][1] = iv[j][1]; iv[j][0] = a; iv[j][1] = b; }\n  int count = 1, end = iv[0][1];\n  for (int i = 1; i < n; i++) {\n    if (iv[i][0] > end) { count++; end = iv[i][1]; }\n    else if (iv[i][1] > end) end = iv[i][1];\n  }\n  return count;\n}',
  'int rob(int* nums, int n) {\n  int prev = 0, curr = 0;\n  for (int i = 0; i < n; i++) {\n    int nxt = prev + nums[i] > curr ? prev + nums[i] : curr;\n    prev = curr; curr = nxt;\n  }\n  return curr;\n}',
  'void productSelf(int* nums, int n, int* out) {\n  int pre = 1, suf = 1;\n  for (int i = 0; i < n; i++) out[i] = 1;\n  for (int i = 0; i < n; i++) {\n    out[i] *= pre; pre *= nums[i];\n    out[n - 1 - i] *= suf; suf *= nums[n - 1 - i];\n  }\n}',
  'int coinChange(int* coins, int n, int amount) {\n  int dp[64];\n  for (int a = 0; a <= amount; a++) dp[a] = amount + 1;\n  dp[0] = 0;\n  for (int a = 1; a <= amount; a++) {\n    for (int i = 0; i < n; i++) {\n      if (coins[i] <= a && dp[a - coins[i]] + 1 < dp[a]) dp[a] = dp[a - coins[i]] + 1;\n    }\n  }\n  return dp[amount] > amount ? -1 : dp[amount];\n}',
  'void topK(int* nums, int n, int k, int* out) {\n  int val[32], cnt[32], u = 0;\n  for (int i = 0; i < n; i++) {\n    int f = -1; for (int j = 0; j < u; j++) if (val[j] == nums[i]) f = j;\n    if (f >= 0) cnt[f]++; else { val[u] = nums[i]; cnt[u++] = 1; }\n  }\n  for (int i = 0; i < k; i++) {\n    int b = 0; for (int j = 1; j < u; j++) if (cnt[j] > cnt[b]) b = j;\n    out[i] = val[b]; cnt[b] = -1;\n  }\n}',

  // Hard (21-30)
  'double medianArrays(int* a, int n, int* b, int m) {\n  int c[64], i = 0, j = 0, k = 0, tot = n + m;\n  while (i < n && j < m) c[k++] = a[i] < b[j] ? a[i++] : b[j++];\n  while (i < n) c[k++] = a[i++];\n  while (j < m) c[k++] = b[j++];\n  return (tot % 2) ? c[tot / 2] : (c[tot / 2 - 1] + c[tot / 2]) / 2.0;\n}',
  'void mergeKLists(int lists[][3], int* sizes, int k, int* out) {\n  int idx[16] = {0}, p = 0, tot = 0;\n  for (int i = 0; i < k; i++) tot += sizes[i];\n  while (p < tot) {\n    int best = -1;\n    for (int i = 0; i < k; i++) if (idx[i] < sizes[i] && (best < 0 || lists[i][idx[i]] < lists[best][idx[best]])) best = i;\n    out[p++] = lists[best][idx[best]++];\n  }\n}',
  'int trap(int* h, int n) {\n  int l = 0, r = n - 1, lm = 0, rm = 0, water = 0;\n  while (l < r) {\n    if (h[l] < h[r]) { if (h[l] > lm) lm = h[l]; water += lm - h[l++]; }\n    else { if (h[r] > rm) rm = h[r]; water += rm - h[r--]; }\n  }\n  return water;\n}',
  'int solveQ(int r, int n, int col, int d1, int d2) {\n  if (r == n) return 1;\n  int ans = 0;\n  for (int c = 0; c < n; c++) {\n    if ((col & (1 << c)) || (d1 & (1 << (r - c + n))) || (d2 & (1 << (r + c)))) continue;\n    ans += solveQ(r + 1, n, col | (1 << c), d1 | (1 << (r - c + n)), d2 | (1 << (r + c)));\n  }\n  return ans;\n}\nint totalNQueens(int n) { return solveQ(0, n, 0, 0, 0); }',
  'int minDistance(const char* w1, const char* w2) {\n  int m = (int)strlen(w1), n = (int)strlen(w2), dp[32][32];\n  for (int i = 0; i <= m; i++) dp[i][0] = i;\n  for (int j = 0; j <= n; j++) dp[0][j] = j;\n  for (int i = 1; i <= m; i++) for (int j = 1; j <= n; j++) {\n    int a = dp[i - 1][j - 1] + (w1[i - 1] != w2[j - 1]), b = dp[i - 1][j] + 1, c = dp[i][j - 1] + 1;\n    dp[i][j] = a < b ? (a < c ? a : c) : (b < c ? b : c);\n  }\n  return dp[m][n];\n}',
  'int minWindowLen(const char* s, const char* t) {\n  int need[128] = {0}, miss = (int)strlen(t), l = 0, best = INT_MAX;\n  for (int i = 0; t[i]; i++) need[(unsigned char)t[i]]++;\n  for (int r = 0; s[r]; r++) {\n    if (need[(unsigned char)s[r]]-- > 0) miss--;\n    while (miss == 0) {\n      if (r - l + 1 < best) best = r - l + 1;\n      if (++need[(unsigned char)s[l++]] > 0) miss++;\n    }\n  }\n  return best == INT_MAX ? 0 : best;\n}',
  'int largestRect(int* h, int n) {\n  int st[64], top = 0, best = 0;\n  for (int i = 0; i <= n; i++) {\n    int cur = i == n ? 0 : h[i];\n    while (top > 0 && h[st[top - 1]] > cur) {\n      int ht = h[st[--top]], w = top == 0 ? i : i - st[top - 1] - 1;\n      if (ht * w > best) best = ht * w;\n    }\n    st[top++] = i;\n  }\n  return best;\n}',
  'int ladderLength(const char* begin, const char* end, const char** dict, int n) {\n  const char* q[32]; int dist[32], vis[32] = {0}, hd = 0, tl = 0;\n  q[tl] = begin; dist[tl++] = 1;\n  while (hd < tl) {\n    const char* w = q[hd]; int d = dist[hd++];\n    if (strcmp(w, end) == 0) return d;\n    for (int i = 0; i < n; i++) if (!vis[i]) {\n      int diff = 0; for (int k = 0; w[k]; k++) if (w[k] != dict[i][k]) diff++;\n      if (diff == 1) { vis[i] = 1; q[tl] = dict[i]; dist[tl++] = d + 1; }\n    }\n  }\n  return 0;\n}',
  'void maxWindow(int* nums, int n, int k, int* out) {\n  int dq[64], hd = 0, tl = 0, p = 0;\n  for (int i = 0; i < n; i++) {\n    if (hd < tl && dq[hd] <= i - k) hd++;\n    while (hd < tl && nums[dq[tl - 1]] <= nums[i]) tl--;\n    dq[tl++] = i;\n    if (i >= k - 1) out[p++] = nums[dq[hd]];\n  }\n}',
  'double medianStream(int* nums, int n) {\n  int a[64];\n  for (int i = 0; i < n; i++) {\n    int j = i - 1; while (j >= 0 && a[j] > nums[i]) { a[j + 1] = a[j]; j--; }\n    a[j + 1] = nums[i];\n  }\n  return (n % 2) ? a[n / 2] : (a[n / 2 - 1] + a[n / 2]) / 2.0;\n}',
];

const cppSkeletons: string[] = [
  // Easy (01-10)
  'class Solution {\npublic:\n  vector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n      if (seen.count(target - nums[i])) return {seen[target - nums[i]], i};\n      seen[nums[i]] = i;\n    }\n    return {};\n  }\n};',
  'class Solution {\npublic:\n  bool isPalindrome(int x) {\n    if (x < 0) return false;\n    long rev = 0, t = x;\n    while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }\n    return rev == x;\n  }\n};',
  'class Solution {\npublic:\n  bool isValid(string s) {\n    stack<char> st;\n    for (char c : s) {\n      if (c == \'(\' || c == \'[\' || c == \'{\') st.push(c);\n      else if (st.empty()) return false;\n      else { char o = st.top(); st.pop(); if ((c == \')\' && o != \'(\') || (c == \']\' && o != \'[\') || (c == \'}\' && o != \'{\')) return false; }\n    }\n    return st.empty();\n  }\n};',
  'class Solution {\npublic:\n  int climbStairs(int n) {\n    if (n <= 1) return 1;\n    int a = 1, b = 1;\n    for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }\n    return b;\n  }\n};',
  'class Solution {\npublic:\n  int maxProfit(vector<int>& prices) {\n    int low = prices[0], best = 0;\n    for (int p : prices) { low = min(low, p); best = max(best, p - low); }\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  bool isPalinStr(string s) {\n    int l = 0, r = (int)s.size() - 1;\n    while (l < r) if (tolower(s[l++]) != tolower(s[r--])) return false;\n    return true;\n  }\n};',
  'class Solution {\npublic:\n  bool containsDuplicate(vector<int>& nums) {\n    unordered_set<int> seen;\n    for (int x : nums) if (!seen.insert(x).second) return true;\n    return false;\n  }\n};',
  'class Solution {\npublic:\n  bool isAnagram(string s, string t) {\n    sort(s.begin(), s.end()); sort(t.begin(), t.end());\n    return s == t;\n  }\n};',
  'class Solution {\npublic:\n  int missingNumber(vector<int>& nums) {\n    int n = nums.size(), sum = accumulate(nums.begin(), nums.end(), 0);\n    return n * (n + 1) / 2 - sum;\n  }\n};',
  'class Solution {\npublic:\n  int search(vector<int>& nums, int target) {\n    int lo = 0, hi = (int)nums.size() - 1;\n    while (lo <= hi) {\n      int mid = lo + (hi - lo) / 2;\n      if (nums[mid] == target) return mid;\n      if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n    }\n    return -1;\n  }\n};',

  // Moderate (11-20)
  'class Solution {\npublic:\n  int lengthOfLongestSubstring(string s) {\n    unordered_map<char, int> seen;\n    int l = 0, best = 0;\n    for (int r = 0; r < (int)s.size(); r++) {\n      if (seen.count(s[r]) && seen[s[r]] >= l) l = seen[s[r]] + 1;\n      seen[s[r]] = r;\n      best = max(best, r - l + 1);\n    }\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  int maxArea(vector<int>& height) {\n    int l = 0, r = (int)height.size() - 1, best = 0;\n    while (l < r) {\n      best = max(best, (r - l) * min(height[l], height[r]));\n      if (height[l] < height[r]) l++; else r--;\n    }\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  int searchRotated(vector<int>& nums, int target) {\n    int lo = 0, hi = (int)nums.size() - 1;\n    while (lo <= hi) {\n      int mid = (lo + hi) / 2;\n      if (nums[mid] == target) return mid;\n      if (nums[lo] <= nums[mid]) {\n        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;\n      } else if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;\n    }\n    return -1;\n  }\n};',
  'class Solution {\npublic:\n  vector<vector<string>> groupAnagrams(vector<string>& strs) {\n    unordered_map<string, vector<string>> mp;\n    for (string& w : strs) { string k = w; sort(k.begin(), k.end()); mp[k].push_back(w); }\n    vector<vector<string>> res;\n    for (auto& kv : mp) res.push_back(kv.second);\n    return res;\n  }\n};',
  'class Solution {\npublic:\n  int maxSubArray(vector<int>& nums) {\n    int cur = nums[0], best = nums[0];\n    for (size_t i = 1; i < nums.size(); i++) { cur = max(nums[i], cur + nums[i]); best = max(best, cur); }\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  vector<vector<int>> merge(vector<vector<int>>& iv) {\n    sort(iv.begin(), iv.end());\n    vector<vector<int>> res;\n    for (auto& x : iv) {\n      if (res.empty() || x[0] > res.back()[1]) res.push_back(x);\n      else res.back()[1] = max(res.back()[1], x[1]);\n    }\n    return res;\n  }\n};',
  'class Solution {\npublic:\n  int rob(vector<int>& nums) {\n    int prev = 0, curr = 0;\n    for (int x : nums) { int nxt = max(curr, prev + x); prev = curr; curr = nxt; }\n    return curr;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> productExceptSelf(vector<int>& nums) {\n    int n = nums.size(), pre = 1, suf = 1;\n    vector<int> res(n, 1);\n    for (int i = 0; i < n; i++) { res[i] *= pre; pre *= nums[i]; res[n - 1 - i] *= suf; suf *= nums[n - 1 - i]; }\n    return res;\n  }\n};',
  'class Solution {\npublic:\n  int coinChange(vector<int>& coins, int amount) {\n    vector<int> dp(amount + 1, amount + 1); dp[0] = 0;\n    for (int a = 1; a <= amount; a++) for (int c : coins) if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);\n    return dp[amount] > amount ? -1 : dp[amount];\n  }\n};',
  'class Solution {\npublic:\n  vector<int> topKFrequent(vector<int>& nums, int k) {\n    unordered_map<int, int> freq;\n    for (int x : nums) freq[x]++;\n    vector<pair<int, int>> v;\n    for (auto& kv : freq) v.push_back({kv.second, kv.first});\n    sort(v.rbegin(), v.rend());\n    vector<int> res; for (int i = 0; i < k; i++) res.push_back(v[i].second);\n    return res;\n  }\n};',

  // Hard (21-30)
  'class Solution {\npublic:\n  double findMedianSortedArrays(vector<int>& a, vector<int>& b) {\n    vector<int> m = a; m.insert(m.end(), b.begin(), b.end());\n    sort(m.begin(), m.end());\n    int n = m.size();\n    return (n % 2) ? m[n / 2] : (m[n / 2 - 1] + m[n / 2]) / 2.0;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> mergeKLists(vector<vector<int>>& lists) {\n    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> pq;\n    for (int i = 0; i < (int)lists.size(); i++) if (!lists[i].empty()) pq.push({lists[i][0], i, 0});\n    vector<int> out;\n    while (!pq.empty()) {\n      auto [v, i, j] = pq.top(); pq.pop(); out.push_back(v);\n      if (j + 1 < (int)lists[i].size()) pq.push({lists[i][j + 1], i, j + 1});\n    }\n    return out;\n  }\n};',
  'class Solution {\npublic:\n  int trap(vector<int>& h) {\n    int l = 0, r = (int)h.size() - 1, lm = 0, rm = 0, water = 0;\n    while (l < r) {\n      if (h[l] < h[r]) { lm = max(lm, h[l]); water += lm - h[l++]; }\n      else { rm = max(rm, h[r]); water += rm - h[r--]; }\n    }\n    return water;\n  }\n};',
  'class Solution {\npublic:\n  int dfsQ(int r, int n, int col, int d1, int d2) {\n    if (r == n) return 1;\n    int ans = 0;\n    for (int c = 0; c < n; c++) {\n      if ((col & (1 << c)) || (d1 & (1 << (r - c + n))) || (d2 & (1 << (r + c)))) continue;\n      ans += dfsQ(r + 1, n, col | (1 << c), d1 | (1 << (r - c + n)), d2 | (1 << (r + c)));\n    }\n    return ans;\n  }\n  int totalNQueens(int n) { return dfsQ(0, n, 0, 0, 0); }\n};',
  'class Solution {\npublic:\n  int minDistance(string w1, string w2) {\n    int m = w1.size(), n = w2.size();\n    vector<int> dp(n + 1); iota(dp.begin(), dp.end(), 0);\n    for (int i = 1; i <= m; i++) {\n      int prev = dp[0]; dp[0] = i;\n      for (int j = 1; j <= n; j++) {\n        int cur = dp[j];\n        dp[j] = (w1[i - 1] == w2[j - 1]) ? prev : 1 + min({prev, dp[j], dp[j - 1]});\n        prev = cur;\n      }\n    }\n    return dp[n];\n  }\n};',
  'class Solution {\npublic:\n  string minWindow(string s, string t) {\n    int need[128] = {0}, miss = t.size(), l = 0, st = 0, best = INT_MAX;\n    for (char c : t) need[(unsigned char)c]++;\n    for (int r = 0; r < (int)s.size(); r++) {\n      if (need[(unsigned char)s[r]]-- > 0) miss--;\n      while (miss == 0) {\n        if (r - l + 1 < best) { best = r - l + 1; st = l; }\n        if (++need[(unsigned char)s[l++]] > 0) miss++;\n      }\n    }\n    return best == INT_MAX ? "" : s.substr(st, best);\n  }\n};',
  'class Solution {\npublic:\n  int largestRectangleArea(vector<int>& heights) {\n    heights.push_back(0); stack<int> st; int best = 0;\n    for (int i = 0; i < (int)heights.size(); i++) {\n      while (!st.empty() && heights[st.top()] > heights[i]) {\n        int h = heights[st.top()]; st.pop();\n        int w = st.empty() ? i : i - st.top() - 1;\n        best = max(best, h * w);\n      }\n      st.push(i);\n    }\n    return best;\n  }\n};',
  'class Solution {\npublic:\n  int ladderLength(string begin, string end, vector<string>& words) {\n    unordered_set<string> wset(words.begin(), words.end());\n    queue<pair<string, int>> q; q.push({begin, 1});\n    while (!q.empty()) {\n      auto [w, d] = q.front(); q.pop();\n      if (w == end) return d;\n      for (size_t i = 0; i < w.size(); i++) {\n        char orig = w[i];\n        for (char c = \'a\'; c <= \'z\'; c++) {\n          w[i] = c;\n          if (wset.erase(w)) q.push({w, d + 1});\n        }\n        w[i] = orig;\n      }\n    }\n    return 0;\n  }\n};',
  'class Solution {\npublic:\n  vector<int> maxSlidingWindow(vector<int>& nums, int k) {\n    deque<int> dq; vector<int> out;\n    for (int i = 0; i < (int)nums.size(); i++) {\n      if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n      while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n      dq.push_back(i);\n      if (i >= k - 1) out.push_back(nums[dq.front()]);\n    }\n    return out;\n  }\n};',
  'class MedianFinder {\n  priority_queue<int> lo;\n  priority_queue<int, vector<int>, greater<int>> hi;\npublic:\n  void addNum(int x) {\n    lo.push(x); hi.push(lo.top()); lo.pop();\n    if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }\n  }\n  double findMedian() {\n    return lo.size() > hi.size() ? lo.top() : (lo.top() + hi.top()) / 2.0;\n  }\n};',
];

const javaSkeletons: string[] = [
  // Easy (01-10)
  'class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n      if (seen.containsKey(target - nums[i])) return new int[]{seen.get(target - nums[i]), i};\n      seen.put(nums[i], i);\n    }\n    return new int[]{};\n  }\n}',
  'class Solution {\n  public boolean isPalindrome(int x) {\n    if (x < 0) return false;\n    long rev = 0, t = x;\n    while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }\n    return rev == x;\n  }\n}',
  'class Solution {\n  public boolean isValid(String s) {\n    Deque<Character> st = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n      if (c == \'(\') st.push(\')\');\n      else if (c == \'[\') st.push(\']\');\n      else if (c == \'{\') st.push(\'}\');\n      else if (st.isEmpty() || st.pop() != c) return false;\n    }\n    return st.isEmpty();\n  }\n}',
  'class Solution {\n  public int climbStairs(int n) {\n    if (n <= 1) return 1;\n    int a = 1, b = 1;\n    for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }\n    return b;\n  }\n}',
  'class Solution {\n  public int maxProfit(int[] prices) {\n    int low = prices[0], best = 0;\n    for (int p : prices) { low = Math.min(low, p); best = Math.max(best, p - low); }\n    return best;\n  }\n}',
  'class Solution {\n  public boolean isPalinStr(String s) {\n    int l = 0, r = s.length() - 1;\n    while (l < r) if (Character.toLowerCase(s.charAt(l++)) != Character.toLowerCase(s.charAt(r--))) return false;\n    return true;\n  }\n}',
  'class Solution {\n  public boolean containsDuplicate(int[] nums) {\n    Set<Integer> seen = new HashSet<>();\n    for (int x : nums) if (!seen.add(x)) return true;\n    return false;\n  }\n}',
  'class Solution {\n  public boolean isAnagram(String s, String t) {\n    char[] a = s.toCharArray(), b = t.toCharArray();\n    Arrays.sort(a); Arrays.sort(b);\n    return Arrays.equals(a, b);\n  }\n}',
  'class Solution {\n  public int missingNumber(int[] nums) {\n    int n = nums.length, sum = 0;\n    for (int x : nums) sum += x;\n    return n * (n + 1) / 2 - sum;\n  }\n}',
  'class Solution {\n  public int search(int[] nums, int target) {\n    int lo = 0, hi = nums.length - 1;\n    while (lo <= hi) {\n      int mid = lo + (hi - lo) / 2;\n      if (nums[mid] == target) return mid;\n      if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;\n    }\n    return -1;\n  }\n}',

  // Moderate (11-20)
  'class Solution {\n  public int lengthOfLongestSubstring(String s) {\n    Map<Character, Integer> seen = new HashMap<>();\n    int l = 0, best = 0;\n    for (int r = 0; r < s.length(); r++) {\n      char c = s.charAt(r);\n      if (seen.containsKey(c) && seen.get(c) >= l) l = seen.get(c) + 1;\n      seen.put(c, r);\n      best = Math.max(best, r - l + 1);\n    }\n    return best;\n  }\n}',
  'class Solution {\n  public int maxArea(int[] height) {\n    int l = 0, r = height.length - 1, best = 0;\n    while (l < r) {\n      best = Math.max(best, (r - l) * Math.min(height[l], height[r]));\n      if (height[l] < height[r]) l++; else r--;\n    }\n    return best;\n  }\n}',
  'class Solution {\n  public int searchRotated(int[] nums, int target) {\n    int lo = 0, hi = nums.length - 1;\n    while (lo <= hi) {\n      int mid = (lo + hi) / 2;\n      if (nums[mid] == target) return mid;\n      if (nums[lo] <= nums[mid]) {\n        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;\n      } else if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;\n    }\n    return -1;\n  }\n}',
  'class Solution {\n  public List<List<String>> groupAnagrams(String[] strs) {\n    Map<String, List<String>> map = new LinkedHashMap<>();\n    for (String w : strs) {\n      char[] a = w.toCharArray(); Arrays.sort(a);\n      map.computeIfAbsent(new String(a), k -> new ArrayList<>()).add(w);\n    }\n    return new ArrayList<>(map.values());\n  }\n}',
  'class Solution {\n  public int maxSubArray(int[] nums) {\n    int cur = nums[0], best = nums[0];\n    for (int i = 1; i < nums.length; i++) { cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur); }\n    return best;\n  }\n}',
  'class Solution {\n  public int[][] merge(int[][] iv) {\n    Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));\n    List<int[]> res = new ArrayList<>();\n    for (int[] x : iv) {\n      if (res.isEmpty() || x[0] > res.get(res.size() - 1)[1]) res.add(x);\n      else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], x[1]);\n    }\n    return res.toArray(new int[0][]);\n  }\n}',
  'class Solution {\n  public int rob(int[] nums) {\n    int prev = 0, curr = 0;\n    for (int x : nums) { int nxt = Math.max(curr, prev + x); prev = curr; curr = nxt; }\n    return curr;\n  }\n}',
  'class Solution {\n  public int[] productExceptSelf(int[] nums) {\n    int n = nums.length, pre = 1, suf = 1; int[] res = new int[n];\n    Arrays.fill(res, 1);\n    for (int i = 0; i < n; i++) { res[i] *= pre; pre *= nums[i]; res[n - 1 - i] *= suf; suf *= nums[n - 1 - i]; }\n    return res;\n  }\n}',
  'class Solution {\n  public int coinChange(int[] coins, int amount) {\n    int[] dp = new int[amount + 1]; Arrays.fill(dp, amount + 1); dp[0] = 0;\n    for (int a = 1; a <= amount; a++) for (int c : coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n    return dp[amount] > amount ? -1 : dp[amount];\n  }\n}',
  'class Solution {\n  public int[] topKFrequent(int[] nums, int k) {\n    Map<Integer, Integer> freq = new HashMap<>();\n    for (int x : nums) freq.merge(x, 1, Integer::sum);\n    return freq.entrySet().stream().sorted((a, b) -> b.getValue() - a.getValue()).limit(k).mapToInt(Map.Entry::getKey).toArray();\n  }\n}',

  // Hard (21-30)
  'class Solution {\n  public double findMedianSortedArrays(int[] a, int[] b) {\n    int[] m = new int[a.length + b.length];\n    System.arraycopy(a, 0, m, 0, a.length);\n    System.arraycopy(b, 0, m, a.length, b.length);\n    Arrays.sort(m);\n    int n = m.length;\n    return n % 2 == 1 ? m[n / 2] : (m[n / 2 - 1] + m[n / 2]) / 2.0;\n  }\n}',
  'class Solution {\n  public List<Integer> mergeKLists(List<List<Integer>> lists) {\n    PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(x -> x[0]));\n    for (int i = 0; i < lists.size(); i++) if (!lists.get(i).isEmpty()) pq.offer(new int[]{lists.get(i).get(0), i, 0});\n    List<Integer> out = new ArrayList<>();\n    while (!pq.isEmpty()) {\n      int[] cur = pq.poll(); out.add(cur[0]);\n      if (cur[2] + 1 < lists.get(cur[1]).size()) pq.offer(new int[]{lists.get(cur[1]).get(cur[2] + 1), cur[1], cur[2] + 1});\n    }\n    return out;\n  }\n}',
  'class Solution {\n  public int trap(int[] h) {\n    int l = 0, r = h.length - 1, lm = 0, rm = 0, water = 0;\n    while (l < r) {\n      if (h[l] < h[r]) { lm = Math.max(lm, h[l]); water += lm - h[l++]; }\n      else { rm = Math.max(rm, h[r]); water += rm - h[r--]; }\n    }\n    return water;\n  }\n}',
  'class Solution {\n  int dfsQ(int r, int n, int col, int d1, int d2) {\n    if (r == n) return 1;\n    int ans = 0;\n    for (int c = 0; c < n; c++) {\n      if ((col & (1 << c)) != 0 || (d1 & (1 << (r - c + n))) != 0 || (d2 & (1 << (r + c))) != 0) continue;\n      ans += dfsQ(r + 1, n, col | (1 << c), d1 | (1 << (r - c + n)), d2 | (1 << (r + c)));\n    }\n    return ans;\n  }\n  public int totalNQueens(int n) { return dfsQ(0, n, 0, 0, 0); }\n}',
  'class Solution {\n  public int minDistance(String w1, String w2) {\n    int m = w1.length(), n = w2.length(); int[] dp = new int[n + 1];\n    for (int j = 0; j <= n; j++) dp[j] = j;\n    for (int i = 1; i <= m; i++) {\n      int prev = dp[0]; dp[0] = i;\n      for (int j = 1; j <= n; j++) {\n        int cur = dp[j];\n        dp[j] = w1.charAt(i - 1) == w2.charAt(j - 1) ? prev : 1 + Math.min(prev, Math.min(dp[j], dp[j - 1]));\n        prev = cur;\n      }\n    }\n    return dp[n];\n  }\n}',
  'class Solution {\n  public String minWindow(String s, String t) {\n    int[] need = new int[128]; for (char c : t.toCharArray()) need[c]++;\n    int miss = t.length(), l = 0, st = 0, best = Integer.MAX_VALUE;\n    for (int r = 0; r < s.length(); r++) {\n      if (need[s.charAt(r)]-- > 0) miss--;\n      while (miss == 0) {\n        if (r - l + 1 < best) { best = r - l + 1; st = l; }\n        if (++need[s.charAt(l++)] > 0) miss++;\n      }\n    }\n    return best == Integer.MAX_VALUE ? "" : s.substring(st, st + best);\n  }\n}',
  'class Solution {\n  public int largestRectangleArea(int[] heights) {\n    Deque<Integer> st = new ArrayDeque<>(); int n = heights.length, best = 0;\n    for (int i = 0; i <= n; i++) {\n      int cur = i == n ? 0 : heights[i];\n      while (!st.isEmpty() && heights[st.peek()] > cur) {\n        int h = heights[st.pop()], w = st.isEmpty() ? i : i - st.peek() - 1;\n        best = Math.max(best, h * w);\n      }\n      st.push(i);\n    }\n    return best;\n  }\n}',
  'class Solution {\n  public int ladderLength(String begin, String end, List<String> words) {\n    Set<String> set = new HashSet<>(words); Queue<String> q = new ArrayDeque<>(); q.offer(begin);\n    for (int d = 1; !q.isEmpty(); d++) {\n      for (int sz = q.size(); sz > 0; sz--) {\n        String w = q.poll(); if (w.equals(end)) return d;\n        char[] a = w.toCharArray();\n        for (int i = 0; i < a.length; i++) {\n          char orig = a[i];\n          for (char c = \'a\'; c <= \'z\'; c++) { a[i] = c; String nx = new String(a); if (set.remove(nx)) q.offer(nx); }\n          a[i] = orig;\n        }\n      }\n    }\n    return 0;\n  }\n}',
  'class Solution {\n  public int[] maxSlidingWindow(int[] nums, int k) {\n    Deque<Integer> dq = new ArrayDeque<>(); int[] out = new int[nums.length - k + 1]; int p = 0;\n    for (int i = 0; i < nums.length; i++) {\n      if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n      while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();\n      dq.offerLast(i);\n      if (i >= k - 1) out[p++] = nums[dq.peekFirst()];\n    }\n    return out;\n  }\n}',
  'class MedianFinder {\n  PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());\n  PriorityQueue<Integer> hi = new PriorityQueue<>();\n  public void addNum(int x) {\n    lo.offer(x); hi.offer(lo.poll());\n    if (hi.size() > lo.size()) lo.offer(hi.poll());\n  }\n  public double findMedian() {\n    return lo.size() > hi.size() ? lo.peek() : (lo.peek() + hi.peek()) / 2.0;\n  }\n}',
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
