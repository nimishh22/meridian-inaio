import type { CaseStudy, Question } from "../types";
import { mcq, multi, num } from "./helpers";

const S = {
  model: "Concept of an ML model: inputs, outputs, learning from data",
  tt: "Train-test process",
  loss: "Purpose of loss functions",
  reg: "RMSE and MAE",
  cls: "Accuracy, precision, recall, F1, confusion matrix",
  roc: "ROC curve and AUC (basic interpretation)",
  lr: "Linear regression",
  lc: "Linear classifier",
  knn: "K-nearest neighbours",
  dt: "Decision trees",
  km: "K-means clustering",
  pca: "Principal component analysis",
  hc: "Hierarchical clustering",
  nb: "Naive Bayes",
  pr: "PageRank",
  tf: "TF-IDF ranking",
};

export const THEORY_QUESTIONS: Question[] = [
  // ---------------- ml basics ----------------
  mcq("mlb-01", "ml-basics", S.tt, 1, "Why do we evaluate a model on a test set that was not used for training?", [
    "To make training faster",
    "To estimate how well it performs on new, unseen data",
    "To increase the size of the training data",
    "Because test data is always cleaner",
  ], 1, {
    hint: "What do we actually care about after deployment?",
    explanation: "A model can do well on examples it has already seen without having learned a general rule. Held-out data estimates performance on future inputs.",
  }),
  mcq("mlb-02", "ml-basics", S.tt, 2, "A model scores 99% accuracy on its training data but 61% on the test data. What is the most likely explanation?", [
    "The test set is too large",
    "The model has fitted details of the training data that do not generalise",
    "The model is too simple to learn the pattern",
    "Accuracy is the wrong unit",
  ], 1, {
    hint: "Compare the gap between the two numbers.",
    explanation: "A large train-test gap means the model captured noise or quirks of the training examples instead of the underlying rule.",
  }),
  mcq("mlb-03", "ml-basics", S.loss, 1, "What is the role of a loss function during training?", [
    "It stores the training data",
    "It measures how wrong the model's predictions are, giving training something to minimise",
    "It chooses the test set",
    "It converts text into numbers",
  ], 1, {
    hint: "Training is an optimisation problem.",
    explanation: "Loss turns prediction quality into a single number. Training adjusts parameters to reduce it.",
  }),
  num("mlb-04", "ml-basics", S.loss, 2, "A model predicts 3 and 5 for two examples whose true values are 2 and 7. What is the mean squared error loss?", 2.5, 0.001, {
    hint: "Square each error, then average.",
    explanation: "Errors are 1 and -2. Squares: 1 and 4. Mean $= 2.5$.",
  }),
  mcq("mlb-05", "ml-basics", S.tt, 3, "Before splitting, a student scales every feature using the mean and standard deviation of the WHOLE dataset, then splits into train and test. What is the problem?", [
    "There is no problem",
    "Information about the test set has leaked into training, so the test score may be optimistic",
    "Scaling makes the model less accurate",
    "The test set becomes too small",
  ], 1, {
    hint: "Did the training process get to see anything about the test examples?",
    explanation: "The scaling statistics used test values. Fit preprocessing on training data only, then apply it to the test data.",
  }),
  mcq("mlb-06", "ml-basics", S.model, 1, "In an email spam filter, which pair best describes the input and the output of the model?", [
    "Input: the label 'spam'. Output: the email text",
    "Input: features of the email. Output: a spam or not-spam prediction",
    "Input: the accuracy. Output: the loss",
    "Input: the test set. Output: the training set",
  ], 1, {
    hint: "What do we give the model and what do we want back?",
    explanation: "The model maps features computed from the email (words, sender, links) to a predicted label. Labels are used during training as targets.",
  }),
  multi("mlb-07", "ml-basics", S.tt, 2, "Select every practice that keeps a test-set estimate honest.", [
    "Choosing settings by repeatedly checking the test score",
    "Splitting the data before any preprocessing",
    "Keeping a separate validation set for tuning",
    "Removing test examples the model gets wrong",
  ], [1, 2], {
    hint: "Any decision that uses test results contaminates the test set.",
    explanation: "Split first and tune on a validation set. Tuning against the test score or deleting hard test examples both make the estimate optimistic.",
  }),
  // ---------------- regression metrics ----------------
  num("rm-01", "regression-metrics", S.reg, 1, "Predictions [2, 4, 6] for true values [3, 4, 8]. What is the mean absolute error?", 1, 0.001, {
    hint: "Average the absolute differences.",
    explanation: "|2 - 3| + |4 - 4| + |6 - 8| = 1 + 0 + 2 = 3. MAE = 3/3 = 1.",
  }),
  num("rm-02", "regression-metrics", S.reg, 2, "Predictions [2, 4, 6] for true values [3, 4, 8]. What is the RMSE? Give 2 decimals.", 1.29, 0.006, {
    hint: "Square, average, then take the square root.",
    explanation: "Squared errors 1, 0, 4. Mean $= 5/3$. RMSE $= \\sqrt{5/3} \\approx 1.29$.",
  }),
  mcq("rm-03", "regression-metrics", S.reg, 2, "Which is always true for the same set of errors?", ["RMSE <= MAE", "RMSE >= MAE", "RMSE = MAE", "No fixed relationship"], 1, {
    hint: "The root mean square of numbers is never below their mean.",
    explanation: "RMSE >= MAE, with equality only when every error has the same magnitude.",
  }),
  mcq("rm-04", "regression-metrics", S.reg, 1, "Which metric punishes a few very large errors more heavily?", ["MAE", "RMSE", "Both equally", "Neither"], 1, {
    hint: "What does squaring do to a big number?",
    explanation: "Squaring magnifies large errors before averaging, so RMSE is more sensitive to them.",
  }),
  num("rm-05", "regression-metrics", S.reg, 3, "Five predictions have absolute errors 1, 1, 1, 1 and 6. What is the RMSE? Give 2 decimals.", 2.83, 0.006, {
    hint: "Sum of squares is 4 + 36.",
    explanation: "Mean squared error $= 40/5 = 8$, RMSE $= \\sqrt8 \\approx 2.83$. MAE is only 2, so the single outlier opens a gap between the metrics.",
  }),
  // ---------------- classification metrics ----------------
  num("cm-01", "classification-metrics", S.cls, 1, "Confusion matrix: TP = 40, FP = 10, FN = 20, TN = 30. What is the accuracy?", 0.7, 0.001, {
    hint: "Correct predictions over all predictions.",
    explanation: "(40 + 30) / 100 = 0.7.",
  }),
  num("cm-02", "classification-metrics", S.cls, 1, "TP = 40, FP = 10, FN = 20, TN = 30. What is the precision?", 0.8, 0.001, {
    hint: "Of everything predicted positive, how much was right?",
    explanation: "$40 / (40 + 10) = 0.8$.",
  }),
  num("cm-03", "classification-metrics", S.cls, 2, "TP = 40, FP = 10, FN = 20, TN = 30. What is the recall? Give 2 decimals.", 0.67, 0.006, {
    hint: "Of all actual positives, how many were found?",
    explanation: "$40 / (40 + 20) \\approx 0.667$.",
  }),
  num("cm-04", "classification-metrics", S.cls, 2, "Precision = 0.8 and recall = 2/3. What is the F1 score? Give 2 decimals.", 0.73, 0.006, {
    hint: "F1 is the harmonic mean: 2PR / (P + R).",
    explanation: "$\\frac{2 \\cdot 0.8 \\cdot 0.667}{0.8 + 0.667} \\approx 0.727$. Equivalently $\\frac{2TP}{2TP + FP + FN} = 80/110$.",
  }),
  mcq("cm-05", "classification-metrics", S.cls, 2, "99% of transactions are legitimate. A model labels EVERY transaction legitimate. Which is true when fraud is the positive class?", [
    "Accuracy 99%, recall 99%",
    "Accuracy 99%, recall 0",
    "Accuracy 1%, recall 100%",
    "Accuracy 50%, recall 50%",
  ], 1, {
    hint: "How many frauds does it catch?",
    explanation: "It is right on 99% of cases but finds no fraud at all. Accuracy is misleading on imbalanced data.",
  }),
  mcq("cm-06", "classification-metrics", S.cls, 2, "For an early cancer screening test, which error is usually most costly, and which metric should be high?", [
    "False positives; precision",
    "False negatives; recall",
    "True negatives; accuracy",
    "True positives; specificity",
  ], 1, {
    hint: "Which mistake sends a sick patient home?",
    explanation: "Missing a case (false negative) is the costly error in screening, so we want high recall. Follow-up tests can filter false positives.",
  }),
  num("cm-07", "classification-metrics", S.cls, 3, "A classifier has precision 0.5 and recall 1.0. What is its F1 score? Give 2 decimals.", 0.67, 0.006, {
    hint: "Harmonic means are pulled towards the smaller value.",
    explanation: "$\\frac{2 \\cdot 0.5 \\cdot 1}{1.5} \\approx 0.667$, lower than the arithmetic mean of 0.75.",
  }),
  // ---------------- roc / auc ----------------
  mcq("roc-01", "roc-auc", S.roc, 1, "What is plotted on the axes of an ROC curve?", [
    "Precision against recall",
    "True positive rate against false positive rate",
    "Accuracy against threshold",
    "Loss against training time",
  ], 1, {
    hint: "Both axes are rates between 0 and 1.",
    explanation: "Each point corresponds to a threshold: x = FPR = FP/(FP+TN), y = TPR = TP/(TP+FN).",
  }),
  mcq("roc-02", "roc-auc", S.roc, 1, "A classifier has AUC = 0.5. What does that suggest?", [
    "It is perfect",
    "It ranks positives above negatives no better than random",
    "It is always wrong",
    "It has 50% accuracy at every threshold",
  ], 1, {
    hint: "Picture the diagonal line on the ROC plot.",
    explanation: "AUC 0.5 corresponds to the diagonal: positives and negatives receive indistinguishable scores.",
  }),
  mcq("roc-03", "roc-auc", S.roc, 2, "You lower the decision threshold of a probabilistic classifier. What happens to TPR and FPR?", [
    "Both stay the same or increase",
    "Both decrease",
    "TPR increases, FPR decreases",
    "TPR decreases, FPR increases",
  ], 0, {
    hint: "More examples get labelled positive.",
    explanation: "Labelling more cases positive can only find more true positives and more false positives, so both rates rise or stay put.",
  }),
  num("roc-04", "roc-auc", S.roc, 3, "Positive examples have scores 0.9, 0.7, 0.4. Negative examples have 0.8, 0.3. AUC equals the fraction of (positive, negative) pairs where the positive scores higher. Compute it to 2 decimals.", 0.67, 0.006, {
    hint: "There are 3 x 2 = 6 pairs.",
    explanation: "0.9 beats both, 0.7 beats 0.3 only, 0.4 beats 0.3 only: 4 of 6 pairs, AUC $\\approx 0.67$.",
  }),
  mcq("roc-05", "roc-auc", S.roc, 2, "A model has AUC = 0.2 on a test set. What could you do?", [
    "Nothing; it is useless",
    "Invert its predictions to get AUC 0.8",
    "Lower the threshold to raise AUC",
    "Add more test data until AUC reaches 0.5",
  ], 1, {
    hint: "It is consistently wrong in a useful way.",
    explanation: "AUC below 0.5 means positives are systematically ranked below negatives. Flipping scores gives 1 - 0.2 = 0.8. Threshold changes do not alter AUC.",
  }),
  num("roc-06", "roc-auc", S.roc, 3, "Positive scores: 0.9, 0.7, 0.4. Negative scores: 0.8, 0.3. With threshold 0.5 (predict positive if score >= 0.5), what is the false positive rate?", 0.5, 0.001, {
    hint: "Which negatives score above 0.5?",
    explanation: "Negative 0.8 is flagged, 0.3 is not: FPR = 1/2. (TPR = 2/3.)",
  }),
];

