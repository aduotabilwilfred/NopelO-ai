`precision_recall(y_true, y_pred)` takes two arrays of 0/1 labels and returns `(precision, recall)` as floats.

- precision = TP / (TP + FP), the share of predicted positives that are real.
- recall = TP / (TP + FN), the share of real positives that were found.
- When a denominator is 0, return 0.0 for that value (never `nan`).

The code below mixes up the denominators. Fix it.
