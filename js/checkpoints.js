/* Checkpoint quizzes: 5 questions per day, 4 right unlocks the next day.
   q: question (HTML), o: options, a: index of the right option in o, w: why (HTML). Options are shuffled on screen. */
var CPX = window.DSA30_CHECKPOINTS = window.DSA30_CHECKPOINTS || {};

CPX[1] = [
 {q:'How do you say <code>O(n²)</code> out loud?', o:['"O of n squared"','"O of n two"','"zero n squared"','"order of two n"'], a:0, w:'It\'s the letter O, for "order of". n² is "n squared".'},
 {q:'A problem says n can be up to 100,000. Which solution is too slow?', o:['O(n²)','O(n log n)','O(n)','O(log n)'], a:0, w:'100,000² is 10 billion steps, many minutes in Python. Aim for O(n log n) or better.'},
 {q:'What is the Big-O of <code>for x in nums: if target - x in nums: ...</code> when <code>nums</code> is a list?', o:['O(n²)','O(n)','O(1)','O(n log n)'], a:0, w:'<code>in</code> on a list scans it, so it\'s a loop inside a loop.'},
 {q:'In the web app map, which box should hold user sessions so any app server can serve any request?', o:['A shared cache or database','The app server\'s own memory','The load balancer','The CDN'], a:0, w:'Shared state lives outside the app servers. That keeps them stateless and easy to add or remove.'},
 {q:'What happens on a cache miss in the cache-aside pattern?', o:['Read the database, return it, and store it in the cache','Return an error','Wait until the cache refills on its own','Read from the CDN'], a:0, w:'The next request for the same data is then a cache hit.'}
];
CPX[2] = [
 {q:'Why is <code>x in my_set</code> O(1) on average?', o:['The set hashes x to a bucket and looks only there','Sets are always sorted','Python caches every answer','Sets hold at most 1 item per value range'], a:0, w:'A hash table jumps straight to the bucket for x.'},
 {q:'In Two Sum with a dict, why do you store the current number <em>after</em> checking for its partner?', o:['So a number can\'t pair with itself','It\'s faster','Dicts don\'t allow early inserts','To keep the dict sorted'], a:0, w:'With [4, 5] and target 8, storing 4 first would wrongly match 4 + 4.'},
 {q:'What\'s the best signature (dict key) for Group Anagrams?', o:['The word\'s letters, sorted','The word\'s length','The first letter','The word reversed'], a:0, w:'"melon" and "lemon" both sort to "elmno", so they land in the same group.'},
 {q:'Roughly how many requests per second is 1 million requests a day?', o:['About 12','About 1,000','About 100','About 1'], a:0, w:'A day has 86,400 seconds, call it 10⁵. 10⁶ ÷ 10⁵ ≈ 10, more precisely about 12.'},
 {q:'Which is slowest?', o:['A round trip from the US to Europe','An SSD read','A Redis call in the same data centre','A memory read'], a:0, w:'About 150 ms, versus microseconds for an SSD and nanoseconds for memory.'}
];
CPX[3] = [
 {q:'<code>nums = [1, 4, 6, 9]</code> and the target is 10. L is on 1 and R is on 9. What happens first?', o:['Return [0, 3]','Move L to the 4','Move R to the 6','Move both inward'], a:0, w:'1 + 9 is already 10, so you return their positions straight away.'},
 {q:'This Move Zeroes has a bug. Which line is wrong?<br><code>1&nbsp; for read in range(len(nums)):</code><br><code>2&nbsp; &nbsp; &nbsp;if nums[read] != 0:</code><br><code>3&nbsp; &nbsp; &nbsp; &nbsp; &nbsp;nums[write], nums[read] = nums[read], nums[write]</code><br><code>4&nbsp; &nbsp; &nbsp;write += 1</code>', o:['Line 4','Line 3','Line 2','Line 1'], a:0, w:'<code>write</code> must only move after a swap, so line 4 belongs inside the <code>if</code>. As it is, <code>write</code> just follows <code>read</code> and nothing moves.'},
 {q:'Container With Most Water: the left wall is 5 and the right wall is 2. What do you move?', o:['The right wall, left','The left wall, right','Both walls, inward','Neither, you\'re done'], a:0, w:'The 2 caps the water. Keeping it while the width shrinks can only make things worse.'},
 {q:'Why must app servers be stateless before you scale out?', o:['Any server can take any request','Each server uses less memory','You no longer need a database','You can skip the load balancer'], a:0, w:'If a login lives in one server\'s memory, that customer is stuck with that server and logged out when it dies.'},
 {q:'8 small servers sit behind a load balancer and one crashes. How much capacity is left?', o:['About 88%','About 50%','None of it','All of it'], a:0, w:'7 of 8 servers are left. With one big machine, you would have lost everything.'}
];
CPX[4] = [
 {q:'There\'s a <code>while</code> loop inside the <code>for</code> loop of a sliding window. What\'s the time complexity?', o:['O(n): the left pointer only ever moves forward','O(n²)','O(n log n)','O(k · n)'], a:0, w:'Each item enters the window once and leaves at most once, so 2n moves in total.'},
 {q:'What\'s the length of the window <code>s[l..r]</code>, both ends included?', o:['r − l + 1','r − l','r + l','l − r'], a:0, w:'From index 2 to index 4 is 3 items: 4 − 2 + 1.'},
 {q:'Which problem needs prefix sums instead of a sliding window?', o:['Count subarrays summing to k when numbers can be negative','Longest substring without repeats','Max sum of k in a row','Smallest subarray with sum ≥ target, all positive'], a:0, w:'With negatives, adding a number can lower the sum, so "too big, shrink" stops working.'},
 {q:'Server C is half as fast as A and B. Which routing rule handles that without you setting anything?', o:['Least connections','Round robin','IP hash','Random'], a:0, w:'It sends work to whoever has the fewest requests in progress, so a slow server naturally gets fewer.'},
 {q:'How does a load balancer find out a server has died?', o:['Health checks every few seconds','Users report it','The server emails it','DNS tells it'], a:0, w:'After a few failed checks in a row it stops sending traffic there.'}
];

