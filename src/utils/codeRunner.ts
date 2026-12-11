import { QUESTION_BANK } from '../data/questionBank';
import type { LanguageId, PracticeTrack } from '../types/game';

export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  runtime: string;
}

export const COMPILER_STARTERS: Record<LanguageId, string> = {
  python: `class Solution:\n  def twoSum(self, nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n      if target - x in seen:\n        return [seen[target - x], i]\n      seen[x] = i\n    return []`,
  c: `#include <stdio.h>\n\nint twoSumCheck(int* nums, int n, int target) {\n  for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) {\n      if (nums[i] + nums[j] == target) return 1;\n    }\n  }\n  return 0;\n}`,
  cpp: `class Solution {\npublic:\n  vector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n      if (seen.count(target - nums[i])) return {seen[target - nums[i]], i};\n      seen[nums[i]] = i;\n    }\n    return {};\n  }\n};`,
  java: `class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n      if (seen.containsKey(target - nums[i])) {\n        return new int[]{seen.get(target - nums[i]), i};\n      }\n      seen.put(nums[i], i);\n    }\n    return new int[]{};\n  }\n}`,
  javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
  htmlcss: `<style>\n  body { font-family: system-ui, sans-serif; padding: 16px; background: #f8fafc; color: #1e293b; }\n  .card { padding: 14px; border-radius: 12px; background: #fff; border: 1px solid #cbd5e1; }\n  .easy { color: #059669; font-weight: 700; }\n</style>\n<div class="card">\n  <h3>LC #1 · Two Sum <span class="easy">Easy</span></h3>\n  <p>Edit HTML and CSS on the left to preview.</p>\n</div>`,
};

const PY_DRIVERS: string[] = [
  'print("Case: nums=[2,7,11,15], target=9")\nprint("Output:", Solution().twoSum([2, 7, 11, 15], 9))',
  'print("Case: x=121")\nprint("Output:", Solution().isPalindrome(121))',
  'print("Case: s=\'()[]{}\'")\nprint("Output:", Solution().isValid("()[]{}"))',
  'print("Case: n=5")\nprint("Output:", Solution().climbStairs(5))',
  'print("Case: prices=[7,1,5,3,6,4]")\nprint("Output:", Solution().maxProfit([7, 1, 5, 3, 6, 4]))',
  'print("Case: s=\'racecar\'")\nprint("Output:", Solution().isPalindromeStr("racecar"))',
  'print("Case: nums=[1,2,3,1]")\nprint("Output:", Solution().containsDuplicate([1, 2, 3, 1]))',
  'print("Case: s=\'anagram\', t=\'nagaram\'")\nprint("Output:", Solution().isAnagram("anagram", "nagaram"))',
  'print("Case: nums=[3,0,1]")\nprint("Output:", Solution().missingNumber([3, 0, 1]))',
  'print("Case: nums=[-1,0,3,5,9], target=9")\nprint("Output:", Solution().search([-1, 0, 3, 5, 9], 9))',
  'print("Case: s=\'abcabcbb\'")\nprint("Output:", Solution().lengthOfLongestSubstring("abcabcbb"))',
  'print("Case: height=[1,8,6,2,5,4,8,3,7]")\nprint("Output:", Solution().maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]))',
  'print("Case: nums=[4,5,6,7,0,1,2], target=0")\nprint("Output:", Solution().searchRotated([4, 5, 6, 7, 0, 1, 2], 0))',
  'print("Case: strs=[\'eat\',\'tea\',\'tan\']")\nprint("Output:", Solution().groupAnagrams(["eat", "tea", "tan"]))',
  'print("Case: nums=[-2,1,-3,4,-1,2,1,-5,4]")\nprint("Output:", Solution().maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))',
  'print("Case: intervals=[[1,3],[2,6],[8,10]]")\nprint("Output:", Solution().merge([[1, 3], [2, 6], [8, 10]]))',
  'print("Case: nums=[2,7,9,3,1]")\nprint("Output:", Solution().rob([2, 7, 9, 3, 1]))',
  'print("Case: nums=[1,2,3,4]")\nprint("Output:", Solution().productExceptSelf([1, 2, 3, 4]))',
  'print("Case: coins=[1,2,5], amount=11")\nprint("Output:", Solution().coinChange([1, 2, 5], 11))',
  'print("Case: nums=[1,1,1,2,2,3], k=2")\nprint("Output:", Solution().topKFrequent([1, 1, 1, 2, 2, 3], 2))',
  'print("Case: nums1=[1,3], nums2=[2]")\nprint("Output:", Solution().findMedianSortedArrays([1, 3], [2]))',
  'print("Case: lists=[[1,4,5],[1,3,4],[2,6]]")\nprint("Output:", Solution().mergeKLists([[1, 4, 5], [1, 3, 4], [2, 6]]))',
  'print("Case: height=[0,1,0,2,1,0,1,3,2,1,2,1]")\nprint("Output:", Solution().trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))',
  'print("Case: n=4")\nprint("Output:", Solution().totalNQueens(4))',
  'print("Case: w1=\'horse\', w2=\'ros\'")\nprint("Output:", Solution().minDistance("horse", "ros"))',
  'print("Case: s=\'ADOBECODEBANC\', t=\'ABC\'")\nprint("Output:", repr(Solution().minWindow("ADOBECODEBANC", "ABC")))',
  'print("Case: heights=[2,1,5,6,2,3]")\nprint("Output:", Solution().largestRectangleArea([2, 1, 5, 6, 2, 3]))',
  'print("Case: begin=\'hit\', end=\'cog\'")\nprint("Output:", Solution().ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]))',
  'print("Case: nums=[1,3,-1,-3,5,3,6,7], k=3")\nprint("Output:", Solution().maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3))',
  'mf = MedianFinder()\nfor x in [1, 2, 3]:\n  mf.addNum(x)\nprint("Case: stream=[1,2,3]")\nprint("Output:", mf.findMedian())',
];

