import type { LanguageId, PracticeTrack, TopicKnowledgeEntry } from '../types/game';
import { CAMPAIGNS, QUESTION_BANK, TOPIC_CAMPAIGNS } from './campaigns';

interface DsaNoteTemplate {
  concept: string;
  syntaxRule: string;
}

const LEETCODE_NOTES: DsaNoteTemplate[] = [
  // Easy (01-10)
  {
    concept: 'Hash Map Complement Lookup · O(n)',
    syntaxRule: 'Store seen values -> index in a hash map and check target - num in O(1) time.',
  },
  {
    concept: 'Digit Reversal / String Mirror · O(log n)',
    syntaxRule: 'Negatives are never palindromes; reverse half the digits or compare string mirror.',
  },
  {
    concept: 'LIFO Bracket Stack · O(n)',
    syntaxRule: 'Push opening brackets onto a stack and verify every closing bracket matches top.',
  },
  {
    concept: 'Fibonacci Dynamic Programming · O(n)',
    syntaxRule: 'Ways to step n equal ways(n-1) + ways(n-2) using two rolling state variables.',
  },
  {
    concept: 'Single-Pass Running Minimum · O(n)',
    syntaxRule: 'Track minPrice seen so far and maximize price - minPrice at each day.',
  },
  {
    concept: 'Two-Pointer Palindrome Scan · O(n)',
    syntaxRule: 'Advance left and right pointers inward, skipping non-alphanumeric chars.',
  },
  {
    concept: 'Hash Set Uniqueness Check · O(n)',
    syntaxRule: 'Compare set cardinality against array length or return true on repeat insertion.',
  },
  {
    concept: 'Frequency Count / Sorted Match · O(n)',
    syntaxRule: 'Count 26 letter frequencies (or compare sorted characters) across both strings.',
  },
  {
    concept: 'Gauss Sum / XOR Cancellation · O(n)',
    syntaxRule: 'Compute n*(n+1)/2 minus actual sum (or XOR indices and values) in O(1) space.',
  },
  {
    concept: 'Classic Binary Search · O(log n)',
    syntaxRule: 'Maintain [lo, hi] bounds, check mid = lo + (hi - lo) // 2, and halve search space.',
  },

  // Moderate (11-20)
  {
    concept: 'Sliding Window + Last-Seen Map · O(n)',
    syntaxRule: 'Jump left pointer past duplicate index and update max window length right - left + 1.',
  },
  {
    concept: 'Greedy Two-Pointer Area · O(n)',
    syntaxRule: 'Compute width * min(h[l], h[r]) and move the shorter boundary inward.',
  },
  {
    concept: 'Modified Binary Search · O(log n)',
    syntaxRule: 'At least one half [lo..mid] or [mid..hi] is sorted; discard the half without target.',
  },
  {
    concept: 'Canonical Key Hash Grouping · O(n·k log k)',
    syntaxRule: 'Use sorted word or 26-char count signature as map key to bucket anagrams.',
  },
  {
    concept: 'Kadane’s Greedy Subarray · O(n)',
    syntaxRule: 'Extend current subarray or restart at nums[i]: cur = max(nums[i], cur + nums[i]).',
  },
  {
    concept: 'Sort by Start + Interval Merge · O(n log n)',
    syntaxRule: 'Sort intervals by start time and extend previous end if next.start <= prev.end.',
  },
  {
    concept: 'Linear DP (Take vs Skip) · O(n)',
    syntaxRule: 'At each house choose max(prev + val, curr) with O(1) rolling DP states.',
  },
  {
    concept: 'Prefix & Suffix Products · O(n)',
    syntaxRule: 'First pass writes left prefix products; second pass multiplies right suffix products.',
  },
  {
    concept: 'Bottom-Up Unbounded Knapsack DP · O(n·amount)',
    syntaxRule: 'Initialize dp[0]=0 and dp[1..amount]=inf, relaxing dp[a] = min(dp[a], dp[a-c]+1).',
  },
  {
    concept: 'Frequency Map + Bucket / Min-Heap · O(n)',
    syntaxRule: 'Count occurrences in a map, then bucket by frequency or keep a size-k min-heap.',
  },

  // Hard (21-30)
  {
    concept: 'Binary Search on Partition · O(log min(m,n))',
    syntaxRule: 'Partition the smaller array so left halves hold (m+n+1)/2 elements and maxLeft <= minRight.',
  },
  {
    concept: 'K-Way Min-Heap Merge · O(N log k)',
    syntaxRule: 'Push each list head into a priority queue and pop the smallest node repeatedly.',
  },
  {
    concept: 'Two-Pointer Elevation Bounds · O(n)',
    syntaxRule: 'Track leftMax and rightMax; water at the smaller side equals maxBound - height.',
  },
  {
    concept: 'Backtracking with Diagonal Sets · O(n!)',
    syntaxRule: 'Place one queen per row while tracking used cols, (r-c) diagonals, and (r+c) anti-diagonals.',
  },
  {
    concept: '2D Levenshtein Edit DP · O(m·n)',
    syntaxRule: 'Match skips diagonal dp[i-1][j-1]; mismatch takes 1 + min(insert, delete, replace).',
  },
  {
    concept: 'Shrinkable Sliding Window · O(m + n)',
    syntaxRule: 'Expand right until all target counts match, then shrink left to record shortest span.',
  },
  {
    concept: 'Monotonic Increasing Stack · O(n)',
    syntaxRule: 'Pop taller bars when a shorter height arrives; width spans from new stack top to i.',
  },
  {
    concept: 'Shortest Path Word BFS · O(N·L²)',
    syntaxRule: 'Explore single-character wildcard neighbors level by level using a visited set.',
  },
  {
    concept: 'Monotonic Decreasing Deque · O(n)',
    syntaxRule: 'Pop out-of-window indices from front and smaller values from back so front holds window max.',
  },
  {
    concept: 'Dual Heap Balancing · O(log n) add',
    syntaxRule: 'Maintain max-heap for lower half and min-heap for upper half with size diff <= 1.',
  },
];

