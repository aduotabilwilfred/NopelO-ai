import numpy as np


def correlation_matrix(X):
    A = np.asarray(X, dtype=float)
    if A.ndim != 2 or A.shape[0] < 2:
        raise ValueError('bad table')
    std = A.std(axis=0)
    if (std == 0).any():
        raise ValueError('constant column')
    A -= A.mean(axis=0)
    A /= std
    return np.clip(A.T @ A / A.shape[0], -1.0, 1.0)