export const ALGO_QUESTIONS: Question[] = [
  // ---------------- linear regression ----------------
  num("lr-01", "linear-regression", S.lr, 1, "A fitted model is $\\hat y = 2x + 1$. What does it predict for x = 4?", 9, 0, {
    hint: "Substitute.",
    explanation: "$2 \\cdot 4 + 1 = 9$.",
  }),
  num("lr-02", "linear-regression", S.lr, 2, "Fit a least-squares line to (1, 2), (2, 3), (3, 5). The slope is $m = \\frac{\\sum (x - \\bar x)(y - \\bar y)}{\\sum (x - \\bar x)^2}$. What is m?", 1.5, 0.001, {
    hint: "Means are 2 and 10/3.",
    explanation: "Deviations of x: -1, 0, 1. Of y: -4/3, -1/3, 5/3. Numerator $= 4/3 + 0 + 5/3 = 3$; denominator $= 2$. m = 1.5.",
  }),
  num("lr-03", "linear-regression", S.lr, 2, "For the same points (1, 2), (2, 3), (3, 5) with slope 1.5, the intercept is $b = \\bar y - m \\bar x$. Give b to 2 decimals.", 0.33, 0.006, {
    hint: "$\\bar y = 10/3$ and $\\bar x = 2$.",
    explanation: "$10/3 - 1.5 \\cdot 2 = 1/3 \\approx 0.33$.",
  }),
  mcq("lr-04", "linear-regression", S.lr, 2, "A least-squares line with an intercept always passes through which point?", ["The origin", "$(\\bar x, \\bar y)$", "The first data point", "The point with the largest y"], 1, {
    hint: "Look at the intercept formula.",
    explanation: "$b = \\bar y - m\\bar x$ rearranges to $\\bar y = m\\bar x + b$, so the mean point lies on the line.",
  }),
  mcq("lr-05", "linear-regression", S.lr, 1, "A model predicts exam score as $\\hat y = 40 + 5h$, where h is hours of study. How should 5 be interpreted?", [
    "Students study 5 hours on average",
    "Each extra hour of study is associated with 5 more predicted points",
    "The model is correct 5% of the time",
    "Scores are always multiples of 5",
  ], 1, {
    hint: "The slope is change in y per unit change in x.",
    explanation: "The slope gives the predicted change in score per extra hour. It describes association in the data, not guaranteed causation.",
  }),
  mcq("lr-06", "linear-regression", S.lr, 3, "One extreme outlier is added to a dataset. Why does a least-squares line move a lot towards it?", [
    "Least squares ignores outliers",
    "Squared errors make a large residual very costly, so the line shifts to reduce it",
    "The intercept is fixed",
    "Outliers increase the number of parameters",
  ], 1, {
    hint: "Compare the cost of an error of 10 to ten errors of 1.",
    explanation: "One residual of 10 costs 100, as much as a hundred residuals of 1. Minimising the sum pulls the line towards the outlier.",
  }),
  // ---------------- linear classifier ----------------
  mcq("lc-01", "linear-classifier", S.lc, 1, "A classifier outputs +1 if $2x_1 - x_2 + 1 > 0$, else -1. What does it output for the point (1, 4)?", ["+1", "-1", "0", "Undefined"], 1, {
    hint: "Evaluate the expression.",
    explanation: "$2 - 4 + 1 = -1 < 0$, so the output is -1.",
  }),
  num("lc-02", "linear-classifier", S.lc, 1, "With weights w = (3, -2) and bias b = -1, what is the score $w \\cdot x + b$ for x = (2, 1)?", 3, 0, {
    hint: "Dot product, then add the bias.",
    explanation: "$3 \\cdot 2 + (-2) \\cdot 1 - 1 = 3$.",
  }),
  mcq("lc-03", "linear-classifier", S.lc, 2, "In two dimensions, how is the decision boundary $w \\cdot x + b = 0$ related to w?", [
    "It is a circle with radius |w|",
    "It is a straight line perpendicular to w",
    "It is a straight line parallel to w",
    "It passes through the point w",
  ], 1, {
    hint: "Moving along the boundary leaves the score unchanged.",
    explanation: "If x and x' are both on the line, $w \\cdot (x - x') = 0$, so every direction along the line is orthogonal to w.",
  }),
  mcq("lc-04", "linear-classifier", S.lc, 2, "Points (0,0) and (1,1) are class A; (0,1) and (1,0) are class B. Can a single linear classifier separate them perfectly?", [
    "Yes, with the line x1 = 0.5",
    "Yes, with the line x1 + x2 = 1",
    "No, the classes are not linearly separable",
    "Yes, with any line",
  ], 2, {
    hint: "This is the XOR pattern.",
    explanation: "Any line that puts both A points on one side puts at least one B point there too. XOR needs a non-linear boundary or new features (e.g. $x_1 x_2$).",
  }),
  num("lc-05", "linear-classifier", S.lc, 3, "Perceptron rule: if a point x with label y (+1 or -1) is misclassified, set w = w + y x and b = b + y. Start with w = (0, 0), b = 0. The point x = (2, 1), y = +1 is misclassified and you update once. What is the new score $w \\cdot x + b$ for the point (1, 1)?", 4, 0, {
    hint: "After the update w = (2, 1) and b = 1.",
    explanation: "w = (2, 1), b = 1. Score at (1, 1): 2 + 1 + 1 = 4.",
  }),
  // ---------------- knn ----------------
  mcq("knn-01", "knn", S.knn, 1, "Training points: A (1, 1) red, B (4, 4) blue, C (5, 1) blue. Using 1-NN with Euclidean distance, what label does the query (2, 2) get?", ["Red", "Blue", "Tie", "Cannot classify"], 0, {
    hint: "Compute the distance to each point.",
    explanation: "Distance to A is $\\sqrt2$, to B is $\\sqrt8$, to C is $\\sqrt{10}$. Nearest is A, red.",
  }),
  mcq("knn-02", "knn", S.knn, 2, "A query's neighbours, sorted by distance: 1.0 red, 1.5 blue, 2.0 blue, 3.0 red, 3.5 red. What do 1-NN and 3-NN predict?", [
    "1-NN red, 3-NN red",
    "1-NN red, 3-NN blue",
    "1-NN blue, 3-NN red",
    "1-NN blue, 3-NN blue",
  ], 1, {
    hint: "Take the first k labels and vote.",
    explanation: "1-NN: nearest is red. 3-NN: red, blue, blue, majority blue. (5-NN would be red again.) The choice of k matters.",
  }),
  num("knn-03", "knn", S.knn, 1, "What is the Manhattan distance $|x_1 - y_1| + |x_2 - y_2|$ between (1, 5) and (4, 1)?", 7, 0, {
    hint: "Add the horizontal and vertical gaps.",
    explanation: "|1 - 4| + |5 - 1| = 3 + 4 = 7.",
  }),
  num("knn-04", "knn", S.knn, 1, "What is the Euclidean distance between (1, 5) and (4, 1)?", 5, 0, {
    hint: "Pythagoras on the gaps 3 and 4.",
    explanation: "$\\sqrt{9 + 16} = 5$.",
  }),
  mcq("knn-05", "knn", S.knn, 2, "Features are annual income (in rupees, up to 10,00,000) and age (in years, up to 80). Before using KNN, what should you usually do?", [
    "Nothing, KNN handles scales automatically",
    "Rescale features to comparable ranges",
    "Remove the age feature",
    "Use k = 1",
  ], 1, {
    hint: "Which feature would dominate the distance?",
    explanation: "Income differences in lakhs would swamp age differences of a few years. Standardising or min-max scaling lets both features count.",
  }),
  mcq("knn-06", "knn", S.knn, 3, "For a KNN classifier, what happens when k equals the size of the training set?", [
    "It memorises the data perfectly",
    "It always predicts the most common class",
    "It becomes a linear classifier",
    "It cannot make predictions",
  ], 1, {
    hint: "Every query gets the same neighbours.",
    explanation: "All points vote for every query, so the prediction is always the majority class. Very large k underfits; very small k is sensitive to noise.",
  }),
  num("knn-07", "knn", S.knn, 2, "KNN regression with k = 3 predicts the average target of the 3 nearest neighbours. Their targets are 10, 14 and 18. What is the prediction?", 14, 0, {
    hint: "Average.",
    explanation: "(10 + 14 + 18) / 3 = 14.",
  }),
  // ---------------- decision trees ----------------
  mcq("dt-01", "decision-trees", S.dt, 1, "In a decision tree classifier, where is the predicted class stored?", ["In the root", "In internal nodes", "In leaf nodes", "In the edges"], 2, {
    hint: "Prediction ends when no more questions are asked.",
    explanation: "Internal nodes test features; leaves hold the final prediction (often the majority class of training samples that reach them).",
  }),
  num("dt-02", "decision-trees", S.dt, 2, "Entropy is $H = -\\sum p_i \\log_2 p_i$. What is the entropy of a node with 4 positive and 4 negative examples?", 1, 0.001, {
    hint: "Both classes have probability 1/2.",
    explanation: "$-2 \\cdot \\frac12 \\log_2 \\frac12 = 1$ bit, the maximum for two classes.",
  }),
  num("dt-03", "decision-trees", S.dt, 2, "Gini impurity is $1 - \\sum p_i^2$. What is it for a node with 3 positive and 1 negative example?", 0.375, 0.001, {
    hint: "p = 0.75 and 0.25.",
    explanation: "$1 - (0.5625 + 0.0625) = 0.375$.",
  }),
  num("dt-04", "decision-trees", S.dt, 3, "A parent node has 4 positive and 4 negative examples (entropy 1). A split gives a left child (3+, 1-) and a right child (1+, 3-). Information gain = parent entropy - weighted child entropy. Compute it to 2 decimals. ($\\log_2 3 \\approx 1.585$)", 0.19, 0.006, {
    hint: "Each child has entropy $-(0.75\\log_2 0.75 + 0.25\\log_2 0.25)$.",
    explanation: "Child entropy $\\approx 0.811$ for both, weighted average 0.811. Gain $\\approx 1 - 0.811 = 0.189$.",
  }),
  mcq("dt-05", "decision-trees", S.dt, 2, "When growing a tree greedily, which candidate split is chosen at a node?", [
    "The first feature in the table",
    "The split with the largest reduction in impurity (highest information gain)",
    "The split that creates the most branches",
    "A random split",
  ], 1, {
    hint: "Trees ask the most informative question first.",
    explanation: "Standard algorithms evaluate candidate splits and pick the one whose children are purest on average.",
  }),
  num("dt-06", "decision-trees", S.dt, 1, "A binary decision tree asks at most 3 yes/no questions on any path from the root to a leaf. What is the maximum number of leaves?", 8, 0, {
    hint: "Each question doubles the number of paths.",
    explanation: "$2^3 = 8$ leaves.",
  }),
  // ---------------- kmeans ----------------
  mcq("km-01", "kmeans", S.km, 1, "Which pair of steps does K-means repeat until convergence?", [
    "Split the largest cluster; merge the smallest",
    "Assign each point to its nearest centroid; move each centroid to the mean of its points",
    "Sort points; pick every k-th point",
    "Compute a dendrogram; cut it",
  ], 1, {
    hint: "Assignment, then update.",
    explanation: "K-means alternates assignment and update. Each step cannot increase the within-cluster sum of squares, so it converges.",
  }),
  num("km-02", "kmeans", S.km, 2, "1-D points: 1, 2, 3, 10, 11, 12. Initial centroids are 1 and 4. After one assignment and one update step, where is the second centroid?", 9, 0, {
    hint: "Point 3 is closer to 4 than to 1.",
    explanation: "Cluster 1: {1, 2} with mean 1.5. Cluster 2: {3, 10, 11, 12} with mean 9. A second iteration would move 3 to cluster 1.",
  }),
  num("km-03", "kmeans", S.km, 1, "What is the within-cluster sum of squared distances for the cluster {1, 2, 3} around its centroid?", 2, 0, {
    hint: "The centroid is 2.",
    explanation: "1 + 0 + 1 = 2.",
  }),
  mcq("km-04", "kmeans", S.km, 2, "Two runs of K-means on the same data give different clusters. Why?", [
    "K-means is broken",
    "It converges to a local optimum that depends on the initial centroids",
    "The data changed between runs",
    "K-means is a supervised algorithm",
  ], 1, {
    hint: "Where does each run start?",
    explanation: "K-means is guaranteed to converge, but not to the global optimum. Running several initialisations and keeping the lowest-cost result is standard.",
  }),
  mcq("km-05", "kmeans", S.km, 3, "Plotting within-cluster sum of squares against k, the curve drops steeply until k = 3 and then flattens. What does the 'elbow' heuristic suggest?", ["k = 1", "k = 3", "k = the largest value tried", "k = number of points"], 1, {
    hint: "Beyond the bend, adding clusters gives little improvement.",
    explanation: "Cost always decreases with k (it hits 0 when every point is its own cluster), so we look for diminishing returns: k = 3.",
  }),
  num("km-06", "kmeans", S.km, 1, "A cluster contains (1, 2), (3, 4) and (5, 9). What is the y-coordinate of its centroid?", 5, 0, {
    hint: "Average the y values.",
    explanation: "(2 + 4 + 9) / 3 = 5. The centroid is (3, 5).",
  }),
  // ---------------- pca ----------------
  mcq("pca-01", "pca", S.pca, 1, "What does the first principal component of a dataset represent?", [
    "The feature with the largest mean",
    "The direction along which the data varies most",
    "The first column of the table",
    "The cluster with the most points",
  ], 1, {
    hint: "PCA looks for spread.",
    explanation: "PC1 is the unit direction that maximises the variance of the projected data.",
  }),
  mcq("pca-02", "pca", S.pca, 2, "How are different principal components related to one another?", ["Parallel", "Orthogonal (perpendicular)", "Identical", "Randomly oriented"], 1, {
    hint: "Each new component captures variance the previous ones missed.",
    explanation: "Each component is orthogonal to the earlier ones, so projections onto them are uncorrelated.",
  }),
  num("pca-03", "pca", S.pca, 2, "The covariance matrix of a 3-feature dataset has eigenvalues 6, 3 and 1. What fraction of total variance do the first two components explain?", 0.9, 0.001, {
    hint: "Each eigenvalue is the variance along its component.",
    explanation: "(6 + 3) / (6 + 3 + 1) = 0.9.",
  }),
  mcq("pca-04", "pca", S.pca, 3, "Every data point lies exactly on the line y = 2x. Which describes the PCA result?", [
    "PC1 is along (1, 0) and both components have equal variance",
    "PC1 is along (1, 2) normalised, and the second component has zero variance",
    "PC1 is along (2, -1)",
    "PCA cannot be applied",
  ], 1, {
    hint: "Along which direction does the data spread?",
    explanation: "All variation is along the line's direction (1, 2). Perpendicular to it there is none, so PC2's variance is 0 and one dimension suffices.",
  }),
  mcq("pca-05", "pca", S.pca, 2, "Why are features usually standardised before PCA?", [
    "PCA needs whole numbers",
    "Otherwise features measured on larger scales dominate the components",
    "To remove all correlation",
    "Standardising increases the number of components",
  ], 1, {
    hint: "Variance depends on units.",
    explanation: "Measuring height in millimetres instead of metres multiplies its variance by a million. Standardising puts features on an equal footing.",
  }),
  num("pca-06", "pca", S.pca, 3, "Eigenvalues of a covariance matrix are 50, 30, 12, 5, 3. How many leading components are needed to explain at least 95% of the variance?", 4, 0, {
    hint: "The total is 100. Accumulate from the largest.",
    explanation: "Cumulative: 50, 80, 92, 97. Four components reach 97%.",
  }),
  // ---------------- hierarchical ----------------
  mcq("hc-01", "hierarchical", S.hc, 1, "How does agglomerative hierarchical clustering begin?", [
    "All points in one cluster",
    "Each point in its own cluster",
    "With k random centroids",
    "With a decision tree",
  ], 1, {
    hint: "Agglomerate means gather together.",
    explanation: "It starts with n singleton clusters and repeatedly merges the two closest clusters until one remains.",
  }),
  mcq("hc-02", "hierarchical", S.hc, 2, "In single linkage, the distance between two clusters is:", [
    "The distance between their centroids",
    "The smallest distance between a point in one and a point in the other",
    "The largest such distance",
    "The number of points in both",
  ], 1, {
    hint: "Single link: one closest pair.",
    explanation: "Single linkage uses the minimum pairwise distance. Complete linkage uses the maximum; average linkage uses the mean.",
  }),
  num("hc-03", "hierarchical", S.hc, 2, "1-D points: 1, 2, 6, 7, 15. Using single linkage, at what height (distance) does the final merge happen?", 8, 0, {
    hint: "Merge order: {1,2} and {6,7} at 1, then those two at 4.",
    explanation: "After {1,2,6,7} forms at height 4, the closest point to 15 is 7, distance 8.",
  }),
  num("hc-04", "hierarchical", S.hc, 3, "Same points 1, 2, 6, 7, 15 but with complete linkage (maximum pairwise distance). At what height does the final merge happen?", 14, 0, {
    hint: "{1,2} and {6,7} merge at complete distance 6, which is less than {6,7} to 15 (9).",
    explanation: "Merges: {1,2} at 1, {6,7} at 1, {1,2,6,7} at 6, then with 15 at the farthest distance 15 - 1 = 14.",
  }),
  num("hc-05", "hierarchical", S.hc, 2, "For points 1, 2, 6, 7, 15 with single linkage (merges at heights 1, 1, 4, 8), how many clusters remain if you cut the dendrogram at height 5?", 2, 0, {
    hint: "Keep every merge that happened below 5.",
    explanation: "Merges at 1, 1 and 4 are kept; the merge at 8 is cut. Clusters: {1, 2, 6, 7} and {15}.",
  }),
  // ---------------- naive bayes ----------------
  mcq("nb-01", "naive-bayes", S.nb, 1, "What is the 'naive' assumption in Naive Bayes?", [
    "All classes are equally likely",
    "Features are conditionally independent given the class",
    "Features are normally distributed",
    "The training data has no errors",
  ], 1, {
    hint: "It lets you multiply per-feature probabilities.",
    explanation: "$P(x_1, \\dots, x_n | c) = \\prod_i P(x_i | c)$. Rarely exactly true, but often good enough for ranking classes.",
  }),
  num("nb-02", "naive-bayes", S.nb, 2, "P(spam) = 0.4, P(w1|spam) = 0.5, P(w2|spam) = 0.2. P(ham) = 0.6, P(w1|ham) = 0.1, P(w2|ham) = 0.3. An email contains w1 and w2. Using Naive Bayes, what is P(spam | w1, w2)? Give 2 decimals.", 0.69, 0.006, {
    hint: "Unnormalised scores: 0.4 x 0.5 x 0.2 and 0.6 x 0.1 x 0.3.",
    explanation: "Spam score 0.04, ham score 0.018. $P = 0.04 / 0.058 \\approx 0.69$.",
  }),
  mcq("nb-03", "naive-bayes", S.nb, 3, "A word never appears in any training spam email. Without adjustment, what happens when a new email containing that word is scored for the spam class?", [
    "Nothing changes",
    "The spam probability becomes exactly zero, whatever the other words say",
    "The spam probability becomes 1",
    "The word is treated as a stop word",
  ], 1, {
    hint: "Multiply anything by zero.",
    explanation: "$P(word | spam) = 0$ zeroes the product. Laplace (add-one) smoothing adds a small count to every word to avoid this.",
  }),
  num("nb-04", "naive-bayes", S.nb, 3, "With Laplace smoothing, $P(w | c) = \\frac{\\text{count}(w, c) + 1}{\\text{total words in } c + V}$. A word appears 3 times in spam, spam contains 20 words in total, and the vocabulary size V is 10. Give P(w | spam) to 3 decimals.", 0.133, 0.0006, {
    hint: "(3 + 1) / (20 + 10).",
    explanation: "$4/30 \\approx 0.133$.",
  }),
  num("nb-05", "naive-bayes", S.nb, 1, "In a dataset of 14 days, 9 are 'play = yes'. Of those 9, 2 were sunny. Estimate P(sunny | yes) to 2 decimals.", 0.22, 0.006, {
    hint: "Count within the class only.",
    explanation: "$2/9 \\approx 0.22$.",
  }),
  // ---------------- pagerank ----------------
  mcq("pr-01", "pagerank", S.pr, 1, "What is the core idea behind PageRank?", [
    "A page is important if it contains many keywords",
    "A page is important if it is linked to by other important pages",
    "Newer pages are more important",
    "Pages with more outgoing links are more important",
  ], 1, {
    hint: "Importance is passed along links.",
    explanation: "Each page shares its score among the pages it links to. Being linked by an important page counts for more than being linked by an obscure one.",
  }),
  num("pr-02", "pagerank", S.pr, 1, "Three pages link in a cycle: A to B, B to C, C to A. Without damping, what is the stationary PageRank of A? Give 2 decimals.", 0.33, 0.006, {
    hint: "The structure is symmetric.",
    explanation: "Every page receives all of one neighbour's score, so all equal 1/3.",
  }),
  num("pr-03", "pagerank", S.pr, 3, "Links: A to B, A to C, B to C, C to A. Without damping, PageRank satisfies PR(B) = PR(A)/2, PR(C) = PR(A)/2 + PR(B), PR(A) = PR(C), with scores summing to 1. What is PR(B)?", 0.2, 0.001, {
    hint: "Let PR(A) = a and express the others in terms of a.",
    explanation: "B = a/2, C = a/2 + a/2 = a. Total $a + a/2 + a = 2.5a = 1$, so a = 0.4 and PR(B) = 0.2.",
  }),
  mcq("pr-04", "pagerank", S.pr, 2, "Why does PageRank include a damping factor (random jumps to any page)?", [
    "To make the computation slower but more accurate",
    "To handle dead ends and closed loops so scores converge to a unique distribution",
    "To favour pages with more text",
    "To remove the need for links",
  ], 1, {
    hint: "Think of a surfer stuck on a page with no outgoing links.",
    explanation: "With probability 1 - d the surfer teleports anywhere. This prevents rank from draining into dead ends or getting trapped in cycles.",
  }),
  num("pr-05", "pagerank", S.pr, 3, "PR(p) = (1 - d)/N + d x sum of PR(q)/L(q) over pages q linking to p, where L(q) is q's number of outlinks. Pages: A to B; B to A; C to A and C to B. N = 3, d = 0.85, all scores start at 1/3. After one update, what is PR(A)? Give 3 decimals.", 0.475, 0.0015, {
    hint: "A receives B's full share and half of C's.",
    explanation: "$0.05 + 0.85(\\frac13 + \\frac16) = 0.05 + 0.425 = 0.475$.",
  }),
  // ---------------- tf-idf ----------------
  mcq("tf-01", "tfidf", S.tf, 1, "Which words receive a high inverse document frequency (IDF)?", [
    "Words that appear in almost every document",
    "Words that appear in few documents",
    "The longest words",
    "Words in the title",
  ], 1, {
    hint: "$\\text{idf} = \\log(N / df)$.",
    explanation: "Small document frequency makes N/df large, so rare words are treated as more informative.",
  }),
  num("tf-02", "tfidf", S.tf, 2, "TF = count / document length, IDF = $\\log_{10}(N / df)$. A word appears 3 times in a 100-word document. It occurs in 10 of 1000 documents. What is its TF-IDF?", 0.06, 0.0006, {
    hint: "TF = 0.03 and IDF = log10(100).",
    explanation: "$0.03 \\times 2 = 0.06$.",
  }),
  num("tf-03", "tfidf", S.tf, 1, "Using IDF = $\\log(N / df)$, what is the TF-IDF of a word that appears in every document of the collection?", 0, 0, {
    hint: "N / df = 1.",
    explanation: "$\\log 1 = 0$, so the score is 0 regardless of TF. Such words do not help distinguish documents.",
  }),
  mcq("tf-04", "tfidf", S.tf, 3, "Query: 'neural network'. IDF(neural) = 2, IDF(network) = 0.5. Document A: TF(neural) = 0.01, TF(network) = 0.10. Document B: TF(neural) = 0.04, TF(network) = 0.02. Scoring a document by the sum of TF-IDF of the query words, which ranks higher?", ["A", "B", "They tie", "Cannot tell"], 1, {
    hint: "Compute both sums.",
    explanation: "A: 0.02 + 0.05 = 0.07. B: 0.08 + 0.01 = 0.09. B wins because it uses the rarer, more informative word more often.",
  }),
  mcq("tf-05", "tfidf", S.tf, 2, "Why do words like 'the' and 'is' end up with very low TF-IDF scores, despite high term frequency?", [
    "They are short",
    "Their IDF is close to zero because they occur in nearly every document",
    "They are removed from TF counts",
    "They have negative TF",
  ], 1, {
    hint: "Check the second factor.",
    explanation: "High TF is multiplied by an IDF near 0, giving a near-zero product.",
  }),
];