const JS_DRIVERS: string[] = [
  'console.log("Case: nums=[2,7,11,15], target=9");\nconsole.log("Output:", JSON.stringify(twoSum([2, 7, 11, 15], 9)));',
  'console.log("Case: x=121");\nconsole.log("Output:", isPalindrome(121));',
  'console.log("Case: s=\\"()[]{}\\"");\nconsole.log("Output:", isValid("()[]{}"));',
  'console.log("Case: n=5");\nconsole.log("Output:", climbStairs(5));',
  'console.log("Case: prices=[7,1,5,3,6,4]");\nconsole.log("Output:", maxProfit([7, 1, 5, 3, 6, 4]));',
  'console.log("Case: s=\\"racecar\\"");\nconsole.log("Output:", isPalinStr("racecar"));',
  'console.log("Case: nums=[1,2,3,1]");\nconsole.log("Output:", containsDuplicate([1, 2, 3, 1]));',
  'console.log("Case: s=\\"anagram\\", t=\\"nagaram\\"");\nconsole.log("Output:", isAnagram("anagram", "nagaram"));',
  'console.log("Case: nums=[3,0,1]");\nconsole.log("Output:", missingNumber([3, 0, 1]));',
  'console.log("Case: nums=[-1,0,3,5,9], target=9");\nconsole.log("Output:", search([-1, 0, 3, 5, 9], 9));',
  'console.log("Case: s=\\"abcabcbb\\"");\nconsole.log("Output:", lengthOfLongestSubstring("abcabcbb"));',
  'console.log("Case: height=[1,8,6,2,5,4,8,3,7]");\nconsole.log("Output:", maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));',
  'console.log("Case: nums=[4,5,6,7,0,1,2], target=0");\nconsole.log("Output:", searchRotated([4, 5, 6, 7, 0, 1, 2], 0));',
  'console.log("Case: strs=[\\"eat\\",\\"tea\\",\\"tan\\"]");\nconsole.log("Output:", JSON.stringify(groupAnagrams(["eat", "tea", "tan"])));',
  'console.log("Case: nums=[-2,1,-3,4,-1,2,1,-5,4]");\nconsole.log("Output:", maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));',
  'console.log("Case: intervals=[[1,3],[2,6],[8,10]]");\nconsole.log("Output:", JSON.stringify(mergeIntervals([[1, 3], [2, 6], [8, 10]])));',
  'console.log("Case: nums=[2,7,9,3,1]");\nconsole.log("Output:", rob([2, 7, 9, 3, 1]));',
  'console.log("Case: nums=[1,2,3,4]");\nconsole.log("Output:", JSON.stringify(productExceptSelf([1, 2, 3, 4])));',
  'console.log("Case: coins=[1,2,5], amount=11");\nconsole.log("Output:", coinChange([1, 2, 5], 11));',
  'console.log("Case: nums=[1,1,1,2,2,3], k=2");\nconsole.log("Output:", JSON.stringify(topKFrequent([1, 1, 1, 2, 2, 3], 2)));',
  'console.log("Case: a=[1,3], b=[2]");\nconsole.log("Output:", findMedianSortedArrays([1, 3], [2]));',
  'console.log("Case: lists=[[1,4,5],[1,3,4],[2,6]]");\nconsole.log("Output:", JSON.stringify(mergeKLists([[1, 4, 5], [1, 3, 4], [2, 6]])));',
  'console.log("Case: height=[0,1,0,2,1,0,1,3,2,1,2,1]");\nconsole.log("Output:", trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));',
  'console.log("Case: n=4");\nconsole.log("Output:", totalNQueens(4));',
  'console.log("Case: w1=\\"horse\\", w2=\\"ros\\"");\nconsole.log("Output:", minDistance("horse", "ros"));',
  'console.log("Case: s=\\"ADOBECODEBANC\\", t=\\"ABC\\"");\nconsole.log("Output:", JSON.stringify(minWindow("ADOBECODEBANC", "ABC")));',
  'console.log("Case: heights=[2,1,5,6,2,3]");\nconsole.log("Output:", largestRectangleArea([2, 1, 5, 6, 2, 3]));',
  'console.log("Case: begin=\\"hit\\", end=\\"cog\\"");\nconsole.log("Output:", ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]));',
  'console.log("Case: nums=[1,3,-1,-3,5,3,6,7], k=3");\nconsole.log("Output:", JSON.stringify(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3)));',
  'const mf = new MedianFinder();\n[1, 2, 3].forEach((x) => mf.addNum(x));\nconsole.log("Case: stream=[1,2,3]");\nconsole.log("Output:", mf.findMedian());',
];