CPX[5] = [
 {q:'Which Python operations make a list work as a stack, both in O(1)?', o:['<code>append()</code> and <code>pop()</code>','<code>insert(0, x)</code> and <code>pop(0)</code>','<code>append()</code> and <code>pop(0)</code>','<code>sort()</code> and <code>pop()</code>'], a:0, w:'Both work on the end of the list. <code>pop(0)</code> and <code>insert(0, x)</code> shift every item.'},
 {q:'Checking <code>"(]"</code>: what happens at <code>]</code>?', o:['The top is "(", not "[", so the string is invalid','Push "]"','Pop and continue','Skip it'], a:0, w:'A closer must match the most recent opener.'},
 {q:'What does a monotonic stack answer quickly?', o:['"What\'s the next bigger item to my right?"','"What\'s the median?"','"Is this list sorted?"','"How many duplicates are there?"'], a:0, w:'When a bigger item arrives, it pops every smaller one waiting, and that is their answer.'},
 {q:'In cache-aside, what does the app do on a cache miss?', o:['Read the database, save the result in the cache with a TTL, return it','Return an error','Ask the CDN','Write to the database'], a:0, w:'The next read of the same key is then a hit.'},
 {q:'An LRU cache with room for 2 holds [B, A] (B most recent). C arrives. What\'s evicted?', o:['A','B','C','Nothing'], a:0, w:'A is the least recently used.'}
];

CPX[6] = [
 {q:'About how many steps does binary search need for 1,000,000 sorted items?', o:['About 20','About 1,000','About 500,000','About 1'], a:0, w:'2²⁰ is about a million, so about 20 halvings.'},
 {q:'In the "first yes" template, <code>ok(mid)</code> is True. What do you do?', o:['<code>hi = mid</code>','<code>hi = mid - 1</code>','<code>lo = mid + 1</code>','Return mid immediately'], a:0, w:'mid might be the first yes, so keep it in range.'},
 {q:'Koko Eating Bananas: what is being binary searched?', o:['The eating speed','The pile indexes','The hours','The sorted piles'], a:0, w:'Speeds flip from too slow to fast enough, so you search for the first fast-enough speed.'},
 {q:'Why do versioned file names like <code>app.3f9a.js</code> help with CDNs?', o:['A new build gets a new URL, so no one gets a stale cached copy','They make files smaller','They hide the code','CDNs require them'], a:0, w:'You can cache them for a year safely.'},
 {q:'What should usually NOT be cached on a shared CDN?', o:['A logged-in user\'s account page','Images','JavaScript bundles','Fonts'], a:0, w:'Personal pages could be shown to the wrong user if cached by a shared edge.'}
];