/* ------------------------------------------------------------------ */
/* Case studies: multi-part scenarios used by the mock examination.    */
/* Modelled on the case-study format of the public 2026 Stage 1 paper; */
/* all scenarios and numbers are original.                             */
/* ------------------------------------------------------------------ */

export const CASES: CaseStudy[] = [
  {
    id: "case-clinic",
    title: "Clinic Screening Audit",
    topic: "classification-metrics",
    context:
      "A district clinic tests a screening model on 1000 patients, of whom 50 actually have the condition. The model flags 80 patients as positive. Of the 80 flagged, 40 truly have the condition. Treat 'has the condition' as the positive class.",
  },
  {
    id: "case-depots",
    title: "Delivery Depot Placement",
    topic: "kmeans",
    context:
      "A courier wants two depots for seven drop-off points: P1 (1,1), P2 (2,1), P3 (1,2), P4 (8,8), P5 (9,8), P6 (8,9), P7 (4,5). It runs K-means with k = 2, Euclidean distance and initial centroids C1 = (1,1), C2 = (9,9).",
  },
  {
    id: "case-rain",
    title: "Rainfall and Crop Yield",
    topic: "linear-regression",
    context:
      "A cooperative records seasonal rainfall x (cm) and yield y (tonnes per hectare) for four plots: (10, 3), (20, 5), (30, 6), (40, 10). It fits a least-squares line $\\hat y = mx + b$, with $m = \\frac{\\sum (x-\\bar x)(y-\\bar y)}{\\sum (x-\\bar x)^2}$ and $b = \\bar y - m\\bar x$.",
  },
  {
    id: "case-inbox",
    title: "School Inbox Filter",
    topic: "naive-bayes",
    context:
      "A school's 100 recent emails were labelled: 40 spam, 60 not spam. The word 'offer' appears in 20 spam and 6 non-spam emails. The word 'meeting' appears in 4 spam and 30 non-spam emails. Estimate probabilities by simple counting within each class, with no smoothing.",
  },
];

