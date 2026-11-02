import type { SectorId, Topic } from "./types";

/**
 * Stage 1 syllabus, mirrored from the official INAIO Stage 1 syllabus document
 * linked from https://inaio.in (retrieved 2026-11-02). Only Stage 1 items are included.
 * Each station maps to one or more official syllabus bullets (see `subtopics`).
 */

export const SECTORS: Record<
  SectorId,
  { id: SectorId; index: string; title: string; official: string; note: string; arc: [number, number] }
> = {
  foundations: {
    id: "foundations",
    index: "I",
    title: "Foundations",
    official: "Section 1: Foundational Topics",
    note: "Core mathematics, reasoning and data literacy. Expected knowledge.",
    arc: [-182, -10],
  },
  theory: {
    id: "theory",
    index: "II",
    title: "Theory",
    official: "Section 2: ML Theoretical Foundations",
    note: "Not expected in depth. Questions supply definitions; you apply them.",
    arc: [0, 50],
  },
  algorithms: {
    id: "algorithms",
    index: "III",
    title: "Algorithms",
    official: "Section 3: Algorithms",
    note: "No prior knowledge expected. Problems include the background; you reason with it.",
    arc: [62, 164],
  },
};

type Raw = Omit<Topic, "pos" | "code">;

const RAW: Raw[] = [
  // ---------------- Section 1 ----------------
  {
    id: "patterns",
    title: "Patterns & Rule Discovery",
    sector: "foundations",
    group: "Computational and Logical Thinking",
    subtopics: ["Pattern recognition and rule discovery"],
    prereqs: [],
    blurb: "Infer the hidden rule behind sequences, grids and symbol systems.",
  },
  {
    id: "logic",
    title: "Logical Reasoning",
    sector: "foundations",
    group: "Computational and Logical Thinking",
    subtopics: ["Logical reasoning puzzles"],
    prereqs: [],
    blurb: "Truth-tellers, constraints, case analysis and counting arguments.",
  },
  {
    id: "programming",
    title: "Programming Constructs",
    sector: "foundations",
    group: "Computational and Logical Thinking",
    subtopics: ["Basic understanding of programming constructs (variables, operations, if-then else, for loops)"],
    prereqs: ["logic"],
    blurb: "Trace variables through conditionals and loops without running code.",
  },
  {
    id: "functions",
    title: "Functions",
    sector: "foundations",
    group: "Foundations of Algebra",
    subtopics: ["Functions"],
    prereqs: [],
    blurb: "Domain, range, composition, inverses and how graphs transform.",
  },
  {
    id: "polynomials",
    title: "Polynomials & Quadratics",
    sector: "foundations",
    group: "Foundations of Algebra",
    subtopics: ["Roots and properties of Polynomials, Quadratic Equations"],
    prereqs: ["functions"],
    blurb: "Roots, Vieta's relations, the discriminant and factor theorem.",
  },
  {
    id: "series",
    title: "Series & Summations",
    sector: "foundations",
    group: "Foundations of Algebra",
    subtopics: ["Arithmetic and Geometric Series; Summations"],
    prereqs: ["functions"],
    blurb: "Arithmetic and geometric progressions, sigma notation, telescoping.",
  },
  {
    id: "inequalities",
    title: "AM-GM & Jensen",
    sector: "foundations",
    group: "Foundations of Algebra",
    subtopics: ["Common inequalities (AM-GM inequality, Jensen's inequality)"],
    prereqs: ["polynomials"],
    blurb: "Bound quantities and find optima without calculus.",
  },
  {
    id: "probability",
    title: "Probability Basics",
    sector: "foundations",
    group: "Probability",
    subtopics: ["Basics of probability (independent and dependent events)"],
    prereqs: [],
    blurb: "Sample spaces, counting, independence and conditional probability.",
  },
  {
    id: "bayes",
    title: "Bayes' Theorem",
    sector: "foundations",
    group: "Probability",
    subtopics: ["Applications of Bayes' Theorem with practical examples"],
    prereqs: ["probability"],
    blurb: "Update beliefs with evidence. Base rates matter more than intuition says.",
  },
  {
    id: "descriptive",
    title: "Descriptive Statistics",
    sector: "foundations",
    group: "Statistics",
    subtopics: ["Descriptive statistics: mean, median, mode, variance, percentile"],
    prereqs: [],
    blurb: "Summarise a dataset by its centre, spread and position.",
  },
  {
    id: "correlation",
    title: "Independence & Correlation",
    sector: "foundations",
    group: "Statistics",
    subtopics: ["Independent variables", "Correlation and causation"],
    prereqs: ["descriptive", "probability"],
    blurb: "When variables move together, and why that rarely proves cause.",
  },
  {
    id: "matrices",
    title: "Matrix Operations",
    sector: "foundations",
    group: "Linear Algebra and Matrices",
    subtopics: ["Basic matrix operations (e.g., addition, multiplication, and inverse)"],
    prereqs: [],
    blurb: "Add, multiply and invert. The grammar of every ML model.",
  },
  {
    id: "linear-systems",
    title: "Systems of Equations",
    sector: "foundations",
    group: "Linear Algebra and Matrices",
    subtopics: ["Solving systems of linear equations"],
    prereqs: ["matrices"],
    blurb: "Elimination, matrix form, and when a system has no or many solutions.",
  },
  {
    id: "linear-opt",
    title: "Linear Optimization",
    sector: "foundations",
    group: "Optimization",
    subtopics: ["Linear optimization with constraints"],
    prereqs: ["linear-systems"],
    blurb: "Feasible regions, corner points and the best allocation under limits.",
  },
  {
    id: "extrema",
    title: "Maxima & Minima",
    sector: "foundations",
    group: "Optimization",
    subtopics: ["Concept of maxima and minima in simple scenarios"],
    prereqs: ["functions", "polynomials"],
    blurb: "Find the best value of a quantity: vertices, derivatives, boundaries.",
  },
  {
    id: "base-n",
    title: "Base-n Coding",
    sector: "foundations",
    group: "Data Representation and Visualization",
    subtopics: ["Base-n coding"],
    prereqs: [],
    blurb: "Binary, octal, hex and arbitrary bases. How bits carry information.",
  },
  {
    id: "structures",
    title: "Tables, Trees & Graphs",
    sector: "foundations",
    group: "Data Representation and Visualization",
    subtopics: ["Understanding tabular data, hierarchies, entity-relationship graphs"],
    prereqs: [],
    blurb: "Read and reason over rows, hierarchies and relationship diagrams.",
  },
  {
    id: "charts",
    title: "Charts & Insight",
    sector: "foundations",
    group: "Data Representation and Visualization",
    subtopics: [
      "Interpreting bar graphs, histograms, pie charts, and scatter plots",
      "Drawing insights and identifying trends from visualized data",
    ],
    prereqs: ["descriptive"],
    blurb: "Read the chart correctly before you draw a conclusion from it.",
  },
  // ---------------- Section 2 ----------------
  {
    id: "ml-basics",
    title: "Models, Training & Loss",
    sector: "theory",
    group: "Learning Fundamentals",
    subtopics: [
      "Concept of an ML model: Inputs, outputs, and learning from data.",
      "Train-Test Process",
      "Purpose of loss functions",
    ],
    prereqs: ["functions", "descriptive"],
    blurb: "What a model is, why we hold data back, and what loss measures.",
  },
  {
    id: "regression-metrics",
    title: "RMSE & MAE",
    sector: "theory",
    group: "Evaluation Metrics",
    subtopics: ["For Regression: Root Mean Squared Error, Mean Absolute Error"],
    prereqs: ["ml-basics"],
    blurb: "Two ways to measure how far predictions land from the truth.",
  },
  {
    id: "classification-metrics",
    title: "Confusion Matrix & F1",
    sector: "theory",
    group: "Evaluation Metrics",
    subtopics: ["For Classification: Accuracy, Precision, Recall, F1-Score, Confusion matrix"],
    prereqs: ["ml-basics"],
    blurb: "Accuracy can lie. Precision and recall tell you how.",
  },
  {
    id: "roc-auc",
    title: "ROC Curve & AUC",
    sector: "theory",
    group: "Evaluation Metrics",
    subtopics: ["ROC Curve and AUC (basic interpretation)"],
    prereqs: ["classification-metrics"],
    blurb: "Trade-offs across every threshold, summarised in one number.",
  },
  // ---------------- Section 3 ----------------
  {
    id: "linear-regression",
    title: "Linear Regression",
    sector: "algorithms",
    group: "Supervised Learning",
    subtopics: ["Linear Regression"],
    prereqs: ["regression-metrics", "extrema"],
    blurb: "Fit the line that minimises squared error.",
  },
  {
    id: "linear-classifier",
    title: "Linear Classifier",
    sector: "algorithms",
    group: "Supervised Learning",
    subtopics: ["Linear Classifier"],
    prereqs: ["matrices", "classification-metrics"],
    blurb: "Split the plane with a weighted sum and a threshold.",
  },
  {
    id: "knn",
    title: "K-Nearest Neighbours",
    sector: "algorithms",
    group: "Supervised Learning",
    subtopics: ["K-Nearest Neighbors (K-NN)"],
    prereqs: ["ml-basics"],
    blurb: "Predict by asking the closest examples.",
  },
  {
    id: "decision-trees",
    title: "Decision Trees",
    sector: "algorithms",
    group: "Supervised Learning",
    subtopics: ["Decision Trees"],
    prereqs: ["probability", "ml-basics"],
    blurb: "Ask the most informative question first: entropy and Gini.",
  },
  {
    id: "kmeans",
    title: "K-Means Clustering",
    sector: "algorithms",
    group: "Unsupervised Learning",
    subtopics: ["K-Means Clustering"],
    prereqs: ["descriptive"],
    blurb: "Assign, re-centre, repeat until nothing moves.",
  },
  {
    id: "pca",
    title: "Principal Components",
    sector: "algorithms",
    group: "Unsupervised Learning",
    subtopics: ["Principal Component Analysis (PCA)"],
    prereqs: ["matrices", "descriptive"],
    blurb: "Find the directions where data varies most.",
  },
  {
    id: "hierarchical",
    title: "Hierarchical Clustering",
    sector: "algorithms",
    group: "Unsupervised Learning",
    subtopics: ["Hierarchical Clustering"],
    prereqs: ["kmeans"],
    blurb: "Merge the closest groups, one step at a time, into a dendrogram.",
  },
  {
    id: "naive-bayes",
    title: "Naive Bayes",
    sector: "algorithms",
    group: "Probabilistic Models",
    subtopics: ["Naive Bayes"],
    prereqs: ["bayes"],
    blurb: "Bayes' theorem plus one bold independence assumption.",
  },
  {
    id: "pagerank",
    title: "PageRank",
    sector: "algorithms",
    group: "Famous Algorithms",
    subtopics: ["PageRank"],
    prereqs: ["matrices", "structures"],
    blurb: "Importance flows along links: a random surfer's long-run view.",
  },
  {
    id: "tfidf",
    title: "TF-IDF Ranking",
    sector: "algorithms",
    group: "Famous Algorithms",
    subtopics: ["TF-IDF Ranking"],
    prereqs: ["functions"],
    blurb: "Score words that are frequent here but rare everywhere else.",
  },
];