CPX[7] = [
 {q:'"Find the longest stretch of an array whose sum is at most K. All numbers are positive." Which pattern?', o:['Sliding window','Binary search','Stack','Hash set'], a:0, w:'Contiguous, longest, a rule to keep, and positives so shrinking works.'},
 {q:'"For each day, find the next day with a higher price." Which pattern?', o:['Monotonic stack','Two pointers from both ends','Hash map','Binary search'], a:0, w:'"Next greater element" is the monotonic stack\'s signature.'},
 {q:'A URL shortener gets 100 million new links a month. About how many writes per second?', o:['About 40','About 4,000','About 400','About 4'], a:0, w:'100 million ÷ about 2.6 million seconds in a month ≈ 40.'},
 {q:'Why might you choose a 302 redirect over a 301?', o:['Browsers don\'t cache it, so every click reaches you and can be counted','It\'s faster','It\'s permanent','Search engines prefer it'], a:0, w:'A 301 can be cached by the browser, hiding repeat clicks.'},
 {q:'What\'s the advantage of a counter encoded in base 62 over hashing the URL?', o:['No collisions to detect and retry','Shorter codes for every link','Codes can\'t be guessed','No database needed'], a:0, w:'Every counter value is unique. Codes are guessable, though, unless you shuffle them.'}
];

CPX[8] = [
 {q:'Reversing a linked list: what must you do before <code>cur.next = prev</code>?', o:['Save <code>cur.next</code> in a variable','Set <code>prev</code> to None','Count the nodes','Sort the list'], a:0, w:'Otherwise the rest of the list is lost.'},
 {q:'Why use a dummy head node?', o:['So changing the first node needs no special case','To make the list faster','To mark the end of the list','To store the length'], a:0, w:'Build after the dummy, return <code>dummy.next</code>.'},
 {q:'Fast moves 2 steps, slow moves 1. Where is slow when fast reaches the end?', o:['The middle','The start','The end','One before the end'], a:0, w:'It has gone half as far.'},
 {q:'Which needs transactions across several tables, and so fits SQL best?', o:['Moving money between two accounts','Storing user sessions','Logging click events','Caching profile pictures'], a:0, w:'Both updates must happen or neither: atomic.'},
 {q:'What does the "A" in ACID guarantee?', o:['All of a transaction happens, or none of it','Data is always available','Reads are fast','Data is encrypted'], a:0, w:'Atomic: no half-finished transactions.'}
];
CPX[9] = [
 {q:'What does almost every tree recursion check first?', o:['Whether the node is None','Whether the tree is balanced','The tree\'s size','Whether it\'s a search tree'], a:0, w:'The empty tree is the base case.'},
 {q:'Max depth of a node, given its children\'s depths L and R?', o:['1 + max(L, R)','L + R','max(L, R)','1 + L + R'], a:0, w:'One for the node itself, plus the deeper side.'},
 {q:'Which order visits left subtree, then the node, then the right subtree?', o:['Inorder','Preorder','Postorder','Level order'], a:0, w:'In-order: the node is in the middle.'},
 {q:'An index on <code>(user_id, created_at)</code>. Which query can use it?', o:['<code>WHERE user_id = 7</code>','<code>WHERE created_at &gt; \'2026-01-01\'</code> only','<code>WHERE name = \'Ada\'</code>','None; composite indexes need both columns'], a:0, w:'Leftmost prefix: user_id alone works; created_at alone doesn\'t.'},
 {q:'What\'s the cost of adding an index?', o:['Slower writes and extra storage','Slower reads','It locks the table forever','Nothing'], a:0, w:'Every insert and update must also update the index.'}
];
CPX[10] = [
 {q:'What data structure does BFS use?', o:['A queue (deque)','A stack','A heap','A set only'], a:0, w:'First in, first out gives level-by-level order.'},
 {q:'In level-order traversal, how do you know where one level ends?', o:['Record <code>len(q)</code> before processing; that many nodes is one level','Each level has two nodes','Use a separate stack','Sort the queue'], a:0, w:'Everything in the queue at that moment is the same level.'},
 {q:'Minimum depth of a tree: BFS or DFS, and why?', o:['BFS, because it stops at the shallowest leaf','DFS, because it\'s recursive','DFS, because it uses less memory always','They\'re identical'], a:0, w:'BFS finds the closest leaf first.'},
 {q:'A user saves a change, reloads, and sees the old value. The likely cause?', o:['Their read hit a follower with replication lag','The leader lost the write','The cache is too big','The index is missing'], a:0, w:'Fix with read-your-own-writes: read from the leader briefly after a write.'},
 {q:'Your database can\'t keep up with writes. Will adding read replicas help?', o:['No; every replica must apply every write too','Yes, writes are spread across replicas','Yes, if replication is synchronous','Only with a cache'], a:0, w:'Replicas scale reads. Sharding scales writes.'}
];

