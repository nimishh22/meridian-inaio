import type { Lesson } from "../types";

const GIVEN = {
  kind: "callout" as const,
  title: "Stage 1 scope",
  text: "The official syllabus says you are not expected to know this in depth. Problems will provide definitions and formulas. This lesson builds the intuition so those definitions make sense instantly.",
};

export const ML_LESSONS: Lesson[] = [
  {
    topicId: "ml-basics",
    minutes: 16,
    objectives: ["Describe a model as a function learned from data", "Explain the purpose of training and test splits", "State what a loss function measures and why we minimise it"],
    sections: [
      {
        title: "A model is a function with adjustable parts",
        blocks: [
          GIVEN,
          { kind: "p", text: "A machine learning model maps inputs (features) to outputs (predictions). It has parameters, such as the slope and intercept of a line, that are not written by hand but chosen by looking at examples. 'Learning' means picking parameter values that make predictions match known answers (labels) as closely as possible." },
          { kind: "table", head: ["Task", "Input", "Output"], rows: [["Spam filter", "words, sender, links", "spam / not spam"], ["House price", "area, location, age", "price"], ["Digit reader", "pixel intensities", "0 to 9"]] },
        ],
      },
      {
        title: "Loss: turning 'wrong' into a number",
        blocks: [
          { kind: "p", text: "A loss function scores how bad a prediction is. Squared error $(\\hat y - y)^2$ is common for numbers; for classification, losses penalise confident wrong answers. Training is an optimisation problem: search for parameters that minimise average loss on the training data." },
          { kind: "math", tex: "\\theta^* = \\arg\\min_\\theta \\frac{1}{n}\\sum_{i=1}^{n} L\\big(f_\\theta(x_i), y_i\\big)" },
          { kind: "demo", demo: "gradient", caption: "Watch a parameter slide down a loss curve. The learning rate controls the step size." },
        ],
      },
      {
        title: "Train, then test on data the model has not seen",
        blocks: [
          { kind: "p", text: "A model that memorises its training data can score perfectly on it and still fail on new inputs. So we split the data: fit on the training set, then measure on a held-out test set. The test score estimates real-world performance only if nothing about the test set influenced training." },
          { kind: "list", items: ["Split before preprocessing; fit scalers and encoders on training data only.", "Tune settings on a separate validation set, not the test set.", "A big gap between training and test scores signals poor generalisation."] },
        ],
      },
    ],
    examples: [
      {
        title: "Mean squared error",
        problem: "Predictions 3 and 5, truths 2 and 7. Find the MSE.",
        steps: ["Errors: 1 and -2.", "Squares: 1 and 4.", "Mean: 2.5."],
        answer: "2.5",
      },
    ],
    formulas: [{ name: "Squared loss", tex: "L(\\hat y, y) = (\\hat y - y)^2" }, { name: "Empirical risk", tex: "\\tfrac1n \\sum L(f(x_i), y_i)" }],
    mistakes: ["Reporting training accuracy as the model's quality.", "Leaking test information through preprocessing.", "Confusing parameters (learned) with settings chosen by the designer."],
    check: ["mlb-02", "mlb-04", "mlb-05"],
  },
  {
    topicId: "regression-metrics",
    minutes: 12,
    objectives: ["Compute MAE and RMSE", "Explain why RMSE is at least MAE", "Choose a metric according to how much large errors matter"],
    sections: [
      {
        title: "Two averages of error",
        blocks: [
          GIVEN,
          { kind: "math", tex: "\\mathrm{MAE} = \\frac1n\\sum |\\hat y_i - y_i|, \\qquad \\mathrm{RMSE} = \\sqrt{\\frac1n\\sum (\\hat y_i - y_i)^2}" },
          { kind: "p", text: "Both are in the same units as the target. MAE treats every unit of error equally. RMSE squares first, so a single large miss inflates it. By the QM-AM inequality, RMSE >= MAE, with equality only when all errors are the same size." },
          { kind: "demo", demo: "regression", caption: "Drag the line and watch MAE and RMSE respond. Add the outlier to see RMSE jump." },
        ],
      },
    ],
    examples: [
      {
        title: "Same data, two metrics",
        problem: "Absolute errors 1, 1, 1, 1, 6. Find MAE and RMSE.",
        steps: ["MAE = 10 / 5 = 2.", "Squares sum to 40; mean 8; root about 2.83."],
        answer: "MAE 2, RMSE 2.83",
      },
    ],
    formulas: [{ name: "MAE", tex: "\\tfrac1n\\sum|e_i|" }, { name: "RMSE", tex: "\\sqrt{\\tfrac1n\\sum e_i^2}" }],
    mistakes: ["Forgetting the square root in RMSE.", "Averaging signed errors (they cancel).", "Comparing RMSE across targets with different units."],
    check: ["rm-02", "rm-03", "rm-05"],
  },
  {
    topicId: "classification-metrics",
    minutes: 18,
    objectives: ["Build and read a confusion matrix", "Compute accuracy, precision, recall and F1", "Pick the right metric for imbalanced or high-stakes problems"],
    sections: [
      {
        title: "The confusion matrix",
        blocks: [
          GIVEN,
          { kind: "table", head: ["", "Predicted +", "Predicted -"], rows: [["Actual +", "TP", "FN"], ["Actual -", "FP", "TN"]] },
          { kind: "p", text: "Every metric is a ratio of these four counts. Precision asks 'when the model says positive, how often is it right?' Recall asks 'of all real positives, how many did it find?'" },
        ],
      },
      {
        title: "Metrics",
        blocks: [
          { kind: "math", tex: "\\text{Acc} = \\frac{TP+TN}{N},\\quad P = \\frac{TP}{TP+FP},\\quad R = \\frac{TP}{TP+FN},\\quad F_1 = \\frac{2PR}{P+R}" },
          { kind: "p", text: "F1 is the harmonic mean of precision and recall, so it is low if either is low. On imbalanced data, accuracy can look excellent while the model ignores the minority class entirely." },
          { kind: "demo", demo: "confusion", caption: "Slide the threshold. Each dot is an example with a model score. Watch the four cells and the metrics trade off." },
        ],
      },
    ],
    examples: [
      {
        title: "From counts to F1",
        problem: "TP 40, FP 10, FN 20, TN 30.",
        steps: ["Precision 40/50 = 0.8.", "Recall 40/60 = 0.667.", "F1 = 2TP / (2TP + FP + FN) = 80/110 = 0.727."],
        answer: "F1 about 0.73",
      },
    ],
    formulas: [{ name: "F1 shortcut", tex: "F_1 = \\frac{2TP}{2TP + FP + FN}" }, { name: "Specificity", tex: "\\frac{TN}{TN+FP}" }],
    mistakes: ["Swapping FP and FN.", "Using accuracy on heavily imbalanced data.", "Averaging precision and recall arithmetically instead of harmonically."],
    check: ["cm-02", "cm-04", "cm-05"],
  },
  {
    topicId: "roc-auc",
    minutes: 14,
    objectives: ["Explain how an ROC curve is traced by sweeping a threshold", "Interpret AUC as a ranking probability", "Recognise random and inverted classifiers"],
    sections: [
      {
        title: "One curve, every threshold",
        blocks: [
          GIVEN,
          { kind: "p", text: "Many classifiers output a score. Choosing a threshold turns scores into labels. Each threshold gives a (FPR, TPR) pair; joining them from the strictest threshold (0, 0) to the loosest (1, 1) gives the ROC curve." },
          { kind: "math", tex: "\\mathrm{TPR} = \\frac{TP}{TP+FN},\\qquad \\mathrm{FPR} = \\frac{FP}{FP+TN}" },
          { kind: "demo", demo: "roc", caption: "Move the threshold and watch the operating point travel along the ROC curve." },
        ],
      },
      {
        title: "AUC",
        blocks: [
          { kind: "p", text: "The area under the ROC curve equals the probability that a randomly chosen positive gets a higher score than a randomly chosen negative. 1.0 is perfect ranking, 0.5 is random, and below 0.5 means the scores are systematically backwards. AUC does not depend on the threshold." },
        ],
      },
    ],
    examples: [
      {
        title: "AUC by counting pairs",
        problem: "Positives 0.9, 0.7, 0.4. Negatives 0.8, 0.3.",
        steps: ["6 pairs.", "Positive wins: 0.9 > both (2), 0.7 > 0.3 (1), 0.4 > 0.3 (1).", "4 / 6."],
        answer: "0.67",
      },
    ],
    formulas: [{ name: "AUC as probability", tex: "\\mathrm{AUC} = P(s^+ > s^-)" }],
    mistakes: ["Putting precision on an ROC axis.", "Thinking a threshold change changes AUC.", "Reading AUC 0.5 as '50% accurate'."],
    check: ["roc-03", "roc-04", "roc-05"],
  },
  {
    topicId: "linear-regression",
    minutes: 16,
    objectives: ["Interpret slope and intercept", "Compute a least-squares line for small datasets", "Explain sensitivity to outliers"],
    sections: [
      {
        title: "The model",
        blocks: [
          { ...GIVEN, text: "The syllabus says problems will include all background needed. You should be able to apply the formulas below to a handful of points." },
          { kind: "math", tex: "\\hat y = mx + b, \\qquad m = \\frac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sum (x_i - \\bar x)^2}, \\qquad b = \\bar y - m\\bar x" },
          { kind: "p", text: "Least squares chooses m and b to minimise the sum of squared residuals. The fitted line always passes through the mean point $(\\bar x, \\bar y)$." },
          { kind: "demo", demo: "regression", caption: "Press 'fit' to snap to the least-squares line, or drag the handles yourself and compare the error." },
        ],
      },
      {
        title: "Reading a fitted model",
        blocks: [{ kind: "p", text: "The slope is the predicted change in y per unit increase in x. The intercept is the prediction at x = 0, which may be meaningless if x = 0 is outside the data. Predictions outside the observed x range are extrapolations and deserve caution." }],
      },
    ],
    examples: [
      {
        title: "Three points",
        problem: "Fit (1, 2), (2, 3), (3, 5).",
        steps: ["Means 2 and 10/3.", "Numerator 3, denominator 2: m = 1.5.", "b = 10/3 - 3 = 1/3."],
        answer: "$\\hat y = 1.5x + 0.33$",
      },
    ],
    formulas: [{ name: "Residual", tex: "e_i = y_i - \\hat y_i" }, { name: "SSE", tex: "\\sum e_i^2" }],
    mistakes: ["Dividing by n in one sum and not the other (they cancel only if both or neither).", "Treating slope as causal.", "Trusting extrapolation."],
    check: ["lr-02", "lr-04", "lr-06"],
  },
  {
    topicId: "linear-classifier",
    minutes: 15,
    objectives: ["Evaluate a linear decision rule", "Relate the weight vector to the boundary", "Recognise data that is not linearly separable"],
    sections: [
      {
        title: "Weighted sum and threshold",
        blocks: [
          GIVEN,
          { kind: "math", tex: "\\hat y = \\begin{cases} +1 & w \\cdot x + b > 0 \\\\ -1 & \\text{otherwise}\\end{cases}" },
          { kind: "p", text: "The boundary $w \\cdot x + b = 0$ is a line in 2D (a plane in 3D). w points toward the positive side and is perpendicular to the boundary. The size of the score tells you how far a point is from the boundary, scaled by |w|." },
        ],
      },
      {
        title: "Learning the weights",
        blocks: [
          { kind: "p", text: "The perceptron is the simplest learning rule: for each misclassified point, nudge w toward it (if positive) or away (if negative): $w \\leftarrow w + yx$, $b \\leftarrow b + y$. If the data is linearly separable, this converges." },
          { kind: "p", text: "Some patterns, like XOR, cannot be split by any single line. Adding features (such as $x_1 x_2$) or using non-linear models fixes this." },
        ],
      },
    ],
    examples: [
      {
        title: "Classify a point",
        problem: "Rule: +1 if $2x_1 - x_2 + 1 > 0$. Point (1, 4).",
        steps: ["Score = 2 - 4 + 1 = -1.", "Not greater than 0."],
        answer: "-1",
      },
    ],
    formulas: [{ name: "Perceptron update", tex: "w \\leftarrow w + y\\,x,\\ b \\leftarrow b + y" }],
    mistakes: ["Forgetting the bias.", "Thinking w lies along the boundary.", "Assuming any two-class data is linearly separable."],
    check: ["lc-01", "lc-04", "lc-05"],
  },
  {
    topicId: "knn",
    minutes: 14,
    objectives: ["Classify and regress with KNN", "Compute Euclidean and Manhattan distances", "Explain the effect of k and feature scaling"],
    sections: [
      {
        title: "Ask the neighbours",
        blocks: [
          GIVEN,
          { kind: "p", text: "KNN stores the training set. To predict for a query, find the k closest training points and take a majority vote (classification) or an average (regression). There is no training phase beyond storing data." },
          { kind: "math", tex: "d_2(p,q) = \\sqrt{\\sum (p_i - q_i)^2},\\qquad d_1(p,q) = \\sum |p_i - q_i|" },
          { kind: "demo", demo: "knn", caption: "Click anywhere to move the query point. Change k and see which neighbours vote." },
        ],
      },
      {
        title: "Choosing k and scaling",
        blocks: [
          { kind: "p", text: "Small k follows noise; large k smooths too much. At k = n every query gets the majority class. Because KNN depends on distances, features with large numeric ranges dominate unless you rescale them." },
        ],
      },
    ],
    examples: [
      {
        title: "k changes the answer",
        problem: "Neighbours by distance: red, blue, blue, red, red.",
        steps: ["k = 1: red.", "k = 3: two blue, one red: blue.", "k = 5: three red: red."],
        answer: "Depends on k: red, blue, red",
      },
    ],
    formulas: [{ name: "KNN regression", tex: "\\hat y = \\frac1k \\sum_{i \\in N_k(x)} y_i" }],
    mistakes: ["Forgetting to scale features.", "Using an even k for two classes (ties).", "Including the query itself as a neighbour."],
    check: ["knn-02", "knn-05", "knn-06"],
  },
  {
    topicId: "decision-trees",
    minutes: 18,
    objectives: ["Follow a tree to a prediction", "Compute entropy and Gini impurity", "Compute information gain and choose a split"],
    sections: [
      {
        title: "Twenty questions with data",
        blocks: [
          GIVEN,
          { kind: "p", text: "A decision tree asks a sequence of yes/no questions about features. Each internal node tests a feature, each branch is an answer, and each leaf gives a prediction. Trees are built top-down by choosing, at each node, the question that best separates the classes." },
        ],
      },
      {
        title: "Measuring impurity",
        blocks: [
          { kind: "math", tex: "H = -\\sum_i p_i \\log_2 p_i, \\qquad G = 1 - \\sum_i p_i^2" },
          { kind: "p", text: "Both are 0 for a pure node and largest when classes are evenly mixed (H = 1, G = 0.5 for two classes). Information gain is the parent's impurity minus the size-weighted average impurity of the children." },
          { kind: "math", tex: "\\mathrm{IG} = H(\\text{parent}) - \\sum_k \\frac{n_k}{n} H(\\text{child}_k)" },
        ],
      },
    ],
    examples: [
      {
        title: "Information gain",
        problem: "Parent (4+, 4-). Split into (3+, 1-) and (1+, 3-).",
        steps: ["H(parent) = 1.", "Each child: $-(0.75\\log_2 0.75 + 0.25\\log_2 0.25) \\approx 0.811$.", "Weighted average 0.811. Gain = 0.189."],
        answer: "about 0.19",
      },
    ],
    formulas: [{ name: "Binary entropy", tex: "H(p) = -p\\log_2 p - (1-p)\\log_2(1-p)" }],
    mistakes: ["Using natural log when the problem says log base 2.", "Forgetting to weight child impurities by size.", "Treating 0 log 0 as undefined (it is 0)."],
    check: ["dt-02", "dt-03", "dt-04"],
  },
  {
    topicId: "kmeans",
    minutes: 15,
    objectives: ["Run K-means by hand on small data", "Explain convergence and local optima", "Use the elbow heuristic"],
    sections: [
      {
        title: "Assign, update, repeat",
        blocks: [
          GIVEN,
          { kind: "list", items: ["Choose k initial centroids.", "Assign each point to its nearest centroid.", "Move each centroid to the mean of its assigned points.", "Repeat until assignments stop changing."] },
          { kind: "demo", demo: "kmeans", caption: "Step through K-means one phase at a time, or re-seed to see a different result." },
        ],
      },
      {
        title: "What it optimises",
        blocks: [
          { kind: "math", tex: "J = \\sum_{j=1}^{k}\\sum_{x \\in C_j} \\lVert x - \\mu_j \\rVert^2" },
          { kind: "p", text: "Each step cannot increase J, so K-means always stops, but possibly at a local minimum. Different starting centroids can give different clusters. J always drops as k grows, so choose k where the improvement levels off (the elbow)." },
        ],
      },
    ],
    examples: [
      {
        title: "One iteration",
        problem: "Points 1, 2, 3, 10, 11, 12. Centroids 1 and 4.",
        steps: ["Assign: {1, 2} to 1; {3, 10, 11, 12} to 4.", "Update: 1.5 and 9.", "Next iteration moves 3 to the first cluster."],
        answer: "Centroids 1.5 and 9 after one step",
      },
    ],
    formulas: [{ name: "Centroid", tex: "\\mu_j = \\frac{1}{|C_j|}\\sum_{x \\in C_j} x" }],
    mistakes: ["Updating centroids before all points are assigned.", "Treating K-means as supervised.", "Choosing k by minimising J alone."],
    check: ["km-02", "km-04", "km-05"],
  },
  {
    topicId: "pca",
    minutes: 15,
    objectives: ["Describe principal components as directions of maximum variance", "Compute explained variance from eigenvalues", "Explain why standardisation matters"],
    sections: [
      {
        title: "Rotate to see the spread",
        blocks: [
          GIVEN,
          { kind: "p", text: "PCA finds a new set of perpendicular axes for the data. The first axis points where the data is most spread out, the second captures the most remaining spread at right angles to the first, and so on. Keeping only the first few axes compresses the data while losing as little variance as possible." },
          { kind: "p", text: "The components are eigenvectors of the covariance matrix, and each eigenvalue equals the variance along its component. You will not need to compute eigenvectors in Stage 1, but you may be given eigenvalues." },
          { kind: "math", tex: "\\text{explained}(k) = \\frac{\\lambda_1 + \\dots + \\lambda_k}{\\lambda_1 + \\dots + \\lambda_d}" },
        ],
      },
      {
        title: "Scale first",
        blocks: [{ kind: "p", text: "Variance depends on units. A feature in rupees will dwarf one in years, so PCA would mostly describe the rupee feature. Standardise each feature to mean 0, variance 1 before PCA unless the units are already comparable." }],
      },
    ],
    examples: [
      {
        title: "How many components?",
        problem: "Eigenvalues 50, 30, 12, 5, 3. Keep at least 95%.",
        steps: ["Total 100.", "Cumulative 50, 80, 92, 97."],
        answer: "4 components",
      },
    ],
    formulas: [{ name: "Projection", tex: "z = v^\\top (x - \\bar x)" }],
    mistakes: ["Assuming PC1 is one of the original features.", "Forgetting to centre the data.", "Comparing eigenvalues without converting to fractions."],
    check: ["pca-03", "pca-04", "pca-06"],
  },
  {
    topicId: "hierarchical",
    minutes: 14,
    objectives: ["Run agglomerative clustering by hand", "Compare single, complete and average linkage", "Read and cut a dendrogram"],
    sections: [
      {
        title: "Merge the closest pair",
        blocks: [
          GIVEN,
          { kind: "p", text: "Start with every point as its own cluster. Repeatedly merge the two closest clusters until one remains. Recording the height (distance) of each merge gives a tree diagram called a dendrogram." },
          { kind: "table", head: ["Linkage", "Cluster distance"], rows: [["Single", "closest pair of points"], ["Complete", "farthest pair of points"], ["Average", "mean of all pairwise distances"]] },
        ],
      },
      {
        title: "Cutting the tree",
        blocks: [{ kind: "p", text: "Draw a horizontal line across the dendrogram at some height. The number of vertical lines it crosses is the number of clusters. You do not need to choose k in advance, which is a key difference from K-means." }],
      },
    ],
    examples: [
      {
        title: "Single linkage in 1-D",
        problem: "Points 1, 2, 6, 7, 15.",
        steps: ["Merge {1,2} at 1 and {6,7} at 1.", "Closest clusters next: 2 to 6, distance 4.", "Finally 7 to 15, distance 8."],
        answer: "Merge heights 1, 1, 4, 8",
      },
    ],
    formulas: [{ name: "Single linkage", tex: "d(A,B) = \\min_{a\\in A, b\\in B} d(a,b)" }],
    mistakes: ["Using centroid distance when the problem says single linkage.", "Forgetting to recompute distances after a merge.", "Miscounting clusters at a cut."],
    check: ["hc-02", "hc-04", "hc-05"],
  },
  {
    topicId: "naive-bayes",
    minutes: 15,
    objectives: ["Score classes with Naive Bayes", "State the conditional independence assumption", "Apply Laplace smoothing"],
    sections: [
      {
        title: "Bayes plus a simplification",
        blocks: [
          GIVEN,
          { kind: "math", tex: "P(c \\mid x_1,\\dots,x_n) \\propto P(c)\\prod_{i} P(x_i \\mid c)" },
          { kind: "p", text: "We compute an unnormalised score for each class and pick the largest. To get an actual probability, divide each score by the sum of scores. The product form comes from assuming features are independent once you know the class. This is usually false, but the ranking of classes is often still good." },
        ],
      },
      {
        title: "Zero counts and smoothing",
        blocks: [
          { kind: "p", text: "If a word never appeared in spam during training, P(word | spam) = 0 and the whole product collapses to 0. Laplace smoothing adds 1 to every count:" },
          { kind: "math", tex: "P(w \\mid c) = \\frac{\\mathrm{count}(w,c) + 1}{\\sum_{w'}\\mathrm{count}(w',c) + V}" },
        ],
      },
    ],
    examples: [
      {
        title: "Two-word email",
        problem: "P(spam) 0.4; P(w1|spam) 0.5, P(w2|spam) 0.2; P(ham) 0.6; P(w1|ham) 0.1, P(w2|ham) 0.3.",
        steps: ["Spam: 0.4 x 0.5 x 0.2 = 0.04.", "Ham: 0.6 x 0.1 x 0.3 = 0.018.", "Normalise: 0.04 / 0.058."],
        answer: "P(spam) about 0.69",
      },
    ],
    formulas: [{ name: "Decision", tex: "\\hat c = \\arg\\max_c P(c)\\prod_i P(x_i|c)" }],
    mistakes: ["Forgetting the prior P(c).", "Not normalising when asked for a probability.", "Adding instead of multiplying likelihoods."],
    check: ["nb-02", "nb-03", "nb-04"],
  },
  {
    topicId: "pagerank",
    minutes: 15,
    objectives: ["Explain PageRank with the random surfer model", "Solve tiny PageRank systems", "Explain the damping factor"],
    sections: [
      {
        title: "The random surfer",
        blocks: [
          GIVEN,
          { kind: "p", text: "Imagine someone clicking links at random forever. A page's PageRank is the long-run fraction of time they spend on it. Each page splits its rank equally among its outgoing links, so a link from an important page with few outlinks is worth a lot." },
          { kind: "math", tex: "PR(p) = \\frac{1-d}{N} + d\\sum_{q \\to p}\\frac{PR(q)}{L(q)}" },
          { kind: "demo", demo: "pagerank", caption: "Run the power iteration and watch scores settle. Toggle damping to see its effect." },
        ],
      },
      {
        title: "Damping",
        blocks: [{ kind: "p", text: "With probability d (often 0.85) the surfer follows a link; otherwise they jump to a random page. This handles dead-end pages and closed loops, and guarantees a unique set of scores that sums to 1." }],
      },
    ],
    examples: [
      {
        title: "Three-page system",
        problem: "A to B, A to C, B to C, C to A. No damping.",
        steps: ["PR(B) = PR(A)/2.", "PR(C) = PR(A)/2 + PR(B) = PR(A).", "PR(A) + PR(A)/2 + PR(A) = 1, so PR(A) = 0.4."],
        answer: "A 0.4, B 0.2, C 0.4",
      },
    ],
    formulas: [{ name: "Normalisation", tex: "\\sum_p PR(p) = 1" }],
    mistakes: ["Giving each outlink the full rank instead of splitting it.", "Forgetting the (1 - d)/N term.", "Counting incoming links only, ignoring the linker's own rank."],
    check: ["pr-02", "pr-03", "pr-05"],
  },
  {
    topicId: "tfidf",
    minutes: 13,
    objectives: ["Compute TF and IDF", "Score and rank documents for a query", "Explain why common words get low weight"],
    sections: [
      {
        title: "Frequent here, rare elsewhere",
        blocks: [
          GIVEN,
          { kind: "math", tex: "\\mathrm{tf}(t,d) = \\frac{\\text{count of } t \\text{ in } d}{|d|},\\qquad \\mathrm{idf}(t) = \\log\\frac{N}{\\mathrm{df}(t)},\\qquad \\text{tfidf} = \\mathrm{tf}\\times\\mathrm{idf}" },
          { kind: "p", text: "TF rewards words a document uses often. IDF downweights words that appear in many documents, since they do not help tell documents apart. A word in every document has IDF log(1) = 0." },
          { kind: "callout", title: "Variants", text: "There are many versions: raw counts instead of fractions, log base e or 10, smoothing like log(N / (1 + df)). Use exactly the definition a problem gives." },
        ],
      },
      {
        title: "Ranking",
        blocks: [{ kind: "p", text: "A simple search engine scores each document by summing the TF-IDF of the query words it contains, then sorts by score." }],
      },
    ],
    examples: [
      {
        title: "Single word",
        problem: "3 occurrences in a 100-word document; word in 10 of 1000 documents; log base 10.",
        steps: ["TF = 0.03.", "IDF = log10(100) = 2.", "Product 0.06."],
        answer: "0.06",
      },
    ],
    formulas: [{ name: "Query score", tex: "\\mathrm{score}(q,d) = \\sum_{t \\in q} \\mathrm{tfidf}(t,d)" }],
    mistakes: ["Inverting N/df.", "Using the wrong log base.", "Forgetting that IDF is per collection, not per document."],
    check: ["tf-02", "tf-04", "tf-05"],
  },
];
