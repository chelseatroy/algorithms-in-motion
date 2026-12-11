// The events in the tree-ring history (history-rings.html). Every fact here is one the book's chapters already
// state and cite; `source` is the link given there. Fields follow Chelsea's How Data Happened rings:
//   chapter: the slice (a problem), keyed by a SLICES entry.  read: the book chapter that tells the story.
//   state / corp / people_pow: who needed the answer (government, a company, people: universities and
//   independent researchers). An event can have two.
const SLICES = [
  // key: slice, part: the book's part (1-based) whose opening page zooms to it, title, three short theme lines
  { key: 'matching', part: 1, read: 'stable-matching', title: 'Matching', theme: ['Interns and hospitals,', 'without the race', 'to ask first'] },
  { key: 'multiplication', part: 2, read: 'divide-and-conquer', title: 'Multiplying', theme: ['Fewer than n² digit', 'multiplications, by', 'splitting in halves'] },
  { key: 'codes', part: 2, read: 'greedy', title: 'Short codes', theme: ['Fewer digits for', 'common letters,', 'from the bottom up'] },
  { key: 'sorting', part: 2, read: 'sorting', title: 'Sorting', theme: ['Pivots, pockets,', 'and the limit on', 'comparing'] },
  { key: 'hashing', part: 3, read: 'hashing', title: 'Hash tables', theme: ['Fast lookups, and', 'attackers who fill', 'one bucket'] },
  { key: 'heaps', part: 3, read: 'heaps', title: 'Priority queues', theme: ['Always knowing', 'the smallest item', 'in O(log n)'] },
  { key: 'search-trees', part: 3, read: 'search-trees', title: 'Search trees', theme: ['Keeping keys in', 'order, and the tree', 'short, even on disc'] },
  { key: 'union-find', part: 3, read: 'union-find', title: 'Grouping', theme: ['Which group is', 'this in? From compilers', 'to percolation'] },
  { key: 'graph-search', part: 4, read: 'graph-search', title: 'Searching graphs', theme: ['Ordering tasks,', 'components, and', 'chains of coauthors'] },
  { key: 'shortest-paths', part: 4, read: 'shortest-paths', title: 'Shortest routes', theme: ['From a 1959 note', 'to the road map', 'of the United States'] },
  { key: 'mst', part: 4, read: 'mst', title: 'Spanning trees', theme: ['Connecting every', 'point with the least', 'total length'] },
  { key: 'network-flow', part: 4, read: 'network-flow', title: 'Network flow', theme: ['How much a network', 'can carry, and where', 'its bottleneck is'] },
  { key: 'linear-programming', part: 5, read: 'linear-programming', title: 'Linear programming', theme: ['The cheapest diet,', 'by hand and then', 'by machine'] },
  { key: 'np', part: 6, read: 'reductions', title: 'Hard problems', theme: ['Which problems are', 'as hard as all', 'the others'] },
  { key: 'strings', part: 7, read: 'strings', title: 'Searching text', theme: ['Finding a pattern', 'without reading', 'any letter twice'] },
];