CPX[11] = [
 {q:'What rule does every node in a BST follow?', o:['Everything in its left subtree is smaller and its right subtree bigger','Its left child is smaller than its right child','It has exactly two children','Parents are smaller than children'], a:0, w:'The rule covers whole subtrees, not just direct children.'},
 {q:'What does an inorder walk of a BST produce?', o:['The values in sorted order','Level by level order','Reverse sorted order','A random order'], a:0, w:'Left, node, right means smallest to largest.'},
 {q:'Inserting 1, 2, 3, 4, 5 in that order into an empty BST gives what?', o:['A straight line: search becomes O(n)','A perfectly balanced tree','A heap','An error'], a:0, w:'Each value goes right of the last. Self-balancing trees prevent this.'},
 {q:'Your shard key is <code>signup_date</code> by range. What\'s the problem?', o:['All new users hit the newest shard','Queries are too fast','It can\'t be indexed','Shards become read-only'], a:0, w:'A hot spot: one shard takes all the new traffic.'},
 {q:'Which needs sharding rather than replication?', o:['Too many writes for one machine','Too many reads','Surviving a server crash','Serving users in another region'], a:0, w:'Replicas copy every write; only splitting the data spreads writes.'}
];
CPX[12] = [
 {q:'Python\'s <code>heapq</code> is which kind of heap?', o:['Min-heap','Max-heap','Both','Sorted list'], a:0, w:'For a max-heap, push negative values.'},
 {q:'To keep the k largest numbers from a stream, use:', o:['A min-heap of size k','A max-heap of all numbers','A sorted list re-sorted each time','A stack'], a:0, w:'Its top is the smallest kept number, the one to evict. O(n log k).'},
 {q:'In an array-based heap, where are the children of index i?', o:['2i + 1 and 2i + 2','i + 1 and i + 2','i / 2 and i / 2 + 1','2i and 2i − 1'], a:0, w:'And the parent is at (i − 1) // 2.'},
 {q:'During a network partition, a CP system will:', o:['Refuse some requests to avoid wrong answers','Answer everything, maybe with stale data','Shut down completely','Switch to a cache'], a:0, w:'C over A: correct or nothing.'},
 {q:'With N = 3 copies and W = 2, which R guarantees reads see the latest write?', o:['2','1','0','Any value'], a:0, w:'R + W must be greater than N: 2 + 2 > 3.'}
];
CPX[13] = [
 {q:'How is "trie" usually pronounced?', o:['"try"','"tree"','"tray"','"tie"'], a:0, w:'Said "try", to tell it apart from "tree".'},
 {q:'Finding all words with a given prefix in a trie costs how much to reach the prefix node?', o:['O(L), the prefix length','O(n), the number of words','O(log n)','O(1)'], a:0, w:'Walk one node per letter, however many words there are.'},
 {q:'Why do trie nodes need an end-of-word marker?', o:['So "car" isn\'t reported as a word just because "cart" was inserted','To save memory','To sort the words','To allow deletes'], a:0, w:'A path existing doesn\'t mean a word ends there.'},
 {q:'Going from 4 to 5 servers with <code>hash % N</code>, roughly what share of keys move?', o:['About 80%','About 20%','None','All of them exactly'], a:0, w:'A key stays only when h % 4 = h % 5, about 1 in 5.'},
 {q:'What do virtual nodes fix in consistent hashing?', o:['Uneven load when there are few servers on the ring','Slow hashing','Data loss','Encryption'], a:0, w:'Many points per server even out the arcs.'}
];
CPX[14] = [
 {q:'"Merge k sorted linked lists." Best pattern?', o:['Min-heap of the current heads','Sort everything at the end with no structure','Stack','Trie'], a:0, w:'Always pop the smallest head: O(n log k).'},
 {q:'"Return the median of a stream at any time." Best pattern?', o:['Two heaps: a max-heap for the lower half, min-heap for the upper','One sorted list','A trie','BFS'], a:0, w:'The medians sit at the two heap tops.'},
 {q:'Which rate-limiting algorithm allows short bursts but caps the average rate?', o:['Token bucket','Fixed window','Leaky bucket','No limit'], a:0, w:'A full bucket lets a burst through; refills set the long-run rate.'},
 {q:'Why must a distributed rate limiter update its counter atomically?', o:['Two servers could both let the over-limit request through','It\'s faster','Redis requires it','To save memory'], a:0, w:'Read-then-write from two servers races.'},
 {q:'What HTTP status means "slow down, you\'ve hit the limit"?', o:['429','404','500','301'], a:0, w:'429 Too Many Requests, ideally with a Retry-After header.'}
];

