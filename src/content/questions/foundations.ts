import type { Question } from "../types";
import { mcq, multi, num } from "./helpers";

const S = {
  pat: "Pattern recognition and rule discovery",
  log: "Logical reasoning puzzles",
  prog: "Basic programming constructs",
  fn: "Functions",
  poly: "Roots and properties of polynomials, quadratic equations",
  ser: "Arithmetic and geometric series; summations",
  ineq: "Common inequalities (AM-GM, Jensen)",
  prob: "Independent and dependent events",
  bayes: "Applications of Bayes' theorem",
  desc: "Mean, median, mode, variance, percentile",
  indep: "Independent variables",
  corr: "Correlation and causation",
  mat: "Matrix addition, multiplication and inverse",
  sys: "Solving systems of linear equations",
  lp: "Linear optimization with constraints",
  ext: "Maxima and minima in simple scenarios",
  base: "Base-n coding",
  struct: "Tabular data, hierarchies, entity-relationship graphs",
  chart: "Interpreting bar graphs, histograms, pie charts, scatter plots",
  insight: "Drawing insights and identifying trends",
};

export const FOUNDATION_QUESTIONS: Question[] = [
  // ---------------- patterns ----------------
  mcq("pat-01", "patterns", S.pat, 1, "What comes next: 2, 6, 12, 20, 30, ?", ["40", "42", "44", "36"], 1, {
    hint: "Look at the differences between consecutive terms.",
    explanation:
      "The differences are 4, 6, 8, 10, so the next difference is 12 and the next term is 42. Equivalently the n-th term is $n(n+1)$: $6 \\times 7 = 42$.",
  }),
  num("pat-02", "patterns", S.pat, 1, "Each term is the sum of the two before it: 1, 1, 2, 3, 5, 8, ... What is the 12th term?", 144, 0, {
    hint: "Keep adding the last two terms. Count carefully.",
    explanation: "Continuing: 13, 21, 34, 55, 89, 144. The 12th term is 144.",
  }),
  mcq("pat-03", "patterns", S.pat, 2, "A machine turns 3 into 10, 5 into 26 and 7 into 50. Following the same rule, what does it turn 10 into?", ["91", "100", "101", "111"], 2, {
    hint: "Compare each output with the square of its input.",
    explanation: "Each output is one more than the square of the input: $3^2+1=10$, $5^2+1=26$, $7^2+1=50$. So $10^2+1=101$.",
  }),
  mcq(
    "pat-04",
    "patterns",
    S.pat,
    2,
    'In an invented language: "kal bo" means "red ball", "kal tim" means "red hat" and "sen tim" means "blue hat". How do you say "blue ball"?',
    ["bo sen", "sen bo", "tim bo", "sen kal"],
    1,
    {
      hint: "Find which word is shared between phrases that share an English word.",
      explanation:
        '"kal" appears with both red phrases, so kal = red. Then bo = ball and tim = hat. "sen tim" is blue hat, so sen = blue. The colour comes first, giving "sen bo".',
    },
  ),
  num("pat-05", "patterns", S.pat, 2, "What comes next: 3, 7, 15, 31, 63, ?", 127, 0, {
    hint: "Each term relates to the previous by a simple doubling operation.",
    explanation: "Each term is twice the previous plus one ($2 \\times 63 + 1 = 127$). Equivalently the terms are $2^{n+1} - 1$.",
  }),
  num(
    "pat-06",
    "patterns",
    S.pat,
    3,
    "Each row of a grid follows the same rule. Row 1: 3, 4, 9. Row 2: 5, 2, 5. Row 3: 6, 7, ?. What is the missing number?",
    36,
    0,
    {
      hint: "Try combining the first two numbers by multiplication, then adjust.",
      explanation: "Third = first times second minus first: $3\\cdot4-3=9$, $5\\cdot2-5=5$, so $6\\cdot7-6=36$.",
    },
  ),
  // ---------------- logic ----------------
  mcq("log-01", "logic", S.log, 1, "All bloops are razzies. All razzies are lazzies. Which statement must be true?", [
    "All lazzies are bloops",
    "All bloops are lazzies",
    "Some razzies are not bloops",
    "No lazzy is a bloop",
  ], 1, {
    hint: "Draw nested circles.",
    explanation: "Bloops sit inside razzies, which sit inside lazzies, so every bloop is a lazzy. The other statements might be true but are not forced.",
  }),
  mcq("log-02", "logic", S.log, 2, 'Knights always tell the truth and knaves always lie. A says "B is a knave." B says "A and I are the same type." What are they?', [
    "Both knights",
    "A is a knight, B is a knave",
    "A is a knave, B is a knight",
    "Both knaves",
  ], 1, {
    hint: "Assume A is a knight and check for a contradiction. Then assume A is a knave.",
    explanation:
      "If A is a knight, B is a knave, and B's claim (same type) is false, which fits a knave. If A were a knave, B would be a knight, but then B's claim that they are the same type would be false, contradicting B being a knight. So A is a knight and B is a knave.",
  }),
  num("log-03", "logic", S.log, 2, "How many three-digit numbers have all three digits different?", 648, 0, {
    hint: "Count choices for the hundreds digit first. It cannot be zero.",
    explanation: "Hundreds: 9 choices (1 to 9). Tens: 9 (any digit except the first). Units: 8. Total $9 \\times 9 \\times 8 = 648$.",
  }),
  mcq("log-04", "logic", S.log, 1, "Amit is taller than Bina. Chetan is shorter than Bina. Dev is taller than Amit. Who is the second tallest?", ["Dev", "Amit", "Bina", "Chetan"], 1, {
    hint: "Write the people in a single line from tallest to shortest.",
    explanation: "Dev > Amit > Bina > Chetan, so Amit is second.",
  }),
  num(
    "log-05",
    "logic",
    S.log,
    3,
    "A drawer holds 10 black, 8 white and 6 grey socks. In the dark, what is the minimum number you must take to be certain of having two black socks?",
    16,
    0,
    {
      hint: "Imagine the worst possible luck before the black socks appear.",
      explanation: "In the worst case you first draw all 8 white and 6 grey socks (14). The next 2 must be black, so 16 guarantees two black socks.",
    },
  ),
  mcq("log-06", "logic", S.log, 2, '"If it rains, the ground is wet." Which statement is logically equivalent?', [
    "If the ground is wet, it rained.",
    "If it does not rain, the ground is not wet.",
    "If the ground is not wet, it did not rain.",
    "It rains if and only if the ground is wet.",
  ], 2, {
    hint: "Equivalent forms swap and negate both parts.",
    explanation: "The contrapositive (not Q implies not P) always has the same truth value as P implies Q. The first option is the converse and the second is the inverse; neither is equivalent.",
  }),
  // ---------------- programming ----------------
  num("prog-01", "programming", S.prog, 1, "x = 5\ny = 3\nx = x + y\ny = x - y\nx = x - y\nWhat is the value of 10*x + y after these lines run?", 35, 0, {
    hint: "Track x and y in a two-column table after each line.",
    explanation: "After line 3, x = 8. Line 4: y = 8 - 3 = 5. Line 5: x = 8 - 5 = 3. The values have been swapped, so 10*3 + 5 = 35.",
  }),
  num("prog-02", "programming", S.prog, 1, "s = 0\nfor i from 1 to 10:\n    if i % 3 == 0:\n        s = s + i\nWhat is s at the end?", 18, 0, {
    hint: "Which values of i between 1 and 10 are divisible by 3?",
    explanation: "Only 3, 6 and 9 pass the test, so s = 3 + 6 + 9 = 18.",
  }),
  num("prog-03", "programming", S.prog, 2, "c = 0\nfor i from 1 to 4:\n    for j from i to 4:\n        c = c + 1\nWhat is c at the end?", 10, 0, {
    hint: "Count how many times the inner loop runs for each i.",
    explanation: "For i = 1, 2, 3, 4 the inner loop runs 4, 3, 2, 1 times. Total 10.",
  }),
  mcq("prog-04", "programming", S.prog, 1, "x = 17\nif x % 2 == 0:\n    y = x / 2\nelse if x % 3 == 0:\n    y = x / 3\nelse:\n    y = 3*x + 1\nWhat is y?", ["8.5", "52", "51", "17"], 1, {
    hint: "Check each condition in order and stop at the first true one.",
    explanation: "17 is odd and not divisible by 3, so the else branch runs: y = 3*17 + 1 = 52.",
  }),
  num("prog-05", "programming", S.prog, 2, "a = 0\nb = 1\nfor k from 1 to 6:\n    t = a + b\n    a = b\n    b = t\nWhat is a at the end?", 8, 0, {
    hint: "Write out (a, b) after each pass of the loop.",
    explanation: "(a, b) goes (1,1), (1,2), (2,3), (3,5), (5,8), (8,13). After 6 passes a = 8.",
  }),
  num("prog-06", "programming", S.prog, 2, "n = 100\ncount = 0\nwhile n > 1:\n    n = n // 2   (integer division)\n    count = count + 1\nWhat is count at the end?", 6, 0, {
    hint: "Halve and round down repeatedly until you reach 1.",
    explanation: "100, 50, 25, 12, 6, 3, 1. Six halvings reach 1, so count = 6.",
  }),
  // ---------------- functions ----------------
  num("fn-01", "functions", S.fn, 1, "Let $f(x) = 2x + 3$ and $g(x) = x^2$. What is $f(g(3))$?", 21, 0, {
    hint: "Evaluate the inner function first.",
    explanation: "$g(3) = 9$, then $f(9) = 2 \\cdot 9 + 3 = 21$.",
  }),
  num("fn-02", "functions", S.fn, 1, "If $f(x) = 3x - 1$, what is $f^{-1}(11)$?", 4, 0, {
    hint: "Find x such that f(x) = 11.",
    explanation: "Solve $3x - 1 = 11$: $x = 4$.",
  }),
  mcq("fn-03", "functions", S.fn, 2, "What is the largest real domain of $f(x) = \\dfrac{\\sqrt{x-2}}{x-5}$?", [
    "$x \\ge 2$",
    "$x > 2$, $x \\ne 5$",
    "$x \\ge 2$, $x \\ne 5$",
    "$x \\ne 5$",
  ], 2, {
    hint: "Two restrictions: the square root and the denominator.",
    explanation: "The root needs $x - 2 \\ge 0$, so $x \\ge 2$ (x = 2 is allowed, giving 0). The denominator needs $x \\ne 5$.",
  }),
  mcq("fn-04", "functions", S.fn, 2, "How is the graph of $y = f(x - 3) + 2$ related to the graph of $y = f(x)$?", [
    "Shifted 3 left and 2 up",
    "Shifted 3 right and 2 up",
    "Shifted 3 right and 2 down",
    "Shifted 2 right and 3 up",
  ], 1, {
    hint: "Where does the new graph take the value f(0)?",
    explanation: "Replacing x with x - 3 moves the graph 3 units right (the old point at x = 0 now sits at x = 3). Adding 2 outside moves it up by 2.",
  }),
  num("fn-05", "functions", S.fn, 3, "If $f(x + 1) = x^2 + 3x + 2$ for all x, what is $f(4)$?", 20, 0, {
    hint: "Which x makes x + 1 = 4?",
    explanation: "Put x = 3: $f(4) = 9 + 9 + 2 = 20$. In general $f(u) = u^2 + u$.",
  }),
  mcq("fn-06", "functions", S.fn, 2, "Which of these relations does NOT define y as a function of x over the real numbers?", [
    "$y = x^3$",
    "$y = |x|$",
    "$x^2 + y^2 = 1$",
    "$y = 2^x$",
  ], 2, {
    hint: "A function gives exactly one output per input.",
    explanation: "For x = 0, the circle $x^2 + y^2 = 1$ gives y = 1 and y = -1, two outputs for one input.",
  }),
  // ---------------- polynomials ----------------
  num("poly-01", "polynomials", S.poly, 1, "What is the larger root of $x^2 - 7x + 10 = 0$?", 5, 0, {
    hint: "Find two numbers that multiply to 10 and add to 7.",
    explanation: "$x^2 - 7x + 10 = (x - 2)(x - 5)$, so the roots are 2 and 5.",
  }),
  num("poly-02", "polynomials", S.poly, 2, "If $\\alpha$ and $\\beta$ are the roots of $x^2 - 5x + 3 = 0$, what is $\\alpha^2 + \\beta^2$?", 19, 0, {
    hint: "Use $\\alpha^2 + \\beta^2 = (\\alpha+\\beta)^2 - 2\\alpha\\beta$.",
    explanation: "By Vieta, $\\alpha + \\beta = 5$ and $\\alpha\\beta = 3$. So $25 - 6 = 19$.",
  }),
  mcq("poly-03", "polynomials", S.poly, 2, "For which values of k does $x^2 + kx + 9 = 0$ have two equal roots?", ["k = 3 only", "k = 6 only", "k = 6 or k = -6", "k = 9 or k = -9"], 2, {
    hint: "Equal roots mean the discriminant is zero.",
    explanation: "$k^2 - 4 \\cdot 9 = 0$ gives $k^2 = 36$, so $k = \\pm 6$.",
  }),
  num("poly-04", "polynomials", S.poly, 2, "What is the remainder when $x^3 - 2x^2 + 4x - 5$ is divided by $x - 2$?", 3, 0, {
    hint: "Remainder theorem: evaluate at the root of the divisor.",
    explanation: "$p(2) = 8 - 8 + 8 - 5 = 3$.",
  }),
  num("poly-05", "polynomials", S.poly, 3, "Let $a, b, c$ be the roots of $x^3 - 6x^2 + 11x - 6 = 0$. Find $a^2 + b^2 + c^2$.", 14, 0, {
    hint: "Square the sum of roots and subtract twice the sum of pairwise products.",
    explanation: "Vieta: $a+b+c = 6$, $ab+bc+ca = 11$. So $36 - 22 = 14$. (The roots are 1, 2, 3 and indeed $1 + 4 + 9 = 14$.)",
  }),
  mcq("poly-06", "polynomials", S.poly, 3, "For the roots $\\alpha, \\beta$ of $2x^2 - 3x - 5 = 0$, what is $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta}$?", ["$-3/5$", "$3/5$", "$-5/3$", "$3/2$"], 0, {
    hint: "Combine into one fraction: (alpha + beta) / (alpha beta).",
    explanation: "Sum $= 3/2$, product $= -5/2$. Ratio $= (3/2)/(-5/2) = -3/5$.",
  }),
  // ---------------- series ----------------
  num("ser-01", "series", S.ser, 1, "What is $1 + 2 + 3 + \\dots + 100$?", 5050, 0, {
    hint: "Pair the first and last terms.",
    explanation: "$\\frac{n(n+1)}{2} = \\frac{100 \\cdot 101}{2} = 5050$.",
  }),
  num("ser-02", "series", S.ser, 1, "An arithmetic sequence starts at 5 with common difference 4. What is its 20th term?", 81, 0, {
    hint: "$a_n = a_1 + (n-1)d$.",
    explanation: "$5 + 19 \\cdot 4 = 81$.",
  }),
  num("ser-03", "series", S.ser, 2, "What is the sum of the first 8 terms of $3, 6, 12, 24, \\dots$?", 765, 0, {
    hint: "Geometric sum: $a\\frac{r^n - 1}{r - 1}$.",
    explanation: "$3 \\cdot \\frac{2^8 - 1}{2 - 1} = 3 \\cdot 255 = 765$.",
  }),
  mcq("ser-04", "series", S.ser, 2, "What is $1 + \\frac13 + \\frac19 + \\frac1{27} + \\dots$ (continuing forever)?", ["$4/3$", "$3/2$", "$2$", "It diverges"], 1, {
    hint: "Infinite geometric series with |r| < 1: $\\frac{a}{1-r}$.",
    explanation: "$a = 1$, $r = 1/3$, so the sum is $\\frac{1}{1 - 1/3} = \\frac32$.",
  }),
  num("ser-05", "series", S.ser, 3, "Evaluate $\\displaystyle\\sum_{k=1}^{99} \\frac{1}{k(k+1)}$.", 0.99, 0.0001, {
    hint: "Split $\\frac{1}{k(k+1)}$ into a difference of two fractions.",
    explanation: "$\\frac{1}{k(k+1)} = \\frac1k - \\frac1{k+1}$. The sum telescopes to $1 - \\frac1{100} = 0.99$.",
  }),
  num("ser-06", "series", S.ser, 2, "Evaluate $\\displaystyle\\sum_{k=1}^{10} k^2$.", 385, 0, {
    hint: "$\\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$.",
    explanation: "$\\frac{10 \\cdot 11 \\cdot 21}{6} = 385$.",
  }),
  // ---------------- inequalities ----------------
  num("ineq-01", "inequalities", S.ineq, 1, "For $x > 0$, what is the minimum value of $x + \\dfrac{9}{x}$?", 6, 0, {
    hint: "AM-GM on the two terms. Their product is constant.",
    explanation: "$\\frac{x + 9/x}{2} \\ge \\sqrt{9} = 3$, so the sum is at least 6, achieved at $x = 3$.",
  }),
  num("ineq-02", "inequalities", S.ineq, 1, "Positive numbers a and b satisfy a + b = 10. What is the largest possible value of ab?", 25, 0, {
    hint: "For a fixed sum, the product is largest when the numbers are equal.",
    explanation: "AM-GM: $\\sqrt{ab} \\le 5$, so $ab \\le 25$, achieved at a = b = 5.",
  }),
  num("ineq-03", "inequalities", S.ineq, 2, "A rectangle has perimeter 40 cm. What is its largest possible area in square cm?", 100, 0, {
    hint: "Length plus width is fixed.",
    explanation: "l + w = 20, and lw is maximised at l = w = 10, giving 100.",
  }),
  mcq("ineq-04", "inequalities", S.ineq, 3, "f is a convex function (it curves upward, like $x^2$). Which inequality always holds for any a and b?", [
    "$f\\left(\\frac{a+b}{2}\\right) \\ge \\frac{f(a)+f(b)}{2}$",
    "$f\\left(\\frac{a+b}{2}\\right) \\le \\frac{f(a)+f(b)}{2}$",
    "$f(a+b) = f(a) + f(b)$",
    "$f(ab) \\le f(a)f(b)$",
  ], 1, {
    hint: "Test with $f(x) = x^2$, a = 1, b = 3.",
    explanation: "Jensen's inequality: for convex f, f of the average is at most the average of f. With $x^2$: $f(2) = 4 \\le (1 + 9)/2 = 5$.",
  }),
  num("ineq-05", "inequalities", S.ineq, 3, "For $x > 0$, what is the minimum value of $2x + \\dfrac{8}{x^2}$?", 6, 0, {
    hint: "Write 2x as x + x so that the product of three terms is constant.",
    explanation: "$x + x + \\frac{8}{x^2} \\ge 3\\sqrt[3]{8} = 6$, with equality when $x = 8/x^2$, i.e. x = 2.",
  }),
  num("ineq-06", "inequalities", S.ineq, 2, "Positive numbers a, b, c satisfy abc = 27. What is the smallest possible value of a + b + c?", 9, 0, {
    hint: "AM-GM with three terms.",
    explanation: "$\\frac{a+b+c}{3} \\ge \\sqrt[3]{27} = 3$, so the sum is at least 9, at a = b = c = 3.",
  }),
  // ---------------- probability ----------------
  mcq("prob-01", "probability", S.prob, 1, "Two fair dice are rolled. What is the probability that the total is 7?", ["$1/12$", "$1/9$", "$1/6$", "$7/36$"], 2, {
    hint: "List the ordered pairs that sum to 7.",
    explanation: "(1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 of 36 outcomes, so $1/6$.",
  }),
  num("prob-02", "probability", S.prob, 1, "A fair coin is tossed 3 times. What is the probability of at least one head? Give a decimal.", 0.875, 0.001, {
    hint: "Use the complement: no heads at all.",
    explanation: "P(no heads) = $(1/2)^3 = 1/8$, so P(at least one) $= 7/8 = 0.875$.",
  }),
  mcq("prob-03", "probability", S.prob, 2, "A bag has 5 red and 3 blue marbles. Two are drawn without replacement. What is the probability both are red?", ["$25/64$", "$5/14$", "$5/16$", "$3/8$"], 1, {
    hint: "The second draw depends on the first.",
    explanation: "$\\frac58 \\cdot \\frac47 = \\frac{20}{56} = \\frac{5}{14}$. The draws are dependent because the first marble is not returned.",
  }),
  num("prob-04", "probability", S.prob, 2, "A and B are independent with P(A) = 0.4 and P(B) = 0.5. What is P(A or B)?", 0.7, 0.001, {
    hint: "Inclusion-exclusion, with P(A and B) = P(A)P(B).",
    explanation: "$0.4 + 0.5 - 0.4 \\times 0.5 = 0.7$.",
  }),
  num("prob-05", "probability", S.prob, 3, "P(A) = 0.5, P(B) = 0.4 and P(A and B) = 0.1. What is P(A | B)?", 0.25, 0.001, {
    hint: "Conditional probability: P(A and B) / P(B).",
    explanation: "$0.1 / 0.4 = 0.25$. Note $P(A|B) \\ne P(A)$, so A and B are not independent.",
  }),
  mcq("prob-06", "probability", S.prob, 3, "Three people each independently pick a whole number from 1 to 6 uniformly at random. What is the probability all three picks are different?", ["$1/2$", "$5/9$", "$2/3$", "$5/6$"], 1, {
    hint: "Count ordered choices with no repeats.",
    explanation: "$\\frac{6 \\cdot 5 \\cdot 4}{6^3} = \\frac{120}{216} = \\frac59$.",
  }),
  multi("prob-07", "probability", S.prob, 2, "A fair die is rolled once. Let A = 'even number' and B = 'number at most 4'. Select every true statement.", [
    "P(A) = 1/2",
    "P(A and B) = 1/3",
    "A and B are independent",
    "A and B are mutually exclusive",
  ], [0, 1, 2], {
    hint: "Compute P(A)P(B) and compare it to P(A and B).",
    explanation: "P(A) = 3/6, P(B) = 4/6, A and B = {2, 4} so 2/6 = 1/3. Since $\\frac12 \\cdot \\frac23 = \\frac13$, they are independent. They share outcomes, so they are not mutually exclusive.",
  }),
  // ---------------- bayes ----------------
  num(
    "bayes-01",
    "bayes",
    S.bayes,
    2,
    "1% of people have a condition. A test detects it in 90% of people who have it, and wrongly flags 9% of people who do not. A person tests positive. What is the probability they have the condition? Give a decimal to 2 places.",
    0.09,
    0.006,
    {
      hint: "Imagine 1000 people. How many true and false positives are there?",
      explanation:
        "Out of 1000: 10 have it and 9 test positive. Of the 990 without it, about 89.1 test positive. $P = 9 / (9 + 89.1) \\approx 0.092$. Low prevalence makes most positives false.",
    },
  ),
  mcq("bayes-02", "bayes", S.bayes, 2, "Box A has 3 red and 1 blue ball. Box B has 1 red and 3 blue. You pick a box at random and draw a red ball. What is the probability it came from Box A?", ["$1/2$", "$2/3$", "$3/4$", "$3/5$"], 2, {
    hint: "Compare P(red and A) with P(red).",
    explanation: "$P(A|R) = \\frac{0.5 \\cdot 0.75}{0.5 \\cdot 0.75 + 0.5 \\cdot 0.25} = \\frac{0.375}{0.5} = 0.75$.",
  }),
  num("bayes-03", "bayes", S.bayes, 3, "Machine M1 makes 60% of a factory's parts with a 2% defect rate. M2 makes 40% with a 5% defect rate. A random part is defective. What is the probability M2 made it?", 0.625, 0.002, {
    hint: "P(defective) = 0.6(0.02) + 0.4(0.05).",
    explanation: "$P(M2|D) = \\frac{0.4 \\cdot 0.05}{0.6 \\cdot 0.02 + 0.4 \\cdot 0.05} = \\frac{0.02}{0.032} = 0.625$.",
  }),
  mcq("bayes-04", "bayes", S.bayes, 2, "A test is 99% accurate for a disease that affects 1 in 10,000 people. Most positive results are still false. Why?", [
    "The test is badly calibrated",
    "The base rate of the disease is very low",
    "Bayes' theorem does not apply to medical tests",
    "Positive and negative results are independent",
  ], 1, {
    hint: "Compare the number of sick people to the number of false alarms.",
    explanation: "With very few true cases, even a 1% false positive rate across 9,999 healthy people produces about 100 false alarms against about 1 true case. Prior (base rate) dominates.",
  }),
  num("bayes-05", "bayes", S.bayes, 3, "30% of emails are spam. The word 'free' appears in 60% of spam and 5% of non-spam. An email contains 'free'. What is P(spam)? Give 2 decimals.", 0.84, 0.006, {
    hint: "Numerator: 0.3 x 0.6. Denominator adds the non-spam path.",
    explanation: "$\\frac{0.18}{0.18 + 0.7 \\cdot 0.05} = \\frac{0.18}{0.215} \\approx 0.837$.",
  }),
  // ---------------- descriptive ----------------
  num("desc-01", "descriptive", S.desc, 1, "Find the mean of 4, 8, 15, 16, 23, 42.", 18, 0, {
    hint: "Sum and divide by the count.",
    explanation: "Sum = 108, count = 6, mean = 18.",
  }),
  num("desc-02", "descriptive", S.desc, 1, "Find the median of 7, 1, 9, 3, 5, 11.", 6, 0, {
    hint: "Sort first. With an even count, average the middle two.",
    explanation: "Sorted: 1, 3, 5, 7, 9, 11. Middle two are 5 and 7, median 6.",
  }),
  num("desc-03", "descriptive", S.desc, 2, "Find the population variance of 2, 4, 4, 4, 5, 5, 7, 9.", 4, 0, {
    hint: "Find the mean, then average the squared deviations.",
    explanation: "Mean = 5. Squared deviations: 9, 1, 1, 1, 0, 0, 4, 16, total 32. Variance $= 32/8 = 4$ (standard deviation 2).",
  }),
  mcq("desc-04", "descriptive", S.desc, 1, "You add 10 to every value in a dataset. What happens?", [
    "Mean +10, variance +10",
    "Mean +10, variance unchanged",
    "Mean unchanged, variance +100",
    "Both unchanged",
  ], 1, {
    hint: "Variance measures spread around the mean.",
    explanation: "Shifting moves the centre but not the distances from it, so variance is unchanged.",
  }),
  num("desc-05", "descriptive", S.desc, 2, "A dataset has variance 4. Every value is multiplied by 3. What is the new variance?", 36, 0, {
    hint: "Variance scales with the square of the multiplier.",
    explanation: "$\\text{Var}(3X) = 9\\,\\text{Var}(X) = 36$.",
  }),
  mcq("desc-06", "descriptive", S.desc, 2, "Monthly salaries in a small company: eight people earn around 30,000 and the founder earns 9,00,000. Which statistic best describes a typical salary?", ["Mean", "Median", "Variance", "Range"], 1, {
    hint: "Which measure ignores how extreme the largest value is?",
    explanation: "The median is resistant to outliers. The mean is dragged far upward by one extreme value.",
  }),
  num("desc-07", "descriptive", S.desc, 2, "In a class of 40, Riya scored higher than exactly 30 classmates and tied with nobody. Using 'percentage of the class scoring below her', what is her percentile rank?", 75, 0, {
    hint: "Divide the number below by the class size.",
    explanation: "$30 / 40 = 75\\%$, so she is at the 75th percentile under this definition. Other percentile conventions exist, so problems will state theirs.",
  }),
  num("desc-08", "descriptive", S.desc, 1, "What is the mode of 3, 7, 7, 2, 9, 7, 3?", 7, 0, {
    hint: "Most frequent value.",
    explanation: "7 appears three times, more than any other value.",
  }),
  // ---------------- correlation ----------------
  mcq("corr-01", "correlation", S.corr, 1, "Across months, ice cream sales and drowning incidents are positively correlated. What is the most reasonable explanation?", [
    "Ice cream causes drowning",
    "Drowning causes ice cream sales",
    "Hot weather increases both",
    "The correlation must be a data error",
  ], 2, {
    hint: "Look for a third variable.",
    explanation: "Temperature is a confounder. It raises both swimming (and therefore drowning) and ice cream sales. Correlation alone does not establish causation.",
  }),
  mcq("corr-02", "correlation", S.corr, 1, "A correlation coefficient of r = -0.9 indicates:", [
    "A weak negative relationship",
    "A strong negative linear relationship",
    "No relationship",
    "That one variable causes the other to fall",
  ], 1, {
    hint: "The sign gives the direction, the size gives the strength.",
    explanation: "|r| close to 1 means points lie close to a line; the negative sign means y tends to fall as x rises. It says nothing about cause.",
  }),
  mcq("corr-03", "correlation", S.corr, 2, "For the points (-2, 4), (-1, 1), (0, 0), (1, 1), (2, 4) on y = x^2, the correlation r is 0. What does this show?", [
    "x and y are independent",
    "r only measures linear association",
    "The data has an error",
    "y does not depend on x",
  ], 1, {
    hint: "y is completely determined by x here.",
    explanation: "y depends perfectly on x, but the relationship is symmetric and not linear, so the linear correlation is zero. Zero correlation does not imply independence.",
  }),
  num("corr-04", "correlation", S.indep, 3, "X and Y are independent random variables with Var(X) = 4 and Var(Y) = 9. What is Var(X - Y)?", 13, 0, {
    hint: "Variances of independent variables add, even for a difference.",
    explanation: "$\\text{Var}(X - Y) = \\text{Var}(X) + \\text{Var}(Y) = 13$, because $\\text{Var}(-Y) = \\text{Var}(Y)$ and the covariance is zero.",
  }),
  mcq("corr-05", "correlation", S.corr, 2, "Which study design gives the strongest evidence that a new study method causes higher scores?", [
    "Surveying students who chose the method themselves",
    "Randomly assigning students to the method or a control group",
    "Comparing schools that use the method with those that do not",
    "Measuring the correlation between hours of the method and scores",
  ], 1, {
    hint: "How do you remove the effect of hidden differences between groups?",
    explanation: "Random assignment balances confounders (motivation, prior ability) across groups on average, so a difference in outcomes can be attributed to the method.",
  }),
  num("corr-06", "correlation", S.corr, 2, "Every data point satisfies y = -2x + 7 exactly. What is the correlation coefficient r between x and y?", -1, 0, {
    hint: "All points lie on a line with negative slope.",
    explanation: "A perfect linear relationship with negative slope gives r = -1. The slope's size does not matter, only its sign.",
  }),
  // ---------------- matrices ----------------
  mcq("mat-01", "matrices", S.mat, 1, "A is a 2x3 matrix and B is a 3x4 matrix. What is the shape of AB?", ["3x3", "2x4", "4x2", "AB is undefined"], 1, {
    hint: "Inner dimensions must match; the outer ones survive.",
    explanation: "(2x3)(3x4) gives 2x4.",
  }),
  num("mat-02", "matrices", S.mat, 2, "Let $A = \\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}$ and $B = \\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$. What is the sum of all entries of AB?", 10, 0, {
    hint: "Multiplying by this B on the right swaps the columns of A.",
    explanation: "$AB = \\begin{pmatrix}2&1\\\\4&3\\end{pmatrix}$. Sum of entries = 10.",
  }),
  mcq("mat-03", "matrices", S.mat, 2, "What is the inverse of $\\begin{pmatrix}2&1\\\\5&3\\end{pmatrix}$?", [
    "$\\begin{pmatrix}3&-1\\\\-5&2\\end{pmatrix}$",
    "$\\begin{pmatrix}-3&1\\\\5&-2\\end{pmatrix}$",
    "$\\begin{pmatrix}1/2&1\\\\1/5&1/3\\end{pmatrix}$",
    "$\\begin{pmatrix}3&1\\\\5&2\\end{pmatrix}$",
  ], 0, {
    hint: "For 2x2: swap the diagonal, negate the off-diagonal, divide by ad - bc.",
    explanation: "$ad - bc = 6 - 5 = 1$, so the inverse is $\\begin{pmatrix}3&-1\\\\-5&2\\end{pmatrix}$. Check: the product with the original is the identity.",
  }),
  mcq("mat-04", "matrices", S.mat, 1, "For two square matrices A and B of the same size, which is true in general?", ["AB = BA always", "AB = BA never", "AB and BA can differ", "AB is always invertible"], 2, {
    hint: "Try a small counterexample.",
    explanation: "Matrix multiplication is not commutative. Some pairs commute (e.g. A with the identity) but most do not.",
  }),
  num("mat-05", "matrices", S.mat, 3, "Let $A = \\begin{pmatrix}1&1\\\\0&1\\end{pmatrix}$. What is the top-right entry of $A^5$?", 5, 0, {
    hint: "Compute $A^2$ and $A^3$ and spot the pattern.",
    explanation: "$A^n = \\begin{pmatrix}1&n\\\\0&1\\end{pmatrix}$, so the entry is 5.",
  }),
  num("mat-06", "matrices", S.mat, 2, "For which value of k is $\\begin{pmatrix}k&2\\\\3&6\\end{pmatrix}$ not invertible?", 1, 0, {
    hint: "A 2x2 matrix is not invertible when ad - bc = 0.",
    explanation: "$6k - 6 = 0$ gives k = 1. Then the rows (1, 2) and (3, 6) are multiples of each other.",
  }),
  // ---------------- linear systems ----------------
  num("sys-01", "linear-systems", S.sys, 1, "Solve x + y = 10 and x - y = 4. What is x?", 7, 0, {
    hint: "Add the two equations.",
    explanation: "Adding gives 2x = 14, so x = 7 (and y = 3).",
  }),
  num("sys-02", "linear-systems", S.sys, 2, "Solve 2x + 3y = 12 and x - y = 1. What is xy?", 6, 0, {
    hint: "Substitute x = 1 + y.",
    explanation: "$2(1 + y) + 3y = 12$ gives y = 2, x = 3, so xy = 6.",
  }),
  mcq("sys-03", "linear-systems", S.sys, 2, "How many solutions does the system x + 2y = 3, 2x + 4y = 7 have?", ["Exactly one", "None", "Infinitely many", "Exactly two"], 1, {
    hint: "Double the first equation and compare.",
    explanation: "Doubling the first gives 2x + 4y = 6, which contradicts 2x + 4y = 7. The lines are parallel, so there is no solution.",
  }),
  num("sys-04", "linear-systems", S.sys, 3, "Solve x + y + z = 6, x - y + z = 2, 2x + y - z = 1. What is z?", 3, 0, {
    hint: "Subtract the second equation from the first to isolate y.",
    explanation: "Subtracting gives 2y = 4, y = 2. Then x + z = 4 and 2x - z = -1. Adding: 3x = 3, x = 1, z = 3.",
  }),
  num("sys-05", "linear-systems", S.sys, 2, "Adult tickets cost Rs 50 and child tickets Rs 20. 30 tickets were sold for Rs 1080. How many adult tickets were sold?", 16, 0, {
    hint: "Let a + c = 30 and write the revenue equation.",
    explanation: "$50a + 20(30 - a) = 1080$ gives 30a = 480, a = 16.",
  }),
  // ---------------- linear optimization ----------------
  num("lp-01", "linear-opt", S.lp, 2, "Maximise 3x + 2y subject to x + y <= 4, x + 3y <= 6, x >= 0, y >= 0.", 12, 0, {
    hint: "Evaluate the objective at each corner of the feasible region.",
    explanation: "Corners: (0,0) gives 0, (4,0) gives 12, (0,2) gives 4, (3,1) gives 11. The maximum is 12 at (4, 0).",
  }),
  mcq("lp-02", "linear-opt", S.lp, 1, "For a linear objective over a bounded feasible region defined by linear constraints, where is the optimum always attained?", [
    "At the centre of the region",
    "At a corner (vertex) of the region",
    "Where the constraints are not active",
    "Anywhere on the boundary, never at a vertex",
  ], 1, {
    hint: "Slide a straight line of constant objective across a polygon.",
    explanation: "Level sets of a linear objective are parallel lines; the last point they touch is a vertex (possibly an entire edge, which includes vertices).",
  }),
  num("lp-03", "linear-opt", S.lp, 3, "A bakery makes cakes (2 kg flour, 1 kg sugar, profit Rs 30) and loaves (1 kg flour, 1 kg sugar, profit Rs 20). It has 10 kg flour and 7 kg sugar. What is the maximum profit in rupees?", 170, 0, {
    hint: "Find where 2c + b = 10 meets c + b = 7.",
    explanation: "Corners: (0,0) Rs 0, (5,0) Rs 150, (0,7) Rs 140, (3,4) Rs 170. Best: 3 cakes and 4 loaves.",
  }),
  num("lp-04", "linear-opt", S.lp, 2, "Minimise 4x + 5y subject to x + y >= 5, x >= 1, y >= 1.", 21, 0, {
    hint: "The region is unbounded, but a minimum still sits at a corner.",
    explanation: "Corners are (4, 1) with cost 21 and (1, 4) with cost 24. Moving further out only increases cost, so the minimum is 21.",
  }),
  num("lp-05", "linear-opt", S.lp, 2, "Maximise x + y subject to 2x + y <= 8, x + 3y <= 9, x >= 0, y >= 0.", 5, 0, {
    hint: "Solve the two boundary equations together to find the interior corner.",
    explanation: "Corners: (0,0) gives 0, (4,0) gives 4, (0,3) gives 3, and the intersection (3,2) gives 5. Maximum 5.",
  }),
  mcq("lp-06", "linear-opt", S.lp, 1, "Which point is feasible for x + y <= 4, x >= 1, y >= 2?", ["(1, 2)", "(3, 2)", "(0, 3)", "(2, 1)"], 0, {
    hint: "Check every constraint for each point.",
    explanation: "(1, 2) satisfies all three. (3, 2) breaks x + y <= 4, (0, 3) breaks x >= 1 and (2, 1) breaks y >= 2.",
  }),
  // ---------------- extrema ----------------
  num("ext-01", "extrema", S.ext, 1, "What is the maximum value of $-x^2 + 6x + 1$?", 10, 0, {
    hint: "The vertex of $ax^2 + bx + c$ is at $x = -b/2a$.",
    explanation: "Vertex at x = 3, value $-9 + 18 + 1 = 10$.",
  }),
  num("ext-02", "extrema", S.ext, 2, "60 m of fencing encloses a rectangle against a straight wall (no fence on the wall side). What is the maximum area in square metres?", 450, 0, {
    hint: "If the two sides touching the wall are x, the third is 60 - 2x.",
    explanation: "$A = x(60 - 2x)$, maximised at x = 15, giving $15 \\times 30 = 450$.",
  }),
  num("ext-03", "extrema", S.ext, 2, "What is the minimum value of $f(x) = x^3 - 3x$ on the interval $[0, 2]$?", -2, 0, {
    hint: "Check critical points and both endpoints.",
    explanation: "$f'(x) = 3x^2 - 3 = 0$ at x = 1 with f(1) = -2. Endpoints give f(0) = 0 and f(2) = 2. Minimum -2.",
  }),
  mcq("ext-04", "extrema", S.ext, 2, "At x = a, f'(a) = 0. To the left of a the derivative is positive; to the right it is negative. What is f(a)?", ["A local minimum", "A local maximum", "A point of inflection only", "Cannot be determined"], 1, {
    hint: "Rising, then falling.",
    explanation: "f increases up to a and decreases after, so a is a local maximum.",
  }),
  num("ext-05", "extrema", S.ext, 3, "Which value of c minimises $(c - 2)^2 + (c - 3)^2 + (c - 7)^2 + (c - 8)^2$?", 5, 0, {
    hint: "Differentiate and set to zero, or recall what minimises squared error.",
    explanation: "The derivative is $2\\sum(c - a_i) = 0$, so c is the mean, $(2 + 3 + 7 + 8)/4 = 5$. This is why least squares produces averages.",
  }),
  num("ext-06", "extrema", S.ext, 3, "What is the minimum value of $|x - 1| + |x - 2| + |x - 6| + |x - 10| + |x - 11|$?", 18, 0, {
    hint: "Sums of absolute distances are minimised at the median.",
    explanation: "At x = 6: 5 + 4 + 0 + 4 + 5 = 18. Moving away from the median increases the distance to more points than it decreases.",
  }),
  // ---------------- base-n ----------------
  num("base-01", "base-n", S.base, 1, "Convert binary 101101 to decimal.", 45, 0, {
    hint: "Place values from the right: 1, 2, 4, 8, 16, 32.",
    explanation: "32 + 8 + 4 + 1 = 45.",
  }),
  mcq("base-02", "base-n", S.base, 2, "What is decimal 200 in hexadecimal?", ["C8", "B8", "D0", "C4"], 0, {
    hint: "Divide by 16: quotient and remainder.",
    explanation: "200 = 12 x 16 + 8. 12 is C in hex, so 200 = C8.",
  }),
  num("base-03", "base-n", S.base, 2, "What is the minimum number of bits needed to give 1000 items distinct binary codes?", 10, 0, {
    hint: "n bits give $2^n$ codes.",
    explanation: "$2^9 = 512 < 1000 \\le 1024 = 2^{10}$, so 10 bits.",
  }),
  num("base-04", "base-n", S.base, 2, "Convert $243_5$ (base 5) to decimal.", 73, 0, {
    hint: "Place values are 25, 5 and 1.",
    explanation: "$2 \\cdot 25 + 4 \\cdot 5 + 3 = 73$.",
  }),
  num("base-05", "base-n", S.base, 3, "In some base b, the numeral 121 represents decimal 49. What is b?", 6, 0, {
    hint: "$121_b = b^2 + 2b + 1$. Factor it.",
    explanation: "$(b + 1)^2 = 49$, so b = 6. Check: 36 + 12 + 1 = 49.",
  }),
  num("base-06", "base-n", S.base, 2, "How many different values can be written with exactly 3 hexadecimal digits (leading zeros allowed)?", 4096, 0, {
    hint: "Each digit has 16 options.",
    explanation: "$16^3 = 4096$, equal to $2^{12}$ since each hex digit carries 4 bits.",
  }),
  // ---------------- structures ----------------
  num("struct-01", "structures", S.struct, 1, "A tree (connected, with no cycles) has 15 nodes. How many edges does it have?", 14, 0, {
    hint: "Every node except the root has exactly one parent edge.",
    explanation: "A tree on n nodes always has n - 1 edges: 14.",
  }),
  num("struct-02", "structures", S.struct, 2, "An organisation has 1 CEO, who manages 3 VPs. Each VP manages 4 managers, and each manager leads 5 engineers. How many people are in the organisation?", 76, 0, {
    hint: "Count each level of the hierarchy separately.",
    explanation: "1 + 3 + 12 + 60 = 76.",
  }),
  mcq("struct-03", "structures", S.struct, 2, "Each student can enrol in many courses and each course has many students. What kind of relationship is this in an entity-relationship diagram?", ["One-to-one", "One-to-many", "Many-to-many", "Hierarchical"], 2, {
    hint: "Count the possible partners on each side.",
    explanation: "Many on both sides. In a database this is usually stored with a separate enrolment table linking student and course IDs.",
  }),
  num("struct-04", "structures", S.struct, 2, "In a complete binary tree, the root is at depth 0 and every level down to depth 3 is full. How many nodes are there?", 15, 0, {
    hint: "Depth d has $2^d$ nodes.",
    explanation: "1 + 2 + 4 + 8 = 15.",
  }),
  num("struct-05", "structures", S.struct, 2, "In a group of 6 people, every pair are friends. Modelled as a graph, how many edges are there?", 15, 0, {
    hint: "Choose 2 from 6.",
    explanation: "$\\binom{6}{2} = 15$.",
  }),
  num("struct-06", "structures", S.struct, 2, "An undirected graph has 7 edges. What is the sum of the degrees of all its vertices?", 14, 0, {
    hint: "Each edge touches two vertices.",
    explanation: "Every edge adds 1 to the degree of each endpoint, so the sum is $2 \\times 7 = 14$ (the handshake lemma).",
  }),
  num(
    "struct-07",
    "structures",
    S.struct,
    2,
    "A table lists orders: (Asha, pens, 3), (Ravi, books, 2), (Asha, books, 5), (Meera, pens, 4), (Ravi, pens, 1). Columns are customer, item, quantity. What is the total quantity of pens?",
    8,
    0,
    {
      hint: "Filter rows where item = pens, then sum quantity.",
      explanation: "Pens rows: Asha 3, Meera 4, Ravi 1. Total 8.",
    },
  ),
  // ---------------- charts ----------------
  mcq("chart-01", "charts", S.chart, 1, "In a pie chart, one sector has an angle of 90 degrees. What share of the total does it represent?", ["9%", "25%", "30%", "90%"], 1, {
    hint: "The full circle is 360 degrees.",
    explanation: "90 / 360 = 25%.",
  }),
  mcq("chart-02", "charts", S.chart, 2, "When is a histogram more appropriate than a bar chart?", [
    "Comparing sales of five products",
    "Showing how exam scores (0 to 100) are distributed",
    "Comparing populations of states",
    "Showing the share of each transport mode",
  ], 1, {
    hint: "Histograms are for one continuous variable split into bins.",
    explanation: "Scores are continuous, so we bin them (0-10, 10-20, ...) and show counts per bin. The others are categorical comparisons.",
  }),
  mcq("chart-03", "charts", S.insight, 2, "A bar chart's y-axis starts at 95 instead of 0, and shows two bars at 96 and 98. What is the main risk?", [
    "The values are wrong",
    "The difference looks much larger than it is",
    "The bars are in the wrong order",
    "There is no risk",
  ], 1, {
    hint: "Compare bar heights to the actual ratio of values.",
    explanation: "Visually one bar is three times taller (3 vs 1 above the baseline), though the real difference is about 2%. Truncated axes exaggerate differences.",
  }),
  num("chart-04", "charts", S.chart, 1, "A pie chart shows the favourite sport of 360 students. The cricket sector is 120 degrees. How many students chose cricket?", 120, 0, {
    hint: "Each degree corresponds to 1 student here.",
    explanation: "120/360 of 360 students is 120.",
  }),
  mcq("chart-05", "charts", S.insight, 3, "A scatter plot of income (x) against spending (y) shows points fanning out: tightly packed at low income and widely spread at high income. Which statement fits best?", [
    "Spending is unrelated to income",
    "The variability of spending grows with income",
    "The relationship is perfectly linear",
    "High incomes must be data errors",
  ], 1, {
    hint: "Focus on the vertical spread at different x values.",
    explanation: "The trend may still be upward, but the spread increases with x. A single prediction line will be much less reliable at high incomes.",
  }),
  mcq("chart-06", "charts", S.chart, 2, "A histogram has a long tail to the right. Typically, how do the mean and median compare?", ["Mean < median", "Mean = median", "Mean > median", "Cannot compare"], 2, {
    hint: "Large values in the tail pull one of these upward.",
    explanation: "Right-skewed data has a few large values that pull the mean above the median.",
  }),
];