const RAW_EVENTS = [
  // Multiplying
  { year: '1805', event: 'Splitting a Fourier series to find asteroid orbits', people: 'Carl Friedrich Gauss', place: 'Germany; printed only in his collected works', state: 0, corp: 0, people_pow: 1, chapter: 'multiplication', read: 'fft',
    description: 'The FFT’s even-and-odd splitting, worked out to interpolate asteroid orbits and never published by Gauss himself. Heideman, Johnson and Burrus traced the FFT back to it in 1984.', source: 'https://doi.org/10.1007/BF00348431' },
  { year: '1963', event: 'Detecting Soviet underground tests from outside', people: 'President Kennedy’s Science Advisory Committee, including John Tukey and Richard Garwin', place: 'Washington, D.C.', state: 1, corp: 0, people_pow: 0, chapter: 'multiplication', read: 'fft',
    description: 'A test-ban treaty needed a way to tell underground tests from earthquakes without inspections. Garwin’s idea was seismometers all around the Soviet Union, and transforming their recordings needed far more computing than there was.', source: 'https://ethw.org/Oral-History:James_W._Cooley' },
  { year: '1965', event: 'The fast Fourier transform', people: 'James Cooley and John Tukey; Gordon Sande programmed it at almost the same time', place: 'IBM Research, Yorktown Heights, and Princeton University', state: 1, corp: 1, people_pow: 0, chapter: 'multiplication', read: 'fft',
    description: 'Transforming 8,192 numbers with about 630 times less work. Garwin, at IBM, had Cooley program Tukey’s idea, telling him it was for a helium-3 crystal rather than for detecting nuclear tests.', source: 'https://doi.org/10.1090/S0025-5718-1965-0178586-1' },
  { year: '1890', event: 'A sorting table beside every tabulator', people: 'Herman Hollerith, and the Census Office’s clerks', place: 'U.S. Census Office, Washington, D.C.', state: 1, corp: 0, people_pow: 0, chapter: 'sorting', read: 'sorting',
    description: 'After a punched card was read, the sorting table told the operator which drawer to drop it in: sorting by pockets, with no comparing.', source: 'https://www.census.gov/about/history/bureau-history/census-innovations/technology/hollerith-machine.html' },
  { year: '1955', event: 'Sort first on the units column', people: 'IBM, and the sorter operators the manual never names', place: 'IBM, New York', state: 0, corp: 1, people_pow: 0, chapter: 'sorting', read: 'sorting',
    description: 'The 83 Sorter’s manual: radix sort, one column a pass at 1,000 cards a minute; 20,000 sales cards by six digits take two hours.', source: 'https://ibm1401.computerhistory.org/pictures/IBM_83_Sorter_Manual_of_Operation_222_6639_5.pdf' },
  { year: '1949', event: 'Splitting messages into equally likely groups', people: 'Robert Fano', place: 'Research Laboratory of Electronics, MIT', state: 0, corp: 0, people_pow: 1, chapter: 'codes', read: 'greedy',
    description: 'A report on measuring information, for telegraph, teletype and telemetering: shorter codes for common messages, by splitting top down. Not always the shortest code.', source: 'https://www.cs.nmsu.edu/historical-projects/Projects/18920140825Huffman.pdf' },
  { year: '1952', event: 'Minimum-redundancy codes', people: 'David Huffman, a graduate student in Fano’s class', place: 'MIT', state: 0, corp: 0, people_pow: 1, chapter: 'codes', read: 'greedy',
    description: 'Join the two rarest, again and again: always the fewest digits. The term-paper story is Huffman’s own, told in 1991.', source: 'https://doi.org/10.1109/JRPROC.1952.273898' },
  { year: '1959', event: 'Codes that keep alphabetical order', people: 'E. N. Gilbert and E. F. Moore', place: 'Bell Telephone Laboratories', state: 0, corp: 1, people_pow: 0, chapter: 'codes', read: 'advanced-dp',
    description: 'Short codes whose binary order is the alphabet’s, for sorting and dictionaries on data-processing machines; the best one by a table of runs, in n³ steps.', source: 'https://doi.org/10.1002/j.1538-7305.1959.tb01583.x' },
  { year: '1971', event: 'Optimum binary search trees', people: 'Donald Knuth; T. C. Hu and A. C. Tucker the same year; Frances Yao generalised it in 1980', place: 'Stanford University', state: 0, corp: 0, people_pow: 1, chapter: 'codes', read: 'advanced-dp',
    description: 'The best split only moves right, so try only between the neighbours’ splits: n² instead of n³.', source: 'https://doi.org/10.1007/BF00264289' },
  { year: '1962', event: 'An algorithm for the organization of information', people: 'Georgy Adelson-Velsky and Evgenii Landis', place: 'Soviet Union', state: 0, corp: 0, people_pow: 1, chapter: 'search-trees', read: 'search-trees',
    description: 'Keep every node’s two sides within one level of each other, fixing it with rotations: the AVL tree.', source: 'https://www.mathnet.ru/eng/dan26964' },
  { year: '1970', event: 'B-trees for indexes on disc', people: 'Rudolf Bayer and Edward McCreight', place: 'Boeing Scientific Research Laboratories', state: 0, corp: 1, people_pow: 0, chapter: 'search-trees', read: 'search-trees',
    description: 'An index too big for memory, on a disc that waits 50 ms per read: pages of up to 2k keys that split, so every lookup reads only a few pages.', source: 'https://doi.org/10.21236/AD0712079' },
  { year: '1990', event: 'Skip lists', people: 'William Pugh; Cecilia Aragon and Raimund Seidel’s randomized search trees the year before', place: 'University of Maryland', state: 0, corp: 0, people_pow: 1, chapter: 'search-trees', read: 'advanced-data-structures',
    description: 'Balanced trees were too hard to write, so balance by coin flips instead: a sorted list with extra lanes, as fast as tuned balanced trees.', source: 'https://doi.org/10.1145/78973.78977' },
  { year: '1954', event: 'A 49-city tour, proved shortest', people: 'George Dantzig, Ray Fulkerson and Selmer Johnson; distance table by Bernice Brown', place: 'RAND Corporation, Santa Monica', state: 1, corp: 0, people_pow: 0, chapter: 'np', read: 'np-completeness',
    description: 'One city per state plus Washington, D.C., solved largely by hand, with 25 inequalities as proof that no tour is shorter. They promised only a method that works “sometimes, at least.”', source: 'https://doi.org/10.1287/opre.2.4.393' },
  { year: '1966', event: 'Bounds for multiprocessing anomalies', people: 'Ron Graham; anomalies first noted by P. Richards, questions brought by G. K. Manacher', place: 'Bell Telephone Laboratories', state: 0, corp: 1, people_pow: 0, chapter: 'np', read: 'approximation',
    description: 'More processors can make a job finish later. Any list schedule is still within 2 − 1/m of the best: an early proof that a fast rule is never far from best.', source: 'https://doi.org/10.1002/j.1538-7305.1966.tb01709.x' },
  { year: '1978', event: 'The 3/2 tour, in the Soviet Union', people: 'Anatoliy Serdyukov; Nicos Christofides in 1976 at Carnegie Mellon', place: 'Soviet Union', state: 0, corp: 0, people_pow: 1, chapter: 'np', read: 'approximation',
    description: 'A tour at most 3/2 times the shortest, found twice. Known in the West only by Christofides’ name until recently.', source: 'https://doi.org/10.1016/j.hm.2020.04.003' },
  { year: '1962', event: 'Multiplying with three half-size products', people: 'credited to Anatoly Karatsuba; paper by Andrey Kolmogorov, perhaps with Yuri Ofman', place: 'Moscow State University', state: 0, corp: 0, people_pow: 1, chapter: 'multiplication',
    description: 'Three half-size multiplications instead of four, so multiplying takes fewer than n² steps. Karatsuba said, in 1995, that he found it at Kolmogorov’s 1960 seminar, and that Kolmogorov wrote the 1962 paper under the names Karatsuba and Ofman without telling him.', source: 'https://www.mathnet.ru/eng/dan26729' },

  // Sorting
  { year: '1961', event: 'Quicksort published', people: 'credited to Tony Hoare', place: 'Elliott Brothers, London', state: 0, corp: 1, people_pow: 0, chapter: 'sorting',
    description: 'Published while Hoare was a programmer at Elliott Brothers; the 1962 paper already suggested a random pivot. His story that he thought of it as a student in Moscow in 1959 is his own, told later.', source: 'https://doi.org/10.1093/comjnl/5.1.10' },
  { year: '1991', event: 'A standard qsort stalls on an organ-pipe list', people: 'Allan Wilks; Rick Becker', place: 'Bell Labs, New Jersey', state: 0, corp: 1, people_pow: 0, chapter: 'sorting',
    description: 'A sort that should have taken minutes ran for hours, on the input 1, 2, …, n, n, …, 2, 1. The C library’s qsort had worked for almost twenty years.', source: 'https://doi.org/10.1002/spe.4380231105' },
  { year: '1993', event: 'Engineering a Sort Function', people: 'Jon Bentley; Doug McIlroy', place: 'Bell Labs, New Jersey', state: 0, corp: 1, people_pow: 0, chapter: 'sorting',
    description: 'Their colleagues checked a dozen versions of Unix, found that every qsort could be driven to the same slowdown, and built a better one.', source: 'https://doi.org/10.1002/spe.4380231105' },
  { year: '1999', event: 'A killer adversary for quicksort', people: 'Doug McIlroy', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'sorting',
    description: 'An adversary that decides the values while the sort runs, answering each comparison so every pivot turns out bad.', source: 'https://doi.org/10.1002/(SICI)1097-024X(19990410)29:4%3C341::AID-SPE237%3E3.0.CO;2-R' },

  // Hash tables
  { year: '1977', event: 'Universal hashing defined', people: 'J. Lawrence Carter; Mark Wegman', place: 'IBM, United States', state: 0, corp: 1, people_pow: 0, chapter: 'hashing',
    description: 'Pick a hash function from the family at random, and any two different keys share a bucket with probability at most 1 in m.', source: 'https://doi.org/10.1145/800105.803400' },
  { year: '2003', event: 'Hash flooding knocks out an intrusion detector', people: 'Scott Crosby; Dan Wallach', place: 'Rice University; presented in Washington, D.C.', state: 0, corp: 0, people_pow: 1, chapter: 'hashing',
    description: 'Using less bandwidth than a dial-up modem, they sent the Bro intrusion detector keys that all landed in one bucket. After six minutes it was dropping up to 71% of the traffic it watched.', source: 'https://www.usenix.org/legacy/events/sec03/tech/full_papers/crosby/crosby.pdf' },
  { year: '2011', event: 'The flood still works, almost everywhere', people: 'Alexander Klink; Julian Wälde', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'hashing',
    description: 'Java, PHP, Python and Ruby web servers were all vulnerable: one form full of chosen field names could hold a processor at 100% for hours.', source: 'https://ocert.org/advisories/ocert-2011-003.html' },
  { year: '2012', event: 'Python randomizes its hashes by default', people: 'Python developers', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'hashing',
    description: 'From version 3.3, every time Python starts, string hashes get a fresh random ingredient.', source: 'https://docs.python.org/3/whatsnew/3.3.html' },
  { year: '2014', event: 'Python switches to SipHash', people: 'Python developers', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'hashing',
    description: 'Researchers had shown the old random ingredient could be worked out from outside. A random choice protects you only while it stays secret.', source: 'https://peps.python.org/pep-0456/' },

  // Priority queues
  { year: '1964', event: 'Heapsort, and the heap', people: 'J. W. J. Williams', place: 'England', state: 0, corp: 1, people_pow: 0, chapter: 'heaps',
    description: 'Published as “Algorithm 232: Heapsort.” The heap was invented for sorting, and became the to-do list behind Dijkstra’s and Prim’s algorithms.', source: 'https://doi.org/10.1145/512274.3734138' },

  // Grouping
  { year: '1957', event: 'Percolation', people: 'Simon Broadbent; John Hammersley', place: 'United Kingdom', state: 0, corp: 0, people_pow: 1, chapter: 'union-find',
    description: 'How a fluid finds its way through a random medium, such as “molecules penetrating a porous solid.” Later used to model electrical networks, forest fires and epidemics.', source: 'https://doi.org/10.1017/S0305004100032680' },
  { year: '1964', event: 'Union–find, for a Fortran compiler', people: 'Bernard Galler; Michael Fisher', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'union-find',
    description: 'An EQUIVALENCE declaration says two variables share memory, and the compiler had to work out which whole groups of variables did.', source: 'https://doi.org/10.1145/364099.364331' },
  { year: '1975', event: 'Union–find costs almost nothing per step', people: 'Robert Tarjan', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'union-find',
    description: 'With union by rank and path compression, the cost per operation grows like the inverse Ackermann function: for any real input, a small constant.', source: 'https://doi.org/10.1145/321879.321884' },
  { year: '2000', event: 'Percolation measured in linear time', people: 'Mark Newman; Robert Ziff', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'union-find',
    description: 'Union–find answers “does the water get through yet?” after every square, which let them measure the square grid’s threshold to eight decimal places: 0.59274621.', source: 'https://arxiv.org/abs/cond-mat/0005264' },

  // Searching graphs
  { year: '1962', event: 'Ordering a PERT network of 30,000 activities', people: 'A. B. Kahn', place: 'Westinghouse Electric, Baltimore', state: 0, corp: 1, people_pow: 0, chapter: 'graph-search',
    description: 'Projects were planned as networks of tasks. Kahn’s procedure put 30,000 of them in an order that respects every “before,” in under an hour on an IBM 7090.', source: 'https://doi.org/10.1145/368996.369025' },
  { year: '1969', event: 'The Erdős number first appears in print', people: 'Casper Goffman', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'graph-search',
    description: 'The fewest links in a chain of coauthors from Paul Erdős to you: a shortest path, for fun and to study how mathematicians work together.', source: 'https://sites.google.com/oakland.edu/grossman/home/the-erdoes-number-project/facts-about-erdoes-numbers-and-the-collaboration-graph' },
  { year: '1972', event: 'Depth-first search and linear graph algorithms', people: 'Robert Tarjan', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'graph-search',
    description: 'Discovery and finish times, nested like parentheses, turned an old way of escaping mazes into linear-time algorithms for graph structure.', source: 'https://doi.org/10.1137/0201010' },
  { year: '1981', event: 'Strong components in two passes', people: 'Micha Sharir', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'graph-search',
    description: 'Two depth-first searches, the second on the reversed graph, find every strongly connected component. Applied to data flow analysis in compilers.', source: 'https://doi.org/10.1016/0898-1221(81)90008-0' },

  // Shortest routes
  { year: '1957', event: 'Shortest routes in a report for the US Army', people: 'M. Leyzorek; R. S. Gray; A. A. Johnson; W. C. Ladew; S. R. Meaker Jr.; R. M. Petry; R. N. Seitz', place: 'Case Institute of Technology, Cleveland', state: 1, corp: 0, people_pow: 0, chapter: 'shortest-paths',
    description: 'For the Combat Development Department of the Army Electronic Proving Ground: a method equivalent to Dijkstra’s, two years before his paper. Several people found such methods independently.', source: 'https://ems.press/books/dms/251/4930' },
  { year: '1959', event: 'A note on two problems in connexion with graphs', people: 'Edsger Dijkstra', place: 'Netherlands', state: 0, corp: 0, people_pow: 1, chapter: 'shortest-paths',
    description: 'Grow outward from the start, finishing one place at a time: always the closest place reached but not yet finished.', source: 'https://doi.org/10.1007/BF01386390' },
  { year: '2006', event: 'Shortest paths on the whole US road map', people: 'DIMACS Implementation Challenge', place: 'Rutgers University, New Jersey', state: 0, corp: 0, people_pow: 1, chapter: 'shortest-paths', read: 'heaps',
    description: 'A contest with no prizes, to learn how fast algorithms really are. One test map had 23,947,347 intersections. With a plain to-do list one search takes about a week; with a heap, about three seconds.', source: 'http://web.archive.org/web/2021/http://www.dis.uniroma1.it/challenge9/' },

  // Spanning trees
  { year: '1926', event: 'On a minimal problem', people: 'Otakar Borůvka', place: 'Moravia, Czechoslovakia', state: 0, corp: 0, people_pow: 1, chapter: 'mst',
    description: 'The earliest paper on the problem that Prim’s and Kruskal’s papers cite. Kruskal called it “an obscure Czech paper.”', source: 'https://archive.org/details/bstj36-6-1389' },
  { year: '1956', event: 'The shortest spanning subtree', people: 'Joseph Kruskal', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'mst',
    description: 'Take the shortest link that doesn’t close a loop, and repeat.', source: 'https://doi.org/10.1090/S0002-9939-1956-0078686-7' },
  { year: '1957', event: 'Shortest connection networks', people: 'R. C. Prim', place: 'Bell System, United States', state: 0, corp: 1, people_pow: 0, chapter: 'mst',
    description: 'For planning communication networks and the rate structure of Bell System leased lines: connect Washington and the 48 state capitals with the least total length.', source: 'https://doi.org/10.1002/j.1538-7305.1957.tb01515.x' },

  // Network flow
  { year: '1955', event: 'A secret report on Soviet rail capacity', people: 'T. E. Harris; F. S. Ross', place: 'RAND Corporation, for the US Air Force', state: 1, corp: 0, people_pow: 0, chapter: 'network-flow',
    description: 'If bombers were to cut the railways of the western Soviet Union and Eastern Europe, where should they cut? A 44-point model, a flow of 163,000 tons a day, and next to it “the bottleneck.”', source: 'https://doi.org/10.1007/s101070100259' },
  { year: '1956', event: 'Maximal flow through a network', people: 'L. R. Ford; D. R. Fulkerson', place: 'RAND Corporation', state: 1, corp: 0, people_pow: 0, chapter: 'network-flow',
    description: 'They had the problem from Harris, and proved that such a bottleneck always exists: the most a network can carry equals its smallest cut.', source: 'https://doi.org/10.4153/CJM-1956-045-5' },
  { year: '1972', event: 'Shortest augmenting paths', people: 'Jack Edmonds; Richard Karp', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'network-flow',
    description: 'Push flow along the path with the fewest links each time, and the method’s running time no longer depends on the capacities.', source: 'https://doi.org/10.1145/321694.321699' },
  { year: '1999', event: 'The rail report is declassified', people: 'Alexander Schrijver; the Pentagon', place: 'United States', state: 1, corp: 0, people_pow: 1, chapter: 'network-flow',
    description: 'Declassified on 21 May 1999, after a historian of the problem asked the Pentagon for it.', source: 'https://doi.org/10.1007/s101070100259' },

  // Linear programming
  { year: '1945', event: 'The Cost of Subsistence', people: 'George Stigler', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'linear-programming',
    description: 'What is the least a person could spend on food in a year and still be properly fed? 77 foods, nine allowances, and $39.93, worked toward by hand.', source: 'https://doi.org/10.2307/1231810' },
  { year: '1947', event: 'The diet problem solved by hand', people: 'Jack Laderman and nine clerks, unnamed', place: 'National Bureau of Standards', state: 1, corp: 0, people_pow: 0, chapter: 'linear-programming',
    description: 'A test of Dantzig’s new simplex method, “the first large-scale computation in this field.” Nine clerks did the arithmetic on hand-operated desk calculators, about 120 days of work. Their names aren’t in the record.', source: 'https://www.rand.org/pubs/reports/R366.html' },
  { year: '1953', event: 'The diet problem in 12 minutes', people: 'RAND', place: 'RAND Corporation', state: 1, corp: 0, people_pow: 0, chapter: 'linear-programming',
    description: 'An IBM 701 running RAND’s simplex code solved Stigler’s problem in 12 minutes and 24 steps, printing out every one.', source: 'https://www.rand.org/pubs/reports/R366.html' },
  { year: '1960', event: 'Branch and bound, by hand', people: 'Ailsa Land and Alison Doig', place: 'London School of Economics, for British Petroleum', state: 0, corp: 1, people_pow: 1, chapter: 'linear-programming', read: 'advanced-lp',
    description: 'BP’s refinery model needed some answers in whole numbers. With no computer at LSE, Land and Doig built a general method instead, solved a linear program at every step on desk calculators, and published under their initials so as not to be identified as women.', source: 'https://doi.org/10.2307/1910129' },

  // Matching
  { year: '1944', event: 'Internships two years ahead', people: 'US hospitals and medical students', place: 'United States', state: 0, corp: 1, people_pow: 0, chapter: 'matching', read: 'stable-matching',
    description: 'With more internships than graduates, hospitals competed by asking first. By 1944 students were arranging internships two years before graduating.', source: 'https://web.stanford.edu/~alroth/jama.html' },
  { year: '1949', event: 'Twelve hours is too long', people: 'Association of American Medical Colleges, American Hospital Association', place: 'United States', state: 0, corp: 1, people_pow: 0, chapter: 'matching', read: 'stable-matching',
    description: 'The schools proposed telegrammed offers at 12:01 a.m. on November 15, answers by noon. The hospitals’ association turned down even that twelve-hour wait as too long.', source: 'https://doi.org/10.1086/261272' },
  { year: '1952', event: 'The intern match', people: 'Proposed in reports by Mullin and by Mullin and Stalnaker; its designers otherwise unrecorded', place: 'United States', state: 0, corp: 1, people_pow: 0, chapter: 'matching', read: 'stable-matching',
    description: 'Students and hospitals sent rankings to a central office instead of racing. Used voluntarily for 1951–52 internships; over 95% took part. Its method favored the hospitals.', source: 'https://doi.org/10.1086/261272' },
  { year: '1962', event: 'College Admissions and the Stability of Marriage', people: 'David Gale and Lloyd Shapley', place: 'Brown University and the RAND Corporation', state: 1, corp: 0, people_pow: 1, chapter: 'matching', read: 'stable-matching',
    description: 'Proposals and held offers always find a stable matching, the best one for the side that proposes.', source: 'https://doi.org/10.1080/00029890.1962.11989827' },
  { year: '1984', event: 'The match was stable all along', people: 'Alvin Roth', place: 'United States', state: 0, corp: 0, people_pow: 1, chapter: 'matching', read: 'stable-matching',
    description: 'Roth showed that the medical match produced stable matchings, by a method largely based on the hospital-proposing version.', source: 'https://doi.org/10.1086/261272' },

  // Hard problems
  { year: '1971', event: 'Cook’s theorem', people: 'Stephen Cook', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'np',
    description: 'Every problem whose answers can be checked quickly reduces to satisfiability: the root of the family tree of hard problems.', source: 'https://doi.org/10.1145/800157.805047' },
  { year: '1972', event: 'Karp’s 21 problems', people: 'Richard Karp', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'np',
    description: 'One paper showed 21 well-known problems are NP-complete, each by a reduction from one already in the tree.', source: 'https://doi.org/10.1007/978-1-4684-2001-2_9' },

  // Searching text
  { year: '1977', event: 'Knuth–Morris–Pratt', people: 'Donald Knuth; James Morris; Vaughan Pratt', place: '', state: 0, corp: 0, people_pow: 1, chapter: 'strings',
    description: 'After a mismatch, how far to shift depends only on the pattern, so it can be worked out in advance and no text letter is read twice.', source: 'https://doi.org/10.1137/0206024' },
  { year: '1975', event: 'Searching a library’s citation index', people: 'Alfred Aho; Margaret Corasick', place: 'Bell Labs, New Jersey', state: 0, corp: 1, people_pow: 0, chapter: 'strings',
    description: 'Bibliographers at the Bell Labs technical libraries searched 150,000 citations for combinations of keywords. Matching every keyword in one pass cut a 24-keyword search from 1.27 hours of computer time to 0.21.', source: 'https://doi.org/10.1145/360825.360855' },
];