const C_DRIVERS: string[] = [
  'int nums[] = {2, 7, 11, 15};\nprintf("Case: nums=[2,7,11,15], target=9\\nOutput: %d\\n", twoSumCheck(nums, 4, 9));',
  'printf("Case: x=121\\nOutput: %s\\n", isPalindrome(121) ? "true" : "false");',
  'printf("Case: s=\\"()[]{}\\"\\nOutput: %s\\n", isValid("()[]{}") ? "true" : "false");',
  'printf("Case: n=5\\nOutput: %d\\n", climbStairs(5));',
  'int p[] = {7, 1, 5, 3, 6, 4};\nprintf("Case: prices=[7,1,5,3,6,4]\\nOutput: %d\\n", maxProfit(p, 6));',
  'printf("Case: s=\\"racecar\\"\\nOutput: %s\\n", isPalinStr("racecar") ? "true" : "false");',
  'int nums[] = {1, 2, 3, 1};\nprintf("Case: nums=[1,2,3,1]\\nOutput: %s\\n", containsDuplicate(nums, 4) ? "true" : "false");',
  'printf("Case: s=\\"anagram\\", t=\\"nagaram\\"\\nOutput: %s\\n", isAnagram("anagram", "nagaram") ? "true" : "false");',
  'int nums[] = {3, 0, 1};\nprintf("Case: nums=[3,0,1]\\nOutput: %d\\n", missingNumber(nums, 3));',
  'int nums[] = {-1, 0, 3, 5, 9};\nprintf("Case: nums=[-1,0,3,5,9], target=9\\nOutput: %d\\n", search(nums, 5, 9));',
  'printf("Case: s=\\"abcabcbb\\"\\nOutput: %d\\n", longestUnique("abcabcbb"));',
  'int h[] = {1, 8, 6, 2, 5, 4, 8, 3, 7};\nprintf("Case: height=[1..7]\\nOutput: %d\\n", maxArea(h, 9));',
  'int nums[] = {4, 5, 6, 7, 0, 1, 2};\nprintf("Case: nums=[4..2], target=0\\nOutput: %d\\n", searchRotated(nums, 7, 0));',
  'const char* strs[] = {"eat", "tea", "tan"};\nprintf("Case: strs=[eat,tea,tan]\\nOutput: %d groups\\n", groupCount(strs, 3));',
  'int nums[] = {-2, 1, -3, 4, -1, 2, 1, -5, 4};\nprintf("Case: nums=[-2..4]\\nOutput: %d\\n", maxSubArray(nums, 9));',
  'int iv[3][2] = {{1, 3}, {2, 6}, {8, 10}};\nprintf("Case: intervals=[[1,3],[2,6],[8,10]]\\nOutput: %d merged\\n", mergeIntervalsCount(iv, 3));',
  'int nums[] = {2, 7, 9, 3, 1};\nprintf("Case: nums=[2,7,9,3,1]\\nOutput: %d\\n", rob(nums, 5));',
  'int nums[] = {1, 2, 3, 4}, out[4];\nproductSelf(nums, 4, out);\nprintf("Case: nums=[1,2,3,4]\\nOutput: [%d,%d,%d,%d]\\n", out[0], out[1], out[2], out[3]);',
  'int coins[] = {1, 2, 5};\nprintf("Case: coins=[1,2,5], amount=11\\nOutput: %d\\n", coinChange(coins, 3, 11));',
  'int nums[] = {1, 1, 1, 2, 2, 3}, out[2];\ntopK(nums, 6, 2, out);\nprintf("Case: nums=[1,1,1,2,2,3], k=2\\nOutput: [%d,%d]\\n", out[0], out[1]);',
  'int a[] = {1, 3}, b[] = {2};\nprintf("Case: a=[1,3], b=[2]\\nOutput: %.1f\\n", medianArrays(a, 2, b, 1));',
  'int lists[3][3] = {{1, 4, 5}, {1, 3, 4}, {2, 6}}, sz[3] = {3, 3, 2}, out[8];\nmergeKLists(lists, sz, 3, out);\nprintf("Case: lists=[[1,4,5],[1,3,4],[2,6]]\\nOutput: [%d,%d,%d,%d,%d,%d,%d,%d]\\n", out[0], out[1], out[2], out[3], out[4], out[5], out[6], out[7]);',
  'int h[] = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};\nprintf("Case: height=[0..1]\\nOutput: %d\\n", trap(h, 12));',
  'printf("Case: n=4\\nOutput: %d\\n", totalNQueens(4));',
  'printf("Case: w1=\\"horse\\", w2=\\"ros\\"\\nOutput: %d\\n", minDistance("horse", "ros"));',
  'printf("Case: s=\\"ADOBECODEBANC\\", t=\\"ABC\\"\\nOutput: %d\\n", minWindowLen("ADOBECODEBANC", "ABC"));',
  'int h[] = {2, 1, 5, 6, 2, 3};\nprintf("Case: heights=[2,1,5,6,2,3]\\nOutput: %d\\n", largestRect(h, 6));',
  'const char* dict[] = {"hot", "dot", "dog", "lot", "log", "cog"};\nprintf("Case: begin=\\"hit\\", end=\\"cog\\"\\nOutput: %d\\n", ladderLength("hit", "cog", dict, 6));',
  'int nums[] = {1, 3, -1, -3, 5, 3, 6, 7}, out[6];\nmaxWindow(nums, 8, 3, out);\nprintf("Case: nums=[1,3,-1,-3,5,3,6,7], k=3\\nOutput: [%d,%d,%d,%d,%d,%d]\\n", out[0], out[1], out[2], out[3], out[4], out[5]);',
  'int nums[] = {1, 2, 3};\nprintf("Case: stream=[1,2,3]\\nOutput: %.1f\\n", medianStream(nums, 3));',
];

const CPP_DRIVERS: string[] = [
  'vector<int> nums = {2, 7, 11, 15};\nauto res = Solution().twoSum(nums, 9);\ncout << "Case: nums=[2,7,11,15], target=9\\nOutput: " << _fmtVec(res) << "\\n";',
  'cout << "Case: x=121\\nOutput: " << (Solution().isPalindrome(121) ? "true" : "false") << "\\n";',
  'cout << "Case: s=\\"()[]{}\\"\\nOutput: " << (Solution().isValid("()[]{}") ? "true" : "false") << "\\n";',
  'cout << "Case: n=5\\nOutput: " << Solution().climbStairs(5) << "\\n";',
  'vector<int> p = {7, 1, 5, 3, 6, 4};\ncout << "Case: prices=[7,1,5,3,6,4]\\nOutput: " << Solution().maxProfit(p) << "\\n";',
  'cout << "Case: s=\\"racecar\\"\\nOutput: " << (Solution().isPalinStr("racecar") ? "true" : "false") << "\\n";',
  'vector<int> nums = {1, 2, 3, 1};\ncout << "Case: nums=[1,2,3,1]\\nOutput: " << (Solution().containsDuplicate(nums) ? "true" : "false") << "\\n";',
  'cout << "Case: s=\\"anagram\\", t=\\"nagaram\\"\\nOutput: " << (Solution().isAnagram("anagram", "nagaram") ? "true" : "false") << "\\n";',
  'vector<int> nums = {3, 0, 1};\ncout << "Case: nums=[3,0,1]\\nOutput: " << Solution().missingNumber(nums) << "\\n";',
  'vector<int> nums = {-1, 0, 3, 5, 9};\ncout << "Case: nums=[-1,0,3,5,9], target=9\\nOutput: " << Solution().search(nums, 9) << "\\n";',
  'cout << "Case: s=\\"abcabcbb\\"\\nOutput: " << Solution().lengthOfLongestSubstring("abcabcbb") << "\\n";',
  'vector<int> h = {1, 8, 6, 2, 5, 4, 8, 3, 7};\ncout << "Case: height=[1..7]\\nOutput: " << Solution().maxArea(h) << "\\n";',
  'vector<int> nums = {4, 5, 6, 7, 0, 1, 2};\ncout << "Case: nums=[4..2], target=0\\nOutput: " << Solution().searchRotated(nums, 0) << "\\n";',
  'vector<string> strs = {"eat", "tea", "tan"};\nauto res = Solution().groupAnagrams(strs);\ncout << "Case: strs=[eat,tea,tan]\\nOutput: size=" << res.size() << "\\n";',
  'vector<int> nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};\ncout << "Case: nums=[-2..4]\\nOutput: " << Solution().maxSubArray(nums) << "\\n";',
  'vector<vector<int>> iv = {{1, 3}, {2, 6}, {8, 10}};\nauto res = Solution().merge(iv);\ncout << "Case: intervals=3\\nOutput: count=" << res.size() << "\\n";',
  'vector<int> nums = {2, 7, 9, 3, 1};\ncout << "Case: nums=[2,7,9,3,1]\\nOutput: " << Solution().rob(nums) << "\\n";',
  'vector<int> nums = {1, 2, 3, 4};\nauto res = Solution().productExceptSelf(nums);\ncout << "Case: nums=[1,2,3,4]\\nOutput: " << _fmtVec(res) << "\\n";',
  'vector<int> coins = {1, 2, 5};\ncout << "Case: coins=[1,2,5], amount=11\\nOutput: " << Solution().coinChange(coins, 11) << "\\n";',
  'vector<int> nums = {1, 1, 1, 2, 2, 3};\nauto res = Solution().topKFrequent(nums, 2);\ncout << "Case: nums=[1..3], k=2\\nOutput: " << _fmtVec(res) << "\\n";',
  'vector<int> a = {1, 3}, b = {2};\ncout << "Case: a=[1,3], b=[2]\\nOutput: " << Solution().findMedianSortedArrays(a, b) << "\\n";',
  'vector<vector<int>> lists = {{1, 4, 5}, {1, 3, 4}, {2, 6}};\nauto res = Solution().mergeKLists(lists);\ncout << "Case: lists=3\\nOutput: " << _fmtVec(res) << "\\n";',
  'vector<int> h = {0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1};\ncout << "Case: height=[0..1]\\nOutput: " << Solution().trap(h) << "\\n";',
  'cout << "Case: n=4\\nOutput: " << Solution().totalNQueens(4) << "\\n";',
  'cout << "Case: w1=\\"horse\\", w2=\\"ros\\"\\nOutput: " << Solution().minDistance("horse", "ros") << "\\n";',
  'cout << "Case: s=\\"ADOBECODEBANC\\", t=\\"ABC\\"\\nOutput: \\"" << Solution().minWindow("ADOBECODEBANC", "ABC") << "\\"\\n";',
  'vector<int> h = {2, 1, 5, 6, 2, 3};\ncout << "Case: heights=[2,1,5,6,2,3]\\nOutput: " << Solution().largestRectangleArea(h) << "\\n";',
  'vector<string> words = {"hot", "dot", "dog", "lot", "log", "cog"};\ncout << "Case: begin=\\"hit\\", end=\\"cog\\"\\nOutput: " << Solution().ladderLength("hit", "cog", words) << "\\n";',
  'vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};\nauto res = Solution().maxSlidingWindow(nums, 3);\ncout << "Case: nums=[1..7], k=3\\nOutput: " << _fmtVec(res) << "\\n";',
  'MedianFinder mf;\nfor (int x : {1, 2, 3}) mf.addNum(x);\ncout << "Case: stream=[1,2,3]\\nOutput: " << mf.findMedian() << "\\n";',
];

