import numpy as np
from nopelo_testing import case, check


@case()
def rows_keep_their_labels(solution):
    X = np.arange(10.0).reshape(10, 1); y = X[:, 0] * 2
    for xb, yb in solution.make_batches(X, y, 4, 0):
        check.value(yb, xb[:, 0] * 2)
