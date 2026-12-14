Implement `feature_skew(train, serve)`.

`train` has shape `(n, d)` and `serve` has shape `(m, d)`. For each feature `j` return

    abs(serve[:, j].mean() - train[:, j].mean()) / train[:, j].std()

using the population standard deviation (`np.std`, divide by n). Return an array of shape `(d,)`.

- If the training std of a feature is 0: return 0 when the two means are equal, and `inf` otherwise.

        feature_skew([[1, 0], [3, 0]], [[4, 0], [6, 0]])    # [3., 0.]

## Constraints

- Both inputs must be 2-D with the same number of columns and at least one row. Raise `ValueError` otherwise.