const prefix: Record<SectorId, string> = { foundations: "F", theory: "T", algorithms: "A" };

function place(): Topic[] {
  const bySector: Record<SectorId, Raw[]> = { foundations: [], theory: [], algorithms: [] };
  RAW.forEach((t) => bySector[t.sector].push(t));
  const out: Topic[] = [];
  (Object.keys(bySector) as SectorId[]).forEach((s) => {
    const list = bySector[s];
    const [a0, a1] = SECTORS[s].arc;
    list.forEach((t, i) => {
      const f = list.length === 1 ? 0.5 : i / (list.length - 1);
      // radius weaves between rings so neighbouring stations do not collide
      const ring = [0.5, 0.78, 0.64, 0.92][i % 4];
      out.push({
        ...t,
        code: `${prefix[s]}-${String(i + 1).padStart(2, "0")}`,
        pos: { a: a0 + (a1 - a0) * f, r: ring },
      });
    });
  });
  return out;
}

export const TOPICS: Topic[] = place();
export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
export const topicsIn = (s: SectorId) => TOPICS.filter((t) => t.sector === s);

/** Officially published facts (inaio.in, retrieved 2026-11-02). Anything not here is not claimed. */
export const EXAM_FACTS = {
  edition: "INAIO 2027",
  stage1Date: "2026-12-13",
  stage1Window: "10:00 to 12:00 IST",
  durationMinutes: 120,
  mode: "In-person test. No AI assistants.",
  source: "https://inaio.in",
  unconfirmed: [
    "Number of questions, marking scheme and negative marking for the 2027 Stage 1 have not been published.",
    "The structure of our mock (standalone problems plus case-study sets) is modelled on the publicly released 2026 Stage 1 paper. The 2027 paper may differ.",
  ],
};