const HTMLCSS_NOTES: DsaNoteTemplate[] = CAMPAIGNS.htmlcss.map((lvl) => ({
  concept: lvl.title.replace(/^LC UI #\d+\s*·\s*/, ''),
  syntaxRule: lvl.prompt,
}));

function buildLeetCodeKnowledge(lang: LanguageId): TopicKnowledgeEntry[] {
  const templates = lang === 'htmlcss' ? HTMLCSS_NOTES : LEETCODE_NOTES;
  return CAMPAIGNS[lang].map((lvl, idx) => ({
    concept: templates[idx]?.concept || lvl.title,
    syntaxRule: templates[idx]?.syntaxRule || lvl.prompt,
    targetPattern: lvl.code,
  }));
}

function describeSyntaxRule(lang: LanguageId, title: string, code: string): string {
  const cleanTitle = title.replace(/^\d+\.\s*/, '');
  if (lang === 'python') {
    return `Python syntax pattern for ${cleanTitle}: indentation uses 2 spaces and blocks open with ':'.`;
  }
  if (lang === 'javascript') {
    return `JavaScript syntax pattern for ${cleanTitle}: watch const/let bindings, strict equality (===), and braces.`;
  }
  if (lang === 'htmlcss') {
    const isTag = code.trim().startsWith('<');
    return isTag
      ? `HTML tag pattern for ${cleanTitle}: balance opening/closing tags or self-closing '/>' cleanly.`
      : `CSS selector & declaration rule for ${cleanTitle}: wrap properties in '{ ... }' ending with ';'.`;
  }
  if (lang === 'c') {
    return `C syntax pattern for ${cleanTitle}: explicit variable types, '&' addresses, and ';' statement endings.`;
  }
  if (lang === 'cpp') {
    return `C++ STL/modern pattern for ${cleanTitle}: use 'std::' namespaces, references '&', and matching braces.`;
  }
  return `Java pattern for ${cleanTitle}: typed declarations, camelCase methods, and trailing ';' semicolons.`;
}

function buildTopicsKnowledge(lang: LanguageId): TopicKnowledgeEntry[] {
  return TOPIC_CAMPAIGNS[lang].map((lvl) => {
    const cleanTitle = lvl.title.replace(/^\d+\.\s*/, '');
    return {
      concept: `${cleanTitle} · Core Syntax`,
      syntaxRule: describeSyntaxRule(lang, lvl.title, lvl.code),
      targetPattern: lvl.code,
    };
  });
}

export const TOPIC_KNOWLEDGE: Record<LanguageId, TopicKnowledgeEntry[]> = {
  python: buildLeetCodeKnowledge('python'),
  javascript: buildLeetCodeKnowledge('javascript'),
  htmlcss: buildLeetCodeKnowledge('htmlcss'),
  c: buildLeetCodeKnowledge('c'),
  cpp: buildLeetCodeKnowledge('cpp'),
  java: buildLeetCodeKnowledge('java'),
};

export const SYNTAX_TOPIC_KNOWLEDGE: Record<LanguageId, TopicKnowledgeEntry[]> = {
  python: buildTopicsKnowledge('python'),
  javascript: buildTopicsKnowledge('javascript'),
  htmlcss: buildTopicsKnowledge('htmlcss'),
  c: buildTopicsKnowledge('c'),
  cpp: buildTopicsKnowledge('cpp'),
  java: buildTopicsKnowledge('java'),
};

function buildBankKnowledge(lang: LanguageId): TopicKnowledgeEntry[] {
  return QUESTION_BANK[lang].map((item) => ({
    concept: item.concept,
    syntaxRule: item.syntaxRule,
    targetPattern: item.code,
  }));
}

export const BANK_TOPIC_KNOWLEDGE: Record<LanguageId, TopicKnowledgeEntry[]> = {
  python: buildBankKnowledge('python'),
  javascript: buildBankKnowledge('javascript'),
  htmlcss: buildBankKnowledge('htmlcss'),
  c: buildBankKnowledge('c'),
  cpp: buildBankKnowledge('cpp'),
  java: buildBankKnowledge('java'),
};

export function getKnowledgeForTrack(
  track: PracticeTrack,
): Record<LanguageId, TopicKnowledgeEntry[]> {
  if (track === 'topics') return SYNTAX_TOPIC_KNOWLEDGE;
  if (track === 'bank') return BANK_TOPIC_KNOWLEDGE;
  return TOPIC_KNOWLEDGE;
}