CPX[15] = [
 {q:'What\'s the one extra thing graph search needs that tree search didn\'t?', o:['A visited set, because graphs can have cycles','A heap','Sorting the nodes first','Recursion'], a:0, w:'Without it, A → B → A loops forever.'},
 {q:'Shortest path in an unweighted graph: which search?', o:['BFS','DFS','Binary search','Backtracking'], a:0, w:'BFS reaches nodes in order of distance.'},
 {q:'Number of Islands on an R × C grid costs:', o:['O(R × C)','O((R × C)²)','O(R + C)','O(log(R × C))'], a:0, w:'Each cell is visited a constant number of times.'},
 {q:'Why can a queue deliver the same message twice?', o:['A worker can finish but crash before acknowledging','Queues copy every message','Producers always send twice','It\'s a bug that never happens in practice'], a:0, w:'At-least-once delivery, so consumers must be idempotent.'},
 {q:'A message keeps failing after 5 retries. Where should it go?', o:['A dead-letter queue','Back to the front of the queue forever','Deleted silently','To every worker at once'], a:0, w:'Set it aside so it doesn\'t block other work, and alert on it.'}
];
CPX[16] = [
 {q:'In Kahn\'s algorithm, which tasks start in the queue?', o:['Those with in-degree 0: waiting on nothing','Those with the most prerequisites','All of them','A random one'], a:0, w:'Nothing blocks them, so they can go first.'},
 {q:'Kahn\'s algorithm returns fewer items than there are tasks. That means:', o:['There\'s a cycle','The answer is still valid','The graph is a tree','Some tasks are duplicates'], a:0, w:'Tasks in a cycle never reach in-degree 0.'},
 {q:'Queue vs pub/sub topic: who receives one message?', o:['Queue: one worker. Topic: every subscriber','Queue: every worker. Topic: one subscriber','Both: one receiver','Both: every receiver'], a:0, w:'Queues share out jobs; topics announce events.'},
 {q:'"OrderPlaced" is a…', o:['Event: something that happened','Command: something to do','Query','Error'], a:0, w:'Events let new subscribers join without changing the publisher.'},
 {q:'What does the outbox pattern fix?', o:['Saving to the database and publishing an event can half-fail','Slow queries','Duplicate subscribers','Large messages'], a:0, w:'Write the event in the same transaction, then publish from the outbox.'}
];
CPX[17] = [
 {q:'In union-find, how do you tell if a and b are in the same group?', o:['find(a) == find(b)','parent[a] == parent[b]','a == b','size[a] == size[b]'], a:0, w:'Same root, same group. Direct parents can differ.'},
 {q:'union(a, b) finds they already share a root. In an undirected graph, that edge…', o:['Closes a cycle','Is the first edge','Disconnects the graph','Is ignored by Kahn\'s algorithm'], a:0, w:'That\'s how Redundant Connection (684) works.'},
 {q:'What do path compression and union by size give you?', o:['Nearly O(1) per operation','O(n) per operation','Sorted groups','Shortest paths'], a:0, w:'Trees stay almost flat.'},
 {q:'Which is the better REST endpoint for creating an order?', o:['POST /v1/orders','GET /createOrder','POST /v1/createNewOrder','PUT /orders/create'], a:0, w:'Nouns for resources, HTTP verbs for actions.'},
 {q:'Why prefer cursor pagination on a busy feed?', o:['New items don\'t shift pages, and it stays fast deep in the list','It\'s shorter to type','Page numbers are not allowed in REST','It caches better in browsers'], a:0, w:'"20 after id 981" is stable; page 50 isn\'t.'}
];
CPX[18] = [
 {q:'The three steps of backtracking are:', o:['Choose, explore, un-choose','Sort, scan, return','Push, pop, peek','Split, solve, merge'], a:0, w:'Un-choosing lets one path list be reused.'},
 {q:'Why <code>out.append(path[:])</code> instead of <code>out.append(path)</code>?', o:['path keeps changing; you need a snapshot','It\'s faster','path is a tuple','To sort it'], a:0, w:'Otherwise every saved answer is the same list.'},
 {q:'How many subsets does a set of 10 items have?', o:['1,024','100','10','3,628,800'], a:0, w:'2¹⁰ = 1,024. (3,628,800 is 10!, the number of orderings.)'},
 {q:'Why add random jitter to retry backoff?', o:['So many clients don\'t all retry at the same instant','To make retries faster','To hide errors','To change the request'], a:0, w:'Avoids a "thundering herd".'},
 {q:'How does an idempotency key stop a double charge?', o:['The server saves the result by key and returns it on a repeat','It encrypts the card','It makes the request faster','It blocks all retries'], a:0, w:'Same key, same result, no second charge.'}
];
CPX[19] = [
 {q:'Dijkstra always settles which node next?', o:['The unsettled node with the smallest known distance','The node with the most edges','The most recently added node','A random neighbour'], a:0, w:'That\'s why it uses a min-heap.'},
 {q:'Dijkstra fails when the graph has…', o:['Negative edge weights','Cycles','More than 100 nodes','Undirected edges'], a:0, w:'A settled distance could later get shorter. Use Bellman-Ford.'},
 {q:'Dijkstra with a heap costs:', o:['O(E log V)','O(V + E)','O(V²·E)','O(2ⁿ)'], a:0, w:'Each edge may push onto a heap of size up to about V.'},
 {q:'Authentication vs authorization?', o:['Who you are vs what you\'re allowed to do','The same thing','Passwords vs tokens','Login vs logout'], a:0, w:'A logged-in user still can\'t read others\' orders.'},
 {q:'How should passwords be stored?', o:['Hashed with a slow algorithm like bcrypt or Argon2','Encrypted with AES','Hashed with fast SHA-256','In plain text in a private table'], a:0, w:'Slow and salted makes stolen hashes expensive to guess.'}
];
CPX[20] = [
 {q:'The first step for most interval problems is:', o:['Sort by start time','Build a trie','Use a stack','Binary search the ends'], a:0, w:'Then overlaps are always neighbours.'},
 {q:'After sorting, [1, 4] and [3, 6] become:', o:['[1, 6]','[1, 4], [3, 6]','[3, 4]','[1, 3], [4, 6]'], a:0, w:'3 starts before 4 ends, so they merge.'},
 {q:'Meeting Rooms II keeps a min-heap of what?', o:['End times of meetings in progress','Start times','Room numbers','Meeting lengths'], a:0, w:'If the earliest end is before the next start, reuse that room.'},
 {q:'Why watch p99 latency instead of the average?', o:['The average hides the slow tail that some users feel','p99 is always lower','Averages can\'t be computed','p99 counts errors'], a:0, w:'99 fast requests can hide one very slow one.'},
 {q:'Which is NOT one of the four golden signals?', o:['Code coverage','Latency','Errors','Saturation'], a:0, w:'The four: latency, traffic, errors, saturation.'}
];
CPX[21] = [
 {q:'"Cheapest flight route when tickets have different prices." Pattern?', o:['Dijkstra','BFS','Union-find','Two pointers'], a:0, w:'Weighted edges, no negatives.'},
 {q:'"Fewest knight moves between two squares." Pattern?', o:['BFS','Dijkstra','Backtracking','Topological sort'], a:0, w:'Every move costs the same: unweighted.'},
 {q:'News feed: what does fan-out on write mean?', o:['When someone posts, push the post ID into each follower\'s feed','Build the feed when the reader opens the app','Write the post to every database','Send emails to followers'], a:0, w:'Fast reads, expensive writes for big accounts.'},
 {q:'How is the celebrity problem usually handled?', o:['Skip fan-out for huge accounts and merge their posts in at read time','Fan out to all 50 million followers anyway','Ban celebrities','Put them on their own database server'], a:0, w:'A hybrid of push and pull.'},
 {q:'Why store only post IDs in feed lists?', o:['They\'re small, and the post is stored once so edits show everywhere','IDs are encrypted','Redis can\'t store text','To hide posts'], a:0, w:'Millions of feeds share one copy of the post.'}
];

