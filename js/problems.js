/* Practice problems solved on the page. solve.js reads this; see README.md, "Adding solvable problems".
   id      never change it: saved code and progress are stored under it
   fn      the function the learner writes
   check   how the answer is judged:
             'return' (default)  the returned value must equal the test's `out`
             'inplace'           the first argument, after the call, must equal `out`
             'prefix'            returns k, and the first k items of the first argument must equal `out`
             'groups'            a list of lists, in any order
   tests   {in: [arguments], out: expected}. The first `examples` of them are shown in the problem.
           {name, py, pyOut} builds a big input from Python expressions, to catch slow solutions. */
var PRB = window.DSA30_PROBLEMS = window.DSA30_PROBLEMS || {};

PRB[3] = [
 {id:'valid-palindrome', n:125, title:'Valid Palindrome', level:'Easy', fn:'is_palindrome', examples:3,
  text:'<p>Given a string <code>s</code>, return <code>True</code> if it reads the same forwards and backwards. Look only at letters and digits, and treat upper and lower case as the same.</p><p>An empty string, or one with no letters or digits, counts as a palindrome.</p>',
  start:'def is_palindrome(s):\n    # your code here\n    pass\n',
  hints:['You could build a cleaned-up copy and reverse it. Can you do it without the extra copy?','Put one pointer at each end. If a pointer is on something that isn\'t a letter or digit (<code>c.isalnum()</code> is False), move it inward and look again.','Once both pointers are on a letter or digit, compare them with <code>.lower()</code>. If they differ, return False. If they match, move both inward until they meet.'],
  sol:'def is_palindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        if not s[l].isalnum():\n            l += 1\n        elif not s[r].isalnum():\n            r -= 1\n        elif s[l].lower() != s[r].lower():\n            return False\n        else:\n            l += 1\n            r -= 1\n    return True\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:['Never odd or even'],out:true},{in:['two pointers'],out:false},{in:['1a, A1!'],out:true},{in:[''],out:true},{in:['.,!'],out:true},{in:['0P'],out:false},{in:['ab'],out:false}]},

 {id:'two-sum-ii', n:167, title:'Two Sum II', slug:'two-sum-ii-input-array-is-sorted', level:'Medium', fn:'two_sum_sorted', examples:2,
  text:'<p><code>nums</code> is sorted from small to large. Find the two different positions whose numbers add up to <code>target</code>, and return them as <code>[left, right]</code>. There is always exactly one answer.</p><p>Use O(1) extra space. Count positions from 0 here; LeetCode\'s version counts from 1.</p>',
  start:'def two_sum_sorted(nums, target):\n    # your code here\n    pass\n',
  hints:['The array is sorted. What does that tell you about the smallest and the biggest number?','Start with one pointer at each end and add the two numbers.','If the sum is too big, only a smaller right number can help, so move the right pointer left. If it\'s too small, move the left pointer right.'],
  sol:'def two_sum_sorted(nums, target):\n    l, r = 0, len(nums) - 1\n    while l < r:\n        s = nums[l] + nums[r]\n        if s == target:\n            return [l, r]\n        if s > target:\n            r -= 1\n        else:\n            l += 1\n    return []\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:[[1,3,4,6,8,11],10],out:[2,3]},{in:[[2,5,9],11],out:[0,2]},{in:[[4,4],8],out:[0,1]},{in:[[-7,-2,0,3,10],-9],out:[0,1]},{in:[[-5,1,2,8],3],out:[0,3]},{name:'20,000 numbers',py:'[[3 * i for i in range(10000)] + [30001, 30004] + [3 * i for i in range(10002, 20000)], 60005]',pyOut:'[10000, 10001]'}]},

 {id:'move-zeroes', n:283, title:'Move Zeroes', level:'Easy', fn:'move_zeroes', check:'inplace', examples:2,
  text:'<p>Move every <code>0</code> in <code>nums</code> to the end, and keep the other numbers in their original order.</p><p>Change <code>nums</code> itself. You don\'t need to return anything.</p>',
  start:'def move_zeroes(nums):\n    # change nums in place, no return needed\n    pass\n',
  hints:['Think about where the next non-zero number belongs, not about moving the zeroes.','Use two pointers that both start at the left: <code>read</code> looks at every number, and <code>write</code> marks the next slot for a non-zero.','When <code>nums[read]</code> isn\'t zero, swap it with <code>nums[write]</code>, then move <code>write</code> one step.'],
  sol:'def move_zeroes(nums):\n    write = 0\n    for read in range(len(nums)):\n        if nums[read] != 0:\n            nums[write], nums[read] = nums[read], nums[write]\n            write += 1\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:[[0,4,0,7,2]],out:[4,7,2,0,0]},{in:[[5,1]],out:[5,1]},{in:[[0]],out:[0]},{in:[[0,0,0,9]],out:[9,0,0,0]},{in:[[3,0,-1,0,3]],out:[3,-1,3,0,0]},{in:[[]],out:[]}]},

 {id:'remove-duplicates', n:26, title:'Remove Duplicates from Sorted Array', slug:'remove-duplicates-from-sorted-array', level:'Easy', fn:'remove_duplicates', check:'prefix', examples:2,
  text:'<p><code>nums</code> is sorted. Rearrange it so each different value appears once, in order, at the front. Return <code>k</code>, how many different values there are.</p><p>Change <code>nums</code> itself. Only the first <code>k</code> items are checked; anything after them can be left as it is.</p>',
  start:'def remove_duplicates(nums):\n    # change nums in place and return k\n    pass\n',
  hints:['The array is sorted, so equal values always sit next to each other.','Use a <code>read</code> pointer to look at every number and a <code>write</code> pointer for the next slot of the answer.','Keep <code>nums[read]</code> only when it differs from the last number you kept, <code>nums[write - 1]</code>. At the end, <code>write</code> is k. Watch out for an empty list.'],
  sol:'def remove_duplicates(nums):\n    write = 0\n    for read in range(len(nums)):\n        if write == 0 or nums[read] != nums[write - 1]:\n            nums[write] = nums[read]\n            write += 1\n    return write\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:[[2,2,5]],out:[2,5]},{in:[[0,1,1,1,3,3,8]],out:[0,1,3,8]},{in:[[7]],out:[7]},{in:[[4,4,4,4]],out:[4]},{in:[[-3,-3,-1,0,0,6]],out:[-3,-1,0,6]},{in:[[1,2,3]],out:[1,2,3]},{in:[[]],out:[]}]},

 {id:'container', n:11, title:'Container With Most Water', level:'Medium', fn:'max_area', examples:2,
  text:'<p>Each number in <code>height</code> is a wall, one step apart. Pick two walls to hold water between them. The water is the distance between the walls times the height of the shorter one.</p><p>Return the most water any two walls can hold. The last test has 20,000 walls, so checking every pair is too slow.</p>',
  start:'def max_area(height):\n    # your code here\n    pass\n',
  hints:['Start with the widest container: the first and the last wall.','Moving a wall inward always loses width. Which wall has to change for the water to have a chance of going up?','Move the shorter wall, and keep the best area you\'ve seen. The taller wall can\'t be what limits you.'],
  sol:'def max_area(height):\n    l, r = 0, len(height) - 1\n    best = 0\n    while l < r:\n        best = max(best, (r - l) * min(height[l], height[r]))\n        if height[l] < height[r]:\n            l += 1\n        else:\n            r -= 1\n    return best\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:[[3,1,2,4]],out:9},{in:[[1,6,5,1]],out:5},{in:[[2,2]],out:2},{in:[[1,2,8,7,2]],out:7},{in:[[0,5,0]],out:0},{in:[[4,3,2,1,4]],out:16},{name:'20,000 walls',py:'[[5] * 20000]',pyOut:'5 * 19999'}]},

 {id:'three-sum', n:15, title:'3Sum', slug:'3sum', level:'Medium', fn:'three_sum', check:'groups', examples:2,
  text:'<p>Find every group of three numbers in <code>nums</code>, from three different positions, that adds up to <code>0</code>. Return them as a list of lists.</p><p>Don\'t list the same three values twice. The order of the groups, and of the numbers inside them, doesn\'t matter.</p>',
  start:'def three_sum(nums):\n    # your code here\n    pass\n',
  hints:['Sort the numbers first. It makes duplicates sit together and lets you use two pointers.','Fix one number with a loop. The other two must add up to minus that number, which is Two Sum II on the rest of the array.','Skip a fixed number if it equals the one before it. After you find a group, also skip past equal values at the left pointer.'],
  sol:'def three_sum(nums):\n    nums.sort()\n    out = []\n    for i in range(len(nums) - 2):\n        if i > 0 and nums[i] == nums[i - 1]:\n            continue\n        l, r = i + 1, len(nums) - 1\n        while l < r:\n            s = nums[i] + nums[l] + nums[r]\n            if s < 0:\n                l += 1\n            elif s > 0:\n                r -= 1\n            else:\n                out.append([nums[i], nums[l], nums[r]])\n                l += 1\n                while l < r and nums[l] == nums[l - 1]:\n                    l += 1\n    return out\n',
  cost:'O(n²) time. Sorting costs only O(n log n), so it drops out.',
  tests:[{in:[[-3,1,2,0,3]],out:[[-3,0,3],[-3,1,2]]},{in:[[1,2,3]],out:[]},{in:[[0,0,0,0]],out:[[0,0,0]]},{in:[[-2,0,0,2,2]],out:[[-2,0,2]]},{in:[[-4,2,2,2,-4]],out:[[-4,2,2]]},{in:[[5,-5]],out:[]},{in:[[-1,-1,2,0,1]],out:[[-1,-1,2],[-1,0,1]]}]},

 {id:'trapping-rain', n:42, title:'Trapping Rain Water', level:'Hard', stretch:true, fn:'trap', examples:2,
  text:'<p>Each number in <code>height</code> is a block one unit wide. After it rains, water sits above a block when there are taller blocks on both sides of it.</p><p>Return how many units of water are trapped in total.</p>',
  start:'def trap(height):\n    # your code here\n    pass\n',
  hints:['Look at one block. The water above it is the smaller of (tallest block to its left, tallest block to its right), minus its own height.','You don\'t need both exact maximums. If the tallest seen from the left is lower than the tallest seen from the right, the left one decides the water level.','Use pointers at both ends with <code>left_max</code> and <code>right_max</code>. Move the side with the lower maximum, update that maximum, and add <code>maximum - height</code>.'],
  sol:'def trap(height):\n    l, r = 0, len(height) - 1\n    left_max = right_max = water = 0\n    while l <= r:\n        if left_max < right_max:\n            left_max = max(left_max, height[l])\n            water += left_max - height[l]\n            l += 1\n        else:\n            right_max = max(right_max, height[r])\n            water += right_max - height[r]\n            r -= 1\n    return water\n',
  cost:'O(n) time, O(1) extra space.',
  tests:[{in:[[3,0,2]],out:2},{in:[[2,0,1,0,3]],out:5},{in:[[1,2,3]],out:0},{in:[[4,1,3,1,5]],out:7},{in:[[5,2,1,2,1,5]],out:14},{in:[[]],out:0},{name:'20,000 blocks',py:'[[5] + [1] * 19998 + [5]]',pyOut:'4 * 19998'}]}
];