const JAVA_DRIVERS: string[] = [
  'System.out.println("Case: nums=[2,7,11,15], target=9");\nSystem.out.println("Output: " + Arrays.toString(new Solution().twoSum(new int[]{2, 7, 11, 15}, 9)));',
  'System.out.println("Case: x=121");\nSystem.out.println("Output: " + new Solution().isPalindrome(121));',
  'System.out.println("Case: s=\\"()[]{}\\"");\nSystem.out.println("Output: " + new Solution().isValid("()[]{}"));',
  'System.out.println("Case: n=5");\nSystem.out.println("Output: " + new Solution().climbStairs(5));',
  'System.out.println("Case: prices=[7,1,5,3,6,4]");\nSystem.out.println("Output: " + new Solution().maxProfit(new int[]{7, 1, 5, 3, 6, 4}));',
  'System.out.println("Case: s=\\"racecar\\"");\nSystem.out.println("Output: " + new Solution().isPalinStr("racecar"));',
  'System.out.println("Case: nums=[1,2,3,1]");\nSystem.out.println("Output: " + new Solution().containsDuplicate(new int[]{1, 2, 3, 1}));',
  'System.out.println("Case: s=\\"anagram\\", t=\\"nagaram\\"");\nSystem.out.println("Output: " + new Solution().isAnagram("anagram", "nagaram"));',
  'System.out.println("Case: nums=[3,0,1]");\nSystem.out.println("Output: " + new Solution().missingNumber(new int[]{3, 0, 1}));',
  'System.out.println("Case: nums=[-1,0,3,5,9], target=9");\nSystem.out.println("Output: " + new Solution().search(new int[]{-1, 0, 3, 5, 9}, 9));',
  'System.out.println("Case: s=\\"abcabcbb\\"");\nSystem.out.println("Output: " + new Solution().lengthOfLongestSubstring("abcabcbb"));',
  'System.out.println("Case: height=[1..7]");\nSystem.out.println("Output: " + new Solution().maxArea(new int[]{1, 8, 6, 2, 5, 4, 8, 3, 7}));',
  'System.out.println("Case: nums=[4..2], target=0");\nSystem.out.println("Output: " + new Solution().searchRotated(new int[]{4, 5, 6, 7, 0, 1, 2}, 0));',
  'System.out.println("Case: strs=[eat,tea,tan]");\nSystem.out.println("Output: " + new Solution().groupAnagrams(new String[]{"eat", "tea", "tan"}));',
  'System.out.println("Case: nums=[-2..4]");\nSystem.out.println("Output: " + new Solution().maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));',
  'System.out.println("Case: intervals=3");\nSystem.out.println("Output: " + Arrays.deepToString(new Solution().merge(new int[][]{{1, 3}, {2, 6}, {8, 10}})));',
  'System.out.println("Case: nums=[2,7,9,3,1]");\nSystem.out.println("Output: " + new Solution().rob(new int[]{2, 7, 9, 3, 1}));',
  'System.out.println("Case: nums=[1,2,3,4]");\nSystem.out.println("Output: " + Arrays.toString(new Solution().productExceptSelf(new int[]{1, 2, 3, 4})));',
  'System.out.println("Case: coins=[1,2,5], amount=11");\nSystem.out.println("Output: " + new Solution().coinChange(new int[]{1, 2, 5}, 11));',
  'System.out.println("Case: nums=[1..3], k=2");\nSystem.out.println("Output: " + Arrays.toString(new Solution().topKFrequent(new int[]{1, 1, 1, 2, 2, 3}, 2)));',
  'System.out.println("Case: a=[1,3], b=[2]");\nSystem.out.println("Output: " + new Solution().findMedianSortedArrays(new int[]{1, 3}, new int[]{2}));',
  'System.out.println("Case: lists=3");\nSystem.out.println("Output: " + new Solution().mergeKLists(List.of(List.of(1, 4, 5), List.of(1, 3, 4), List.of(2, 6))));',
  'System.out.println("Case: height=[0..1]");\nSystem.out.println("Output: " + new Solution().trap(new int[]{0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1}));',
  'System.out.println("Case: n=4");\nSystem.out.println("Output: " + new Solution().totalNQueens(4));',
  'System.out.println("Case: w1=\\"horse\\", w2=\\"ros\\"");\nSystem.out.println("Output: " + new Solution().minDistance("horse", "ros"));',
  'System.out.println("Case: s=\\"ADOBECODEBANC\\", t=\\"ABC\\"");\nSystem.out.println("Output: \\"" + new Solution().minWindow("ADOBECODEBANC", "ABC") + "\\"");',
  'System.out.println("Case: heights=[2,1,5,6,2,3]");\nSystem.out.println("Output: " + new Solution().largestRectangleArea(new int[]{2, 1, 5, 6, 2, 3}));',
  'System.out.println("Case: begin=\\"hit\\", end=\\"cog\\"");\nSystem.out.println("Output: " + new Solution().ladderLength("hit", "cog", List.of("hot", "dot", "dog", "lot", "log", "cog")));',
  'System.out.println("Case: nums=[1..7], k=3");\nSystem.out.println("Output: " + Arrays.toString(new Solution().maxSlidingWindow(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)));',
  'MedianFinder mf = new MedianFinder();\nfor (int x : new int[]{1, 2, 3}) mf.addNum(x);\nSystem.out.println("Case: stream=[1,2,3]");\nSystem.out.println("Output: " + mf.findMedian());',
];

