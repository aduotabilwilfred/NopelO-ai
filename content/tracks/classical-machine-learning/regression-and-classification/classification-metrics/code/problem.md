Implement `classification_metrics(y_true, y_pred)` for 0/1 labels and return the tuple `(accuracy, precision, recall, f1)`.

- `accuracy` is the share of predictions that match the truth.
- `precision = TP / (TP + FP)` and `recall = TP / (TP + FN)`, where class 1 is "positive".
- `f1 = 2 * precision * recall / (precision + recall)`.

    y = np.array([1, 1, 1, 1, 1, 0, 0, 0, 0, 0])
    p = np.array([1, 1, 1, 0, 0, 1, 0, 0, 0, 0])
    classification_metrics(y, p)    # (0.7, 0.75, 0.6, 0.6667)

## Constraints

- Whenever a denominator is 0 (the model never predicts 1, there are no true 1s, or precision + recall is 0) that metric is `0.0`, never `nan`.
- Raise `ValueError` for inputs that are not 1-D, are empty, have different lengths, or contain labels other than 0 and 1.
