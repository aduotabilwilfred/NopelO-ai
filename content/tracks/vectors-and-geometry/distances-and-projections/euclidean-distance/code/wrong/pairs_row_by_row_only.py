import numpy as np


import numpy as np


def pairwise_distances(X, Y):
    X = np.asarray(X, dtype=float)
    Y = np.asarray(Y, dtype=float)
    if X.ndim != 2 or Y.ndim != 2 or X.shape[1] != Y.shape[1]:
        raise ValueError("X and Y must be 2-D with the same number of columns")
    return np.sqrt(((X - Y[:len(X)]) ** 2).sum(axis=-1))[:, None] * np.ones((1, len(Y)))