export const CASE_QUESTIONS: Question[] = [
  num("case-clinic-1", "classification-metrics", S.cls, 2, "How many false negatives are there?", 10, 0, {
    caseId: "case-clinic",
    hint: "Actual positives minus those caught.",
    explanation: "50 have the condition and 40 were flagged, so 10 were missed.",
  }),
  num("case-clinic-2", "classification-metrics", S.cls, 2, "What is the model's precision?", 0.5, 0.001, {
    caseId: "case-clinic",
    hint: "TP over all flagged.",
    explanation: "40 / 80 = 0.5.",
  }),
  num("case-clinic-3", "classification-metrics", S.cls, 2, "What is the model's accuracy? Give 2 decimals.", 0.95, 0.001, {
    caseId: "case-clinic",
    hint: "TN = 1000 - 40 - 40 - 10.",
    explanation: "TP 40, FP 40, FN 10, TN 910. Accuracy = 950/1000 = 0.95.",
  }),
  num("case-clinic-4", "classification-metrics", S.cls, 3, "What is the F1 score? Give 2 decimals.", 0.62, 0.006, {
    caseId: "case-clinic",
    hint: "2TP / (2TP + FP + FN).",
    explanation: "$80 / (80 + 40 + 10) = 80/130 \\approx 0.615$. High accuracy hides a mediocre F1 because the condition is rare.",
  }),
  num("case-depots-1", "kmeans", S.km, 2, "After the first assignment step, how many points belong to C1's cluster?", 4, 0, {
    caseId: "case-depots",
    hint: "Check P7 carefully: squared distances are 25 to C1 and 41 to C2.",
    explanation: "P1, P2, P3 are near C1, P4 to P6 near C2. P7 is at distance 5 from C1 and about 6.4 from C2, so it joins C1. Four points.",
  }),
  num("case-depots-2", "kmeans", S.km, 2, "After the update step, what is the y-coordinate of the new C1? Give 2 decimals.", 2.25, 0.001, {
    caseId: "case-depots",
    hint: "Average the y values of P1, P2, P3, P7.",
    explanation: "(1 + 1 + 2 + 5) / 4 = 2.25. The new C1 is (2, 2.25).",
  }),
  mcq("case-depots-3", "kmeans", S.km, 3, "In the second assignment step, does any point change cluster?", [
    "Yes, P7 moves to C2",
    "Yes, P3 moves to C2",
    "No, the assignments are stable and K-means has converged",
    "Yes, every point moves",
  ], 2, {
    caseId: "case-depots",
    hint: "New C2 is about (8.33, 8.33). Compare P7's distances.",
    explanation: "P7 to (2, 2.25) is about 3.4; to (8.33, 8.33) about 5.5. Nothing changes, so the algorithm has converged.",
  }),
  num("case-rain-1", "linear-regression", S.lr, 2, "What is the slope m? Give 2 decimals.", 0.22, 0.001, {
    caseId: "case-rain",
    hint: "Means are 25 and 6.",
    explanation: "Numerator: (-15)(-3) + (-5)(-1) + 0 + (15)(4) = 110. Denominator: 225 + 25 + 25 + 225 = 500. m = 0.22.",
  }),
  num("case-rain-2", "linear-regression", S.lr, 2, "What is the intercept b?", 0.5, 0.001, {
    caseId: "case-rain",
    hint: "b = 6 - 0.22 x 25.",
    explanation: "6 - 5.5 = 0.5.",
  }),
  num("case-rain-3", "linear-regression", S.lr, 1, "What yield does the line predict for 50 cm of rainfall?", 11.5, 0.001, {
    caseId: "case-rain",
    hint: "Substitute x = 50.",
    explanation: "0.22 x 50 + 0.5 = 11.5. Note 50 cm lies outside the observed range, so this is an extrapolation.",
  }),
  num("case-rain-4", "regression-metrics", S.reg, 3, "What is the MAE of the fitted line on these four plots? Give 2 decimals.", 0.55, 0.001, {
    caseId: "case-rain",
    hint: "Predictions are 2.7, 4.9, 7.1, 9.3.",
    explanation: "Absolute errors: 0.3, 0.1, 1.1, 0.7. Mean = 2.2 / 4 = 0.55.",
  }),
  num("case-inbox-1", "naive-bayes", S.nb, 1, "Estimate P(offer | spam).", 0.5, 0.001, {
    caseId: "case-inbox",
    hint: "Within the 40 spam emails.",
    explanation: "20 / 40 = 0.5.",
  }),
  num("case-inbox-2", "bayes", "Applications of Bayes' theorem", 2, "An email contains 'offer'. What is P(spam | offer)? Give 2 decimals.", 0.77, 0.006, {
    caseId: "case-inbox",
    hint: "26 emails contain 'offer'.",
    explanation: "20 of the 26 'offer' emails are spam: $\\approx 0.77$. Bayes' theorem with the counted probabilities gives the same answer.",
  }),
  num("case-inbox-3", "naive-bayes", S.nb, 3, "An email contains both 'offer' and 'meeting'. Using Naive Bayes, what is P(spam | offer, meeting)? Give 2 decimals.", 0.4, 0.006, {
    caseId: "case-inbox",
    hint: "Spam: 0.4 x 0.5 x 0.1. Not spam: 0.6 x 0.1 x 0.5.",
    explanation: "Spam score 0.02, non-spam score 0.03. $0.02 / 0.05 = 0.4$, so the filter labels it not spam.",
  }),
];