CPX[22] = [
 {q:'What two things make a problem a good fit for DP?', o:['The same smaller question repeats, and the best answer builds from smaller best answers','The input is sorted and has no duplicates','It asks for one path in a graph','It needs a stack'], a:0, w:'Overlapping subproblems and optimal substructure.'},
 {q:'House Robber: <code>dp[i]</code> equals:', o:['max(dp[i−1], dp[i−2] + money[i])','dp[i−1] + money[i]','max(money)','dp[i−2] + dp[i−1]'], a:0, w:'Skip house i, or rob it and skip its neighbour.'},
 {q:'Adding <code>@cache</code> to the naive recursive Climbing Stairs changes the cost from…', o:['O(2ⁿ) to O(n)','O(n) to O(1)','O(n²) to O(n log n)','Nothing changes'], a:0, w:'Each subproblem is computed once.'},
 {q:'Autocomplete: why store the top 5 completions at every trie node?', o:['So each keystroke is just "walk the prefix, read the list"','To save memory','Because tries can\'t be searched','To sort words alphabetically'], a:0, w:'Precompute so reads are instant.'},
 {q:'How is the autocomplete trie usually kept up to date?', o:['Rebuilt offline from search logs every hour or day','Updated on every keystroke','Never updated','Edited by hand'], a:0, w:'Batch updates keep reads fast; slightly stale suggestions are fine.'}
];
CPX[23] = [
 {q:'Coin Change: <code>dp[a]</code> equals:', o:['1 + min(dp[a − c]) over every coin c ≤ a','dp[a − 1] + 1','max(dp[a − c])','a // largest coin'], a:0, w:'Try each coin as the last one used.'},
 {q:'Coins [1, 3, 4], amount 6. Greedy (biggest first) uses how many coins vs the best?', o:['3 vs 2','2 vs 2','2 vs 3','4 vs 2'], a:0, w:'Greedy: 4 + 1 + 1. Best: 3 + 3.'},
 {q:'What does <code>dp[0] = 0</code> mean in Coin Change?', o:['Making amount 0 needs no coins','It\'s impossible to make 0','There are no coins','The answer is 0'], a:0, w:'The base case everything builds on.'},
 {q:'Where should a user\'s uploaded photos live?', o:['Object storage like S3, with the key in the database','In the database as a BLOB','On the app server\'s disk','In Redis'], a:0, w:'Cheap, durable, unlimited; the database keeps metadata.'},
 {q:'What is a pre-signed URL for?', o:['Letting a client upload or download one file directly, for a short time','Encrypting the file','Making URLs shorter','Logging users in'], a:0, w:'The bytes skip your servers.'}
];
CPX[24] = [
 {q:'Unique Paths: routes into a cell =', o:['Routes into the cell above + routes into the cell to the left','The larger of above and left','Row × column','Always 1'], a:0, w:'You can only arrive from above or from the left.'},
 {q:'In Unique Paths II, a cell with an obstacle gets:', o:['0','1','∞','The value above it'], a:0, w:'No route passes through a rock.'},
 {q:'Why can a grid DP often keep just one row?', o:['Each cell needs only the row above and the cell to its left','Grids are always square','Python requires it','Rows never change'], a:0, w:'O(n) memory instead of O(m × n).'},
 {q:'Live notifications, server → client only. Best fit?', o:['Server-Sent Events','Polling every 100 ms','WebSockets are required','Email'], a:0, w:'SSE is simple one-way push over HTTP.'},
 {q:'A message for user B arrives at server 1, but B\'s WebSocket is on server 7. What delivers it?', o:['Pub/sub between connection servers','The load balancer resends it','B polls server 1','It can\'t be delivered'], a:0, w:'Every gateway hears it; the one holding B delivers.'}
];
CPX[25] = [
 {q:'LCS: if <code>a[i−1] == b[j−1]</code>, then <code>dp[i][j]</code> =', o:['dp[i−1][j−1] + 1','max(dp[i−1][j], dp[i][j−1])','dp[i−1][j] + 1','0'], a:0, w:'A match extends the answer for both shorter strings.'},
 {q:'Is "ace" a subsequence of "abcde"?', o:['Yes: same order, letters may be skipped','No: it isn\'t contiguous','Only if sorted','Only in reverse'], a:0, w:'A substring must be contiguous; a subsequence needn\'t be.'},
 {q:'Edit distance allows which three moves?', o:['Insert, delete, replace','Swap, sort, reverse','Push, pop, peek','Copy, paste, undo'], a:0, w:'Each costs 1.'},
 {q:'Chat app: why save a message before acking the sender?', o:['If the server crashed after acking, the message would be lost while the sender thinks it was sent','Acks are slow','The database requires it','To sort messages'], a:0, w:'Durable first, then confirm.'},
 {q:'How does a chat app keep messages in order?', o:['The server assigns an increasing ID per conversation','Each phone\'s clock','Alphabetical order','Message length'], a:0, w:'Client clocks disagree; server IDs don\'t.'}
];
CPX[26] = [
 {q:'What is <code>x ^ x</code>?', o:['0','x','2x','1'], a:0, w:'Every bit matches itself, so XOR gives 0. That\'s why pairs cancel.'},
 {q:'What is <code>6 ^ 3</code>? (110 ^ 011)', o:['5','9','3','2'], a:0, w:'110 ^ 011 = 101 = 5.'},
 {q:'<code>n &amp; (n − 1) == 0</code> (for n &gt; 0) tells you that n is:', o:['A power of two','Odd','Prime','Negative'], a:0, w:'Powers of two have exactly one 1 bit.'},
 {q:'Live ticker: a symbol changes 40 times a second. What do gateways send?', o:['The latest price at most every 250 ms','All 40 changes to every viewer','Nothing until the market closes','One update per hour'], a:0, w:'Coalesce: viewers only need the newest price.'},
 {q:'Why send a snapshot when a client connects?', o:['A quiet symbol might not change for a while, leaving the screen blank','Snapshots are cheaper than updates','To log the user in','To test the connection speed'], a:0, w:'Snapshot, then changes.'}
];
CPX[27] = [
 {q:'In an interview, what should you do before writing any code?', o:['Clarify the problem and state a brute force with its Big-O','Start typing the optimal solution','Ask for the answer','Write tests for every function'], a:0, w:'It shows structure, and the brute force is a safety net.'},
 {q:'Your call to the payment provider times out. What now?', o:['Retry with the same idempotency key, or ask the provider for the status','Charge again with a new key','Mark it failed and refund','Ignore it'], a:0, w:'Never guess an unknown outcome.'},
 {q:'In a double-entry ledger, each entry\'s rows…', o:['Sum to zero: a debit and a matching credit','Are all debits','Are deleted after a day','Store card numbers'], a:0, w:'Money is moved, never created or lost.'},
 {q:'The provider sends the same webhook twice. You should:', o:['Store event IDs and ignore repeats','Process it twice','Reject all webhooks','Refund the customer'], a:0, w:'Webhooks are at-least-once.'},
 {q:'Should your payment system store raw card numbers?', o:['No: use the provider\'s tokens','Yes, encrypted','Yes, in plain text for speed','Only the CVV'], a:0, w:'It keeps you mostly out of PCI scope.'}
];
CPX[28] = [
 {q:'In a two-problem round, how should you budget time?', o:['About 20 minutes for the first, to leave time for the second','Spend as long as needed on the first','Skip the first problem','Split it exactly 50/50 no matter what'], a:0, w:'The second is usually harder and worth more.'},
 {q:'"What if the input doesn\'t fit in memory?" A good answer:', o:['Stream it in chunks, or keep only a size-k heap','Buy more memory','Sort it all first','It can\'t be done'], a:0, w:'Show you can trade memory for passes.'},
 {q:'In a design interview, who should drive the conversation?', o:['You: set the order and check in with the interviewer','The interviewer, always','Nobody; just draw boxes','Whoever speaks first'], a:0, w:'Driving shows seniority.'},
 {q:'Your estimate says 200 writes a second. What does it justify?', o:['One SQL primary is enough for now; no sharding yet','Sharding across 50 machines immediately','A NoSQL database is required','Nothing: estimates don\'t matter'], a:0, w:'Numbers should shape choices.'},
 {q:'Where should you spend the deep dive?', o:['On the hardest part of this particular system','On the load balancer, always','On the font of the UI','Listing every AWS service'], a:0, w:'Depth where it matters.'}
];
CPX[29] = [
 {q:'"Smallest speed that finishes in time." Pattern?', o:['Binary search on the answer','Sliding window','Union-find','Trie'], a:0, w:'Day 6: the check is monotonic, so search the speed.'},
 {q:'"Longest substring with no repeats." Pattern?', o:['Sliding window with a set','DP grid','Heap','Topological sort'], a:0, w:'Day 4.'},
 {q:'"For each day, how long until a warmer day?" Pattern?', o:['Monotonic stack','Binary search','BFS','Backtracking'], a:0, w:'Day 5.'},
 {q:'Roughly how many requests a second is 1 million a day?', o:['About 12','About 1,000','About 100,000','About 1'], a:0, w:'1,000,000 ÷ 86,400 ≈ 12.'},
 {q:'Reads are slow and repeat a lot. First thing to add?', o:['A cache','Sharding','A message queue','A second region'], a:0, w:'Day 5: the cheapest big win for repeat reads.'}
];
CPX[30] = [
 {q:'"Return all valid combinations of k numbers that sum to n." Pattern?', o:['Backtracking','Dijkstra','Sliding window','Heap'], a:0, w:'"List all" means backtracking.'},
 {q:'"Fewest steps from start to end in a maze." Pattern?', o:['BFS','DFS','DP over strings','Union-find'], a:0, w:'Unweighted shortest path.'},
 {q:'"Count the ways to decode a digit string." Pattern?', o:['1D dynamic programming','Two pointers','Trie','Topological sort'], a:0, w:'Day 22: count of ways with overlapping choices.'},
 {q:'Writes outgrow one database. What do you reach for?', o:['Sharding','More read replicas','A CDN','A bigger cache'], a:0, w:'Replicas help reads; only splitting the data spreads writes.'},
 {q:'A request can be retried. What keeps it from happening twice?', o:['An idempotency key','A faster server','A longer timeout','A CDN'], a:0, w:'Day 18.'}
];
