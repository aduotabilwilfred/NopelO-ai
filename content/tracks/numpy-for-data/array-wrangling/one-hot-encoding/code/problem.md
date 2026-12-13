Implement `one_hot(labels, n_classes)`. `labels` is a 1-D integer array with values in `0 .. n_classes - 1`. Return a float array of shape `(len(labels), n_classes)` with a `1.0` at `[i, labels[i]]` and `0.0` elsewhere.

    one_hot(np.array([2, 0, 1]), 3)    # [[0,0,1],[1,0,0],[0,1,0]]

## Constraints

- Raise `ValueError` if `labels` is not a 1-D integer array, if a label is outside `[0, n_classes)` (negative labels are not valid), or if `n_classes < 1`.