// Arrows. Inside a slice: one improvement building on another. Across slices: an idea from one problem
// unlocking another. fromEvent / toEvent match the start of an event's title.
const CONNECTIONS = [
  { fromYear: '1961', fromEvent: 'Quicksort published', toYear: '1991', toEvent: 'A standard qsort', type: 'builds_on', note: 'The C library’s qsort was a quicksort with a fixed pivot rule.' },
  { fromYear: '1991', fromEvent: 'A standard qsort', toYear: '1993', toEvent: 'Engineering', type: 'provokes', note: 'The stalled sort sent Bentley and McIlroy looking for a better one.' },
  { fromYear: '1993', fromEvent: 'Engineering', toYear: '1999', toEvent: 'A killer', type: 'builds_on', note: 'Every fixed pivot rule has an input that defeats it; McIlroy showed how to build one for any of them.' },
  { fromYear: '2003', fromEvent: 'Hash flooding', toYear: '2011', toEvent: 'The flood', type: 'builds_on', note: 'The advisory called the 2011 attack “practically identical” to the one from 2003.' },
  { fromYear: '2011', fromEvent: 'The flood', toYear: '2012', toEvent: 'Python randomizes', type: 'provokes', note: 'The languages answered by picking their hash at random each time they start.' },
  { fromYear: '1977', fromEvent: 'Universal', toYear: '2012', toEvent: 'Python randomizes', type: 'anticipates', note: 'Picking the hash function at random is the defense Carter and Wegman’s idea describes.' },
  { fromYear: '2012', fromEvent: 'Python randomizes', toYear: '2014', toEvent: 'Python switches', type: 'builds_on', note: 'The random ingredient could be worked out from outside, so Python replaced the whole function.' },
  { fromYear: '1957', fromEvent: 'Percolation', toYear: '2000', toEvent: 'Percolation measured', type: 'builds_on', note: 'Newman and Ziff measured the threshold that Broadbent and Hammersley’s question asks for.' },
  { fromYear: '1964', fromEvent: 'Union–find, for', toYear: '1975', toEvent: 'Union–find costs', type: 'builds_on', note: 'Tarjan worked out what the structure really costs.' },
  { fromYear: '1975', fromEvent: 'Union–find costs', toYear: '2000', toEvent: 'Percolation measured', type: 'enables', note: 'Weighted union–find with path compression is what makes their method linear.' },
  { fromYear: '1957', fromEvent: 'Shortest routes in', toYear: '1959', toEvent: 'A note on two', type: 'anticipates', note: 'An equivalent method, found independently, two years before Dijkstra’s paper.' },
  { fromYear: '1959', fromEvent: 'A note on two', toYear: '2006', toEvent: 'Shortest paths on', type: 'builds_on', note: 'The classic way to find shortest routes, run on 24 million intersections.' },
  { fromYear: '1964', fromEvent: 'Heapsort', toYear: '2006', toEvent: 'Shortest paths on', type: 'enables', note: 'With a heap as its to-do list, Dijkstra’s algorithm takes seconds on the map instead of a week.' },
  { fromYear: '1926', fromEvent: 'On a minimal', toYear: '1956', toEvent: 'The shortest spanning', type: 'competes', note: 'Kruskal knew Borůvka’s paper and called its construction inferior to his own.' },
  { fromYear: '1956', fromEvent: 'The shortest spanning', toYear: '1957', toEvent: 'Shortest connection', type: 'builds_on', note: 'Prim’s paper cites Kruskal’s.' },
  { fromYear: '1955', fromEvent: 'A secret report', toYear: '1956', toEvent: 'Maximal flow', type: 'provokes', note: 'Ford and Fulkerson had the problem from Harris.' },
  { fromYear: '1956', fromEvent: 'Maximal flow', toYear: '1972', toEvent: 'Shortest augmenting', type: 'builds_on', note: 'Edmonds and Karp chose which augmenting path to push along, and bounded the time.' },
  { fromYear: '1955', fromEvent: 'A secret report', toYear: '1999', toEvent: 'The rail report', type: 'other', note: 'The report stayed secret for 44 years.' },
  { fromYear: '1945', fromEvent: 'The Cost of', toYear: '1947', toEvent: 'The diet problem solved', type: 'builds_on', note: 'Laderman took on Stigler’s problem as a test of the simplex method.' },
  { fromYear: '1947', fromEvent: 'The diet problem solved', toYear: '1953', toEvent: 'The diet problem in', type: 'builds_on', note: 'The same problem, by machine: 120 man-days became 12 minutes.' },
  { fromYear: '1947', fromEvent: 'The diet problem solved', toYear: '1960', toEvent: 'Branch and bound', type: 'builds_on', note: 'Land and Doig ran the simplex method again and again, one linear program per box, also on desk calculators.' },
  { fromYear: '1944', fromEvent: 'Internships two years', toYear: '1949', toEvent: 'Twelve hours', type: 'builds_on', note: 'Stopping early offers started a race to answer fast.' },
  { fromYear: '1949', fromEvent: 'Twelve hours', toYear: '1952', toEvent: 'The intern match', type: 'provokes', note: 'The scramble over deadlines led to a central clearinghouse.' },
  { fromYear: '1952', fromEvent: 'The intern match', toYear: '1984', toEvent: 'The match was stable', type: 'builds_on', note: 'Roth studied the match’s method.' },
  { fromYear: '1805', fromEvent: 'Splitting a Fourier', toYear: '1965', toEvent: 'The fast Fourier', type: 'anticipates', note: 'The same splitting, 160 years earlier, found only after the FFT was famous.' },
  { fromYear: '1963', fromEvent: 'Detecting Soviet', toYear: '1965', toEvent: 'The fast Fourier', type: 'provokes', note: 'Garwin had Cooley program Tukey’s idea for the seismometer recordings.' },
  { fromYear: '1890', fromEvent: 'A sorting table', toYear: '1955', toEvent: 'Sort first on', type: 'builds_on', note: 'From drawers chosen by a card’s holes to a machine that drops cards in pockets by one column.' },
  { fromYear: '1949', fromEvent: 'Splitting messages', toYear: '1952', toEvent: 'Minimum-redundancy', type: 'provokes', note: 'Fano’s top-down splitting wasn’t always shortest; Huffman built the tree bottom up.' },
  { fromYear: '1952', fromEvent: 'Minimum-redundancy', toYear: '1959', toEvent: 'Codes that keep', type: 'builds_on', note: 'Huffman’s codes, with the letters kept in order.' },
  { fromYear: '1959', fromEvent: 'Codes that keep', toYear: '1971', toEvent: 'Optimum binary search', type: 'builds_on', note: 'The same table of runs, with Knuth’s fence: n² instead of n³.' },
  { fromYear: '1962', fromEvent: 'An algorithm for the organization', toYear: '1970', toEvent: 'B-trees for indexes', type: 'builds_on', note: 'Bayer and McCreight cite AVL trees among the balanced trees before theirs.' },
  { fromYear: '1962', fromEvent: 'An algorithm for the organization', toYear: '1990', toEvent: 'Skip lists', type: 'competes', note: 'Pugh timed skip lists against AVL trees: as fast, and much easier to write.' },
  { fromYear: '1954', fromEvent: 'A 49-city tour', toYear: '1972', toEvent: 'Karp’s 21', type: 'other', note: 'Karp’s list explains why the 1954 method could only promise “sometimes”: a method fast for every tour question would be fast for all of NP.' },
  { fromYear: '1962', fromEvent: 'College Admissions', toYear: '1984', toEvent: 'The match was stable', type: 'builds_on', note: 'Roth found the match was largely Gale and Shapley’s algorithm, hospitals proposing.' },
  { fromYear: '1971', fromEvent: 'Cook', toYear: '1972', toEvent: 'Karp', type: 'builds_on', note: 'Karp’s reductions grow the tree from Cook’s root.' },
];