function wrapIndented(block: string, spaces: number): string {
  const pad = ' '.repeat(spaces);
  return block
    .split('\n')
    .map((line) => (line ? `${pad}${line}` : ''))
    .join('\n');
}

function preparePythonLeetCode(
  trimmed: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  const header = 'from typing import *\n\n';
  if (/\bif\s+__name__\s*==\s*['"]__main__['"]/.test(trimmed) || /\bprint\s*\(/.test(trimmed)) {
    return `${header}${trimmed}`;
  }
  const bankDriver =
    track === 'bank' && typeof levelIndex === 'number'
      ? QUESTION_BANK.python[levelIndex]?.driverCode
      : undefined;
  const driver =
    bankDriver ??
    (typeof levelIndex === 'number' && PY_DRIVERS[levelIndex]
      ? PY_DRIVERS[levelIndex]
      : 'print("Compiled Python skeleton cleanly.")');
  return `${header}${trimmed}\n\nif __name__ == "__main__":\n${wrapIndented(driver, 2)}`;
}

function preparePythonTopic(trimmed: string): string {
  if (/\bprint\s*\(/.test(trimmed)) {
    return trimmed;
  }
  const defMatch = trimmed.match(/^def\s+([A-Za-z_]\w*)\s*\(/m);
  if (defMatch) {
    return `${trimmed}\nprint(${defMatch[1]}())`;
  }
  const assignMatches = [...trimmed.matchAll(/^([A-Za-z_]\w*)\s*=/gm)];
  if (assignMatches.length > 0) {
    const lastVar = assignMatches[assignMatches.length - 1][1];
    return `${trimmed}\nprint(${lastVar})`;
  }
  return `${trimmed}\nprint("Executed Python snippet cleanly.")`;
}

function prepareJsLeetCode(
  trimmed: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  if (/\bconsole\.log\s*\(/.test(trimmed)) {
    return trimmed;
  }
  const bankDriver =
    track === 'bank' && typeof levelIndex === 'number'
      ? QUESTION_BANK.javascript[levelIndex]?.driverCode
      : undefined;
  const driver =
    bankDriver ??
    (typeof levelIndex === 'number' && JS_DRIVERS[levelIndex] ? JS_DRIVERS[levelIndex] : '');
  return driver ? `${trimmed}\n\n${driver}` : trimmed;
}

function prepareJsTopic(trimmed: string): string {
  if (/\bconsole\.log\s*\(/.test(trimmed)) {
    return trimmed;
  }
  const assignMatches = [...trimmed.matchAll(/(?:const|let|var)\s+([A-Za-z_$]\w*)\s*=/g)];
  if (assignMatches.length > 0) {
    const lastVar = assignMatches[assignMatches.length - 1][1];
    return `${trimmed}\nconsole.log(${lastVar});`;
  }
  return `${trimmed}\nconsole.log("Executed JavaScript snippet cleanly.");`;
}

function prepareCLeetCode(
  trimmed: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  const headers =
    '#include <stdio.h>\n#include <stdlib.h>\n#include <stdbool.h>\n#include <string.h>\n#include <limits.h>\n\n';
  if (/\bmain\s*\(/.test(trimmed)) {
    return trimmed.includes('#include') ? trimmed : `${headers}${trimmed}`;
  }
  const bankDriver =
    track === 'bank' && typeof levelIndex === 'number'
      ? QUESTION_BANK.c[levelIndex]?.driverCode
      : undefined;
  const driver =
    bankDriver ??
    (typeof levelIndex === 'number' && C_DRIVERS[levelIndex]
      ? C_DRIVERS[levelIndex]
      : 'printf("Compiled C skeleton cleanly.\\n");');
  return `${headers}${trimmed}\n\nint main(void) {\n${wrapIndented(driver, 2)}\n  return 0;\n}`;
}

function prepareCTopic(trimmed: string): string {
  if (/\bmain\s*\(/.test(trimmed)) {
    return trimmed.includes('#include') ? trimmed : `#include <stdio.h>\n\n${trimmed}`;
  }

  const preprocs: string[] = [];
  const bodyLines: string[] = [];
  for (const line of trimmed.split('\n')) {
    if (/^\s*#(?:include|define)\b/.test(line)) {
      preprocs.push(line.trim());
    } else {
      bodyLines.push(line);
    }
  }

  const baseHeaders = ['#include <stdio.h>', '#include <stdlib.h>', '#include <string.h>'];
  for (const h of baseHeaders) {
    if (!preprocs.includes(h)) preprocs.unshift(h);
  }

  const body = bodyLines.join('\n').trim();
  const isTopLevelDecl =
    /^(?:typedef\s+struct|struct\s+\w+\s*\{|(?:int|void|char|float|double)\s+[A-Za-z_]\w*\s*\()/m.test(
      body,
    );

  if (isTopLevelDecl) {
    let demoStmt = 'printf("Compiled C snippet cleanly.\\n");';
    if (/\bint\s+add\s*\(/.test(body)) demoStmt = 'printf("add(3, 4) = %d\\n", add(3, 4));';
    else if (/\bvoid\s+swap\s*\(/.test(body))
      demoStmt = 'int x = 3, y = 9; swap(&x, &y); printf("swapped: %d %d\\n", x, y);';
    else if (/\bint\s+fact\s*\(/.test(body))
      demoStmt = 'printf("fact(5) = %d\\n", fact(5));';
    return `${preprocs.join('\n')}\n\n${body}\n\nint main(void) {\n  ${demoStmt}\n  return 0;\n}`;
  }

  const sampleSetup: string[] = [];
  if (/\bday\b/.test(body) && !/\bint\s+day\b/.test(body)) sampleSetup.push('int day = 1;');
  if (/\bflags\b/.test(body) && !/\bint\s+flags\b/.test(body)) sampleSetup.push('int flags = 8;');
  if (/\bstrcmp\s*\(\s*a\s*,\s*b\s*\)/.test(body)) {
    sampleSetup.push('char a[] = "rush", b[] = "rush";');
  } else if (/\ba\s*\+\s*3\b/.test(body)) {
    sampleSetup.push('int a[] = {10, 20, 30};');
  }

  const mainLines = [...sampleSetup, body].filter(Boolean).join('\n');
  const needsTailPrint = !/\bprintf\s*\(/.test(body);
  const tailPrint = needsTailPrint ? '\n  printf("Executed C snippet cleanly.\\n");' : '';

  return `${preprocs.join('\n')}\n\nint main(void) {\n${wrapIndented(mainLines, 2)}${tailPrint}\n  return 0;\n}`;
}

function prepareCppLeetCode(
  trimmed: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  const headers = [
    '#include <iostream>',
    '#include <vector>',
    '#include <string>',
    '#include <unordered_map>',
    '#include <unordered_set>',
    '#include <map>',
    '#include <set>',
    '#include <stack>',
    '#include <queue>',
    '#include <algorithm>',
    '#include <numeric>',
    '#include <climits>',
    '#include <tuple>',
    '#include <cctype>',
    '#include <functional>',
    'using namespace std;',
    '',
    'inline string _fmtVec(const vector<int>& v) {',
    '  string out = "[";',
    '  for (size_t i = 0; i < v.size(); i++) {',
    '    if (i > 0) out += ", ";',
    '    out += to_string(v[i]);',
    '  }',
    '  return out + "]";',
    '}',
  ].join('\n');

  if (/\bmain\s*\(/.test(trimmed)) {
    return trimmed.includes('#include') ? trimmed : `${headers}\n\n${trimmed}`;
  }
  const bankDriver =
    track === 'bank' && typeof levelIndex === 'number'
      ? QUESTION_BANK.cpp[levelIndex]?.driverCode
      : undefined;
  const driver =
    bankDriver ??
    (typeof levelIndex === 'number' && CPP_DRIVERS[levelIndex]
      ? CPP_DRIVERS[levelIndex]
      : 'cout << "Compiled C++ skeleton cleanly.\\n";');
  return `${headers}\n\n${trimmed}\n\nint main() {\n${wrapIndented(driver, 2)}\n  return 0;\n}`;
}

function prepareCppTopic(trimmed: string): string {
  if (/\bmain\s*\(/.test(trimmed)) {
    return trimmed.includes('#include') ? trimmed : `#include <iostream>\n\n${trimmed}`;
  }

  const preprocs: string[] = [];
  const bodyLines: string[] = [];
  for (const line of trimmed.split('\n')) {
    if (/^\s*#(?:include|define)\b/.test(line)) {
      preprocs.push(line.trim());
    } else {
      bodyLines.push(line);
    }
  }

  const stdHeaders = [
    '#include <iostream>',
    '#include <vector>',
    '#include <string>',
    '#include <map>',
    '#include <unordered_set>',
    '#include <algorithm>',
    '#include <numeric>',
    '#include <memory>',
    '#include <stdexcept>',
    '#include <utility>',
  ];
  for (const h of stdHeaders) {
    if (!preprocs.includes(h)) preprocs.push(h);
  }

  const body = bodyLines.join('\n').trim();
  const isTopLevelDecl =
    /^(?:template\s*<|class\s+\w+\s*\{|struct\s+\w+\s*\{|void\s+[A-Za-z_]\w*\s*\()/m.test(body);

  if (isTopLevelDecl) {
    let demoStmt = 'std::cout << "Compiled C++ snippet cleanly.\\n";';
    if (/\bclass\s+Hero\b/.test(body))
      demoStmt = 'Hero h; h.hit(25); std::cout << "Hero HP: " << h.hp << "\\n";';
    else if (/\bstruct\s+Node\b/.test(body))
      demoStmt = 'Node n(42); std::cout << "Node val: " << n.val << "\\n";';
    else if (/\bmaxOf\b/.test(body))
      demoStmt = 'std::cout << "maxOf(4, 9) = " << maxOf(4, 9) << "\\n";';
    else if (/\bvoid\s+boost\s*\(/.test(body))
      demoStmt = 'int s = 100; boost(s); std::cout << "boosted = " << s << "\\n";';
    else if (/\bvoid\s+show\s*\(/.test(body)) demoStmt = 'show("Syntax Rush\\n");';
    return `${preprocs.join('\n')}\n\n${body}\n\nint main() {\n  ${demoStmt}\n  return 0;\n}`;
  }

  const sampleSetup: string[] = [];
  if (/\bhp\b/.test(body) && !/\bint\s+hp\b/.test(body)) sampleSetup.push('int hp = 20;');
  if (/\bnums\b/.test(body) && !/\bnums\s*[\[=]/.test(body)) {
    sampleSetup.push('std::vector<int> nums = {10, 20, 30};');
  }
  if (/\bv\./.test(body) && !/\bv\s*=/.test(body)) {
    sampleSetup.push('std::vector<int> v = {3, 1, 2};');
  }

  const mainLines = [...sampleSetup, body].filter(Boolean).join('\n');
  const needsTailPrint = !/\bcout\b/.test(body);
  const tailPrint = needsTailPrint
    ? '\n  std::cout << "Executed C++ snippet cleanly.\\n";'
    : '';

  return `${preprocs.join('\n')}\n\nint main() {\n${wrapIndented(mainLines, 2)}${tailPrint}\n  return 0;\n}`;
}

function prepareJavaLeetCode(
  trimmed: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  const header = 'import java.util.*;\n\n';
  if (/\bpublic\s+static\s+void\s+main\s*\(/.test(trimmed)) {
    return trimmed.startsWith('import ') ? trimmed : `${header}${trimmed}`;
  }

  const normalizedTypes = trimmed.replace(
    /\bpublic\s+(?=(?:class|interface|enum|record)\s+)/g,
    '',
  );
  const bankDriver =
    track === 'bank' && typeof levelIndex === 'number'
      ? QUESTION_BANK.java[levelIndex]?.driverCode
      : undefined;
  const driver =
    bankDriver ??
    (typeof levelIndex === 'number' && JAVA_DRIVERS[levelIndex]
      ? JAVA_DRIVERS[levelIndex]
      : 'System.out.println("Compiled Java skeleton cleanly.");');

  if (/^(?:class|interface|record|enum)\b/m.test(normalizedTypes)) {
    return `${header}${normalizedTypes}\n\npublic class Main {\n  public static void main(String[] args) {\n${wrapIndented(driver, 4)}\n  }\n}`;
  }

  return `${header}public class Main {\n  public static void main(String[] args) {\n${wrapIndented(trimmed, 4)}\n  }\n}`;
}

function prepareJavaTopic(trimmed: string): string {
  const header = 'import java.util.*;\n\n';
  if (/\bpublic\s+static\s+void\s+main\s*\(/.test(trimmed)) {
    return trimmed.startsWith('import ') ? trimmed : `${header}${trimmed}`;
  }

  const normalizedTypes = trimmed.replace(
    /\bpublic\s+(?=(?:class|interface|enum|record)\s+)/g,
    '',
  );

  // Top-level class/interface/record declarations go outside Main
  if (/^(?:class|interface|record|enum)\b/m.test(normalizedTypes)) {
    let demo = 'System.out.println("Compiled Java type cleanly.");';
    if (/\brecord\s+RunStats\b/.test(normalizedTypes)) {
      demo = 'System.out.println(new RunStats("Java", 45));';
    } else if (/\bclass\s+Player\b/.test(normalizedTypes)) {
      demo = 'System.out.println(new Player("Rookie").name);';
    }
    return `${header}${normalizedTypes}\n\npublic class Main {\n  public static void main(String[] args) {\n    ${demo}\n  }\n}`;
  }

  // Static or instance class-member declarations belong inside Main class body
  if (
    /^\s*(?:public|private|protected)\s+(?:static\s+)?(?:int|void|String|boolean|double)\b/m.test(
      trimmed,
    )
  ) {
    let demo = 'System.out.println("Compiled Java member cleanly.");';
    if (/\bsum\s*\(/.test(trimmed)) demo = 'System.out.println("sum(4, 6) = " + sum(4, 6));';
    else if (/\bgetScore\s*\(/.test(trimmed))
      demo = 'System.out.println("score = " + new Main().getScore());';
    return `${header}public class Main {\n${wrapIndented(trimmed, 2)}\n\n  public static void main(String[] args) {\n    ${demo}\n  }\n}`;
  }

  // Statement snippets inside main()
  let fixedBody = trimmed;
  // Topic #27 fix: lift int x scope outside try block so catch assignment compiles cleanly
  fixedBody = fixedBody.replace(
    /try\s*\{\s*\n\s*int\s+x\s*=\s*Integer\.parseInt\("abc"\);/g,
    'int x;\ntry {\n  x = Integer.parseInt("abc");',
  );

  const sampleSetup: string[] = [];
  if (/\bswitch\s*\(\s*rank\s*\)/.test(fixedBody) && !/\bint\s+rank\b/.test(fixedBody)) {
    sampleSetup.push('int rank = 1;');
  }
  if (/\brole\.equals/.test(fixedBody) && !/\bString\s+role\b/.test(fixedBody)) {
    sampleSetup.push('String role = "admin";');
  }
  if (/\bfor\s*\(\s*int\s+n\s*:\s*nums\s*\)/.test(fixedBody) && !/\bnums\b\s*=/.test(fixedBody)) {
    sampleSetup.push('int[] nums = {10, 20, 30};');
  } else if (/\bnums\.stream\s*\(/.test(fixedBody) && !/\bnums\b\s*=/.test(fixedBody)) {
    sampleSetup.push('List<Integer> nums = List.of(1, 2, 3, 4);');
  }
  if (/\blist\.sort\s*\(/.test(fixedBody) && !/\blist\b\s*=/.test(fixedBody)) {
    sampleSetup.push('List<String> list = new ArrayList<>(List.of("b", "a"));');
  }

  const needsTailPrint = !/\bSystem\.out\.print/.test(fixedBody);
  const tailPrint = needsTailPrint
    ? '\nSystem.out.println("Executed Java snippet cleanly.");'
    : '';
  const mainBody = `${[...sampleSetup, fixedBody].filter(Boolean).join('\n')}${tailPrint}`;

  return `${header}public class Main {\n  public static void main(String[] args) {\n${wrapIndented(mainBody, 4)}\n  }\n}`;
}

/**
 * Wraps LeetCode skeletons or Syntax Topics with the matching runner harness so Code Output executes cleanly.
 */
export function prepareSnippetForCompiler(
  lang: LanguageId,
  snippet: string,
  levelIndex?: number,
  track: PracticeTrack = 'leetcode',
): string {
  const trimmed = snippet.trim();
  if (!trimmed) return COMPILER_STARTERS[lang];

  if (track === 'topics') {
    if (lang === 'python') return preparePythonTopic(trimmed);
    if (lang === 'javascript') return prepareJsTopic(trimmed);
    if (lang === 'c') return prepareCTopic(trimmed);
    if (lang === 'cpp') return prepareCppTopic(trimmed);
    if (lang === 'java') return prepareJavaTopic(trimmed);
    return trimmed;
  }

  if (lang === 'python') return preparePythonLeetCode(trimmed, levelIndex, track);
  if (lang === 'javascript') return prepareJsLeetCode(trimmed, levelIndex, track);
  if (lang === 'c') return prepareCLeetCode(trimmed, levelIndex, track);
  if (lang === 'cpp') return prepareCppLeetCode(trimmed, levelIndex, track);
  if (lang === 'java') return prepareJavaLeetCode(trimmed, levelIndex, track);
  return trimmed;
}

function runJavascriptInWorker(code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const workerSource = `
      self.onmessage = function(e) {
        const logs = [];
        const errs = [];
        const fmt = (args) => args.map((a) => {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch { return String(a); }
        }).join(' ');
        const console = {
          log: (...args) => logs.push(fmt(args)),
          info: (...args) => logs.push(fmt(args)),
          warn: (...args) => errs.push(fmt(args)),
          error: (...args) => errs.push(fmt(args)),
        };
        const makeMockEl = (sel) => ({
          selector: sel,
          textContent: '',
          innerHTML: '',
          value: '',
          style: {},
          classList: { add: () => {}, remove: () => {}, toggle: () => {} },
          setAttribute: () => {},
          addEventListener: () => {},
        });
        const document = {
          querySelector: (sel) => makeMockEl(sel),
          querySelectorAll: (sel) => [makeMockEl(sel)],
          getElementById: (id) => makeMockEl('#' + id),
          createElement: (tag) => makeMockEl(tag),
          body: makeMockEl('body'),
        };
        try {
          const fn = new Function('console', 'document', e.data);
          const result = fn(console, document);
          if (result !== undefined) {
            logs.push(typeof result === 'string' ? result : JSON.stringify(result));
          }
          self.postMessage({ stdout: logs.join('\\n'), stderr: errs.join('\\n'), exitCode: errs.length ? 1 : 0 });
        } catch (err) {
          errs.push(err && err.stack ? String(err.stack).split('\\n')[0] : String(err));
          self.postMessage({ stdout: logs.join('\\n'), stderr: errs.join('\\n'), exitCode: 1 });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: 'Execution timed out after 3000 ms (possible infinite loop).',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker (main.js)',
      });
    }, 3000);

    worker.onmessage = (ev: MessageEvent<{ stdout: string; stderr: string; exitCode: number }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: ev.data.stdout,
        stderr: ev.data.stderr,
        exitCode: ev.data.exitCode,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker (main.js)',
      });
    };

    worker.onerror = (ev) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: ev.message || 'JavaScript execution error.',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker (main.js)',
      });
    };

    worker.postMessage(code);
  });
}

let pyodideWorker: Worker | null = null;
let pyodideJobId = 0;

function runPythonInBrowserFallback(code: string, stdin: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const jobId = ++pyodideJobId;

    if (!pyodideWorker) {
      const workerScript = `
        importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js');
        let pyodidePromise = null;
        async function getPyodide() {
          if (!pyodidePromise) {
            pyodidePromise = loadPyodide({
              indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/',
            });
          }
          return pyodidePromise;
        }
        self.onmessage = async (ev) => {
          const { id, code, stdin } = ev.data;
          try {
            const pyodide = await getPyodide();
            let out = '';
            let err = '';
            const stdinLines = (stdin || '').split(/\\r?\\n/);
            let stdinIdx = 0;
            pyodide.setStdout({ batched: (msg) => { out += msg + '\\n'; } });
            pyodide.setStderr({ batched: (msg) => { err += msg + '\\n'; } });
            pyodide.setStdin({
              stdin: () => (stdinIdx < stdinLines.length ? stdinLines[stdinIdx++] : null),
            });
            await pyodide.runPythonAsync(code);
            self.postMessage({ id, stdout: out, stderr: err.trim(), exitCode: err.trim() ? 1 : 0 });
          } catch (e) {
            self.postMessage({
              id,
              stdout: '',
              stderr: e && e.message ? String(e.message) : String(e),
              exitCode: 1,
            });
          }
        };
      `;
      const blob = new Blob([workerScript], { type: 'application/javascript' });
      pyodideWorker = new Worker(URL.createObjectURL(blob));
    }

    const worker = pyodideWorker;
    const timeout = window.setTimeout(() => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      worker.terminate();
      pyodideWorker = null;
      resolve({
        stdout: '',
        stderr: 'Python runtime timed out while loading or executing.',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser Python WASM (main.py)',
      });
    }, 25000);

    const onMessage = (
      ev: MessageEvent<{ id: number; stdout: string; stderr: string; exitCode: number }>,
    ) => {
      if (ev.data.id !== jobId) return;
      window.clearTimeout(timeout);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      resolve({
        stdout: ev.data.stdout,
        stderr: ev.data.stderr,
        exitCode: ev.data.exitCode,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser Python WASM (main.py)',
      });
    };

    const onError = () => {
      window.clearTimeout(timeout);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      worker.terminate();
      pyodideWorker = null;
      resolve({
        stdout: '',
        stderr: 'Unable to start Python runner.',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser Python WASM (main.py)',
      });
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id: jobId, code, stdin });
  });
}

export async function executeCode(
  lang: LanguageId,
  code: string,
  stdin: string,
): Promise<RunResult> {
  if (lang === 'htmlcss') {
    return {
      stdout: 'Rendered live HTML/CSS preview.',
      stderr: '',
      exitCode: 0,
      durationMs: 1,
      runtime: 'Sandboxed Frame (index.html)',
    };
  }

  if (lang === 'javascript') {
    return runJavascriptInWorker(code);
  }

  try {
    const res = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang, code, stdin }),
    });

    const rawText = await res.text();
    let payload: (Partial<RunResult> & { error?: string }) | null = null;
    if (rawText) {
      try {
        payload = JSON.parse(rawText) as Partial<RunResult> & { error?: string };
      } catch {
        payload = null;
      }
    }

    const infraBroken =
      !res.ok ||
      !payload ||
      (payload.stderr && /catatonit|failed to exec pid1/i.test(payload.stderr));

    if (infraBroken && lang === 'python') {
      return await runPythonInBrowserFallback(code, stdin);
    }

    if (!res.ok || !payload) {
      return {
        stdout: '',
        stderr:
          payload?.error ||
          (rawText.trim().startsWith('<')
            ? `Compiler API returned HTML instead of JSON (HTTP ${res.status}). Ensure the backend server or /api/run function is active.`
            : `Compiler failed with status ${res.status}.`),
        exitCode: 1,
        durationMs: 0,
        runtime: 'Compiler Service',
      };
    }

    return {
      stdout: payload.stdout || '',
      stderr: payload.stderr || '',
      exitCode: typeof payload.exitCode === 'number' ? payload.exitCode : 0,
      durationMs: typeof payload.durationMs === 'number' ? payload.durationMs : 0,
      runtime: payload.runtime || 'Compiler Sandbox',
    };
  } catch (err) {
    if (lang === 'python') {
      return await runPythonInBrowserFallback(code, stdin);
    }
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Unable to reach compiler service.',
      exitCode: 1,
      durationMs: 0,
      runtime: 'Compiler Service',
    };
  }
}
