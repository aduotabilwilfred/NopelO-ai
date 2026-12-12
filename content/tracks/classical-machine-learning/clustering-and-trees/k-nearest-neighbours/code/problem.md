Implement `knn_predict(X_train, y_train, X_test, k)`. For every row of `X_test`, find the `k` training points with the smallest **Euclidean** distance, and return the most common label among them.

- If distances tie, the training point that comes earlier in `X_train` is nearer (use a stable sort).
- If votes tie, return the smaller label.

Return an integer array with one label per test row. Labels are non-negative integers.

    X = np.array([[1.], [2.], [6.], [7.], [8.]]);  y = np.array([0, 0, 1, 1, 1])
    knn_predict(X, y, np.array([[4.]]), 3)    # [0]

## Constraints

- Raise `ValueError` if the arrays do not have matching shapes, if the labels are not non-negative integers, or if `k` is not an integer from 1 to the number of training points.
- Do not change the inputs.
